import { DocumentProtocol, LegislativeProcess, PropositionType } from '../types';
import { parsePropositionTypeAndAcronym, formatNumberWithDot } from './acronyms';

/**
 * Categorias regimentais de proposições com sequências numéricas independentes:
 * 1. Projetos de Lei (PL)
 * 2. Projetos de Resolução (PR)
 * 3. Projetos de Lei Complementar (PLC)
 * 4. Projetos de Decreto Legislativo (PDL)
 * 5. Propostas de Emenda à Lei Orgânica (PELO)
 * 6. Indicações (IND)
 * 7. Requerimentos (REQ)
 * 8. Moções (MOC)
 * 9. Ofícios / Correspondências (OF)
 */
export interface TypeSequenceInfo {
  type: PropositionType | string;
  acronym: string;
  year: number;
  lastNumber: number;
  nextNumber: number;
  formattedNext: string;
}

/**
 * Extrai o número numérico puro de uma string de proposição ou documento
 * Ex: "PL nº 020/2026" -> 20; "2.880" -> 2880; "005" -> 5; "2.180/2.880/2020" -> 2880 (nº projeto)
 */
export function extractCleanNumber(raw: string | number | undefined | null): number {
  if (raw === undefined || raw === null || raw === '') return 0;
  const str = String(raw).trim();

  // Se for no formato tripartite n.processo/n.projeto/ano (ex: 2.180/2.880/2020)
  const slashParts = str.split('/');
  if (slashParts.length === 3) {
    const projPart = slashParts[1].replace(/\D/g, '');
    const num = parseInt(projPart, 10);
    if (!isNaN(num) && num > 0) return num;
  }

  // Se for no formato anterior tripartite n.processo.n.projeto/ano (ex: 2.180.2.880/2020)
  if (str.includes('/') && str.includes('.')) {
    const parts = str.split('/')[0].split('.');
    if (parts.length >= 2) {
      // O último segmento antes da barra é o número do projeto
      const projPart = parts.slice(1).join('').replace(/\D/g, '');
      const num = parseInt(projPart, 10);
      if (!isNaN(num) && num > 0) return num;
    }
  }

  // Se tiver barra (ex: 020/2026 ou 05/26)
  if (str.includes('/')) {
    const beforeSlash = str.split('/')[0].replace(/^[^\d]*/, '').replace(/[^\d.]/g, '');
    const cleanDigits = beforeSlash.replace(/\./g, '');
    const num = parseInt(cleanDigits, 10);
    if (!isNaN(num) && num > 0) return num;
  }

  // Dígitos diretos
  const digits = str.replace(/[^\d]/g, '');
  if (!digits) return 0;
  const num = parseInt(digits, 10);
  return isNaN(num) ? 0 : num;
}

export interface ProcessNumberContext {
  id?: string;
  autuacaoNumber?: string | number;
  projectNumber?: string | number;
  propositionNumber?: string;
  year?: string | number;
  processNumber?: string;
}

/**
 * Normaliza e formata a exibição do Número Oficial do Processo no padrão oficial (n.processo/n.projeto/ano).
 * Exemplo: "2.180.2.880/2020" -> "2.180/2.880/2020"
 *          "12.35/2026"       -> "12/35/2026"
 *          "2.180/2.880/2020" -> "2.180/2.880/2020"
 *          "13059/3303/2026"  -> "13.059/3.303/2026"
 */
