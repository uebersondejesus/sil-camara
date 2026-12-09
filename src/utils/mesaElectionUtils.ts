import { jsPDF } from 'jspdf';
import { Councillor, MesaElectionSession, MesaSlate, MesaSlateRole } from '../types';
import { getSystemLogoDataUrl } from './systemLogo';
import { formatBrazilianDate } from './votingReportUtils';

/**
 * Funções e Regras Regimentais da Câmara Municipal de Itapuranga (GO)
 * para Eleição da Mesa Diretora:
 *
 * 1. Cargos obrigatórios da Chapa:
 *    - Presidente
 *    - Vice-Presidente
 *    - Secretário
 *    - Suplente de Secretário
 *
 * 2. Condição de Elegibilidade de Presença:
 *    - Apenas vereadores com presença registrada na sessão podem integrar chapas e votar.
 *    - Vereadores ausentes (mesmo justificados) são inelegíveis e não votam.
 *
 * 3. Vedação Regimental à Recondução:
 *    - É proibida a recondução para o mesmo cargo da atual Mesa Diretora.
 *    - Membros titulares da Mesa atual não podem concorrer ao mesmo cargo que já ocupam.
 *
 * 4. Multi-chapas:
 *    - Os vereadores presentes podem fazer parte de mais de uma chapa (em cargos permitidos).
 *
 * 5. Votação Aberta e Nominal:
 *    - Ordem alfabética estrita pelo nome dos vereadores presentes.
 */

export const MESA_ROLES: MesaSlateRole[] = [
  'Presidente',
  'Vice-Presidente',
  'Secretário',
  'Suplente de Secretário'
];

/**
 * Retorna o cargo ocupado pelo vereador na atual Mesa Diretora de Itapuranga
 */
export function getCurrentMesaRole(councillor: Councillor): MesaSlateRole | 'Vereador' | null {
  if (!councillor || !councillor.role) return null;
  const roleNorm = councillor.role.trim().toLowerCase();
  
  if (roleNorm === 'presidente') return 'Presidente';
  if (roleNorm.includes('vice-presidente') || roleNorm === 'vice presidente') return 'Vice-Presidente';
  if (roleNorm === '1º secretário' || roleNorm === 'secretário' || roleNorm === 'secretario') return 'Secretário';
  if (roleNorm === '2º secretário' || roleNorm === 'suplente de secretário' || roleNorm.includes('suplente')) return 'Suplente de Secretário';
  
  return 'Vereador';
}

/**
 * Validação regimental de elegibilidade de um vereador para determinado cargo na chapa
 */
export interface EligibilityCheckResult {
  eligible: boolean;
  reason?: string;
  isAbsent?: boolean;
  isReconductionForbidden?: boolean;
}

export function checkCouncillorEligibility(
  councillor: Councillor,
  targetRole: MesaSlateRole,
  isCouncillorPresent: boolean
): EligibilityCheckResult {
  // 1. Regra de Presença prévia estrita
  if (!isCouncillorPresent) {
    return {
      eligible: false,
      reason: 'Vereador Ausente na sessão. O Regimento Interno veda a composição de chapas por parlamentares ausentes.',
      isAbsent: true
    };
  }

  // 2. Regra de Proibição de Recondução para o mesmo cargo
  const currentRole = getCurrentMesaRole(councillor);
  if (currentRole === targetRole) {
    return {
      eligible: false,
      reason: `Vedação regimental à recondução: O vereador já ocupa o cargo de ${targetRole} na atual Mesa Diretora.`,
      isReconductionForbidden: true
    };
  }

  return {
    eligible: true
  };
}

/**
 * Ordena alfabeticamente os vereadores estritamente pelo NOME PRÓPRIO (fullName) de A a Z
 * conforme determinação regimental
 */
export function sortCouncillorsAlphabetically(councillors: Councillor[]): Councillor[] {
  return [...councillors].sort((a, b) => {
    const nameA = (a.fullName || a.parliamentaryName || '').trim().toLowerCase();
    const nameB = (b.fullName || b.parliamentaryName || '').trim().toLowerCase();
    return nameA.localeCompare(nameB, 'pt-BR');
  });
}

/**
 * Apuração de votos da eleição
 */
