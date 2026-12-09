/**
 * Safe Storage Utility
 * Protege a aplicação contra 'QuotaExceededError' no localStorage.
 * Garante que nenhuma operação de escrita lance exceções não tratadas para a árvore do React.
 * Inclui limpeza proativa de caches voláteis e fallback transparente para memória.
 */

// Cache em memória para garantir consistência mesmo se o localStorage falhar ou estiver bloqueado
const memoryStorage = new Map<string, string>();

/**
 * Chaves conhecidas que podem ser removidas com segurança em caso de esgotamento de quota
 */
const VOLATILE_KEYS_TO_PRUNE = [
  'itapuranga_system_logo_png',
  'redactor_deleted_sessions',
  'redactor_session_attendance',
  'temp_logo_dataurl'
];

/**
 * Filtra e compacta a lista de sessões plenárias para NUNCA gravar os 260 registros estáticos
 * no localStorage (economiza ~2.2MB da cota de 5MB do navegador).
 */
function compactPlenarySessionsForStorage(jsonString: string): string {
  try {
    const parsed = JSON.parse(jsonString);
    if (!Array.isArray(parsed)) return jsonString;

    // Salva apenas sessões criadas pelo usuário (custom/new) ou que estejam em andamento/concluídas com alterações
    const customOrActive = parsed.filter((s: any) => {
      if (!s || !s.id) return false;
      const isCustom = s.id.startsWith('session_custom_') || s.id.startsWith('session_new_');
      const isModified = s.status === 'em_andamento' || s.actualStartTime || s.reopenedAt;
      return isCustom || isModified;
    });

    // Mantém no máximo 25 sessões mais recentes caso não haja customizadas
    const fallbackSlice = customOrActive.length > 0 ? customOrActive : parsed.slice(0, 10);
    return JSON.stringify(fallbackSlice);
  } catch {
    return '[]';
  }
}

/**
 * Limpeza preventiva executada na inicialização do sistema
 */
export function cleanupStorageQuota(): void {
  if (typeof window === 'undefined' || !window.localStorage) return;
  try {
    // 1. Remove strings de imagens gigantes em Base64 do localStorage
    const logoVal = window.localStorage.getItem('itapuranga_system_logo_png');
    if (logoVal && logoVal.length > 50000) {
      window.localStorage.removeItem('itapuranga_system_logo_png');
    }

    // 2. Compacta redactor_plenary_sessions se estiver com o dataset inteiro de 260 sessões (~2.2MB)
    const sessionsVal = window.localStorage.getItem('redactor_plenary_sessions');
    if (sessionsVal && sessionsVal.length > 200000) {
      const compacted = compactPlenarySessionsForStorage(sessionsVal);
      window.localStorage.setItem('redactor_plenary_sessions', compacted);
    }
  } catch (e) {
    console.warn('[safeStorage] Aviso durante limpeza preventiva de quota:', e);
  }
}

// Executa limpeza preventiva imediatamente
cleanupStorageQuota();

export const safeStorage = {
  /**
   * Lê um valor com segurança
   */
  getItem(key: string): string | null {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        const val = window.localStorage.getItem(key);
        if (val !== null) return val;
      }
    } catch (e) {
      console.warn(`[safeStorage] Erro ao ler chave "${key}":`, e);
    }
    return memoryStorage.get(key) || null;
  },

  /**
   * Salva um valor com proteção contra QuotaExceededError
   */
  setItem(key: string, value: string): boolean {
    // Sempre mantém em memória como garantia instantânea
    memoryStorage.set(key, value);

    if (typeof window === 'undefined' || !window.localStorage) {
      return true;
    }

    // Otimização prévia para chaves sabidamente grandes
    let valueToStore = value;

    if (key === 'redactor_plenary_sessions') {
      valueToStore = compactPlenarySessionsForStorage(value);
    } else if (key === 'itapuranga_system_logo_png' && value.length > 50000) {
      // Se for base64 gigante, armazena no sessionStorage e salva apenas a URL de referência
      try {
        if (window.sessionStorage) {
          window.sessionStorage.setItem('temp_logo_dataurl', value);
        }
      } catch (_) {}
      valueToStore = `/itapuranga.png?v=${Date.now()}`;
    }

    try {
      window.localStorage.setItem(key, valueToStore);
      return true;
    } catch (e: any) {
      const isQuotaError = 
        e?.name === 'QuotaExceededError' || 
        e?.name === 'NS_ERROR_DOM_QUOTA_REACHED' ||
        e?.code === 22 || 
        e?.code === 1014 ||
        String(e?.message || '').toLowerCase().includes('quota');

      console.warn(`[safeStorage] Falha ao gravar chave "${key}" (Quota: ${isQuotaError}):`, e?.message);

      if (isQuotaError) {
        try {
          // 1. Remover itens voláteis e caches pesados
          for (const pruneKey of VOLATILE_KEYS_TO_PRUNE) {
            if (pruneKey !== key) {
              window.localStorage.removeItem(pruneKey);
            }
          }

          // 2. Se a chave for redactor_plenary_sessions, garante corte máximo
          if (key === 'redactor_plenary_sessions') {
            valueToStore = compactPlenarySessionsForStorage(value);
          }

          // 3. Tenta gravar novamente após a limpeza
          window.localStorage.setItem(key, valueToStore);
          return true;
        } catch (retryError) {
          console.warn(`[safeStorage] Persistência em localStorage dispensada para "${key}". Dados mantidos na memória com segurança.`, retryError);
          return true; // Retorna true para evitar propagação de exceção
        }
      }

      return true;
    }
  },

  /**
   * Remove uma chave
   */
  removeItem(key: string): void {
    memoryStorage.delete(key);
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        window.localStorage.removeItem(key);
      }
    } catch (e) {
      console.warn(`[safeStorage] Erro ao remover chave "${key}":`, e);
    }
  },

  /**
   * Limpa todo o storage com segurança
   */
  clear(): void {
    memoryStorage.clear();
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        window.localStorage.clear();
      }
    } catch (e) {
      console.warn('[safeStorage] Erro ao limpar storage:', e);
    }
  }
};

/**
 * Intercepta com segurança chamadas diretas a Storage.prototype.setItem
 * Isso impede que QUALQUER código legado lance exceções de QuotaExceededError não tratadas para o React.
 */
if (typeof window !== 'undefined' && window.Storage && window.Storage.prototype) {
  try {
    const originalSetItem = window.Storage.prototype.setItem;
    window.Storage.prototype.setItem = function(key: string, value: string) {
      try {
        originalSetItem.call(this, key, value);
      } catch (err: any) {
        const isQuota = 
          err?.name === 'QuotaExceededError' || 
          err?.name === 'NS_ERROR_DOM_QUOTA_REACHED' ||
          err?.code === 22 || 
          err?.code === 1014 ||
          String(err?.message || '').toLowerCase().includes('quota');

        if (isQuota) {
          console.warn(`[safeStorage Interceptor] Protegendo contra estouro de cota na chave "${key}".`);
          safeStorage.setItem(key, value);
        } else {
          // Outro erro de storage (ex: navegação privada estrita)
          safeStorage.setItem(key, value);
        }
      }
    };
  } catch (patchErr) {
    console.warn('[safeStorage] Não foi possível aplicar patch em Storage.prototype:', patchErr);
  }
}