export function formatProcessNumberDisplay(
  raw: string | undefined | null,
  procContext?: ProcessNumberContext
): string {
  if (!raw && !procContext) return '';
  let str = (raw || procContext?.processNumber || '').trim();

  // Remove parênteses externos se já existirem
  if (str.startsWith('(') && str.endsWith(')')) {
    str = str.slice(1, -1).trim();
  }

  // Caso 1: Já está no formato n.processo/n.projeto/ano (2 barras)
  const slashParts = str.split('/');
  if (slashParts.length === 3) {
    const p0 = formatNumberWithDot(slashParts[0]) || slashParts[0].trim();
    const p1 = formatNumberWithDot(slashParts[1]) || slashParts[1].trim();
    const p2 = slashParts[2].trim().replace(/\D/g, '') || slashParts[2].trim();
    return `${p0}/${p1}/${p2}`;
  }

  // Caso 2: Formato com 1 barra: head / year
  if (slashParts.length === 2) {
    const head = slashParts[0].trim();
    const year = slashParts[1].trim().replace(/\D/g, '') || slashParts[1].trim();

    // Se head tem pontos como separador de processo e projeto
    // ex: 12.35 -> 12/35/2026
    // ex: 2.180.2.880 -> 2.180/2.880/2020
    if (head.includes('.')) {
      const dotParts = head.split('.');
      if (dotParts.length === 2) {
        return `${formatNumberWithDot(dotParts[0])}/${formatNumberWithDot(dotParts[1])}/${year}`;
      } else if (dotParts.length === 4) {
        return `${dotParts[0]}.${dotParts[1]}/${dotParts[2]}.${dotParts[3]}/${year}`;
      } else if (dotParts.length > 2) {
        const mid = Math.floor(dotParts.length / 2);
        return `${formatNumberWithDot(dotParts.slice(0, mid).join('.'))}/${formatNumberWithDot(dotParts.slice(mid).join('.'))}/${year}`;
      }
    }
  }

  // Caso 3: Se houver procContext ou se str for de formato legado (ex: "PLC-3303/2026", "PL-3221/2025")
  if (procContext) {
    let autNum = procContext.autuacaoNumber;
    if (!autNum && procContext.id?.includes('proc_itap_')) {
      autNum = procContext.id.replace('proc_itap_', '');
    } else if (!autNum && procContext.id?.includes('prot_itap_')) {
      autNum = procContext.id.replace('prot_itap_', '');
    }
    const projNum = procContext.projectNumber || (str.match(/\d+/) ? str.match(/\d+/)![0] : '1');
    const yr = procContext.year || (str.includes('/') ? str.split('/')[1].replace(/\D/g, '') : new Date().getFullYear());
    if (autNum) {
      return `${formatNumberWithDot(autNum)}/${formatNumberWithDot(projNum)}/${yr}`;
    }
  }

  return str;
}

/**
 * Retorna a visualização formal com parênteses do Número Oficial do Processo: (n.processo/n.projeto/ano)
 */
export function formatProcessNumberWithParens(
  raw: string | undefined | null,
  procContext?: ProcessNumberContext
): string {
  const formatted = formatProcessNumberDisplay(raw, procContext);
  if (!formatted) return '';
  return `(${formatted})`;
}

/**
 * Constrói o número oficial do processo legislativo/administrativo tripartite:
 * Regra: (n.processo/n.projeto/ano)
 * São 3 informações juntas separadas por barras:
 * 1. Número do processo (autuação)
 * 2. Número do projeto (proposição)
 * 3. Ano (exercício)
 * 
 * Exemplo:
 * Processo 2180, Projeto 2880, Ano 2020 -> 2.180/2.880/2020
 * Processo 12, Projeto 35, Ano 2026 -> 12/35/2026 (ou 012/035/2026)
 */
export function buildProcessTripartiteNumber(
  processNum: string | number | undefined | null,
  projectNum: string | number | undefined | null,
  yearVal: string | number | undefined | null
): string {
  const year = yearVal ? String(yearVal).trim().replace(/\D/g, '') : new Date().getFullYear().toString();
  
  // Limpeza e formatação de milhar ou dígitos
  const cleanProc = processNum !== undefined && processNum !== null ? String(processNum).trim() : '';
  const cleanProj = projectNum !== undefined && projectNum !== null ? String(projectNum).trim() : '';

  // Se já estiver no padrão tripartite exato com 2 barras
  if (cleanProc.split('/').length === 3) {
    return cleanProc;
  }

  // Se estiver no formato legado com 1 barra e pontos
  if (cleanProc.includes('/') && cleanProc.includes('.')) {
    return formatProcessNumberDisplay(cleanProc);
  }

  const fmtProc = formatNumberWithDot(cleanProc) || '1';
  const fmtProj = formatNumberWithDot(cleanProj) || '1';

  return `${fmtProc}/${fmtProj}/${year}`;
}