export interface ElectionTally {
  totalVoters: number;
  totalPresent: number;
  totalAbsent: number;
  votesCounted: number;
  quorumMinimum: number; // Maioria absoluta = 6
  hasQuorum: boolean;
  slateVotes: { slateId: string; slateName: string; slateNumber: number; count: number; percentage: number }[];
  blankVotes: number;
  abstentions: number;
  leadingSlateId?: string;
  isConclusive: boolean;
  tiedSlateIds?: string[];
}

export function computeElectionTally(
  election: MesaElectionSession,
  councillors: Councillor[]
): ElectionTally {
  const totalCouncillors = councillors.length || 11;
  const quorumMinimum = Math.floor(totalCouncillors / 2) + 1; // 6 para 11

  const attendanceMap = new Map<string, string>();
  election.councillorsAttendance.forEach(a => {
    attendanceMap.set(a.councillorId, a.status);
  });

  const presentCouncillors = councillors.filter(c => {
    const status = attendanceMap.get(c.id) || c.status;
    return status === 'presente';
  });

  const totalPresent = presentCouncillors.length;
  const totalAbsent = totalCouncillors - totalPresent;
  const hasQuorum = totalPresent >= quorumMinimum;

  // Contagem de votos
  const slateCounts: Record<string, number> = {};
  election.slates.forEach(s => {
    slateCounts[s.id] = 0;
  });

  let blankVotes = 0;
  let abstentions = 0;
  let validVotes = 0;

  election.votes.forEach(v => {
    if (v.vote === 'branco') {
      blankVotes++;
      validVotes++;
    } else if (v.vote === 'abstencao') {
      abstentions++;
      validVotes++;
    } else if (slateCounts[v.vote] !== undefined) {
      slateCounts[v.vote]++;
      validVotes++;
    }
  });

  const slateVotes = election.slates.map(s => {
    const count = slateCounts[s.id] || 0;
    const percentage = validVotes > 0 ? Math.round((count / validVotes) * 100) : 0;
    return {
      slateId: s.id,
      slateName: s.name,
      slateNumber: s.number,
      count,
      percentage
    };
  }).sort((a, b) => b.count - a.count);

  let leadingSlateId: string | undefined;
  let isConclusive = false;
  let tiedSlateIds: string[] | undefined;

  if (validVotes > 0 && slateVotes.length > 0) {
    const topCount = slateVotes[0].count;
    const tied = slateVotes.filter(s => s.count === topCount);

    if (tied.length === 1 && topCount > 0) {
      // Vencedor simples ou com maioria
      leadingSlateId = tied[0].slateId;
      isConclusive = validVotes >= totalPresent; // todos votaram
    } else if (tied.length > 1 && topCount > 0) {
      tiedSlateIds = tied.map(t => t.slateId);
      isConclusive = false;
    }
  }

  return {
    totalVoters: totalCouncillors,
    totalPresent,
    totalAbsent,
    votesCounted: validVotes,
    quorumMinimum,
    hasQuorum,
    slateVotes,
    blankVotes,
    abstentions,
    leadingSlateId,
    isConclusive,
    tiedSlateIds
  };
}

/**
 * Geração de Relatório Oficial / Termo de Eleição da Mesa Diretora em PDF (A4)
 */
