import { jsPDF } from 'jspdf';
import { PlenarySession, PlenaryAgendaItem } from '../data/plenaryData';
import { Councillor, SessionInfo } from '../types';
import { formatAbbreviatedName, formatAbbreviatedRole } from './councillorFormatters';
import { getSystemLogoDataUrl } from './systemLogo';

export type ResolvedVoteType = 'sim' | 'nao' | 'abstencao' | 'ausente' | 'nao_vota';

export interface CouncillorVoteRecord {
  councillorId: string;
  parliamentaryName: string;
  fullName: string;
  party: string;
  role: string;
  vote: ResolvedVoteType;
  isPresidingPresident?: boolean;
  regimentalNote?: string;
  votedAt?: string;
  authMethod?: string;
}

export interface ItemVotingSummary {
  simCount: number;
  naoCount: number;
  absCount: number;
  naoVotaCount: number;
  ausenteCount: number;
  totalPresent: number;
  totalCouncillors: number;
  result: string;
  resultLabel: string;
  votingTypeLabel: string;
  quorumLabel: string;
  presidentVoted: boolean;
  presidentVoteReason?: string;
  votes: CouncillorVoteRecord[];
}

/**
 * Normaliza strings para comparações seguras sem acentos e em minúsculas
 */
export function normalizeName(str: string): string {
  return (str || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[.\-_,]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Remove prefixos de cargos, títulos e caracteres genéricos para comparação segura entre nomes
 */
export function stripTitlesAndClean(str: string): string {
  if (!str) return '';
  let clean = normalizeName(str);
  // Remove títulos parlamentares e palavras genéricas
  clean = clean
    .replace(/\b(vereadora|vereador|verª|vera|ver|presidente|presidenta|dr|dra|senhor|senhora|sr|sra|prof|profa|membro|mesa|da camara|do plenario|gabinete)\b/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  return clean;
}

/**
 * Verifica se dois nomes de parlamentares correspondem à mesma pessoa de forma segura e estrita
 */
export function matchParliamentaryNames(nameA: string, nameB: string): boolean {
  if (!nameA || !nameB) return false;
  const cleanA = stripTitlesAndClean(nameA);
  const cleanB = stripTitlesAndClean(nameB);

  // Se algum deles ficou vazio ou com menos de 3 caracteres após remover títulos, não pode haver correspondência
  if (cleanA.length < 3 || cleanB.length < 3) {
    return false;
  }

  // Igualdade exata após limpeza de títulos
  if (cleanA === cleanB) {
    return true;
  }

  // Sobrenomes ou sufixos comuns que isoladamente geram falsos positivos
  const commonSurnames = new Set(['silva', 'santos', 'souza', 'oliveira', 'rodrigues', 'pereira', 'lima', 'almeida', 'costa', 'neto', 'junior', 'filho', 'badeco', 'torinha']);

  // Se um contém o outro, evitar falsos positivos se a parte menor for apenas um sobrenome genérico isolado
  if (cleanA.includes(cleanB) || cleanB.includes(cleanA)) {
    const shorter = cleanA.length < cleanB.length ? cleanA : cleanB;
    if (!commonSurnames.has(shorter) && shorter.length >= 6) {
      return true;
    }
  }

  // Match por tokens significativos (ex: "antonio avelino" casa com "antonio avelino da silva neto")
  const tokensA = cleanA.split(' ').filter(t => t.length >= 3);
  const tokensB = cleanB.split(' ').filter(t => t.length >= 3);
  
  if (tokensA.length >= 2 && tokensB.length >= 2) {
    const commonTokens = tokensA.filter(t => tokensB.includes(t));
    if (commonTokens.length >= 2) {
      return true;
    }
  }

  return false;
}

/**
 * Converte qualquer formato de data (ISO YYYY-MM-DD, etc) para o padrão brasileiro DD/MM/YYYY
 */
export function formatBrazilianDate(dateStr?: string): string {
  if (!dateStr) return '';
  const clean = dateStr.trim();
  // Se já estiver no formato DD/MM/YYYY
  if (/^\d{2}\/\d{2}\/\d{4}$/.test(clean)) return clean;
  // Se estiver no formato YYYY-MM-DD
  if (/^\d{4}-\d{2}-\d{2}/.test(clean)) {
    const parts = clean.split('T')[0].split('-');
    if (parts.length === 3) {
      const [y, m, d] = parts;
      return `${d.padStart(2, '0')}/${m.padStart(2, '0')}/${y}`;
    }
  }
  // Fallback com Date
  const parsed = new Date(clean.includes('T') ? clean : `${clean}T12:00:00Z`);
  if (!isNaN(parsed.getTime())) {
    const d = String(parsed.getUTCDate()).padStart(2, '0');
    const m = String(parsed.getUTCMonth() + 1).padStart(2, '0');
    const y = parsed.getUTCFullYear();
    return `${d}/${m}/${y}`;
  }
  return clean;
}

/**
 * Obtém o nome exato de quem está na condução da Presidência dos Trabalhos
 * (seja o titular ou qualquer substituto/em exercício registrado na sessão)
 */
export function getPresidingPresidentName(sessionInfo?: SessionInfo): string {
  if (!sessionInfo) return '';
  const presSub = sessionInfo.boardSubstitutions?.find(s => s.role === 'Presidente');
  const raw = sessionInfo.substitutedPresidentName || presSub?.substituteCouncillorName || sessionInfo.presidentName || '';
  
  const clean = stripTitlesAndClean(raw);
  // Se o valor for vazio ou genérico (ex: "VER.", "Vereador", "Presidente"), não retorna como nome válido
  if (clean.length < 3) {
    return '';
  }
  return raw;
}

/**
 * Verifica se um vereador está presidindo a sessão atual
 * (seja o Presidente titular quando presente e não substituído, ou o Vice-Presidente/vereador substituto em exercício)
 */
export function isPresidingOfficer(
  councillor: Councillor,
  presidingPresidentName?: string,
  titularPresidentName?: string
): boolean {
  if (!councillor) return false;

  if (presidingPresidentName) {
    const cleanPres = stripTitlesAndClean(presidingPresidentName);

    // Se há um nome válido de presidente em exercício
    if (cleanPres.length >= 3) {
      if (councillor.id && councillor.id === presidingPresidentName) {
        return true;
      }

      if (councillor.parliamentaryName && matchParliamentaryNames(councillor.parliamentaryName, presidingPresidentName)) {
        return true;
      }

      if (councillor.fullName && matchParliamentaryNames(councillor.fullName, presidingPresidentName)) {
        return true;
      }

      // Se há um presidente em exercício válido designado (ex: Gabriella Pessoa assumiu a presidência),
      // qualquer outro vereador (inclusive quem tem role 'Presidente' na Mesa fixa) NÃO é o presidente dos trabalhos!
      return false;
    }
  }

  // Fallback seguro: se nenhum nome de presidente específico válido foi identificado na sessão:
  // Considera o cargo cadastrado do vereador (apenas quem tem role === 'Presidente')
  if (councillor.role && councillor.role.trim().toLowerCase() === 'presidente') {
    return true;
  }

  return false;
}

/**
 * Verifica se uma string de nome corresponde ao Presidente dos Trabalhos da sessão
 */
export function isPresidingOfficerName(name: string, presidingPresidentName?: string): boolean {
  if (!name || !presidingPresidentName) return false;
  return matchParliamentaryNames(name, presidingPresidentName);
}

/**
 * Determina o voto resolvido de um vereador para uma determinada matéria da Ordem do Dia.
 * 
 * REGIMENTO INTERNO DA CÂMARA MUNICIPAL:
 * O Presidente da Mesa Diretora (seja titular ou substituto em exercício) NÃO VOTA nas deliberações plenárias, exceto:
 * 1. Em caso de empate nas votações abertas (voto de Minerva / desempate);
 * 2. Nas matérias que exijam quórum qualificado de 2/3 (dois terços);
 * 3. Nas votações secretas;
 * 
 * Em todas as outras hipóteses (unanimidade, maioria simples, deliberações ordinárias),
 * a Presidência NÃO VOTA (voto = 'nao_vota').
 */
export function resolveCouncillorVote(
  item: PlenaryAgendaItem,
  councillor: Councillor,
  attendanceList?: Councillor[],
  presidingPresidentName?: string
): ResolvedVoteType {
  // 1. Verificar se o vereador estava ausente na sessão
  const attendance = attendanceList?.find(a => a.id === councillor.id);
  const isAbsent = attendance && (
    attendance.status === 'ausente_justificado' || 
    attendance.status === 'ausente_injustificado' || 
    attendance.status === 'licenciado'
  );
  if (isAbsent) {
    return 'ausente';
  }

  // 2. Verificar se este vereador está na Presidência dos Trabalhos desta sessão
  const isPresident = isPresidingOfficer(councillor, presidingPresidentName);
  const requires23 = item.quorumRequired === 'maioria_qualificada_2_3' || item.votingType === 'maioria_qualificada';

  if (isPresident) {
    // Caso 1: Exigência regimental expressa de quórum de 2/3 da Casa
    if (requires23) {
      const indVote = item.individualVotes?.find(v => v.councillorId === councillor.id);
      if (indVote) return indVote.vote;
      if (item.result === 'aprovado') return 'sim';
      if (item.result === 'rejeitado') return 'nao';
      return 'sim';
    }

    // Caso 2: Voto de Desempate (Minerva)
    const nonPresFavors = (item.votesInFavor || []).filter(name => !isPresidingOfficerName(name, presidingPresidentName));
    const nonPresAgainst = (item.votesAgainst || []).filter(name => !isPresidingOfficerName(name, presidingPresidentName));
    const isTie = nonPresFavors.length > 0 && nonPresFavors.length === nonPresAgainst.length;

    const indVote = item.individualVotes?.find(v => v.councillorId === councillor.id);
    if (isTie && indVote) {
      return indVote.vote;
    }

    // REGRA GERAL ABSOLUTA: O Presidente em exercício NÃO VOTA em votações regulares/ordinárias
    return 'nao_vota';
  }

  // 3. Registro individual explícito para vereadores que NÃO estão presidindo
  if (item.individualVotes && item.individualVotes.length > 0) {
    const directMatch = item.individualVotes.find(v => v.councillorId === councillor.id);
    if (directMatch) return directMatch.vote;

    // Fallback por nome parlamentar ou completo
    const parlNameNorm = normalizeName(councillor.parliamentaryName);
    const fullNameNorm = normalizeName(councillor.fullName);
    const nameMatch = item.individualVotes.find(v => {
      const vNorm = normalizeName(v.councillorName);
      return (parlNameNorm && vNorm.includes(parlNameNorm)) || (fullNameNorm && vNorm.includes(fullNameNorm));
    });
    if (nameMatch) return nameMatch.vote;
  }

  // 4. Listas nominais explícitas (votesInFavor, votesAgainst, abstentions)
  const parlNorm = normalizeName(councillor.parliamentaryName);
  const fullNorm = normalizeName(councillor.fullName);

  const isInList = (list?: string[]) => {
    if (!list || list.length === 0) return false;
    return list.some(entry => {
      const entryNorm = normalizeName(entry);
      return (parlNorm && (entryNorm.includes(parlNorm) || parlNorm.includes(entryNorm))) ||
             (fullNorm && (entryNorm.includes(fullNorm) || fullNorm.includes(entryNorm)));
    });
  };

  if (isInList(item.votesInFavor)) return 'sim';
  if (isInList(item.votesAgainst)) return 'nao';
  if (isInList(item.abstentions)) return 'abstencao';

  // 5. Se a matéria foi aprovada e o vereador não votou contra, registrar 'sim' padrão dos membros
  if (item.result === 'aprovado') {
    return 'sim';
  }

  if (item.result === 'rejeitado') {
    return 'nao';
  }

  return 'ausente';
}

/**
 * Calcula o sumário completo de votação de uma matéria da Ordem do Dia
 */
export function getItemVotingSummary(
  item: PlenaryAgendaItem,
  councillors: Councillor[],
  sessionAttendance?: Councillor[],
  presidingPresidentName?: string
): ItemVotingSummary {
  const requires23 = item.quorumRequired === 'maioria_qualificada_2_3' || item.votingType === 'maioria_qualificada';

  const votes: CouncillorVoteRecord[] = councillors.map(c => {
    const isPresident = isPresidingOfficer(c, presidingPresidentName);
    const vote = resolveCouncillorVote(item, c, sessionAttendance, presidingPresidentName);
    const ind = item.individualVotes?.find(v => v.councillorId === c.id);

    let regimentalNote: string | undefined;
    if (isPresident) {
      if (vote === 'nao_vota') {
        regimentalNote = 'Presidente da Sessão (Não vota regimentalmente)';
      } else if (requires23) {
        regimentalNote = 'Presidente - Voto proferido por exigência de Quórum de 2/3';
      } else if (vote === 'sim' || vote === 'nao') {
        regimentalNote = 'Presidente - Voto de Desempate (Minerva)';
      }
    }

    return {
      councillorId: c.id,
      parliamentaryName: formatAbbreviatedName(c.parliamentaryName || c.fullName),
      fullName: c.fullName,
      party: c.party || 'S/P',
      role: formatAbbreviatedRole(c.role || 'Vereador', c.parliamentaryName || c.fullName),
      vote,
      isPresidingPresident: isPresident,
      regimentalNote,
      votedAt: ind?.votedAt,
      authMethod: ind?.authMethod
    };
  });

  const simCount = votes.filter(v => v.vote === 'sim').length;
  const naoCount = votes.filter(v => v.vote === 'nao').length;
  const absCount = votes.filter(v => v.vote === 'abstencao').length;
  const naoVotaCount = votes.filter(v => v.vote === 'nao_vota').length;
  const ausenteCount = votes.filter(v => v.vote === 'ausente').length;
  const totalPresent = councillors.length - ausenteCount;

  const presRecord = votes.find(v => v.isPresidingPresident);
  const presidentVoted = presRecord ? presRecord.vote !== 'nao_vota' && presRecord.vote !== 'ausente' : false;
  const presidentVoteReason = presRecord?.regimentalNote;

  let resultLabel = 'PENDENTE / EM DISCUSSÃO';
  if (item.result === 'aprovado') resultLabel = 'APROVADO';
  if (item.result === 'rejeitado') resultLabel = 'REJEITADO';
  if (item.result === 'pedido_vista') resultLabel = 'PEDIDO DE VISTA';
  if (item.result === 'retirado') resultLabel = 'RETIRADO';

  let votingTypeLabel = 'Votação Simbólica';
  if (item.votingType === 'unanimidade') votingTypeLabel = 'Unanimidade dos Presentes';
  else if (item.votingType === 'maioria_simples') votingTypeLabel = 'Maioria Simples';
  else if (item.votingType === 'maioria_qualificada') votingTypeLabel = 'Maioria Qualificada de 2/3 (8 votos)';
  else if (item.votingType === 'nominal') votingTypeLabel = 'Votação Nominal';

  let quorumLabel = 'Maioria Simples';
  if (item.quorumRequired === 'maioria_qualificada_2_3') quorumLabel = 'Maioria Qualificada (2/3 da Casa - 8 votos)';
  else if (item.quorumRequired === 'maioria_absoluta') quorumLabel = 'Maioria Absoluta (6 votos)';
  else if (item.quorumRequired === 'unanimidade') quorumLabel = 'Unanimidade de Votos';

  return {
    simCount,
    naoCount,
    absCount,
    naoVotaCount,
    ausenteCount,
    totalPresent,
    totalCouncillors: councillors.length,
    result: item.result,
    resultLabel,
    votingTypeLabel,
    quorumLabel,
    presidentVoted,
    presidentVoteReason,
    votes
  };
}

/**
 * Monta o texto oficial do Relatório Individual de Votação
 */
export function generateIndividualVotingReportText(
  session: PlenarySession,
  item: PlenaryAgendaItem,
  councillors: Councillor[]
): string {
  const info = session.sessionInfo;
  const presidingPresidentName = getPresidingPresidentName(info);
  const summary = getItemVotingSummary(item, councillors, session.councillorsAttendance, presidingPresidentName);
  const formattedDate = formatBrazilianDate(info.date);

  let out = `ESTADO DE GOIÁS\n`;
  out += `${info.chamberName.toUpperCase()}\n`;
  out += `SISTEMA LEGISLATIVO MUNICIPAL - RELATÓRIO INDIVIDUAL DE VOTAÇÃO NOMINAL\n\n`;
  out += `================================================================================\n`;
  out += `DADOS DA SESSÃO PLENÁRIA\n`;
  out += `Sessão: ${info.sessionNumber} ${info.sessionType.toUpperCase()} - ${info.legislature}\n`;
  out += `Data: ${formattedDate} | Horário de Abertura: ${info.startTime} | Local: ${info.location}\n`;
  out += `Presidente dos Trabalhos: ${presidingPresidentName ? `${presidingPresidentName} (Presidência em exercício)` : info.presidentName}\n`;
  if (info.substitutedVicePresidentName) {
    out += `Vice-Presidente: ${info.substitutedVicePresidentName} (em substituição regimental)\n`;
  }
  out += `1º Secretário: ${info.substitutedSecretaryName ? `${info.substitutedSecretaryName} (ad hoc)` : info.secretaryName}\n`;
  out += `================================================================================\n\n`;

  out += `DADOS DA PROPOSIÇÃO LEGISLATIVA\n`;
  out += `Matéria: ${item.type} nº ${item.number}\n`;
  out += `Autor: ${item.author}\n`;
  out += `Ementa: ${item.summary.replace(/\n+/g, ' ')}\n`;
  out += `Quórum Regimental Requerido: ${summary.quorumLabel}\n`;
  out += `Fase Deliberativa: ${item.stage ? item.stage.replace(/_/g, ' ').toUpperCase() : 'DISCUSSÃO E VOTAÇÃO ÚNICA'}\n\n`;

  out += `RESULTADO DA DELIBERAÇÃO PLENÁRIA: [ ${summary.resultLabel} ]\n`;
  out += `Modalidade de Votação: ${summary.votingTypeLabel}\n\n`;

  out += `PLACAR CONSOLIDADO:\n`;
  out += `  - Total de Vereadores da Edilidade: ${summary.totalCouncillors}\n`;
  out += `  - Vereadores Presentes no Plenário: ${summary.totalPresent}\n`;
  out += `  - Votos a Favor (SIM): ${summary.simCount}\n`;
  out += `  - Votos Contrários (NÃO): ${summary.naoCount}\n`;
  out += `  - Abstenções: ${summary.absCount}\n`;
  if (summary.naoVotaCount > 0) {
    out += `  - Presidente dos Trabalhos (Não Vota Regimentalmente): ${summary.naoVotaCount}\n`;
  }
  out += `  - Ausências Registradas: ${summary.ausenteCount}\n`;
  if (summary.presidentVoted && summary.presidentVoteReason) {
    out += `  * Presidência: ${summary.presidentVoteReason}\n`;
  } else {
    out += `  * Regimento Interno: O Presidente da Mesa não vota, exceto em empate (voto de desempate), quórum de 2/3 ou escrutínio secreto.\n`;
  }
  out += `\n`;

  out += `POSIÇÃO NOMINAL DOS VOTOS DOS VEREADORES:\n`;
  out += `--------------------------------------------------------------------------------\n`;
  out += `Nº  | NOME PARLAMENTAR                   | PARTIDO | CARGO         | VOTO NOMINAL\n`;
  out += `--------------------------------------------------------------------------------\n`;

  summary.votes.forEach((v, idx) => {
    const num = (idx + 1).toString().padStart(2, '0');
    const name = v.parliamentaryName.padEnd(34, ' ').substring(0, 34);
    const party = v.party.padEnd(7, ' ').substring(0, 7);
    const role = v.role.padEnd(13, ' ').substring(0, 13);
    let voteStr = v.vote.toUpperCase().padEnd(12, ' ');
    if (v.vote === 'nao_vota') {
      voteStr = 'NÃO VOTA (PRESIDENTE)';
    } else if (v.isPresidingPresident && v.vote !== 'ausente') {
      voteStr = `${v.vote.toUpperCase()} (PRES.)`;
    }
    out += `${num} | ${name} | ${party} | ${role} | ${voteStr}\n`;
  });

  out += `--------------------------------------------------------------------------------\n\n`;
  out += `Itapuranga - GO, ${formattedDate}.\n\n\n`;
  const presSignName = presidingPresidentName || info.presidentName;
  const secSignName = info.substitutedSecretaryName || info.secretaryName;
  out += `_________________________________________          _________________________________________\n`;
  out += `${presSignName.padEnd(41, ' ')}          ${secSignName}\n`;
  out += `${(info.substitutedPresidentName ? 'Presidente em exercício' : 'Presidente da Câmara Municipal').padEnd(41, ' ')}          ${info.substitutedSecretaryName ? 'Secretário ad hoc' : '1º Secretário da Mesa Diretora'}\n`;

  return out;
}

/**
 * Monta o texto oficial do Relatório Geral de Todas as Votações da Sessão
 */
export function generateGeneralSessionVotingReportText(
  session: PlenarySession,
  councillors: Councillor[]
): string {
  const info = session.sessionInfo;
  const items = session.agendaItems || [];
  const presidingPresidentName = getPresidingPresidentName(info);
  const formattedDate = formatBrazilianDate(info.date);

  let out = `ESTADO DE GOIÁS\n`;
  out += `${info.chamberName.toUpperCase()}\n`;
  out += `RELATÓRIO GERAL DE VOTAÇÕES NOMINAIS DA SESSÃO PLENÁRIA\n\n`;
  out += `================================================================================\n`;
  out += `IDENTIFICAÇÃO REGIMENTAL DA SESSÃO\n`;
  out += `${info.sessionNumber.toUpperCase()} SESSÃO ${info.sessionType.toUpperCase()} - ${info.legislature}\n`;
  out += `Data de Realização: ${formattedDate} | Horário: ${info.startTime} às ${info.endTime || '21:30'}\n`;
  out += `Mesa Diretora: Presidência: ${presidingPresidentName ? `${presidingPresidentName} (em exercício)` : info.presidentName} | 1ª Secretaria: ${info.substitutedSecretaryName ? `${info.substitutedSecretaryName} (ad hoc)` : info.secretaryName}\n`;
  out += `================================================================================\n\n`;

  const totalItems = items.length;
  const approvedCount = items.filter(i => i.result === 'aprovado').length;
  const rejectedCount = items.filter(i => i.result === 'rejeitado').length;
  const pendingCount = items.filter(i => i.result !== 'aprovado' && i.result !== 'rejeitado').length;

  out += `RESUMO EXECUTIVO DAS DELIBERAÇÕES DA ORDEM DO DIA:\n`;
  out += `  - Total de Matérias Apreciadas: ${totalItems}\n`;
  out += `  - Matérias Aprovadas: ${approvedCount}\n`;
  out += `  - Matérias Rejeitadas: ${rejectedCount}\n`;
  out += `  - Matérias Pendentes / Em Trâmite: ${pendingCount}\n\n`;

  out += `================================================================================\n`;
  out += `DETALHAMENTO NOMINAL DE CADA MATÉRIA DELIBERADA NA ORDEM DO DIA\n`;
  out += `================================================================================\n\n`;

  if (items.length === 0) {
    out += `Nenhuma matéria constante na Ordem do Dia para deliberação nesta Sessão.\n\n`;
  } else {
    items.forEach((item, idx) => {
      const summary = getItemVotingSummary(item, councillors, session.councillorsAttendance, presidingPresidentName);
      out += `--------------------------------------------------------------------------------\n`;
      out += `ITEM #${idx + 1}: ${item.type.toUpperCase()} Nº ${item.number}\n`;
      out += `Autor: ${item.author}\n`;
      out += `Ementa: ${item.summary.replace(/\n+/g, ' ')}\n`;
      out += `Quórum: ${summary.quorumLabel} | Fase: ${item.stage ? item.stage.replace(/_/g, ' ') : 'Discussão Única'}\n`;
      out += `Resultado Oficial: ${summary.resultLabel} (${summary.votingTypeLabel})\n`;
      out += `Placar: SIM: ${summary.simCount} | NÃO: ${summary.naoCount} | ABSTENÇÕES: ${summary.absCount}${summary.naoVotaCount > 0 ? ` | NÃO VOTA (PRES.): ${summary.naoVotaCount}` : ''} | AUSENTES: ${summary.ausenteCount}\n`;
      if (summary.presidentVoted && summary.presidentVoteReason) {
        out += `Nota: ${summary.presidentVoteReason}\n`;
      } else {
        out += `Nota: O Presidente da Sessão não vota regimentalmente nesta matéria (Art. Regimento Interno).\n`;
      }
      out += `\nVotação Nominal dos Parlamentares:\n`;
      summary.votes.forEach(v => {
        let voteStr = v.vote.toUpperCase();
        if (v.vote === 'nao_vota') {
          voteStr = 'NÃO VOTA (PRESIDENTE - ART. REGIMENTAL)';
        } else if (v.isPresidingPresident && v.vote !== 'ausente') {
          voteStr = `${v.vote.toUpperCase()} (PRESIDENTE)`;
        }
        out += `  - ${v.parliamentaryName.padEnd(30, ' ')} (${v.party}): ${voteStr}\n`;
      });
      out += `\n`;
    });
  }

  return out;
}

/**
 * ============================================================================
 * EXPORTAÇÃO VETORIAL DIRETA DE QUADROS DE VOTAÇÃO EM PDF (INDIVIDUAL E EM MASSA)
 * ============================================================================
 */

const PAGE_WIDTH = 210;
const PAGE_HEIGHT = 297;
const MARGIN_X = 14;
const CONTENT_WIDTH = PAGE_WIDTH - (MARGIN_X * 2); // 182mm

/**
 * Desenha o cabeçalho institucional oficial no PDF
 */
function drawOfficialHeader(
  pdf: jsPDF,
  chamberName: string,
  docTitle: string = 'SISTEMA ELETRÔNICO DE VOTAÇÃO PLENÁRIA — QUADRO DE VOTAÇÃO NOMINAL'
): void {
  // Brasão Oficial da Câmara
  try {
    const logoData = getSystemLogoDataUrl();
    const imgFormat = logoData.startsWith('data:image/jpeg') ? 'JPEG' : 'PNG';
    pdf.addImage(logoData, imgFormat, MARGIN_X, 8, 20, 20);
  } catch (e) {
    console.warn('Erro ao inserir logotipo no PDF:', e);
  }

  // Títulos do Cabeçalho
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(13);
  pdf.setTextColor(15, 23, 42); // slate-900
  pdf.text(chamberName.toUpperCase(), MARGIN_X + 24, 15);

  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(8.5);
  pdf.setTextColor(71, 85, 105); // slate-600
  pdf.text('ESTADO DE GOIÁS — PODER LEGISLATIVO', MARGIN_X + 24, 20);

  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(8);
  pdf.setTextColor(0, 91, 142); // azul institucional itapuranga
  pdf.text(docTitle, MARGIN_X + 24, 25);

  // Linha divisória superior
  pdf.setDrawColor(15, 23, 42);
  pdf.setLineWidth(0.6);
  pdf.line(MARGIN_X, 31, MARGIN_X + CONTENT_WIDTH, 31);
}

/**
 * Desenha a faixa azul oficial de rodapé institucional da Câmara de Itapuranga
 */
function drawOfficialFooter(
  pdf: jsPDF,
  pageNum: number,
  totalPages: number
): void {
  const footerY = 274;
  const footerHeight = 18;

  pdf.setFillColor(0, 91, 142); // azul itapuranga #005b8e
  pdf.rect(0, footerY, PAGE_WIDTH, footerHeight, 'F');

  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(7);
  pdf.setTextColor(255, 255, 255);
  pdf.text(
    'Câmara Municipal de Itapuranga - CNPJ: 26.867.267/0001-74 - Av. Dr. Olavo Bilac Marinho, nº 901 - Centro - Itapuranga - Goiás',
    PAGE_WIDTH / 2,
    footerY + 5,
    { align: 'center' }
  );

  pdf.setFont('helvetica', 'normal');
  pdf.text(
    'CEP 76.680-000 - Fone/Fax: (62) 3355-1404 - E-mail: camaradevereadoresdeitapuranga@hotmail.com',
    PAGE_WIDTH / 2,
    footerY + 9,
    { align: 'center' }
  );

  pdf.setFont('helvetica', 'bold');
  pdf.text(
    `Site Oficial: www.camaraitapuranga.go.gov.br • Deliberação Plenária Oficial • Página ${pageNum} de ${totalPages}`,
    PAGE_WIDTH / 2,
    footerY + 13.5,
    { align: 'center' }
  );
}

/**
 * Desenha uma página completa contendo o QUADRO OFICIAL DE VOTAÇÃO NOMINAL de uma matéria
 */
function drawVotingBoardPage(
  pdf: jsPDF,
  session: PlenarySession,
  item: PlenaryAgendaItem,
  councillors: Councillor[],
  chamberName: string,
  pageNum: number,
  totalPages: number
): void {
  const info = session.sessionInfo;
  const presidingPresidentName = getPresidingPresidentName(info);
  const formattedDate = formatBrazilianDate(info.date);
  const summary = getItemVotingSummary(item, councillors, session.councillorsAttendance, presidingPresidentName);

  // 1. Cabeçalho Oficial
  drawOfficialHeader(pdf, chamberName, 'QUADRO OFICIAL DE VOTAÇÃO NOMINAL — ORDEM DO DIA');

  // 2. Box com Dados da Sessão Plenária
  pdf.setFillColor(248, 250, 252); // slate-50
  pdf.setDrawColor(203, 213, 225); // slate-300
  pdf.setLineWidth(0.3);
  pdf.roundedRect(MARGIN_X, 34, CONTENT_WIDTH, 14, 2, 2, 'FD');

  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(8.5);
  pdf.setTextColor(15, 23, 42);
  pdf.text(
    `Sessão: ${info.sessionNumber}ª ${info.sessionType.toUpperCase()} — ${info.legislature}`,
    MARGIN_X + 4,
    39
  );
  pdf.setFont('helvetica', 'normal');
  pdf.setTextColor(71, 85, 105);
  pdf.text(`Data: ${formattedDate} | Início: ${info.startTime}h`, MARGIN_X + 115, 39);

  pdf.text(
    `Presidente dos Trabalhos: ${presidingPresidentName ? `${presidingPresidentName} (em exercício)` : info.presidentName}`,
    MARGIN_X + 4,
    44.5
  );
  pdf.text(
    `1º Secretário: ${info.substitutedSecretaryName ? `${info.substitutedSecretaryName} (ad hoc)` : info.secretaryName}`,
    MARGIN_X + 115,
    44.5
  );

  // 3. Box da Proposição Legislativa em Apreciação
  const propY = 51;
  const propHeight = 31;
  pdf.setFillColor(241, 245, 249); // slate-100
  pdf.setDrawColor(148, 163, 184); // slate-400
  pdf.roundedRect(MARGIN_X, propY, CONTENT_WIDTH, propHeight, 2, 2, 'FD');

  // Identificação da Matéria
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(10.5);
  pdf.setTextColor(15, 23, 42);
  pdf.text(`MATÉRIA: ${item.type.toUpperCase()} Nº ${item.number}`, MARGIN_X + 4, propY + 6);

  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(8);
  pdf.setTextColor(51, 65, 85);
  pdf.text(`Autor: ${item.author || 'Mesa Diretora'}`, MARGIN_X + 4, propY + 11);

  // Ementa com quebra de linha
  pdf.setFont('helvetica', 'italic');
  pdf.setFontSize(7.5);
  pdf.setTextColor(71, 85, 105);
  const cleanSummary = (item.summary || '').replace(/\s+/g, ' ').trim();
  const splitSummary = pdf.splitTextToSize(`Ementa: "${cleanSummary}"`, 118);
  const visibleSummary = splitSummary.slice(0, 3); // max 3 linhas
  pdf.text(visibleSummary, MARGIN_X + 4, propY + 16);

  // Metadados regimentais (fase e quórum)
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(7.5);
  pdf.setTextColor(30, 41, 59);
  const stageLabel = item.stage ? item.stage.replace(/_/g, ' ').toUpperCase() : 'DISCUSSÃO E VOTAÇÃO ÚNICA';
  pdf.text(`Fase: ${stageLabel}  •  Quórum: ${summary.quorumLabel}`, MARGIN_X + 4, propY + 28);

  // Badge de Resultado Proclamado (Lado Direito do Box)
  const badgeX = MARGIN_X + 125;
  const badgeY = propY + 4;
  const badgeWidth = 53;
  const badgeHeight = 23;

  if (summary.result === 'aprovado') {
    pdf.setFillColor(220, 252, 231); // emerald-100
    pdf.setDrawColor(134, 239, 172); // emerald-300
    pdf.setTextColor(22, 101, 52); // emerald-800
  } else if (summary.result === 'rejeitado') {
    pdf.setFillColor(254, 226, 226); // red-100
    pdf.setDrawColor(252, 165, 165); // red-300
    pdf.setTextColor(153, 27, 27); // red-800
  } else {
    pdf.setFillColor(254, 243, 199); // amber-100
    pdf.setDrawColor(253, 230, 138); // amber-300
    pdf.setTextColor(146, 64, 14); // amber-800
  }

  pdf.roundedRect(badgeX, badgeY, badgeWidth, badgeHeight, 2, 2, 'FD');
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(11);
  pdf.text(summary.resultLabel, badgeX + (badgeWidth / 2), badgeY + 8, { align: 'center' });

  pdf.setFontSize(7.5);
  pdf.text(
    `SIM: ${summary.simCount}  •  NÃO: ${summary.naoCount}  •  ABS: ${summary.absCount}`,
    badgeX + (badgeWidth / 2),
    badgeY + 14,
    { align: 'center' }
  );

  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(6.8);
  pdf.text(
    `${summary.totalPresent} presentes de ${summary.totalCouncillors} vereadores`,
    badgeX + (badgeWidth / 2),
    badgeY + 19,
    { align: 'center' }
  );

  // 4. Tabela Oficial do Quadro de Votação Nominal
  const tableY = 85;
  const headerHeight = 6.5;

  // Cabeçalho da Tabela
  pdf.setFillColor(15, 23, 42); // slate-900
  pdf.rect(MARGIN_X, tableY, CONTENT_WIDTH, headerHeight, 'F');

  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(8);
  pdf.setTextColor(255, 255, 255);
  pdf.text('Nº', MARGIN_X + 3, tableY + 4.5);
  pdf.text('PARLAMENTAR (NOME PARLAMENTAR / CIVIL)', MARGIN_X + 14, tableY + 4.5);
  pdf.text('PARTIDO', MARGIN_X + 96, tableY + 4.5);
  pdf.text('CARGO NA SESSÃO', MARGIN_X + 118, tableY + 4.5);
  pdf.text('VOTO NOMINAL', MARGIN_X + 154, tableY + 4.5);

  // Linhas dos 11 Vereadores
  const rowHeight = 6.4;
  let curRowY = tableY + headerHeight;

  summary.votes.forEach((v, idx) => {
    // Alternância de cor
    if (idx % 2 === 0) {
      pdf.setFillColor(255, 255, 255);
    } else {
      pdf.setFillColor(248, 250, 252);
    }
    pdf.setDrawColor(226, 232, 240);
    pdf.setLineWidth(0.2);
    pdf.rect(MARGIN_X, curRowY, CONTENT_WIDTH, rowHeight, 'FD');

    // Nº de Ordem
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(7.5);
    pdf.setTextColor(100, 116, 139);
    pdf.text((idx + 1).toString().padStart(2, '0'), MARGIN_X + 3, curRowY + 4.4);

    // Nome Parlamentar e Civil
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(7.8);
    pdf.setTextColor(15, 23, 42);
    pdf.text(v.parliamentaryName, MARGIN_X + 14, curRowY + 4.4);

    // Partido
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(7.5);
    pdf.setTextColor(51, 65, 85);
    pdf.text(v.party || '-', MARGIN_X + 96, curRowY + 4.4);

    // Cargo na Sessão
    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(7.3);
    pdf.setTextColor(71, 85, 105);
    const roleText = v.isPresidingPresident ? 'Presidência dos Trabalhos' : v.role;
    pdf.text(roleText, MARGIN_X + 118, curRowY + 4.4);

    // Posição do Voto
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(8);

    if (v.vote === 'sim') {
      pdf.setTextColor(21, 128, 61); // emerald-700
      pdf.text('SIM (A FAVOR)', MARGIN_X + 154, curRowY + 4.4);
    } else if (v.vote === 'nao') {
      pdf.setTextColor(185, 28, 28); // red-700
      pdf.text('NÃO (CONTRA)', MARGIN_X + 154, curRowY + 4.4);
    } else if (v.vote === 'abstencao') {
      pdf.setTextColor(180, 83, 9); // amber-700
      pdf.text('ABSTENÇÃO', MARGIN_X + 154, curRowY + 4.4);
    } else if (v.vote === 'nao_vota') {
      pdf.setTextColor(126, 34, 206); // purple-700
      pdf.text('NÃO VOTA (PRES.)', MARGIN_X + 154, curRowY + 4.4);
    } else {
      pdf.setTextColor(100, 116, 139); // slate-500
      pdf.setFont('helvetica', 'italic');
      pdf.text('AUSENTE', MARGIN_X + 154, curRowY + 4.4);
    }

    curRowY += rowHeight;
  });

  // 5. Box do Placar Consolidado e Regras Regimentais
  const tallyY = curRowY + 3;
  const tallyHeight = 16;
  pdf.setFillColor(248, 250, 252);
  pdf.setDrawColor(203, 213, 225);
  pdf.roundedRect(MARGIN_X, tallyY, CONTENT_WIDTH, tallyHeight, 2, 2, 'FD');

  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(8.2);

  // Placar formatado em linha
  pdf.setTextColor(21, 128, 61);
  pdf.text(`SIM: ${summary.simCount}`, MARGIN_X + 6, tallyY + 6);

  pdf.setTextColor(185, 28, 28);
  pdf.text(`NÃO: ${summary.naoCount}`, MARGIN_X + 34, tallyY + 6);

  pdf.setTextColor(180, 83, 9);
  pdf.text(`ABSTENÇÕES: ${summary.absCount}`, MARGIN_X + 64, tallyY + 6);

  pdf.setTextColor(126, 34, 206);
  pdf.text(`PRESIDÊNCIA (NÃO VOTA): ${summary.naoVotaCount}`, MARGIN_X + 106, tallyY + 6);

  pdf.setTextColor(100, 116, 139);
  pdf.text(`AUSENTES: ${summary.ausenteCount}`, MARGIN_X + 158, tallyY + 6);

  // Linha explicativa regimental
  pdf.setFont('helvetica', 'italic');
  pdf.setFontSize(7);
  pdf.setTextColor(71, 85, 105);
  const noteText = summary.presidentVoteReason 
    ? `* Nota Regimental da Presidência: ${summary.presidentVoteReason}`
    : '* Regimento Interno: O Presidente da Mesa Diretora não vota regimentalmente, salvo em empate (Minerva), quórum de 2/3 ou votação secreta.';
  pdf.text(noteText, MARGIN_X + 6, tallyY + 12);

  // 6. Bloco de Assinaturas Formais
  const signY = tallyY + tallyHeight + 12;
  pdf.setDrawColor(30, 41, 59);
  pdf.setLineWidth(0.4);

  // Linha da Presidência
  pdf.line(MARGIN_X + 10, signY, MARGIN_X + 78, signY);
  // Linha da Secretaria
  pdf.line(MARGIN_X + 104, signY, MARGIN_X + 172, signY);

  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(8);
  pdf.setTextColor(15, 23, 42);

  const presSignName = presidingPresidentName || info.presidentName;
  const secSignName = info.substitutedSecretaryName || info.secretaryName;

  pdf.text(presSignName, MARGIN_X + 44, signY + 4.5, { align: 'center' });
  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(7);
  pdf.setTextColor(71, 85, 105);
  pdf.text(
    info.substitutedPresidentName ? 'Presidente dos Trabalhos (em exercício)' : 'Presidente da Câmara Municipal',
    MARGIN_X + 44,
    signY + 8.5,
    { align: 'center' }
  );

  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(8);
  pdf.setTextColor(15, 23, 42);
  pdf.text(secSignName, MARGIN_X + 138, signY + 4.5, { align: 'center' });
  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(7);
  pdf.setTextColor(71, 85, 105);
  pdf.text(
    info.substitutedSecretaryName ? 'Secretário ad hoc' : '1º Secretário da Mesa Diretora',
    MARGIN_X + 138,
    signY + 8.5,
    { align: 'center' }
  );

  // 7. Rodapé Azul Oficial
  drawOfficialFooter(pdf, pageNum, totalPages);
}

/**
 * Desenha a primeira página do Caderno de Votação em Lote (Resumo Executivo da Ordem do Dia)
 */
function drawSessionSummaryPage(
  pdf: jsPDF,
  session: PlenarySession,
  councillors: Councillor[],
  itemsToReport: PlenaryAgendaItem[],
  chamberName: string,
  pageNum: number,
  totalPages: number
): void {
  const info = session.sessionInfo;
  const presidingPresidentName = getPresidingPresidentName(info);
  const formattedDate = formatBrazilianDate(info.date);

  // 1. Cabeçalho Oficial
  drawOfficialHeader(pdf, chamberName, 'RELATÓRIO CONSOLIDADO DAS VOTAÇÕES DA ORDEM DO DIA (EM LOTE)');

  // 2. Box de Identificação da Sessão
  pdf.setFillColor(248, 250, 252);
  pdf.setDrawColor(203, 213, 225);
  pdf.setLineWidth(0.3);
  pdf.roundedRect(MARGIN_X, 34, CONTENT_WIDTH, 14, 2, 2, 'FD');

  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(8.5);
  pdf.setTextColor(15, 23, 42);
  pdf.text(
    `Sessão: ${info.sessionNumber}ª ${info.sessionType.toUpperCase()} — ${info.legislature}`,
    MARGIN_X + 4,
    39
  );
  pdf.setFont('helvetica', 'normal');
  pdf.setTextColor(71, 85, 105);
  pdf.text(`Data: ${formattedDate} | Início: ${info.startTime}h`, MARGIN_X + 115, 39);

  pdf.text(
    `Presidente dos Trabalhos: ${presidingPresidentName ? `${presidingPresidentName} (em exercício)` : info.presidentName}`,
    MARGIN_X + 4,
    44.5
  );
  pdf.text(
    `1º Secretário: ${info.substitutedSecretaryName ? `${info.substitutedSecretaryName} (ad hoc)` : info.secretaryName}`,
    MARGIN_X + 115,
    44.5
  );

  // 3. Resumo Estatístico em 4 Cards
  const total = itemsToReport.length;
  const approved = itemsToReport.filter(i => i.result === 'aprovado').length;
  const rejected = itemsToReport.filter(i => i.result === 'rejeitado').length;
  const presentCount = (session.councillorsAttendance || []).filter(c => c.status === 'presente').length;

  const cardY = 51;
  const cardWidth = (CONTENT_WIDTH - 9) / 4;
  const cardHeight = 15;

  // Card 1: Total
  pdf.setFillColor(241, 245, 249);
  pdf.roundedRect(MARGIN_X, cardY, cardWidth, cardHeight, 1.5, 1.5, 'F');
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(6.8);
  pdf.setTextColor(100, 116, 139);
  pdf.text('TOTAL MATÉRIAS', MARGIN_X + (cardWidth / 2), cardY + 5, { align: 'center' });
  pdf.setFontSize(11);
  pdf.setTextColor(15, 23, 42);
  pdf.text(total.toString(), MARGIN_X + (cardWidth / 2), cardY + 12, { align: 'center' });

  // Card 2: Aprovadas
  const card2X = MARGIN_X + cardWidth + 3;
  pdf.setFillColor(220, 252, 231);
  pdf.roundedRect(card2X, cardY, cardWidth, cardHeight, 1.5, 1.5, 'F');
  pdf.setFontSize(6.8);
  pdf.setTextColor(22, 101, 52);
  pdf.text('APROVADAS', card2X + (cardWidth / 2), cardY + 5, { align: 'center' });
  pdf.setFontSize(11);
  pdf.text(approved.toString(), card2X + (cardWidth / 2), cardY + 12, { align: 'center' });

  // Card 3: Rejeitadas
  const card3X = card2X + cardWidth + 3;
  pdf.setFillColor(254, 226, 226);
  pdf.roundedRect(card3X, cardY, cardWidth, cardHeight, 1.5, 1.5, 'F');
  pdf.setFontSize(6.8);
  pdf.setTextColor(153, 27, 27);
  pdf.text('REJEITADAS', card3X + (cardWidth / 2), cardY + 5, { align: 'center' });
  pdf.setFontSize(11);
  pdf.text(rejected.toString(), card3X + (cardWidth / 2), cardY + 12, { align: 'center' });

  // Card 4: Quórum de Presença
  const card4X = card3X + cardWidth + 3;
  pdf.setFillColor(238, 242, 255);
  pdf.roundedRect(card4X, cardY, cardWidth, cardHeight, 1.5, 1.5, 'F');
  pdf.setFontSize(6.8);
  pdf.setTextColor(67, 56, 202);
  pdf.text('PRESENÇA PLENÁRIA', card4X + (cardWidth / 2), cardY + 5, { align: 'center' });
  pdf.setFontSize(10.5);
  pdf.text(`${presentCount} / ${councillors.length}`, card4X + (cardWidth / 2), cardY + 12, { align: 'center' });

  // 4. Tabela Resumo das Matérias da Pauta
  const tableY = 70;
  pdf.setFillColor(15, 23, 42);
  pdf.rect(MARGIN_X, tableY, CONTENT_WIDTH, 6.5, 'F');

  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(7.8);
  pdf.setTextColor(255, 255, 255);
  pdf.text('ITEM', MARGIN_X + 3, tableY + 4.5);
  pdf.text('MATÉRIA / PROPOSIÇÃO', MARGIN_X + 16, tableY + 4.5);
  pdf.text('AUTOR', MARGIN_X + 80, tableY + 4.5);
  pdf.text('QUÓRUM', MARGIN_X + 118, tableY + 4.5);
  pdf.text('PLACAR', MARGIN_X + 144, tableY + 4.5);
  pdf.text('RESULTADO', MARGIN_X + 165, tableY + 4.5);

  let curY = tableY + 6.5;
  const rowHeight = 7.5;

  itemsToReport.forEach((it, idx) => {
    if (idx % 2 === 0) pdf.setFillColor(255, 255, 255);
    else pdf.setFillColor(248, 250, 252);
    pdf.setDrawColor(226, 232, 240);
    pdf.rect(MARGIN_X, curY, CONTENT_WIDTH, rowHeight, 'FD');

    const itSummary = getItemVotingSummary(it, councillors, session.councillorsAttendance, presidingPresidentName);

    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(7.5);
    pdf.setTextColor(100, 116, 139);
    pdf.text(`#${idx + 1}`, MARGIN_X + 3, curY + 4.8);

    pdf.setTextColor(15, 23, 42);
    pdf.text(`${it.type} nº ${it.number}`, MARGIN_X + 16, curY + 4.8);

    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(7);
    pdf.setTextColor(71, 85, 105);
    pdf.text((it.author || 'Mesa').substring(0, 22), MARGIN_X + 80, curY + 4.8);
    pdf.text((itSummary.quorumLabel).substring(0, 18), MARGIN_X + 118, curY + 4.8);

    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(7.2);
    pdf.setTextColor(30, 41, 59);
    pdf.text(`${itSummary.simCount}S / ${itSummary.naoCount}N`, MARGIN_X + 144, curY + 4.8);

    if (itSummary.result === 'aprovado') {
      pdf.setTextColor(21, 128, 61);
      pdf.text('APROVADO', MARGIN_X + 165, curY + 4.8);
    } else if (itSummary.result === 'rejeitado') {
      pdf.setTextColor(185, 28, 28);
      pdf.text('REJEITADO', MARGIN_X + 165, curY + 4.8);
    } else {
      pdf.setTextColor(180, 83, 9);
      pdf.text('PENDENTE', MARGIN_X + 165, curY + 4.8);
    }

    curY += rowHeight;
  });

  // Nota de Apresentação dos Quadros Detalhados
  const noteBoxY = curY + 5;
  pdf.setFillColor(240, 249, 255);
  pdf.setDrawColor(186, 230, 253);
  pdf.roundedRect(MARGIN_X, noteBoxY, CONTENT_WIDTH, 14, 2, 2, 'FD');

  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(8);
  pdf.setTextColor(3, 105, 161);
  pdf.text('CADERNO OFICIAL DE QUADROS DE VOTAÇÃO NOMINAL EM MASSA', MARGIN_X + 4, noteBoxY + 5);

  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(7.5);
  pdf.setTextColor(12, 74, 110);
  pdf.text(
    'As páginas subsequentes apresentam os Quadros Oficiais de Votação Nominal individualizados de cada matéria votada nesta sessão, com detalhamento voto a voto de todos os parlamentares.',
    MARGIN_X + 4,
    noteBoxY + 10
  );

  // Assinaturas
  const signY = noteBoxY + 28;
  pdf.setDrawColor(30, 41, 59);
  pdf.setLineWidth(0.4);
  pdf.line(MARGIN_X + 10, signY, MARGIN_X + 78, signY);
  pdf.line(MARGIN_X + 104, signY, MARGIN_X + 172, signY);

  const presSignName = presidingPresidentName || info.presidentName;
  const secSignName = info.substitutedSecretaryName || info.secretaryName;

  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(8);
  pdf.setTextColor(15, 23, 42);
  pdf.text(presSignName, MARGIN_X + 44, signY + 4.5, { align: 'center' });
  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(7);
  pdf.setTextColor(71, 85, 105);
  pdf.text(
    info.substitutedPresidentName ? 'Presidente dos Trabalhos (em exercício)' : 'Presidente da Câmara Municipal',
    MARGIN_X + 44,
    signY + 8.5,
    { align: 'center' }
  );

  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(8);
  pdf.setTextColor(15, 23, 42);
  pdf.text(secSignName, MARGIN_X + 138, signY + 4.5, { align: 'center' });
  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(7);
  pdf.setTextColor(71, 85, 105);
  pdf.text(
    info.substitutedSecretaryName ? 'Secretário ad hoc' : '1º Secretário da Mesa Diretora',
    MARGIN_X + 138,
    signY + 8.5,
    { align: 'center' }
  );

  // Rodapé Oficial
  drawOfficialFooter(pdf, pageNum, totalPages);
}

/**
 * Exporta o Quadro de Votação Nominal INDIVIDUAL de uma matéria em formato PDF A4 Oficial
 */
export function exportIndividualVotingBoardPdf(
  session: PlenarySession,
  item: PlenaryAgendaItem,
  councillors: Councillor[],
  chamberName: string = 'CÂMARA MUNICIPAL DE ITAPURANGA'
): void {
  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  // Desenha a página única do quadro de votação
  drawVotingBoardPage(pdf, session, item, councillors, chamberName, 1, 1);

  // Nome do arquivo padronizado
  const sessionNum = (session.sessionInfo.sessionNumber || 'Sessao').replace(/[^0-9a-zA-Z]/g, '_');
  const itemType = (item.type || 'Materia').replace(/[^0-9a-zA-Z]/g, '_');
  const itemNum = (item.number || '00').replace(/[^0-9a-zA-Z]/g, '_');
  const dateStr = (session.sessionInfo.date || '').replace(/[^0-9]/g, '_');
  const filename = `Quadro_Votacao_${itemType}_${itemNum}_Sessao_${sessionNum}_${dateStr}.pdf`;

  pdf.save(filename);
}

/**
 * Exporta em MASSA / LOTE os Quadros de Votação Nominais de todas as matérias discutidas
 * e votadas na Ordem do Dia da Sessão em formato PDF A4 Oficial
 */
export function exportBatchVotingBoardPdf(
  session: PlenarySession,
  councillors: Councillor[],
  options?: {
    onlyVoted?: boolean;
    chamberName?: string;
  }
): { success: boolean; count: number; filename: string } {
  const onlyVoted = options?.onlyVoted ?? false;
  const chamberName = options?.chamberName || 'CÂMARA MUNICIPAL DE ITAPURANGA';
  const allItems = session.agendaItems || [];

  // Filtra matérias: se onlyVoted for true, apenas as concluídas ou com resultado definido
  let itemsToExport = onlyVoted
    ? allItems.filter(i => i.result === 'aprovado' || i.result === 'rejeitado' || i.votingStatus === 'concluida')
    : allItems;

  // Fallback: se nenhuma foi votada ainda, exporta todas da pauta
  if (itemsToExport.length === 0) {
    itemsToExport = allItems;
  }

  if (itemsToExport.length === 0) {
    throw new Error('Não há matérias na Ordem do Dia desta sessão para exportação.');
  }

  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  // Total de páginas = 1 página de Resumo Geral + 1 página por matéria
  const totalPages = 1 + itemsToExport.length;

  // Página 1: Resumo Geral Consolidado da Sessão
  drawSessionSummaryPage(pdf, session, councillors, itemsToExport, chamberName, 1, totalPages);

  // Páginas 2 a N: Quadro de Votação Nominal Oficial de cada matéria
  itemsToExport.forEach((item, index) => {
    pdf.addPage();
    drawVotingBoardPage(pdf, session, item, councillors, chamberName, index + 2, totalPages);
  });

  // Nome do arquivo oficial de exportação em massa
  const sessionNum = (session.sessionInfo.sessionNumber || 'Sessao').replace(/[^0-9a-zA-Z]/g, '_');
  const dateStr = (session.sessionInfo.date || '').replace(/[^0-9]/g, '_');
  const filename = `Quadros_de_Votacao_Massa_Sessao_${sessionNum}_${dateStr}.pdf`;

  pdf.save(filename);

  return {
    success: true,
    count: itemsToExport.length,
    filename
  };
}

/**
 * Retorna exclusivamente os projetos votados na sessão (ou todos da pauta se nenhum foi votado ainda)
 */
export function getVotedAgendaItems(session: PlenarySession): PlenaryAgendaItem[] {
  const allItems = session.agendaItems || [];
  const voted = allItems.filter(i => 
    i.result === 'aprovado' || 
    i.result === 'rejeitado' || 
    i.votingStatus === 'concluida' ||
    (i.individualVotes && i.individualVotes.length > 0) ||
    (i.votesInFavor && i.votesInFavor.length > 0)
  );
  return voted.length > 0 ? voted : allItems;
}

/**
 * Exporta o MAPA GERAL CONSOLIDADO DE VOTAÇÃO (Matriz de Votação de Todos os Vereadores x Todos os Projetos Votados)
 * em formato A4 Paisagem (Landscape) Oficial
 */
export function exportConsolidatedVotingMatrixPdf(
  session: PlenarySession,
  councillors: Councillor[],
  chamberName: string = 'CÂMARA MUNICIPAL DE ITAPURANGA'
): { success: boolean; count: number; filename: string } {
  const votedItems = getVotedAgendaItems(session);
  const info = session.sessionInfo;
  const presidingPresidentName = getPresidingPresidentName(info);
  const formattedDate = formatBrazilianDate(info.date);
  const presentAttendanceCount = (session.councillorsAttendance || []).filter(c => c.status === 'presente').length;

  const pdf = new jsPDF({
    orientation: 'landscape',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = 297;
  const marginX = 12;
  const contentWidth = pageWidth - (marginX * 2); // 273mm

  // 1. Logotipo Oficial e Cabeçalho Institucional
  try {
    const logoData = getSystemLogoDataUrl();
    const imgFormat = logoData.startsWith('data:image/jpeg') ? 'JPEG' : 'PNG';
    pdf.addImage(logoData, imgFormat, marginX, 6, 18, 18);
  } catch (e) {
    console.warn('Erro ao inserir logotipo no PDF:', e);
  }

  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(12.5);
  pdf.setTextColor(15, 23, 42); // slate-900
  pdf.text(chamberName.toUpperCase(), marginX + 22, 12);

  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(8);
  pdf.setTextColor(71, 85, 105); // slate-600
  pdf.text('ESTADO DE GOIÁS — PODER LEGISLATIVO', marginX + 22, 16.5);

  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(8);
  pdf.setTextColor(0, 91, 142); // azul itapuranga
  pdf.text('MAPA GERAL DE VOTAÇÃO NOMINAL — TODOS OS PROJETOS VOTADOS NA SESSÃO', marginX + 22, 21);

  // Linha divisória superior
  pdf.setDrawColor(15, 23, 42);
  pdf.setLineWidth(0.5);
  pdf.line(marginX, 26, marginX + contentWidth, 26);

  // 2. Box de Identificação da Sessão Plenária
  pdf.setFillColor(248, 250, 252);
  pdf.setDrawColor(203, 213, 225);
  pdf.setLineWidth(0.3);
  pdf.roundedRect(marginX, 28, contentWidth, 12, 1.5, 1.5, 'FD');

  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(8);
  pdf.setTextColor(15, 23, 42);
  pdf.text(`Sessão: ${info.sessionNumber}ª ${info.sessionType.toUpperCase()} — ${info.legislature}`, marginX + 4, 33);

  pdf.setFont('helvetica', 'normal');
  pdf.setTextColor(71, 85, 105);
  pdf.text(`Data: ${formattedDate} | Início: ${info.startTime}h`, marginX + 105, 33);
  pdf.text(`Presença Plenária: ${presentAttendanceCount} / ${councillors.length} vereadores`, marginX + 185, 33);

  pdf.text(
    `Presidente dos Trabalhos: ${presidingPresidentName ? `${presidingPresidentName} (em exercício)` : info.presidentName}`,
    marginX + 4,
    37.5
  );
  pdf.text(
    `1º Secretário: ${info.substitutedSecretaryName ? `${info.substitutedSecretaryName} (ad hoc)` : info.secretaryName}`,
    marginX + 105,
    37.5
  );
  pdf.setFont('helvetica', 'bold');
  pdf.setTextColor(0, 91, 142);
  pdf.text(`Total de Projetos Votados: ${votedItems.length}`, marginX + 185, 37.5);

  // 3. Tabela Matriz: Vereadores (Linhas) x Projetos Votados (Colunas)
  const tableY = 42;
  const colOrderWidth = 8;
  const colNameWidth = 52;
  const colPartyWidth = 16;
  const fixedWidth = colOrderWidth + colNameWidth + colPartyWidth; // 76mm
  const remainingWidth = contentWidth - fixedWidth; // 197mm

  const numProjects = votedItems.length;
  // Largura máxima por coluna de projeto
  const colProjWidth = Math.min(38, Math.max(22, remainingWidth / numProjects));

  // Cabeçalho da Matriz
  const headerHeight = 9.5;
  pdf.setFillColor(15, 23, 42); // slate-900
  pdf.rect(marginX, tableY, contentWidth, headerHeight, 'F');

  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(7.5);
  pdf.setTextColor(255, 255, 255);
  pdf.text('Nº', marginX + 2, tableY + 6);
  pdf.text('VEREADOR(A) / NOME CIVIL', marginX + colOrderWidth + 2, tableY + 6);
  pdf.text('PART.', marginX + colOrderWidth + colNameWidth + 2, tableY + 6);

  // Colunas de cada projeto no cabeçalho
  votedItems.forEach((it, pIdx) => {
    const projX = marginX + fixedWidth + (pIdx * colProjWidth);
    const shortTitle = `${it.type.substring(0, 3)}. ${it.number}`;
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(7.2);
    pdf.setTextColor(255, 255, 255);
    pdf.text(shortTitle, projX + (colProjWidth / 2), tableY + 4.2, { align: 'center' });

    // Badge de resultado do projeto no cabeçalho
    pdf.setFontSize(6.2);
    if (it.result === 'aprovado') {
      pdf.setTextColor(134, 239, 172); // emerald-300
      pdf.text('APROVADO', projX + (colProjWidth / 2), tableY + 7.8, { align: 'center' });
    } else if (it.result === 'rejeitado') {
      pdf.setTextColor(252, 165, 165); // red-300
      pdf.text('REJEITADO', projX + (colProjWidth / 2), tableY + 7.8, { align: 'center' });
    } else {
      pdf.setTextColor(253, 230, 138); // amber-300
      pdf.text('EM VOTAÇÃO', projX + (colProjWidth / 2), tableY + 7.8, { align: 'center' });
    }
  });

  // Linhas dos 11 Vereadores
  const rowHeight = 6.2;
  let curY = tableY + headerHeight;

  councillors.forEach((c, cIdx) => {
    if (cIdx % 2 === 0) pdf.setFillColor(255, 255, 255);
    else pdf.setFillColor(248, 250, 252);
    pdf.setDrawColor(226, 232, 240);
    pdf.setLineWidth(0.2);
    pdf.rect(marginX, curY, contentWidth, rowHeight, 'FD');

    // Nº de Ordem
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(7);
    pdf.setTextColor(100, 116, 139);
    pdf.text((cIdx + 1).toString().padStart(2, '0'), marginX + 2, curY + 4.3);

    // Nome Parlamentar
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(7.2);
    pdf.setTextColor(15, 23, 42);
    const abbrevName = formatAbbreviatedName(c.parliamentaryName || c.fullName);
    pdf.text(abbrevName, marginX + colOrderWidth + 2, curY + 4.3);

    // Partido
    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(7);
    pdf.setTextColor(71, 85, 105);
    pdf.text(c.party || '-', marginX + colOrderWidth + colNameWidth + 2, curY + 4.3);

    // Célula de Voto de Cada Projeto
    votedItems.forEach((it, pIdx) => {
      const projX = marginX + fixedWidth + (pIdx * colProjWidth);
      const vote = resolveCouncillorVote(it, c, session.councillorsAttendance, presidingPresidentName);

      pdf.setFont('helvetica', 'bold');
      pdf.setFontSize(7.2);

      if (vote === 'sim') {
        pdf.setTextColor(21, 128, 61); // emerald-700
        pdf.text('SIM', projX + (colProjWidth / 2), curY + 4.3, { align: 'center' });
      } else if (vote === 'nao') {
        pdf.setTextColor(185, 28, 28); // red-700
        pdf.text('NÃO', projX + (colProjWidth / 2), curY + 4.3, { align: 'center' });
      } else if (vote === 'abstencao') {
        pdf.setTextColor(180, 83, 9); // amber-700
        pdf.text('ABST.', projX + (colProjWidth / 2), curY + 4.3, { align: 'center' });
      } else if (vote === 'nao_vota') {
        pdf.setTextColor(126, 34, 206); // purple-700
        pdf.setFontSize(6.5);
        pdf.text('N/VOTA', projX + (colProjWidth / 2), curY + 4.3, { align: 'center' });
      } else {
        pdf.setTextColor(100, 116, 139); // slate-500
        pdf.setFont('helvetica', 'italic');
        pdf.text('AUS.', projX + (colProjWidth / 2), curY + 4.3, { align: 'center' });
      }
    });

    curY += rowHeight;
  });

  // Linhas Finais de Totais / Placar Consolidado por Projeto
  // Linha 1: Total Votos SIM
  pdf.setFillColor(236, 253, 245); // emerald-50
  pdf.rect(marginX, curY, contentWidth, 5.2, 'F');
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(6.8);
  pdf.setTextColor(21, 128, 61);
  pdf.text('TOTAL DE VOTOS A FAVOR (SIM):', marginX + colOrderWidth + 2, curY + 3.8);

  votedItems.forEach((it, pIdx) => {
    const projX = marginX + fixedWidth + (pIdx * colProjWidth);
    const itSum = getItemVotingSummary(it, councillors, session.councillorsAttendance, presidingPresidentName);
    pdf.text(itSum.simCount.toString(), projX + (colProjWidth / 2), curY + 3.8, { align: 'center' });
  });
  curY += 5.2;

  // Linha 2: Total Votos NÃO
  pdf.setFillColor(254, 242, 242); // red-50
  pdf.rect(marginX, curY, contentWidth, 5.2, 'F');
  pdf.setTextColor(185, 28, 28);
  pdf.text('TOTAL DE VOTOS CONTRA (NÃO):', marginX + colOrderWidth + 2, curY + 3.8);

  votedItems.forEach((it, pIdx) => {
    const projX = marginX + fixedWidth + (pIdx * colProjWidth);
    const itSum = getItemVotingSummary(it, councillors, session.councillorsAttendance, presidingPresidentName);
    pdf.text(itSum.naoCount.toString(), projX + (colProjWidth / 2), curY + 3.8, { align: 'center' });
  });
  curY += 5.2;

  // Linha 3: Total Abstenções e Não Vota
  pdf.setFillColor(255, 251, 235); // amber-50
  pdf.rect(marginX, curY, contentWidth, 5.2, 'F');
  pdf.setTextColor(180, 83, 9);
  pdf.text('ABSTENÇÕES / NÃO VOTA (PRES.):', marginX + colOrderWidth + 2, curY + 3.8);

  votedItems.forEach((it, pIdx) => {
    const projX = marginX + fixedWidth + (pIdx * colProjWidth);
    const itSum = getItemVotingSummary(it, councillors, session.councillorsAttendance, presidingPresidentName);
    pdf.text(`${itSum.absCount} / ${itSum.naoVotaCount}`, projX + (colProjWidth / 2), curY + 3.8, { align: 'center' });
  });
  curY += 5.2;

  // Linha 4: Proclamação Oficial do Resultado
  pdf.setFillColor(241, 245, 249); // slate-100
  pdf.rect(marginX, curY, contentWidth, 6, 'F');
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(7.2);
  pdf.setTextColor(15, 23, 42);
  pdf.text('RESULTADO OFICIAL PROCLAMADO:', marginX + colOrderWidth + 2, curY + 4.2);

  votedItems.forEach((it, pIdx) => {
    const projX = marginX + fixedWidth + (pIdx * colProjWidth);
    const itSum = getItemVotingSummary(it, councillors, session.councillorsAttendance, presidingPresidentName);
    if (itSum.result === 'aprovado') {
      pdf.setTextColor(21, 128, 61);
      pdf.text('APROVADO', projX + (colProjWidth / 2), curY + 4.2, { align: 'center' });
    } else if (itSum.result === 'rejeitado') {
      pdf.setTextColor(185, 28, 28);
      pdf.text('REJEITADO', projX + (colProjWidth / 2), curY + 4.2, { align: 'center' });
    } else {
      pdf.setTextColor(180, 83, 9);
      pdf.text('PENDENTE', projX + (colProjWidth / 2), curY + 4.2, { align: 'center' });
    }
  });
  curY += 6;

  // 4. Bloco de Assinaturas Formais
  const signY = curY + 10;
  pdf.setDrawColor(30, 41, 59);
  pdf.setLineWidth(0.4);

  // Presidência
  pdf.line(marginX + 35, signY, marginX + 115, signY);
  // Secretaria
  pdf.line(marginX + 155, signY, marginX + 235, signY);

  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(7.8);
  pdf.setTextColor(15, 23, 42);

  const presSignName = presidingPresidentName || info.presidentName;
  const secSignName = info.substitutedSecretaryName || info.secretaryName;

  pdf.text(presSignName, marginX + 75, signY + 4, { align: 'center' });
  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(6.8);
  pdf.setTextColor(71, 85, 105);
  pdf.text(
    info.substitutedPresidentName ? 'Presidente dos Trabalhos (em exercício)' : 'Presidente da Câmara Municipal',
    marginX + 75,
    signY + 7.5,
    { align: 'center' }
  );

  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(7.8);
  pdf.setTextColor(15, 23, 42);
  pdf.text(secSignName, marginX + 195, signY + 4, { align: 'center' });
  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(6.8);
  pdf.setTextColor(71, 85, 105);
  pdf.text(
    info.substitutedSecretaryName ? 'Secretário ad hoc' : '1º Secretário da Mesa Diretora',
    marginX + 195,
    signY + 7.5,
    { align: 'center' }
  );

  // 5. Rodapé Azul Oficial Paisagem
  const footerY = 194;
  const footerHeight = 16;
  pdf.setFillColor(0, 91, 142);
  pdf.rect(0, footerY, pageWidth, footerHeight, 'F');

  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(6.8);
  pdf.setTextColor(255, 255, 255);
  pdf.text(
    'Câmara Municipal de Itapuranga - CNPJ: 26.867.267/0001-74 - Av. Dr. Olavo Bilac Marinho, nº 901 - Centro - Itapuranga - Goiás',
    pageWidth / 2,
    footerY + 4.5,
    { align: 'center' }
  );

  pdf.setFont('helvetica', 'normal');
  pdf.text(
    'CEP 76.680-000 - Fone/Fax: (62) 3355-1404 - E-mail: camaradevereadoresdeitapuranga@hotmail.com - Site: www.camaraitapuranga.go.gov.br',
    pageWidth / 2,
    footerY + 8.5,
    { align: 'center' }
  );

  pdf.setFont('helvetica', 'bold');
  pdf.text(
    `Quadro Geral de Deliberações Plenárias • Mapa Oficial Consolidado de Votação Nominal • Página 1 de 1`,
    pageWidth / 2,
    footerY + 12.5,
    { align: 'center' }
  );

  // Nome do arquivo
  const sessionNum = (session.sessionInfo.sessionNumber || 'Sessao').replace(/[^0-9a-zA-Z]/g, '_');
  const dateStr = (session.sessionInfo.date || '').replace(/[^0-9]/g, '_');
  const filename = `Mapa_Geral_Votacoes_Projetos_Votados_Sessao_${sessionNum}_${dateStr}.pdf`;

  pdf.save(filename);

  return {
    success: true,
    count: votedItems.length,
    filename
  };
}

/**
 * Função unificada principal para exportar o quadro de votação de todos os projetos votados
 * Oferece suporte a:
 * - 'caderno_completo': Dossiê com o Quadro de Votação individual de cada matéria votada
 * - 'mapa_matriz': Mapa Geral Consolidado em tabela matriz (todos os vereadores x projetos votados)
 */
export function exportAllVotedProjectsVotingBoardPdf(
  session: PlenarySession,
  councillors: Councillor[],
  options?: {
    format?: 'caderno_completo' | 'mapa_matriz';
    chamberName?: string;
  }
): { success: boolean; count: number; filename: string } {
  const format = options?.format || 'caderno_completo';
  if (format === 'mapa_matriz') {
    return exportConsolidatedVotingMatrixPdf(session, councillors, options?.chamberName);
  }
  return exportBatchVotingBoardPdf(session, councillors, { onlyVoted: true, chamberName: options?.chamberName });
}

/**
 * Interface que representa uma matéria votada no Cubo de Votação (agregada de qualquer sessão)
 */
export interface CrossSessionVotedItem {
  id: string;
  item: PlenaryAgendaItem;
  session: PlenarySession;
  sessionId: string;
  sessionNumber: string;
  sessionType: string;
  sessionDate: string;
  presidingPresidentName: string;
  secretaryName: string;
  councillorsAttendance: Councillor[];
  summary: ReturnType<typeof getItemVotingSummary>;
}

/**
 * Extrai todas as matérias votadas em uma lista de sessões plenárias
 */
export function getCrossSessionVotedItems(
  sessions: PlenarySession[],
  defaultCouncillors: Councillor[] = []
): CrossSessionVotedItem[] {
  const result: CrossSessionVotedItem[] = [];

  sessions.forEach(session => {
    const presidingPresidentName = getPresidingPresidentName(session.sessionInfo);
    const sessionCouncillors = (session.councillorsAttendance && session.councillorsAttendance.length > 0)
      ? session.councillorsAttendance
      : defaultCouncillors;

    const voted = getVotedAgendaItems(session);

    voted.forEach(item => {
      const summary = getItemVotingSummary(item, defaultCouncillors, sessionCouncillors, presidingPresidentName);
      result.push({
        id: `${session.id}_${item.id}`,
        item,
        session,
        sessionId: session.id,
        sessionNumber: session.sessionInfo.sessionNumber || 'S/N',
        sessionType: session.sessionInfo.sessionType || 'Ordinária',
        sessionDate: session.sessionInfo.date || '',
        presidingPresidentName,
        secretaryName: session.sessionInfo.secretaryName || 'Divino Teixeira de Rezende',
        councillorsAttendance: sessionCouncillors,
        summary
      });
    });
  });

  return result;
}

/**
 * Exporta em PDF o Caderno Consolidado de Todas as Matérias Votadas no Cubo de Votação (Multi-Sessões)
 * Cada matéria votada de qualquer sessão gera sua página oficial própria A4 Retrato com Brasão e Tabela Nominal.
 */
export function exportMultiSessionVotingBoardPdf(
  items: CrossSessionVotedItem[],
  options?: {
    chamberName?: string;
    customTitle?: string;
  }
): { success: boolean; count: number; filename: string } {
  if (!items || items.length === 0) {
    throw new Error('Nenhuma matéria votada para exportação no Caderno Geral.');
  }

  const chamberName = options?.chamberName || 'Câmara Municipal de Itapuranga';
  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const totalPages = items.length;

  items.forEach((entry, idx) => {
    if (idx > 0) {
      pdf.addPage();
    }
    drawVotingBoardPage(
      pdf,
      entry.session,
      entry.item,
      entry.councillorsAttendance,
      chamberName,
      idx + 1,
      totalPages
    );
  });

  const timestamp = new Date().toISOString().slice(0, 10).replace(/-/g, '_');
  const filename = `Caderno_Geral_Quadros_Votacao_Todas_Sessoes_${timestamp}.pdf`;
  pdf.save(filename);

  return {
    success: true,
    count: items.length,
    filename
  };
}

/**
 * Exporta em PDF o Mapa Geral Consolidado (Matriz Paisagem) de matérias multi-sessões
 */
export function exportMultiSessionVotingMatrixPdf(
  items: CrossSessionVotedItem[],
  councillors: Councillor[],
  options?: {
    chamberName?: string;
    matrixTitle?: string;
  }
): { success: boolean; count: number; filename: string } {
  if (!items || items.length === 0) {
    throw new Error('Nenhuma matéria votada para gerar o mapa de votação.');
  }

  const chamberName = options?.chamberName || 'Câmara Municipal de Itapuranga';
  const pdf = new jsPDF({
    orientation: 'landscape',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = 297;
  const pageHeight = 210;
  const marginX = 12;
  const contentWidth = pageWidth - (marginX * 2); // 273mm

  // Itens limitados por página da matriz (máximo 7 colunas por página para legibilidade)
  const itemsPerPage = 7;
  const totalMatrixPages = Math.ceil(items.length / itemsPerPage);

  for (let pageIdx = 0; pageIdx < totalMatrixPages; pageIdx++) {
    if (pageIdx > 0) pdf.addPage();

    const pageItems = items.slice(pageIdx * itemsPerPage, (pageIdx + 1) * itemsPerPage);

    // 1. Cabeçalho Oficial Paisagem
    pdf.setFillColor(255, 255, 255);
    pdf.rect(0, 0, pageWidth, pageHeight, 'F');

    const logoDataUrl = getSystemLogoDataUrl();
    if (logoDataUrl) {
      try {
        pdf.addImage(logoDataUrl, 'PNG', marginX, 8, 18, 18);
      } catch (err) {
        console.warn('Erro ao inserir logo no mapa multi-sessões:', err);
      }
    }

    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(11);
    pdf.setTextColor(15, 23, 42);
    pdf.text(chamberName.toUpperCase(), marginX + 22, 13);

    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(7.5);
    pdf.setTextColor(100, 116, 139);
    pdf.text('ESTADO DE GOIÁS — PODER LEGISLATIVO — PALÁCIO HUGO COELHO', marginX + 22, 17.5);

    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(8.5);
    pdf.setTextColor(0, 91, 142);
    pdf.text(
      `MAPA GERAL CONSOLIDADO DE VOTAÇÕES NOMINAIS (CUBO DE TODAS AS SESSÕES) • PÁG ${pageIdx + 1}/${totalMatrixPages}`,
      marginX + 22,
      22.5
    );

    pdf.setDrawColor(0, 91, 142);
    pdf.setLineWidth(0.7);
    pdf.line(marginX, 28, marginX + contentWidth, 28);

    // 2. Tabela Matriz
    const tableY = 32;
    const headerHeight = 10;
    const colOrderWidth = 9;
    const colNameWidth = 50;
    const colPartyWidth = 16;
    const fixedWidth = colOrderWidth + colNameWidth + colPartyWidth; // 75mm
    const remainingWidth = contentWidth - fixedWidth; // 198mm
    const colProjWidth = remainingWidth / pageItems.length;

    // Cabeçalho da Tabela
    pdf.setFillColor(15, 23, 42);
    pdf.rect(marginX, tableY, contentWidth, headerHeight, 'F');

    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(7);
    pdf.setTextColor(255, 255, 255);
    pdf.text('Nº', marginX + 2, tableY + 6);
    pdf.text('VEREADOR(A) / NOME CIVIL', marginX + colOrderWidth + 2, tableY + 6);
    pdf.text('PART.', marginX + colOrderWidth + colNameWidth + 2, tableY + 6);

    // Colunas de cada matéria
    pageItems.forEach((entry, pIdx) => {
      const projX = marginX + fixedWidth + (pIdx * colProjWidth);
      const shortTitle = `${entry.item.type.substring(0, 3)}. ${entry.item.number} (${entry.sessionNumber}ª)`;
      pdf.setFont('helvetica', 'bold');
      pdf.setFontSize(6.8);
      pdf.setTextColor(255, 255, 255);
      pdf.text(shortTitle, projX + (colProjWidth / 2), tableY + 4.2, { align: 'center' });

      pdf.setFontSize(6);
      if (entry.item.result === 'aprovado') {
        pdf.setTextColor(134, 239, 172); // emerald-300
        pdf.text('APROVADO', projX + (colProjWidth / 2), tableY + 7.8, { align: 'center' });
      } else if (entry.item.result === 'rejeitado') {
        pdf.setTextColor(252, 165, 165); // red-300
        pdf.text('REJEITADO', projX + (colProjWidth / 2), tableY + 7.8, { align: 'center' });
      } else {
        pdf.setTextColor(253, 230, 138); // amber-300
        pdf.text('CONCLUÍDO', projX + (colProjWidth / 2), tableY + 7.8, { align: 'center' });
      }
    });

    // Linhas dos 11 Vereadores
    const rowHeight = 6.2;
    let curY = tableY + headerHeight;

    councillors.forEach((c, cIdx) => {
      if (cIdx % 2 === 0) pdf.setFillColor(255, 255, 255);
      else pdf.setFillColor(248, 250, 252);
      pdf.setDrawColor(226, 232, 240);
      pdf.setLineWidth(0.2);
      pdf.rect(marginX, curY, contentWidth, rowHeight, 'FD');

      pdf.setFont('helvetica', 'bold');
      pdf.setFontSize(6.8);
      pdf.setTextColor(100, 116, 139);
      pdf.text((cIdx + 1).toString().padStart(2, '0'), marginX + 2, curY + 4.3);

      pdf.setFont('helvetica', 'bold');
      pdf.setFontSize(7.2);
      pdf.setTextColor(15, 23, 42);
      const abbrevName = formatAbbreviatedName(c.parliamentaryName || c.fullName);
      pdf.text(abbrevName, marginX + colOrderWidth + 2, curY + 4.3);

      pdf.setFont('helvetica', 'normal');
      pdf.setFontSize(7);
      pdf.setTextColor(71, 85, 105);
      pdf.text(c.party || '-', marginX + colOrderWidth + colNameWidth + 2, curY + 4.3);

      pageItems.forEach((entry, pIdx) => {
        const projX = marginX + fixedWidth + (pIdx * colProjWidth);
        const vote = resolveCouncillorVote(
          entry.item,
          c,
          entry.session.councillorsAttendance,
          entry.presidingPresidentName
        );

        pdf.setFont('helvetica', 'bold');
        pdf.setFontSize(7.2);

        if (vote === 'sim') {
          pdf.setTextColor(21, 128, 61);
          pdf.text('SIM', projX + (colProjWidth / 2), curY + 4.3, { align: 'center' });
        } else if (vote === 'nao') {
          pdf.setTextColor(185, 28, 28);
          pdf.text('NÃO', projX + (colProjWidth / 2), curY + 4.3, { align: 'center' });
        } else if (vote === 'abstencao') {
          pdf.setTextColor(180, 83, 9);
          pdf.text('ABST', projX + (colProjWidth / 2), curY + 4.3, { align: 'center' });
        } else if (vote === 'nao_vota') {
          pdf.setTextColor(126, 34, 206);
          pdf.text('N/VOTA', projX + (colProjWidth / 2), curY + 4.3, { align: 'center' });
        } else {
          pdf.setTextColor(148, 163, 184);
          pdf.setFont('helvetica', 'normal');
          pdf.text('AUS', projX + (colProjWidth / 2), curY + 4.3, { align: 'center' });
        }
      });

      curY += rowHeight;
    });

    // Linhas de Totais (SIM, NÃO, ABST)
    const totalsY = curY + 2;
    const totalRowHeight = 5;

    // Linha SIM
    pdf.setFillColor(240, 253, 244);
    pdf.rect(marginX, totalsY, contentWidth, totalRowHeight, 'FD');
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(6.8);
    pdf.setTextColor(21, 128, 61);
    pdf.text('TOTAL DE VOTOS SIM', marginX + colOrderWidth + 2, totalsY + 3.6);

    pageItems.forEach((entry, pIdx) => {
      const projX = marginX + fixedWidth + (pIdx * colProjWidth);
      pdf.text(entry.summary.simCount.toString(), projX + (colProjWidth / 2), totalsY + 3.6, { align: 'center' });
    });

    // Linha NÃO
    pdf.setFillColor(254, 242, 242);
    pdf.rect(marginX, totalsY + totalRowHeight, contentWidth, totalRowHeight, 'FD');
    pdf.setTextColor(185, 28, 28);
    pdf.text('TOTAL DE VOTOS NÃO', marginX + colOrderWidth + 2, totalsY + totalRowHeight + 3.6);

    pageItems.forEach((entry, pIdx) => {
      const projX = marginX + fixedWidth + (pIdx * colProjWidth);
      pdf.text(entry.summary.naoCount.toString(), projX + (colProjWidth / 2), totalsY + totalRowHeight + 3.6, { align: 'center' });
    });

    // Linha ABSTENÇÕES
    pdf.setFillColor(254, 243, 199);
    pdf.rect(marginX, totalsY + (totalRowHeight * 2), contentWidth, totalRowHeight, 'FD');
    pdf.setTextColor(180, 83, 9);
    pdf.text('ABSTENÇÕES / AUSÊNCIAS', marginX + colOrderWidth + 2, totalsY + (totalRowHeight * 2) + 3.6);

    pageItems.forEach((entry, pIdx) => {
      const projX = marginX + fixedWidth + (pIdx * colProjWidth);
      const absAndAus = entry.summary.absCount + entry.summary.ausenteCount;
      pdf.text(absAndAus.toString(), projX + (colProjWidth / 2), totalsY + (totalRowHeight * 2) + 3.6, { align: 'center' });
    });

    // Rodapé Azul Oficial
    const footerY = 194;
    const footerHeight = 16;
    pdf.setFillColor(0, 91, 142);
    pdf.rect(0, footerY, pageWidth, footerHeight, 'F');

    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(6.8);
    pdf.setTextColor(255, 255, 255);
    pdf.text(
      'Câmara Municipal de Itapuranga - CNPJ: 26.867.267/0001-74 - Av. Dr. Olavo Bilac Marinho, nº 901 - Centro - Itapuranga - Goiás',
      pageWidth / 2,
      footerY + 4.5,
      { align: 'center' }
    );

    pdf.setFont('helvetica', 'normal');
    pdf.text(
      'CEP 76.680-000 - Fone/Fax: (62) 3355-1404 - E-mail: camaradevereadoresdeitapuranga@hotmail.com - Site: www.camaraitapuranga.go.gov.br',
      pageWidth / 2,
      footerY + 8.5,
      { align: 'center' }
    );

    pdf.setFont('helvetica', 'bold');
    pdf.text(
      `Cubo Geral de Votações Plenárias • Mapa Matriz Consolidado de Todas as Sessões • Página ${pageIdx + 1} de ${totalMatrixPages}`,
      pageWidth / 2,
      footerY + 12.5,
      { align: 'center' }
    );
  }

  const timestamp = new Date().toISOString().slice(0, 10).replace(/-/g, '_');
  const filename = `Mapa_Geral_Matriz_Cubo_Votacoes_${timestamp}.pdf`;
  pdf.save(filename);

  return {
    success: true,
    count: items.length,
    filename
  };
}