/**
 * Decompõe um número de processo tripartite em suas 3 partes integrantes
 */
export function parseProcessTripartiteNumber(fullNum: string | undefined | null): {
  processNumber: string;
  projectNumber: string;
  year: number;
  isValid: boolean;
} {
  const currentYear = new Date().getFullYear();
  if (!fullNum || typeof fullNum !== 'string') {
    return { processNumber: '', projectNumber: '', year: currentYear, isValid: false };
  }

  const clean = fullNum.trim();
  const slashParts = clean.split('/');

  // Caso 1: Padrão oficial (n.processo/n.projeto/ano) com 2 barras
  if (slashParts.length === 3) {
    const processNumber = slashParts[0].trim();
    const projectNumber = slashParts[1].trim();
    const year = parseInt(slashParts[2].replace(/\D/g, ''), 10) || currentYear;
    return {
      processNumber,
      projectNumber,
      year,
      isValid: true
    };
  }

  // Caso 2: Padrão anterior com 1 barra
  if (slashParts.length === 2) {
    const head = slashParts[0].trim();
    const year = parseInt(slashParts[1].replace(/\D/g, ''), 10) || currentYear;

    // Verifica se há separador de ponto entre processo e projeto
    if (head.includes('.')) {
      const parts = head.split('.');
      if (parts.length === 2) {
        // Ex: 12.34
        return {
          processNumber: parts[0],
          projectNumber: parts[1],
          year,
          isValid: true
        };
      } else if (parts.length === 4) {
        // Ex: 2.180.2.880
        return {
          processNumber: `${parts[0]}.${parts[1]}`,
          projectNumber: `${parts[2]}.${parts[3]}`,
          year,
          isValid: true
        };
      } else if (parts.length > 2) {
        const mid = Math.floor(parts.length / 2);
        return {
          processNumber: parts.slice(0, mid).join('.'),
          projectNumber: parts.slice(mid).join('.'),
          year,
          isValid: true
        };
      }
    }

    return {
      processNumber: head,
      projectNumber: head,
      year,
      isValid: false
    };
  }

  return {
    processNumber: clean,
    projectNumber: '',
    year: currentYear,
    isValid: false
  };
}

/**
 * Calcula a próxima sequência numérica para um determinado tipo de matéria no ano.
 * Regra: Cada espécie tem sua própria sequência anual:
 * - Projetos de Lei: 1, 2, 3...
 * - Projetos de Resolução: 1, 2, 3...
 * - Projetos de Lei Complementar: 1, 2, 3...
 * - Projetos de Decreto Legislativo: 1, 2, 3...
 * - Propostas de Emenda à Lei Orgânica: 1, 2, 3...
 * - Indicações: 1, 2, 3...
 * - Requerimentos: 1, 2, 3...
 * - Moções: 1, 2, 3...
 * - Ofícios: 1, 2, 3...
 */
export function getNextSequenceForType(
  type: PropositionType | string,
  year: number,
  processes: LegislativeProcess[] = [],
  protocols: DocumentProtocol[] = []
): TypeSequenceInfo {
  const { fullName, acronym } = parsePropositionTypeAndAcronym(type);

  let maxNum = 0;

  // Analisa os processos existentes
  processes.forEach(proc => {
    const procYear = proc.year || (proc.createdAt ? new Date(proc.createdAt).getFullYear() : year);
    if (procYear !== year) return;

    const procType = parsePropositionTypeAndAcronym(proc.propositionType || proc.type || '').acronym;
    if (procType === acronym) {
      const numFromProject = extractCleanNumber(proc.projectNumber || proc.propositionNumber);
      if (numFromProject > maxNum) maxNum = numFromProject;
    }
  });

  // Analisa os protocolos existentes
  protocols.forEach(prot => {
    const protYear = prot.date ? new Date(prot.date).getFullYear() : (prot.createdAt ? new Date(prot.createdAt).getFullYear() : year);
    if (protYear !== year) return;

    const protType = parsePropositionTypeAndAcronym(prot.documentType || '').acronym;
    if (protType === acronym) {
      const numFromProt = extractCleanNumber(prot.projectNumber || prot.documentNumber);
      if (numFromProt > maxNum) maxNum = numFromProt;
    }
  });

  const nextNum = maxNum + 1;
  const formattedNext = String(nextNum).padStart(3, '0');

  return {
    type: fullName,
    acronym,
    year,
    lastNumber: maxNum,
    nextNumber: nextNum,
    formattedNext: `${formattedNext}/${year}`
  };
}