export async function exportMesaElectionPdf(
  election: MesaElectionSession,
  councillors: Councillor[],
  chamberName: string = 'Câmara Municipal de Itapuranga'
) {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4'
  });

  const tally = computeElectionTally(election, councillors);
  const councillorMap = new Map(councillors.map(c => [c.id, c]));
  const sortedPresent = sortCouncillorsAlphabetically(
    councillors.filter(c => {
      const att = election.councillorsAttendance.find(a => a.councillorId === c.id);
      return (att ? att.status : c.status) === 'presente';
    })
  );

  const winningSlate = election.slates.find(s => s.id === (election.winnerSlateId || tally.leadingSlateId));

  // --- CABEÇALHO OFICIAL COM BRASÃO ---
  try {
    const logoUrl = getSystemLogoDataUrl();
    if (logoUrl) {
      doc.addImage(logoUrl, 'PNG', 15, 12, 22, 22);
    }
  } catch (e) {
    console.warn('Erro ao carregar logo no PDF:', e);
  }

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.setTextColor(15, 23, 42); // slate-900
  doc.text(chamberName.toUpperCase(), 42, 17);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(71, 85, 105); // slate-600
  doc.text('ESTADO DE GOIÁS — PODER LEGISLATIVO MUNICIPAL', 42, 22);
  doc.text('PLENÁRIO VEREADOR HUGO COELHO', 42, 26);
  doc.text(`Data da Sessão: ${formatBrazilianDate(election.sessionDate)} | ${election.biennio || '2º Biênio'}`, 42, 30);

  // Linha separadora
  doc.setDrawColor(203, 213, 225); // slate-300
  doc.setLineWidth(0.6);
  doc.line(15, 36, 195, 36);

  // --- TÍTULO DO TERMO ---
  let y = 44;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.setTextColor(30, 58, 138); // blue-900
  doc.text('TERMO OFICIAL DE ELEIÇÃO DA MESA DIRETORA', 105, y, { align: 'center' });

  y += 6;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(100, 116, 139);
  doc.text('PROCESSO DE RENOVAÇÃO REGIMENTAL DOS ÓRGÃOS DIRETIVOS', 105, y, { align: 'center' });

  // --- CERTIDÃO REGIMENTAL & QUÓRUM ---
  y += 8;
  doc.setFillColor(248, 250, 252); // slate-50
  doc.setDrawColor(226, 232, 240);
  doc.roundedRect(15, y, 180, 22, 2, 2, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(15, 23, 42);
  doc.text('CERTIDÃO DE INSTALAÇÃO & QUÓRUM REGIMENTAL:', 18, y + 6);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(51, 65, 85);
  doc.text(
    `Aos ${formatBrazilianDate(election.sessionDate)}, sob a presidência regimental e com a presença de ${tally.totalPresent} (de ${tally.totalVoters}) vereadores, ` +
    `verificou-se quórum legal (mínimo de ${tally.quorumMinimum} presentes), autorizando-se o início da votação nominal aberta para a composição da Mesa Diretora.`,
    18,
    y + 11,
    { maxWidth: 174 }
  );

  // --- CHAPAS HOMOLOGADAS ---
  y += 28;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(15, 23, 42);
  doc.text('1. CHAPAS REGISTRADAS E HOMOLOGADAS', 15, y);

  y += 4;
  election.slates.forEach((slate) => {
    const isWinner = winningSlate && winningSlate.id === slate.id;
    doc.setFillColor(isWinner ? 240 : 255, isWinner ? 253 : 255, isWinner ? 244 : 255); // emerald tint if winner
    doc.setDrawColor(isWinner ? 5 : 203, isWinner ? 150 : 213, isWinner ? 105 : 225);
    doc.roundedRect(15, y, 180, 24, 2, 2, 'FD');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.setTextColor(isWinner ? 5 : 30, isWinner ? 120 : 58, isWinner ? 85 : 138);
    doc.text(
      `CHAPA Nº ${slate.number}: ${slate.name.toUpperCase()} ${isWinner ? '★ [CHAPA PROCLAMADA ELEITA]' : ''}`,
      18,
      y + 5
    );

    const pres = councillorMap.get(slate.presidentId)?.parliamentaryName || 'Não definido';
    const vice = councillorMap.get(slate.vicePresidentId)?.parliamentaryName || 'Não definido';
    const sec = councillorMap.get(slate.secretaryId)?.parliamentaryName || 'Não definido';
    const sup = councillorMap.get(slate.substituteSecretaryId)?.parliamentaryName || 'Não definido';

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(51, 65, 85);
    doc.text(`• Presidente: ${pres}`, 18, y + 11);
    doc.text(`• Vice-Presidente: ${vice}`, 105, y + 11);
    doc.text(`• 1º Secretário: ${sec}`, 18, y + 17);
    doc.text(`• Suplente de Secretário: ${sup}`, 105, y + 17);

    y += 27;
  });

  // --- RESULTADO NOMINAL DA VOTAÇÃO ---
  y += 2;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(15, 23, 42);
  doc.text('2. VOTAÇÃO ABERTA NOMINAL (CHAMADA EM ORDEM ALFABÉTICA)', 15, y);

  y += 4;
  // Cabeçalho da tabela de votos
  doc.setFillColor(241, 245, 249);
  doc.setDrawColor(203, 213, 225);
  doc.rect(15, y, 180, 6, 'FD');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(71, 85, 105);
  doc.text('VEREADOR (NOME PRÓPRIO / ORDEM ALFABÉTICA)', 18, y + 4.2);
  doc.text('PARTIDO', 115, y + 4.2);
  doc.text('VOTO PROFERIDO', 145, y + 4.2);

  y += 6;
  const voteMap = new Map(election.votes.map(v => [v.councillorId, v.vote]));

  sortedPresent.forEach((c) => {
    const rawVote = voteMap.get(c.id);
    let voteLabel = 'Pendente';
    if (rawVote === 'branco') voteLabel = 'Voto em Branco';
    else if (rawVote === 'abstencao') voteLabel = 'Abstenção';
    else if (rawVote) {
      const st = election.slates.find(s => s.id === rawVote);
      voteLabel = st ? `Chapa ${st.number} (${st.name})` : 'Chapa';
    }

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.setTextColor(15, 23, 42);
    doc.text(c.fullName || c.parliamentaryName, 18, y + 3.8);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7);
    doc.setTextColor(100, 116, 139);
    doc.text(`(${c.parliamentaryName})`, 18, y + 7.2);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(51, 65, 85);
    doc.text(c.party, 115, y + 4.5);

    doc.setFont('helvetica', 'bold');
    doc.setTextColor(30, 58, 138);
    doc.text(voteLabel, 145, y + 4.5);

    doc.setDrawColor(241, 245, 249);
    doc.line(15, y + 8.5, 195, y + 8.5);
    y += 8.5;
  });

  // Ausentes regimentais
  const absentees = councillors.filter(c => !sortedPresent.some(p => p.id === c.id));
  if (absentees.length > 0) {
    absentees.forEach(a => {
      doc.setFont('helvetica', 'italic');
      doc.setFontSize(8);
      doc.setTextColor(156, 163, 175);
      doc.text(a.parliamentaryName, 18, y + 4);
      doc.text(a.party, 105, y + 4);
      doc.text('Ausente Regimental (Não votou)', 140, y + 4);
      doc.setDrawColor(241, 245, 249);
      doc.line(15, y + 5.5, 195, y + 5.5);
      y += 5.5;
    });
  }

  // --- PROCLAMAÇÃO DO RESULTADO ---
  y += 4;
  doc.setFillColor(239, 246, 255); // blue-50
  doc.setDrawColor(191, 219, 254);
  doc.roundedRect(15, y, 180, 22, 2, 2, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.setTextColor(30, 58, 138);
  doc.text('3. PROCLAMAÇÃO REGIMENTAL DO RESULTADO:', 18, y + 6);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(30, 41, 59);

  const winnerNotice = winningSlate 
    ? `Proclama-se ELEITA a CHAPA Nº ${winningSlate.number} (${winningSlate.name.toUpperCase()}), ` +
      `para cumprir o mandato da Mesa Diretora do Poder Legislativo de Itapuranga durante o respectivo biênio, ` +
      `conforme apuração dos votos nominais em plenário.`
    : `Eleição em andamento ou empate a ser resolvido nos termos regimentais da Câmara de Itapuranga.`;

  doc.text(winnerNotice, 18, y + 11, { maxWidth: 174 });

  // --- ASSINATURAS FORMAIS ---
  y += 32;
  if (y > 255) {
    doc.addPage();
    y = 30;
  }

  doc.setDrawColor(148, 163, 184);
  doc.setLineWidth(0.4);
  doc.line(25, y, 90, y);
  doc.line(120, y, 185, y);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(15, 23, 42);
  doc.text('PRESIDENTE DA CÂMARA MUNICIPAL', 57.5, y + 4, { align: 'center' });
  doc.text('1º SECRETÁRIO DA MESA DIRETORA', 152.5, y + 4, { align: 'center' });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(100, 116, 139);
  doc.text('Fé Pública e Registro Oficial em Ata', 105, y + 14, { align: 'center' });

  // Salvar download direto
  doc.save(`Eleicao_Mesa_Diretora_Itapuranga_${election.sessionDate.replace(/\//g, '-')}.pdf`);
}
