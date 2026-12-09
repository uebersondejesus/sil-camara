import { AgendaItem } from '../types';
import type { PlenarySession, PlenaryAgendaItem } from '../data/plenaryData';
import { stripTitlesAndClean } from './votingReportUtils';

/**
 * Identifica se um item da Ordem do Dia é um registro fantasma/resíduo de divisão
 * que foi gerado indevidamente com identificadores do tipo '3394-ord-3' ou texto parcial 'DISCUSSÃO E'.
 */
export function isPhantomAgendaItem(item: AgendaItem | PlenaryAgendaItem | null | undefined): boolean {
  if (!item) return false;
  const num = (item.number || '').toLowerCase();
  const summaryUpper = (item.summary || '').trim().toUpperCase();

  // Verifica se o número contém o padrão de parser incorreto -ord-
  if (num.includes('-ord-')) return true;

  // Verifica se a ementa é apenas o fragmento "DISCUSSÃO E"
  if (summaryUpper === 'DISCUSSÃO E' || summaryUpper === 'DISCUSSÃO\nE' || summaryUpper === 'DISCUSSÃO') {
    return true;
  }

  return false;
}

/**
 * Remove o sufixo "e encaminhado às Comissões Permanentes" / "encaminhado para as comissões"
 * das matérias apresentadas no Pequeno Expediente, mantendo apenas a leitura no Plenário/Expediente.
 */
export function cleanPequenoExpedienteDestination(destination?: string): string {
  if (!destination) return '';
  let cleaned = destination
    .replace(/\s*e\s+encaminhado\s+(às|as|para\s+as|para)\s+comiss[õo]es(\s+permanentes)?\.?/gi, '')
    .replace(/\s*encaminhado\s+(às|as|para\s+as|para)\s+comiss[õo]es(\s+permanentes)?\.?/gi, '')
    .replace(/\s*e\s+encaminhado\s+para\s+pareceres\.?/gi, '')
    .replace(/\s*e\s+encaminhado\s+à\s+Comissão[^\.]*/gi, '')
    .replace(/\s*encaminhado\s+à\s+Comissão[^\.]*/gi, '')
    .replace(/\.\./g, '.')
    .replace(/\s+\./g, '.')
    .trim();

  cleaned = cleaned.replace(/[\s,\-]+$/, '').trim();
  cleaned = cleaned.replace(/\s+e$/i, '').trim();
  if (!cleaned) return 'Lido no Plenário.';
  if (!cleaned.endsWith('.')) cleaned += '.';
  return cleaned;
}

/**
 * Remove itens fantasmas da Ordem do Dia, limpa os despachos do Pequeno Expediente
 * e assegura que uma sessão plenária sempre possua todos os campos essenciais estruturados,
 * evitando erros de undefined (como TypeError: Cannot read properties of undefined (reading 'sessionNumber')).
 */
