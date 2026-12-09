import { PlenarySession } from '../data/plenaryData';
import { 
  SessionInfo, 
  Councillor, 
  PequenoExpedienteItem, 
  AgendaItem, 
  SpeechItem, 
  VotingType, 
  VotingResult 
} from '../types';
import { ITAPURANGA_ATTENDANCE_RECORDS } from '../data/itapurangaAttendanceData';
import { getPropositionsBySession } from '../data/itapurangaPautasData';
import { DEFAULT_COUNCILLORS } from '../data/defaults';
import { cleanPequenoExpedienteDestination } from './sanitizeAgenda';

export interface SessionDataToGenerateAta {
  sessionTitle: string;
  sessionInfo: SessionInfo;
  councillors: Councillor[];
  pequenoExpedienteItems: PequenoExpedienteItem[];
  agendaItems: AgendaItem[];
  speeches: SpeechItem[];
  youtubeUrl: string;
  transcriptNotes: string;
  pequenoExpedienteNotes: string;
  sourceSessionId?: string;
  presentCount: number;
  absentCount: number;
}

/**
 * Converte e consolida todas as informações de uma Sessão Plenária para o Gerador de Atas com IA:
 * - Dados regimentais e número da sessão
 * - Quórum oficial e presenças/ausências nominais
 * - Matérias do Pequeno Expediente (apresentadas / lidas)
 * - Matérias da Ordem do Dia (votadas / deliberadas)
 * - Pronunciamentos e discursos anotados
 * - Link oficial da transmissão no YouTube
 * - Texto de pauta consolidado para contexto da IA
 */
