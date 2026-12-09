import { useState, useEffect } from 'react';
import { ITAPURANGA_LOGO_PNG } from '../assets/itapurangaLogoPng';
import { saveChamberSettingsToFirestore } from '../lib/firestoreSync';
import { safeStorage } from './safeStorage';

export const DEFAULT_LOGO_URL = '/itapuranga.png';
export const DEFAULT_LOGO_BASE64 = ITAPURANGA_LOGO_PNG;
export const LOCAL_STORAGE_KEY = 'itapuranga_system_logo_png';
export const SYSTEM_LOGO_UPDATED_EVENT = 'system-logo-updated';

// Cache em memória para armazenar a DataURL de alta resolução sem sobrecarregar o localStorage
let inMemoryLogoDataUrl: string | null = null;

/**
 * Retorna a URL ou dataURL da logo ativa do sistema.
 * Se houver uma logo personalizada carregada via upload, retorna ela.
 * Caso contrário, retorna o caminho padrão '/itapuranga.png'.
 */
export function getSystemLogo(): string {
  try {
    if (inMemoryLogoDataUrl) {
      return inMemoryLogoDataUrl;
    }

    const stored = safeStorage.getItem(LOCAL_STORAGE_KEY);
    if (stored) {
      if (stored.startsWith('data:image/') || stored.startsWith('/itapuranga')) {
        return stored;
      }
    }
  } catch (e) {
    console.warn('Erro ao ler logotipo:', e);
  }
  return DEFAULT_LOGO_URL;
}

/**
 * Retorna garantidamente uma DataURL (Base64) da logo para uso síncrono em PDFs (jsPDF / canvas).
 * Se for a logo padrão, retorna a string embutida de alta resolução ITAPURANGA_LOGO_PNG.
 */
export function getSystemLogoDataUrl(): string {
  try {
    if (inMemoryLogoDataUrl && inMemoryLogoDataUrl.startsWith('data:image/')) {
      return inMemoryLogoDataUrl;
    }

    if (typeof window !== 'undefined' && window.sessionStorage) {
      const sess = window.sessionStorage.getItem('temp_logo_dataurl');
      if (sess && sess.startsWith('data:image/')) {
        inMemoryLogoDataUrl = sess;
        return sess;
      }
    }

    const stored = safeStorage.getItem(LOCAL_STORAGE_KEY);
    if (stored && stored.startsWith('data:image/')) {
      return stored;
    }
  } catch (e) {
    console.warn('Erro ao ler logotipo dataUrl:', e);
  }
  return DEFAULT_LOGO_BASE64;
}

/**
 * Informa se o sistema está usando uma logo personalizada ou a padrão.
 */
export function isCustomLogo(): boolean {
  try {
    if (inMemoryLogoDataUrl) return true;
    const stored = safeStorage.getItem(LOCAL_STORAGE_KEY);
    return Boolean(stored && (stored.startsWith('data:image/') || stored.includes('/itapuranga.png?v=')));
  } catch {
    return false;
  }
}

/**
 * Salva e aplica um novo logotipo em PNG para o sistema.
 * Usa safeStorage e persiste no servidor sem estourar quota do localStorage.
 */
export async function setSystemLogo(newLogoDataUrl: string): Promise<boolean> {
  if (!newLogoDataUrl || !newLogoDataUrl.startsWith('data:image/')) {
    throw new Error('Formato de imagem inválido. Deve ser uma DataURL de imagem PNG.');
  }

  try {
    // 1. Guardar em memória e no sessionStorage (que tem quota isolada)
    inMemoryLogoDataUrl = newLogoDataUrl;
    if (typeof window !== 'undefined' && window.sessionStorage) {
      try {
        window.sessionStorage.setItem('temp_logo_dataurl', newLogoDataUrl);
      } catch (_) {}
    }

    // 2. No localStorage, se a imagem for grande (>80KB), guarda a URL com cache-buster
    // Isso evita o erro 'Setting the value of exceeded the quota' (QuotaExceededError)
    const logoToStore = newLogoDataUrl.length > 80 * 1024 
      ? `/itapuranga.png?v=${Date.now()}` 
      : newLogoDataUrl;

    safeStorage.setItem(LOCAL_STORAGE_KEY, logoToStore);

    // 3. Disparar evento para atualizar imediatamente todos os componentes montados
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent(SYSTEM_LOGO_UPDATED_EVENT, { detail: newLogoDataUrl }));
    }

    // 4. Sincronizar com o Firestore (persiste entre dispositivos e sessões)
    try {
      // Se for muito grande para firestore (limite 1MB), não salva payload cru
      const firestoreVal = newLogoDataUrl.length < 800 * 1024 ? newLogoDataUrl : `/itapuranga.png?v=${Date.now()}`;
      await saveChamberSettingsToFirestore({ systemLogo: firestoreVal });
    } catch (fsErr) {
      console.warn('Aviso: Não foi possível salvar logo no Firestore:', fsErr);
    }

    // 5. Enviar para a API do backend para substituir o arquivo físico estático no servidor
    try {
      await fetch('/api/logo/upload', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ dataBase64: newLogoDataUrl }),
      });
    } catch (apiErr) {
      console.warn('Aviso: Não foi possível persistir logo no backend /public:', apiErr);
    }

    return true;
  } catch (err) {
    console.error('Falha ao aplicar novo logotipo:', err);
    throw err;
  }
}

/**
 * Restaura o logotipo original (Brasão oficial padrão da Câmara de Itapuranga).
 */
export async function resetSystemLogo(): Promise<boolean> {
  try {
    inMemoryLogoDataUrl = null;
    if (typeof window !== 'undefined' && window.sessionStorage) {
      try {
        window.sessionStorage.removeItem('temp_logo_dataurl');
      } catch (_) {}
    }

    // 1. Remover do LocalStorage com segurança
    safeStorage.removeItem(LOCAL_STORAGE_KEY);

    // 2. Disparar evento
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent(SYSTEM_LOGO_UPDATED_EVENT, { detail: DEFAULT_LOGO_URL }));
    }

    // 3. Limpar no Firestore
    try {
      await saveChamberSettingsToFirestore({ systemLogo: null });
    } catch (fsErr) {
      console.warn('Aviso: Não foi possível redefinir logo no Firestore:', fsErr);
    }

    // 4. Restaurar no backend
    try {
      await fetch('/api/logo/reset', { method: 'POST' });
    } catch (apiErr) {
      console.warn('Aviso: Não foi possível restaurar logo no backend:', apiErr);
    }

    return true;
  } catch (err) {
    console.error('Falha ao restaurar logotipo padrão:', err);
    throw err;
  }
}

/**
 * Hook React reativo para obter e gerenciar o logotipo do sistema.
 */
export function useSystemLogo() {
  const [logoUrl, setLogoUrl] = useState<string>(getSystemLogo);
  const [isCustom, setIsCustom] = useState<boolean>(isCustomLogo);

  useEffect(() => {
    const handleUpdate = () => {
      setLogoUrl(getSystemLogo());
      setIsCustom(isCustomLogo());
    };

    window.addEventListener(SYSTEM_LOGO_UPDATED_EVENT, handleUpdate);
    window.addEventListener('storage', handleUpdate);

    return () => {
      window.removeEventListener(SYSTEM_LOGO_UPDATED_EVENT, handleUpdate);
      window.removeEventListener('storage', handleUpdate);
    };
  }, []);

  return {
    logoUrl,
    isCustom,
    updateLogo: setSystemLogo,
    resetLogo: resetSystemLogo,
  };
}
