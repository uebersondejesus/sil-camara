// Dicionário Oficial de Siglas Legislativas Municipais
export const PROPOSITION_ACRONYMS: Record<string, { fullName: string; acronym: string }> = {
  PL: { fullName: 'Projeto de Lei', acronym: 'PL' },
  PLO: { fullName: 'Projeto de Lei', acronym: 'PL' },
  PLC: { fullName: 'Projeto de Lei Complementar', acronym: 'PLC' },
  PDL: { fullName: 'Projeto de Decreto Legislativo', acronym: 'PDL' },
  PELO: { fullName: 'Proposta de Emenda à Lei Orgânica', acronym: 'PELO' },
  PELOM: { fullName: 'Proposta de Emenda à Lei Orgânica', acronym: 'PELO' },
  'PELO-M': { fullName: 'Proposta de Emenda à Lei Orgânica', acronym: 'PELO' },
  REQ: { fullName: 'Requerimento', acronym: 'REQ' },
  REQUERIMENTO: { fullName: 'Requerimento', acronym: 'REQ' },
  MOC: { fullName: 'Moção', acronym: 'MOC' },
  MOCAO: { fullName: 'Moção', acronym: 'MOC' },
  MOÇÃO: { fullName: 'Moção', acronym: 'MOC' },
  IND: { fullName: 'Indicação', acronym: 'IND' },
  INDICACAO: { fullName: 'Indicação', acronym: 'IND' },
  INDICAÇÃO: { fullName: 'Indicação', acronym: 'IND' },
  PR: { fullName: 'Projeto de Resolução', acronym: 'PR' },
  RES: { fullName: 'Projeto de Resolução', acronym: 'PR' },
  PRES: { fullName: 'Projeto de Resolução', acronym: 'PR' },
  RESOLUCAO: { fullName: 'Projeto de Resolução', acronym: 'PR' },
  PORT: { fullName: 'Portaria', acronym: 'PORT' },
  PORTARIA: { fullName: 'Portaria', acronym: 'PORT' },
  OF: { fullName: 'Ofício', acronym: 'OF' },
  OFI: { fullName: 'Ofício', acronym: 'OF' },
  OFICIO: { fullName: 'Ofício', acronym: 'OF' },
  OFÍCIO: { fullName: 'Ofício', acronym: 'OF' },
  PAR: { fullName: 'Parecer', acronym: 'PAR' },
  PARECER: { fullName: 'Parecer', acronym: 'PAR' },
  VETO: { fullName: 'Veto', acronym: 'VETO' },
  DEC: { fullName: 'Projeto de Decreto Legislativo', acronym: 'PDL' },
  DECRETO: { fullName: 'Projeto de Decreto Legislativo', acronym: 'PDL' },
  SUBST: { fullName: 'Substitutivo', acronym: 'SUBST' },
  SUBSTITUTIVO: { fullName: 'Substitutivo', acronym: 'SUBST' },
  EME: { fullName: 'Emenda', acronym: 'EME' },
  EMENDA: { fullName: 'Emenda', acronym: 'EME' },
  PC: { fullName: 'Prestação de Contas', acronym: 'PC' },
  PI: { fullName: 'Pedido de Informação', acronym: 'PI' },
};

/**
 * Normaliza qualquer sigla ou nome de matéria para o nome completo e sigla oficial.
 */
export function parsePropositionTypeAndAcronym(raw: string): { fullName: string; acronym: string } {
  if (!raw || typeof raw !== 'string') {
    return { fullName: 'Projeto de Lei', acronym: 'PL' };
  }

  const clean = raw.trim();
  const upper = clean.toUpperCase();

  // Verifica correspondência exata de sigla no dicionário
  if (PROPOSITION_ACRONYMS[upper]) {
    return PROPOSITION_ACRONYMS[upper];
  }

  // Normalização de acentos e minúsculas para busca por palavras-chave
  const norm = clean.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim();

  if (norm.includes('complementar') || norm === 'plc') {
    return { fullName: 'Projeto de Lei Complementar', acronym: 'PLC' };
  }
  if (norm.includes('emenda') && (norm.includes('organica') || norm.includes('pelo'))) {
    return { fullName: 'Proposta de Emenda à Lei Orgânica', acronym: 'PELO' };
  }
  if (norm.includes('decreto legislativo') || norm === 'pdl') {
    return { fullName: 'Projeto de Decreto Legislativo', acronym: 'PDL' };
  }
  if (norm.includes('projeto de lei') || norm.startsWith('pl') || norm.includes('lei ordinaria')) {
    return { fullName: 'Projeto de Lei', acronym: 'PL' };
  }
  if (norm.includes('resolucao') || norm.includes('projeto de resolucao') || norm === 'pr' || norm === 'res') {
    return { fullName: 'Projeto de Resolução', acronym: 'PR' };
  }
  if (norm.includes('requerimento') || norm.startsWith('req')) {
    return { fullName: 'Requerimento', acronym: 'REQ' };
  }
  if (norm.includes('mocao') || norm.startsWith('moc')) {
    return { fullName: 'Moção', acronym: 'MOC' };
  }
  if (norm.includes('indicacao') || norm.startsWith('ind')) {
    return { fullName: 'Indicação', acronym: 'IND' };
  }
  if (norm.includes('oficio') || norm.startsWith('of')) {
    return { fullName: 'Ofício', acronym: 'OF' };
  }
  if (norm.includes('parecer') || norm.startsWith('par')) {
    return { fullName: 'Parecer', acronym: 'PAR' };
  }
  if (norm.includes('veto')) {
    return { fullName: 'Veto', acronym: 'VETO' };
  }
  if (norm.includes('portaria') || norm.startsWith('port')) {
    return { fullName: 'Portaria', acronym: 'PORT' };
  }
  if (norm.includes('substitutivo') || norm.startsWith('sub')) {
    return { fullName: 'Substitutivo', acronym: 'SUBST' };
  }

  // Fallback seguro
  return { fullName: clean, acronym: upper.substring(0, 4) };
}

