import { SessionInfo, Councillor, AgendaItem, PequenoExpedienteItem, SpeechItem, PropositionType } from '../types';
import { DEFAULT_COUNCILLORS } from './defaults';
import { ITAPURANGA_SESSIONS } from './itapurangaPautasData';

export type PlenarySessionStatus = 'agendada' | 'em_andamento' | 'concluida' | 'cancelada';

export interface PreviousAtaVoting {
  previousSessionTitle: string; // e.g. "Ata da 13ª Sessão Ordinária"
  status: 'aprovada_unanimidade' | 'aprovada_com_emendas' | 'rejeitada' | 'pendente';
  notes?: string;
  votesInFavorCount?: number;
}

export interface PartyGuidance {
  party: string;
  guidance: 'sim' | 'nao' | 'livre' | 'abstencao';
  notes?: string;
}

export interface SpeechRequest {
  id: string;
  councillorId: string;
  councillorName: string;
  party?: string;
  type: 'discussao' | 'aparte' | 'pela_ordem' | 'explicacao_pessoal';
  requestedAt: string;
  status: 'aguardando' | 'falando' | 'concluido' | 'recusado';
}

export interface IndividualVote {
  councillorId: string;
  councillorName: string;
  vote: 'sim' | 'nao' | 'abstencao' | 'ausente' | 'nao_vota';
  votedAt?: string;
  authMethod?: 'pin' | 'biometria' | 'painel';
  receiptHash?: string;
}

export interface PlenaryAgendaItem extends AgendaItem {
  quorumRequired: 'maioria_simples' | 'maioria_absoluta' | 'maioria_qualificada_2_3' | 'unanimidade';
  individualVotes?: IndividualVote[];
  discussionSummary?: string;
  discussionStatus?: 'aguardando' | 'em_discussao' | 'encerrada';
  rapporteurOpinion?: string; // Parecer do Relator
  stage: '1a_discussao' | '2a_discussao' | 'discussao_unica' | 'redacao_final';
  votingStatus?: 'fechada' | 'aberta' | 'concluida';
  partyGuidances?: PartyGuidance[];
  speechRequests?: SpeechRequest[];
  votingStartedAt?: string;
  votingEndedAt?: string;
}

export interface ActivePlenarySpeaker {
  councillorId: string;
  councillorName: string;
  party?: string;
  section: string;
  secondsRemaining: number;
  totalSeconds: number;
  isRunning: boolean;
}

export interface PlenarySession {
  id: string;
  title?: string;
  sessionInfo: SessionInfo;
  status: PlenarySessionStatus;
  isPautaPublished?: boolean;
  actualStartTime?: string;
  actualEndTime?: string;
  closingDate?: string;
  speakerDrawResults?: string[];
  activeAgendaItemId?: string;
  activeSpeaker?: ActivePlenarySpeaker;
  speechRequests?: SpeechRequest[];
  councillorsAttendance: Councillor[];
  previousAtaVoting: PreviousAtaVoting;
  pequenoExpedienteItems: PequenoExpedienteItem[];
  speeches: SpeechItem[];
  agendaItems: PlenaryAgendaItem[];
  closingNotes?: string;
  portalUrl?: string;
  pdfUrl?: string;
  pdfTitle?: string;
  fullPautaRaw?: string;
  presencePdfUrl?: string;
  presencePdfTitle?: string;
  presencePortalId?: number;
  presencePortalUrl?: string;
  presenceRecordId?: string;
  presentCouncillorsCount?: number;
  absentCouncillorsCount?: number;
  attendanceRate?: number;
  officialPresencePublished?: boolean;
  youtubeUrl?: string;
  youtubeVideoId?: string;
  youtubeTitle?: string;
  youtubeMetadata?: string;
  youtubeThumbnail?: string;
  reopenedAt?: string;
  reopenNotes?: string;
  createdAt: string;
  updatedAt: string;
}

export const INITIAL_PLENARY_SESSIONS: PlenarySession[] = ITAPURANGA_SESSIONS;

/**
 * Gera o texto formal da Ata a partir dos dados da Sessão Plenária
 */