export function buildSessionDataForGenerator(session: PlenarySession): SessionDataToGenerateAta {
  const rawDate = session.sessionInfo?.date || '';
  const is2025Or2026 = rawDate.startsWith('2025') || rawDate.startsWith('2026');

  // 1. Session Info normalizado
  const sessionInfo: SessionInfo = {
    chamberName: session.sessionInfo?.chamberName || 'Câmara Municipal de Itapuranga',
    state: session.sessionInfo?.state || 'GO',
    legislature: session.sessionInfo?.legislature || (is2025Or2026 ? '19ª Legislatura (2025-2028)' : '18ª Legislatura (2021-2024)'),
    legislativeSession: session.sessionInfo?.legislativeSession || (is2025Or2026 ? '2ª Sessão Legislativa' : 'Sessão Legislativa Ordinária'),
    sessionType: session.sessionInfo?.sessionType || 'ordinaria',
    sessionNumber: session.sessionInfo?.sessionNumber || '1ª',
    date: rawDate,
    startTime: session.sessionInfo?.startTime || (session.sessionInfo as any)?.time || '19:00',
    endTime: session.sessionInfo?.endTime || '21:30',
    location: session.sessionInfo?.location || 'Plenário Vereador Hugo Coelho',
    presidentName: session.sessionInfo?.presidentName || (is2025Or2026 ? 'Divino Teixeira de Rezende' : 'Paulo Rogério da Silva'),
    secretaryName: session.sessionInfo?.secretaryName || (session.sessionInfo as any)?.firstSecretaryName || (is2025Or2026 ? 'Antônio Avelino da Silva Neto' : 'Roberto Ribeiro da Silva'),
    vicePresidentName: session.sessionInfo?.vicePresidentName,
    secondSecretaryName: session.sessionInfo?.secondSecretaryName,
    boardSubstitutions: session.sessionInfo?.boardSubstitutions,
    substitutedPresidentName: session.sessionInfo?.substitutedPresidentName,
    substitutedSecretaryName: session.sessionInfo?.substitutedSecretaryName,
    substitutedVicePresidentName: session.sessionInfo?.substitutedVicePresidentName,
  };

  // 2. Councillors Attendance (Quórum Nominal Oficial)
  let resolvedCouncillors: Councillor[] = [];

  // Tenta localizar lista de presença oficial pelo ID do portal ou pela data
  const officialAttendance = ITAPURANGA_ATTENDANCE_RECORDS.find(
    r => r.dateIso === rawDate || (session.presencePortalId && r.portalRowId === session.presencePortalId)
  );

  // Prioriza rigorosamente a presença/ausência definida na sessão plenária atual
  if (session.councillorsAttendance && session.councillorsAttendance.length > 0) {
    resolvedCouncillors = session.councillorsAttendance.map(c => ({
      ...c,
      status: c.status || 'presente'
    }));
  } else if (officialAttendance && officialAttendance.councillorsAttendance && officialAttendance.councillorsAttendance.length > 0) {
    resolvedCouncillors = officialAttendance.councillorsAttendance.map(c => ({
      ...c,
      status: c.status || (officialAttendance.absentCouncillors?.includes(c.parliamentaryName) ? 'ausente_justificado' : 'presente')
    }));
  } else {
    resolvedCouncillors = DEFAULT_COUNCILLORS.map(c => ({
      ...c,
      status: 'presente' as const
    }));
  }

  const presentCount = resolvedCouncillors.filter(c => c.status === 'presente').length;
  const absentCount = resolvedCouncillors.length - presentCount;

  // 3. Pequeno Expediente
  let resolvedPeqItems: PequenoExpedienteItem[] = [];
  if (session.pequenoExpedienteItems && session.pequenoExpedienteItems.length > 0) {
    resolvedPeqItems = session.pequenoExpedienteItems.map(item => ({
      ...item,
      destination: cleanPequenoExpedienteDestination(item.destination)
    }));
  } else if (session.id && session.id.startsWith('session_itap_')) {
    // Busca proposições apresentadas/lidas vinculadas exclusivamente a sessões históricas oficiais do SAPL
    const { apresentadas } = getPropositionsBySession(session.id);
    if (apresentadas.length > 0) {
      resolvedPeqItems = apresentadas.map((p, idx) => ({
        id: `peq_prop_${p.id || idx}`,
        type: p.propositionType || 'Requerimento',
        number: p.propositionNumber || p.processNumber || `Matéria ${idx + 1}`,
        author: p.author || 'Poder Legislativo',
        summary: p.summary || 'Apresentação em Plenário para leitura no Pequeno Expediente.',
        destination: cleanPequenoExpedienteDestination((p as any).destination || p.commission) || 'Lido no Plenário.'
      }));
    }
  }

  // 4. Ordem do Dia
  let resolvedAgendaItems: AgendaItem[] = [];
  if (session.agendaItems && session.agendaItems.length > 0) {
    resolvedAgendaItems = session.agendaItems.map((item, idx) => ({
      id: item.id || `agenda_item_${idx}`,
      type: item.type || 'Projeto de Lei',
      number: item.number || `${idx + 1}`,
      author: item.author || 'Poder Executivo',
      summary: item.summary || 'Deliberação regimental em Plenário.',
      votingType: (item.votingType as VotingType) || 'unanimidade',
      result: (item.result as VotingResult) || 'aprovado',
      votesInFavor: item.votesInFavor || [],
      votesAgainst: item.votesAgainst || [],
      abstentions: item.abstentions || [],
      notes: item.notes || ''
    }));
  } else if (session.id && session.id.startsWith('session_itap_')) {
    // Busca proposições votadas vinculadas exclusivamente a sessões históricas oficiais do SAPL
    const { votadas } = getPropositionsBySession(session.id);
    if (votadas.length > 0) {
      resolvedAgendaItems = votadas.map((p, idx) => ({
        id: `agenda_prop_${p.id || idx}`,
        type: p.propositionType || 'Projeto de Lei',
        number: p.propositionNumber || p.processNumber || `0${idx + 1}`,
        author: p.author || 'Poder Executivo',
        summary: p.summary || 'Matéria deliberada em Plenário.',
        votingType: 'unanimidade' as VotingType,
        result: 'aprovado' as VotingResult,
        notes: `Autuação nº ${p.processNumber || p.id}. Deliberado e Aprovado por unanimidade.`
      }));
    }
  }

  // 5. Speeches
  const resolvedSpeeches: SpeechItem[] = session.speeches ? [...session.speeches] : [];

  // 6. YouTube URL
  const resolvedYoutubeUrl = session.youtubeUrl || '';

  // 7. Contexto e Transcrição da Pauta
  const sessionTypeLabel = sessionInfo.sessionType === 'extraordinaria' 
    ? 'Sessão Extraordinária' 
    : sessionInfo.sessionType === 'solene' 
    ? 'Sessão Solene' 
    : 'Sessão Ordinária';

  const sessionTitle = `${sessionInfo.sessionNumber} ${sessionTypeLabel} (${rawDate})`;

  let notesBuilder = `DADOS OFICIAIS DA SESSÃO PLENÁRIA:
- Órgão: ${sessionInfo.chamberName}
- Sessão: ${sessionTitle}
- Data/Horário: ${sessionInfo.date} às ${sessionInfo.startTime}
- Presidente: ${sessionInfo.presidentName}
- 1º Secretário: ${sessionInfo.secretaryName}
- Quórum Oficial: ${presentCount} vereadores presentes, ${absentCount} ausentes.\n`;

  if (resolvedYoutubeUrl) {
    notesBuilder += `- Transmissão Oficial no YouTube: ${resolvedYoutubeUrl}\n`;
  }

  if (resolvedPeqItems.length > 0) {
    notesBuilder += `\nMATÉRIAS DO PEQUENO EXPEDIENTE (${resolvedPeqItems.length}):\n`;
    resolvedPeqItems.forEach((it, i) => {
      const statusStr = it.status === 'lida'
        ? ` [STATUS: LIDA NO EXPEDIENTE${it.readAt ? ` às ${it.readAt}` : ''}]`
        : it.status === 'retirada'
        ? ` [STATUS: RETIRADA DA PAUTA - Motivo: ${it.withdrawalReason || 'A requerimento em sessão'}]`
        : ' [STATUS: AGUARDANDO LEITURA]';
      notesBuilder += `${i + 1}. ${it.type} nº ${it.number} - Autor: ${it.author}. Ementa: ${it.summary}${statusStr}\n`;
    });
  }

  if (resolvedAgendaItems.length > 0) {
    notesBuilder += `\nMATÉRIAS DA ORDEM DO DIA / VOTAÇÃO (${resolvedAgendaItems.length}):\n`;
    resolvedAgendaItems.forEach((it, i) => {
      notesBuilder += `${i + 1}. ${it.type} nº ${it.number} - Autor: ${it.author}. Ementa: ${it.summary} [Resultado: ${it.result.toUpperCase()} - Tipo: ${it.votingType}]\n`;
    });
  }

  if (resolvedSpeeches.length > 0) {
    notesBuilder += `\nPRONUNCIAMENTOS DOS VEREADORES (${resolvedSpeeches.length}):\n`;
    resolvedSpeeches.forEach(sp => {
      notesBuilder += `- ${sp.councillorName} (${sp.section}): ${sp.summary2to4Lines}\n`;
    });
  }

  if (session.fullPautaRaw) {
    notesBuilder += `\nTEXTO INTEGRAL DA PAUTA OFICIAL:\n${session.fullPautaRaw}\n`;
  }

  let pequenoExpedienteNotes = 'Leitura das correspondências e matérias recebidas no Pequeno Expediente.';
  if (resolvedPeqItems.length > 0) {
    const lidasList = resolvedPeqItems.filter(i => i.status === 'lida');
    const retiradasList = resolvedPeqItems.filter(i => i.status === 'retirada');
    pequenoExpedienteNotes = `No Pequeno Expediente da ${sessionTitle}, foram apresentadas ${resolvedPeqItems.length} matéria(s) para deliberação regimental.`;
    if (lidasList.length > 0) {
      pequenoExpedienteNotes += ` Constatou-se a confirmação de leitura no expediente de ${lidasList.length} matéria(s): ${lidasList.map(l => `${l.type} nº ${l.number}`).join(', ')}.`;
    }
    if (retiradasList.length > 0) {
      pequenoExpedienteNotes += ` Registrou-se a retirada de pauta de ${retiradasList.length} matéria(s) pelo Plenário: ${retiradasList.map(r => `${r.type} nº ${r.number} (${r.withdrawalReason || 'a requerimento'})`).join('; ')}.`;
    }
  }

  return {
    sessionTitle,
    sessionInfo,
    councillors: resolvedCouncillors,
    pequenoExpedienteItems: resolvedPeqItems,
    agendaItems: resolvedAgendaItems,
    speeches: resolvedSpeeches,
    youtubeUrl: resolvedYoutubeUrl,
    transcriptNotes: notesBuilder,
    pequenoExpedienteNotes,
    sourceSessionId: session.id,
    presentCount,
    absentCount
  };
}