/**
 * Calcula a próxima sequência de Protocolo Geral para o ano especificado.
 */
export function getNextProtocolNumber(
  year: number,
  protocols: DocumentProtocol[] = []
): { nextNumber: number; formattedProtocol: string } {
  let maxSeq = 0;

  protocols.forEach(p => {
    const protYear = p.date ? new Date(p.date).getFullYear() : (p.createdAt ? new Date(p.createdAt).getFullYear() : year);
    if (protYear === year && p.protocolNumber) {
      const num = extractCleanNumber(p.protocolNumber);
      if (num > maxSeq) maxSeq = num;
    }
  });

  const nextSeq = maxSeq + 1;
  return {
    nextNumber: nextSeq,
    formattedProtocol: `PROT-${year}/${String(nextSeq).padStart(5, '0')}`
  };
}

/**
 * Calcula a próxima sequência de Processo (Autuação) para o ano especificado.
 */
export function getNextProcessAutuacaoNumber(
  year: number,
  processes: LegislativeProcess[] = []
): { nextNumber: number; formattedAutuacao: string } {
  let maxSeq = 0;

  processes.forEach(pr => {
    const procYear = pr.year || (pr.createdAt ? new Date(pr.createdAt).getFullYear() : year);
    if (procYear === year) {
      if (pr.autuacaoNumber) {
        const num = extractCleanNumber(pr.autuacaoNumber);
        if (num > maxSeq) maxSeq = num;
      } else if (pr.processNumber) {
        const parsed = parseProcessTripartiteNumber(pr.processNumber);
        const num = extractCleanNumber(parsed.processNumber);
        if (num > maxSeq) maxSeq = num;
      }
    }
  });

  const nextSeq = maxSeq + 1;
  return {
    nextNumber: nextSeq,
    formattedAutuacao: String(nextSeq).padStart(3, '0')
  };
}

/**
 * Assistente de Regularização de Autuações e Sequências em Lote (Fix para importações do Excel)
 * Regulariza:
 * 1. Sequência única por tipo de matéria (PL, PLC, PDL, PR, PELO, REQ, MOC, IND, OF) por ano
 * 2. Sequência numérica de autuação (n.processo) por ano
 * 3. Formatação tripartite (n.processo.n.projeto/ano)
 */