/**
 * Formata números inteiros com separadores de milhar (ponto no padrão brasileiro)
 * Exemplo: 2180 -> 2.180, 2880 -> 2.880
 */
export function formatNumberWithDot(val: string | number | undefined | null): string {
  if (val === undefined || val === null || val === '') return '';
  const str = String(val).trim();
  
  // Se já contém ponto no formato correto de milhar (ex: 2.180 ou 2.180.2.880) ou contém texto/barras
  if (str.includes('/') || /[a-zA-Z]/.test(str)) {
    return str;
  }

  // Se for apenas dígitos puros
  const digits = str.replace(/\D/g, '');
  if (!digits) return str;

  const num = parseInt(digits, 10);
  if (isNaN(num)) return str;

  // Formata com ponto nos milhares
  return num.toLocaleString('pt-BR');
}

/**
 * Gera o número oficial do processo legislativo.
 * Regra solicitada: [AUTUAÇÃO_FORMATADA]/[PROJETO_FORMATADO]/[ANO]
 * Exemplo: Autuação 2180, Projeto 2880, Ano 2020 -> 2.180/2.880/2020
 */
export function buildProcessNumber(
  autuacaoNum?: string | number,
  projectNum?: string | number,
  yearVal?: string | number,
  explicitProcessNum?: string,
  acronym?: string
): string {
  if (explicitProcessNum && explicitProcessNum.trim().length > 0) {
    const trimmed = explicitProcessNum.trim();
    if (trimmed.split('/').length === 3) {
      return trimmed;
    }
    if (trimmed.includes('/') && trimmed.includes('.')) {
      const parts = trimmed.split('/');
      if (parts.length === 2 && parts[0].includes('.')) {
        const dotParts = parts[0].split('.');
        if (dotParts.length === 2) {
          return `${dotParts[0]}/${dotParts[1]}/${parts[1]}`;
        } else if (dotParts.length === 4) {
          return `${dotParts[0]}.${dotParts[1]}/${dotParts[2]}.${dotParts[3]}/${parts[1]}`;
        }
      }
      return trimmed;
    }
  }

  const year = yearVal ? String(yearVal).trim().replace(/\D/g, '') : new Date().getFullYear().toString();
  const formattedAutuacao = formatNumberWithDot(autuacaoNum) || '1';
  const formattedProject = formatNumberWithDot(projectNum) || '1';

  // Formato oficial tripartite: (n.processo/n.projeto/ano)
  return `${formattedAutuacao}/${formattedProject}/${year}`;
}

/**
 * Converte datas de vários formatos de planilhas Excel para o padrão ISO (YYYY-MM-DD)
 */
export function formatDateToISO(rawDateStr: string | number | undefined | null): string {
  if (!rawDateStr) return new Date().toISOString().split('T')[0];

  const str = String(rawDateStr).trim();

  // Tratamento para datas no formato DD/MM/YYYY ou DD/MM/YY
  if (str.includes('/')) {
    const parts = str.split(' ')[0].split('/'); // Descarta hora se houver
    if (parts.length === 3) {
      const day = parts[0].padStart(2, '0');
      const month = parts[1].padStart(2, '0');
      let year = parts[2];
      if (year.length === 2) year = `20${year}`;
      return `${year}-${month}-${day}`;
    }
  }

  // Tratamento para YYYY-MM-DD
  if (str.includes('-')) {
    const parts = str.split(' ')[0].split('-');
    if (parts.length === 3) {
      if (parts[0].length === 4) return `${parts[0]}-${parts[1].padStart(2, '0')}-${parts[2].padStart(2, '0')}`;
      if (parts[2].length === 4) return `${parts[2]}-${parts[1].padStart(2, '0')}-${parts[0].padStart(2, '0')}`;
    }
  }

  return new Date().toISOString().split('T')[0];
}

/**
 * Formata data no padrão brasileiro DD/MM/YYYY
 */
export function formatDateToBR(isoDateStr: string | undefined | null): string {
  if (!isoDateStr) return '';
  const clean = isoDateStr.split('T')[0];
  if (clean.includes('-')) {
    const parts = clean.split('-');
    if (parts.length === 3 && parts[0].length === 4) {
      return `${parts[2]}/${parts[1]}/${parts[0]}`;
    }
  }
  return clean;
}