export function generateAtaTextFromPlenary(session: PlenarySession): string {
  const info = session.sessionInfo;
  const attendanceList = Array.isArray(session.councillorsAttendance) && session.councillorsAttendance.length > 0
    ? session.councillorsAttendance
    : DEFAULT_COUNCILLORS;
  const presentCouncillors = attendanceList.filter(c => c.status === 'presente');
  const absentCouncillors = attendanceList.filter(c => c.status.startsWith('ausente') || c.status === 'licenciado');

  const presentNames = presentCouncillors.map(c => c.fullName).join(', ');
  const absentDescriptions = absentCouncillors.length > 0
    ? absentCouncillors.map(c => `${c.fullName} (${c.status === 'ausente_justificado' ? 'ausência justificada' : 'ausente'})`).join('; ')
    : 'nenhuma ausência registrada';

  const presSubstitution = info.boardSubstitutions?.find(s => s.role === 'Presidente');
  const secSubstitution = info.boardSubstitutions?.find(s => s.role === '1º Secretário' || s.role === 'Secretário');
  const viceSubstitution = info.boardSubstitutions?.find(s => s.role === 'Vice-Presidente');

  const presName = info.substitutedPresidentName || presSubstitution?.substituteCouncillorName || info.presidentName;
  const secName = info.substitutedSecretaryName || secSubstitution?.substituteCouncillorName || info.secretaryName;
  const viceName = info.substitutedVicePresidentName || viceSubstitution?.substituteCouncillorName || info.vicePresidentName;
  const isPresSubstituted = Boolean(info.substitutedPresidentName || presSubstitution);
  const isSecSubstituted = Boolean(info.substitutedSecretaryName || secSubstitution);
  const isViceSubstituted = Boolean(info.substitutedVicePresidentName || viceSubstitution);

  let presText = `sob a Presidência do ${info.presidentName}`;
  if (isPresSubstituted) {
    presText = `sob a Presidência em exercício do(a) Vereador(a) ${presName} (em substituição regimental ao Presidente titular ${info.presidentName}, ausente nesta sessão)`;
  }

  let secText = `secretariada pelo ${info.secretaryName}`;
  if (isSecSubstituted) {
    secText = `secretariada pelo(a) Vereador(a) ${secName}, designado(a) Secretário(a) ad hoc (em substituição regimental ao 1º Secretário titular ${info.secretaryName}, ausente nesta sessão)`;
  }

  let viceText = '';
  if (isViceSubstituted) {
    viceText = `, e tendo como Vice-Presidente em substituição regimental o(a) Vereador(a) ${viceName}`;
  }

  let text = `ATA DA ${info.sessionNumber.toUpperCase()} SESSÃO ${info.sessionType.toUpperCase()} DA ${info.legislature.toUpperCase()} DA ${info.chamberName.toUpperCase()}, REALIZADA EM ${formatDateToFullText(info.date)}.\n\n`;

  text += `Aos ${formatDateToFullText(info.date)}, às ${info.startTime} horas, no ${info.location || 'Plenário Vereador Hugo Coelho'} da ${info.chamberName}, reuniu-se a Edilidade ${presText}${viceText} e ${secText}.\n\n`;

  text += `VERIFICAÇÃO DE QUÓRUM E ABERTURA:\n`;
  text += `Registrou-se a presença dos seguintes Senhores Vereadores: ${presentNames}. `;
  if (absentCouncillors.length > 0) {
    text += `Registrou-se a seguinte situação quanto aos demais parlamentares: ${absentDescriptions}. `;
  }
  text += `Verificado o quórum regimental com a presença de ${presentCouncillors.length} dos ${session.councillorsAttendance.length} membros, o Senhor Presidente declarou aberta a sessão sob a proteção de Deus e em nome da comunidade de Itapuranga.\n\n`;

  text += `LEITURA E APRECIAÇÃO DA ATA DA SESSÃO ANTERIOR:\n`;
  if (session.previousAtaVoting.status === 'aprovada_unanimidade') {
    text += `Submetida à apreciação e votação, a ${session.previousAtaVoting.previousSessionTitle} foi APROVADA por unanimidade dos vereadores presentes, sem emendas ou retificações.\n\n`;
  } else if (session.previousAtaVoting.status === 'aprovada_com_emendas') {
    text += `Submetida à apreciação, a ${session.previousAtaVoting.previousSessionTitle} foi APROVADA com emendas e ressalvas registradas em livro próprio.\n\n`;
  } else {
    text += `A apreciação da Ata anterior ficou sobrestada para a próxima sessão regimental.\n\n`;
  }

  if (session.pequenoExpedienteItems.length > 0) {
    text += `PEQUENO EXPEDIENTE E LEITURA DE MATÉRIAS:\n`;
    text += `O 1º Secretário procedeu à leitura das seguintes correspondências, matérias e proposições recebidas na Mesa Diretora:\n`;
    session.pequenoExpedienteItems.forEach((item, idx) => {
      text += `${idx + 1}. ${item.type.toUpperCase()} Nº ${item.number} – Autoria: ${item.author}. Ementa: ${item.summary} Encaminhamento: ${item.destination || 'Lido em Plenário e encaminhado para os trâmites regimentais.'}\n`;
    });
    text += `\n`;
  }

  if (session.agendaItems.length > 0) {
    text += `ORDEM DO DIAS E VOTAÇÕES:\n`;
    text += `Passou-se imediatamente à apreciação e deliberação das matérias constantes da Pauta da Ordem do Dia:\n\n`;
    session.agendaItems.forEach((item, idx) => {
      text += `${idx + 1}. ${item.type.toUpperCase()} Nº ${item.number} – Autoria: ${item.author}. Ementa: ${item.summary} Regime/Turno: ${item.stage ? item.stage.replace('_', ' ').toUpperCase() : 'DISCUSSÃO ÚNICA'}. `;
      if (item.result === 'aprovado') {
        text += `Resultado: APROVADO por ${item.votingType === 'unanimidade' ? 'unanimidade' : 'maioria'} dos votos dos parlamentares presentes (${item.votesInFavor?.length || presentCouncillors.length} SIM, ${item.votesAgainst?.length || 0} NÃO).\n\n`;
      } else if (item.result === 'rejeitado') {
        text += `Resultado: REJEITADO na forma regimental.\n\n`;
      } else {
        text += `Resultado: ${item.result.toUpperCase()} conforme deliberação do Plenário.\n\n`;
      }
    });
  }

  if (session.speeches.length > 0) {
    text += `ORADORES E DISCURSOS (GRANDE EXPEDIENTE E EXPLICAÇÕES PESSOAIS):\n`;
    text += `Franqueada a palavra aos Senhores Vereadores inscritos:\n`;
    session.speeches.forEach((speech) => {
      text += `- ${speech.councillorName.toUpperCase()} (${speech.section}): ${speech.summary2to4Lines}\n\n`;
    });
  }

  text += `ENCERRAMENTO:\n`;
  text += `Nada mais havendo a tratar, o Senhor Presidente agradeceu a presença dos parlamentares, servidores e munícipes, e declarou encerrada a presente Sessão Plenária às ${info.endTime || '21:30'} horas, determinando a lavratura desta Ata que, lida e achada conforme, será assinada pelos membros da Mesa Diretora.\n\n`;

  text += `${info.location || 'Plenário Vereador Hugo Coelho'} da Câmara Municipal de Itapuranga, ${formatDateToFullText(info.date)}.\n\n`;
  text += `________________________________________          ________________________________________\n`;
  text += `${presName.padEnd(40, ' ')}          ${secName}\n`;
  text += `${(isPresSubstituted ? 'Presidente em exercício' : 'Presidente da Câmara Municipal').padEnd(40, ' ')}          ${isSecSubstituted ? 'Secretário ad hoc' : '1º Secretário da Mesa Diretora'}\n`;
  if (isViceSubstituted) {
    text += `\n                              ________________________________________\n`;
    text += `                              ${viceName}\n`;
    text += `                              Vice-Presidente em substituição regimental\n`;
  }

  return text;
}

function formatDateToFullText(isoDate: string): string {
  if (!isoDate) return '07 de agosto de 2026';
  try {
    const parts = isoDate.split('-');
    if (parts.length === 3) {
      const day = parseInt(parts[2], 10);
      const monthIndex = parseInt(parts[1], 10) - 1;
      const year = parts[0];
      const months = [
        'janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho',
        'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'
      ];
      return `${day} de ${months[monthIndex]} de ${year}`;
    }
  } catch {
    // fallback
  }
  return isoDate;
}