export function regularizeBatchSequencesAndProcesses(
  processes: LegislativeProcess[],
  protocols: DocumentProtocol[]
): {
  regularizedProcesses: LegislativeProcess[];
  regularizedProtocols: DocumentProtocol[];
  summaryChanges: {
    totalProcesses: number;
    totalProtocols: number;
    modifiedProcessesCount: number;
    typesProcessed: string[];
  };
} {
  const updatedProcesses: LegislativeProcess[] = [];
  const updatedProtocols: DocumentProtocol[] = [];

  // Mapeamento de contadores por [ano-tipo] para o número do projeto
  const projectCounters: Record<string, number> = {};
  // Mapeamento de contadores por [ano] para o número do processo (autuação)
  const processCounters: Record<number, number> = {};
  // Mapeamento de contadores por [ano] para protocolo
  const protocolCounters: Record<number, number> = {};

  const typesSet = new Set<string>();

  // Ordena processos cronologicamente para manter histórico justo
  const sortedProcesses = [...processes].sort((a, b) => {
    const da = a.propositionDate || a.protocolDate || a.createdAt || '';
    const db = b.propositionDate || b.protocolDate || b.createdAt || '';
    return da.localeCompare(db);
  });

  let modifiedCount = 0;

  sortedProcesses.forEach((proc, idx) => {
    const year = proc.year || (proc.createdAt ? new Date(proc.createdAt).getFullYear() : new Date().getFullYear());
    const { fullName: docType, acronym } = parsePropositionTypeAndAcronym(proc.propositionType || proc.type || 'Projeto de Lei');
    typesSet.add(acronym);

    // Incrementa sequência do processo (autuação) para o ano
    processCounters[year] = (processCounters[year] || 0) + 1;
    const autuacaoSeq = processCounters[year];

    // Incrementa sequência específica do tipo de matéria para o ano
    const typeKey = `${year}_${acronym}`;
    projectCounters[typeKey] = (projectCounters[typeKey] || 0) + 1;
    const projectSeq = projectCounters[typeKey];

    // Mantém números originais caso já sejam válidos e específicos (ex: 2880 e 2180)
    const existingProjNum = extractCleanNumber(proc.projectNumber || proc.propositionNumber);
    const existingAutNum = extractCleanNumber(proc.autuacaoNumber);

    const finalProjectNumStr = existingProjNum > 0 ? formatNumberWithDot(existingProjNum) : String(projectSeq).padStart(3, '0');
    const finalAutuacaoNumStr = existingAutNum > 0 ? formatNumberWithDot(existingAutNum) : String(autuacaoSeq).padStart(3, '0');

    // Constrói a chave tripartite: (n.processo/n.projeto/ano)
    const officialProcessNumber = buildProcessTripartiteNumber(finalAutuacaoNumStr, finalProjectNumStr, year);

    if (proc.processNumber !== officialProcessNumber || proc.projectNumber !== finalProjectNumStr || proc.autuacaoNumber !== finalAutuacaoNumStr) {
      modifiedCount++;
    }

    const updatedProc: LegislativeProcess = {
      ...proc,
      processNumber: officialProcessNumber,
      projectNumber: finalProjectNumStr,
      autuacaoNumber: finalAutuacaoNumStr,
      propositionNumber: `${acronym} nº ${finalProjectNumStr}/${year}`,
      propositionType: docType,
      acronym: acronym,
      year: year,
      updatedAt: new Date().toISOString()
    };

    updatedProcesses.push(updatedProc);
  });

  // Regulariza protocolos correspondentes
  protocols.forEach((prot) => {
    const protYear = prot.date ? new Date(prot.date).getFullYear() : (prot.createdAt ? new Date(prot.createdAt).getFullYear() : new Date().getFullYear());
    const { fullName: docType, acronym } = parsePropositionTypeAndAcronym(prot.documentType || 'Projeto de Lei');

    // Se estiver vinculado a um processo atualizado
    const matchedProc = updatedProcesses.find(p => p.protocolId === prot.id || p.protocolNumber === prot.protocolNumber);

    if (matchedProc) {
      updatedProtocols.push({
        ...prot,
        processId: matchedProc.id,
        processNumber: matchedProc.processNumber,
        projectNumber: matchedProc.projectNumber,
        autuacaoNumber: matchedProc.autuacaoNumber,
        documentType: docType,
        acronym: acronym,
        documentNumber: `${acronym} nº ${matchedProc.projectNumber}/${protYear}`,
        status: 'autuado'
      });
    } else {
      updatedProtocols.push(prot);
    }
  });

  return {
    regularizedProcesses: updatedProcesses,
    regularizedProtocols: updatedProtocols,
    summaryChanges: {
      totalProcesses: processes.length,
      totalProtocols: protocols.length,
      modifiedProcessesCount: modifiedCount,
      typesProcessed: Array.from(typesSet)
    }
  };
}