export function sanitizePlenarySession(session: PlenarySession | any): PlenarySession {
  if (!session || typeof session !== 'object') {
    return {
      id: 'session_default',
      status: 'concluida',
      sessionInfo: {
        chamberName: 'Câmara Municipal de Itapuranga',
        state: 'GO',
        legislature: '19ª Legislatura (2025-2028)',
        legislativeSession: '2ª Sessão Legislativa Ordinária',
        sessionNumber: 1,
        sessionType: 'ordinaria',
        date: new Date().toISOString().split('T')[0],
        startTime: '19:00',
        location: 'Plenário Vereador Hugo Coelho',
        presidentName: 'Divino Teixeira de Rezende',
        secretaryName: 'Antônio Avelino da Silva Neto',
        firstSecretaryName: 'Antônio Avelino da Silva Neto'
      },
      agendaItems: [],
      pequenoExpedienteItems: [],
      councillorsAttendance: [],
      speeches: [],
      previousAtaVoting: {
        previousSessionTitle: 'Ata da Sessão Anterior',
        status: 'aprovada_unanimidade'
      },
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    } as unknown as PlenarySession;
  }

  // Recupera ou consolida sessionInfo de forma segura
  const rawSessionInfo = session.sessionInfo || {};
  const safeSessionInfo = {
    chamberName: rawSessionInfo.chamberName || 'Câmara Municipal de Itapuranga',
    state: rawSessionInfo.state || 'GO',
    legislature: rawSessionInfo.legislature || '19ª Legislatura (2025-2028)',
    legislativeSession: rawSessionInfo.legislativeSession || '2ª Sessão Legislativa Ordinária',
    sessionNumber: rawSessionInfo.sessionNumber ?? 1,
    sessionType: rawSessionInfo.sessionType || 'ordinaria',
    date: rawSessionInfo.date || new Date().toISOString().split('T')[0],
    startTime: rawSessionInfo.startTime || '19:00',
    endTime: rawSessionInfo.endTime || undefined,
    location: (rawSessionInfo.location === 'Plenário Ulisses Guimarães' || !rawSessionInfo.location)
      ? 'Plenário Vereador Hugo Coelho'
      : rawSessionInfo.location,
    presidentName: (rawSessionInfo.presidentName && stripTitlesAndClean(rawSessionInfo.presidentName).length >= 3)
      ? rawSessionInfo.presidentName
      : 'Antônio Avelino da Silva Neto',
    secretaryName: rawSessionInfo.secretaryName || rawSessionInfo.firstSecretaryName || 'Divino Teixeira de Rezende',
    firstSecretaryName: rawSessionInfo.firstSecretaryName || rawSessionInfo.secretaryName || 'Divino Teixeira de Rezende',
    vicePresidentName: rawSessionInfo.vicePresidentName || undefined,
    secondSecretaryName: rawSessionInfo.secondSecretaryName || undefined,
    boardSubstitutions: Array.isArray(rawSessionInfo.boardSubstitutions) ? rawSessionInfo.boardSubstitutions : [],
    substitutedPresidentName: (rawSessionInfo.substitutedPresidentName && stripTitlesAndClean(rawSessionInfo.substitutedPresidentName).length >= 3)
      ? rawSessionInfo.substitutedPresidentName
      : undefined,
    substitutedSecretaryName: rawSessionInfo.substitutedSecretaryName || undefined,
    substitutedVicePresidentName: rawSessionInfo.substitutedVicePresidentName || undefined,
  };

  // Detect if this session is a custom user-created session (not one of the 260 pre-seeded session_itap_* sessions)
  const isCustomUserSession = Boolean(session.id && !session.id.startsWith('session_itap_'));

  // Agenda Items (Ordem do Dia)
  const rawAgenda = Array.isArray(session.agendaItems) ? session.agendaItems : [];

  const agendaItems = rawAgenda
    .filter((item: any) => {
      if (!item) return false;
      if (isPhantomAgendaItem(item)) return false;
      // If it's a custom user session, strip out any ghost items leaked from pre-seeded static sessions
      if (isCustomUserSession && typeof item.id === 'string' && /^(agenda_\d{3,4}_|agenda_itap_)/.test(item.id)) {
        return false;
      }
      return true;
    })
    .map((item: any, idx: number) => ({
      ...item,
      id: item.id || `item_${idx + 1}`,
      number: item.number || `Matéria ${idx + 1}`,
      author: item.author || 'Poder Legislativo',
      summary: item.summary || 'Proposição legislativa',
      type: item.type || 'Projeto de Lei Ordinária',
      result: item.result || 'pendente',
      votesInFavor: Array.isArray(item.votesInFavor) ? item.votesInFavor : [],
      votesAgainst: Array.isArray(item.votesAgainst) ? item.votesAgainst : [],
      abstentions: Array.isArray(item.abstentions) ? item.abstentions : [],
      individualVotes: Array.isArray(item.individualVotes) ? item.individualVotes : []
    }));

  // Pequeno Expediente
  const rawPeq = Array.isArray(session.pequenoExpedienteItems) ? session.pequenoExpedienteItems : [];

  const peqItems = rawPeq
    .filter((item: any) => {
      if (!item) return false;
      // If it's a custom user session, strip out any ghost items leaked from pre-seeded static sessions
      if (isCustomUserSession && typeof item.id === 'string' && /^(peq_\d{3,4}_|peq_itap_)/.test(item.id)) {
        return false;
      }
      return true;
    })
    .map((item: any, idx: number) => {
      const rawDest = item.destination || 'Lido no Plenário.';
      const cleaned = cleanPequenoExpedienteDestination(rawDest);
      return {
        ...item,
        id: item.id || `peq_${idx + 1}`,
        number: item.number || `Matéria ${idx + 1}`,
        author: item.author || 'Poder Legislativo',
        summary: item.summary || 'Matéria do Pequeno Expediente',
        destination: cleaned,
        status: item.status || 'lida'
      };
    });

  // Councillors Attendance
  const councillorsAttendance = Array.isArray(session.councillorsAttendance)
    ? session.councillorsAttendance
    : [];

  // Speeches (Grande Expediente / Explicações Pessoais)
  const speeches = Array.isArray(session.speeches)
    ? session.speeches
    : [];

  // Status
  const status = ['agendada', 'em_andamento', 'concluida', 'cancelada'].includes(session.status)
    ? session.status
    : 'agendada';

  return {
    ...session,
    id: session.id || 'session_14_2026',
    status,
    sessionInfo: safeSessionInfo,
    agendaItems,
    pequenoExpedienteItems: peqItems,
    councillorsAttendance,
    speeches,
    previousAtaVoting: session.previousAtaVoting || {
      previousSessionTitle: 'Ata da Sessão Anterior',
      status: 'aprovada_unanimidade'
    },
    reopenedAt: session.reopenedAt,
    reopenNotes: session.reopenNotes,
    actualStartTime: session.actualStartTime,
    actualEndTime: session.actualEndTime,
    closingDate: session.closingDate,
    updatedAt: session.updatedAt || new Date().toISOString(),
    createdAt: session.createdAt || new Date().toISOString()
  };
}

/**
 * Sanitiza uma lista completa de sessões plenárias
 */
export function sanitizePlenarySessions(sessions: PlenarySession[]): PlenarySession[] {
  if (!Array.isArray(sessions)) return [];
  return sessions.map(s => sanitizePlenarySession(s));
}

/**
 * Verifica se a sessão contém qualquer item fantasma na Ordem do Dia
 */
export function sessionHasPhantomItems(session: PlenarySession): boolean {
  if (!session || !Array.isArray(session.agendaItems)) return false;
  return session.agendaItems.some(isPhantomAgendaItem);
}

