import type { PlenarySession } from './plenaryData';
import { LegislativeProcess } from '../types';
import rawData from './itapurangaPautasData.json';
import { DEFAULT_COUNCILLORS } from './defaults';
import { sanitizePlenarySession } from '../utils/sanitizeAgenda';
import { ITAPURANGA_ATTENDANCE_RECORDS, AttendanceRecord } from './itapurangaAttendanceData';

function normalizeDateToIso(dateStr?: string): string {
  if (!dateStr) return '';
  if (dateStr.includes('-')) return dateStr.trim();
  const parts = dateStr.trim().split('/');
  if (parts.length === 3) {
    return `${parts[2]}-${parts[1].padStart(2, '0')}-${parts[0].padStart(2, '0')}`;
  }
  return dateStr.trim();
}

// Export all historical and current plenary sessions from Câmara Municipal de Itapuranga (including official attendance lists for 2025/2026)
export const ITAPURANGA_SESSIONS: PlenarySession[] = (rawData.sessions as unknown as PlenarySession[]).map(sess => {
  const sanitized = sanitizePlenarySession(sess);
  const sessionDateIso = normalizeDateToIso(sanitized.sessionInfo?.date);

  // Localiza a lista oficial correspondente por ID do portal, ID da presença ou data
  const matchingAttendance: AttendanceRecord | undefined = ITAPURANGA_ATTENDANCE_RECORDS.find(r => {
    if (sanitized.presenceRecordId && r.id === sanitized.presenceRecordId) return true;
    if (sanitized.presencePortalId && r.portalRowId === sanitized.presencePortalId) return true;
    const attIso = normalizeDateToIso(r.dateIso || r.date);
    return attIso === sessionDateIso;
  });

  if (matchingAttendance) {
    return {
      ...sanitized,
      presenceRecordId: matchingAttendance.id,
      presencePortalId: matchingAttendance.portalRowId,
      presencePdfUrl: matchingAttendance.pdfUrl,
      presencePdfTitle: matchingAttendance.pdfTitle,
      presencePortalUrl: matchingAttendance.portalUrl,
      presentCouncillorsCount: matchingAttendance.presentCount,
      absentCouncillorsCount: matchingAttendance.absentCount,
      attendanceRate: matchingAttendance.attendanceRate,
      officialPresencePublished: true,
      councillorsAttendance: matchingAttendance.councillorsAttendance && matchingAttendance.councillorsAttendance.length > 0
        ? matchingAttendance.councillorsAttendance
        : sanitized.councillorsAttendance
    };
  }

  if (!sanitized.councillorsAttendance || sanitized.councillorsAttendance.length === 0) {
    return {
      ...sanitized,
      councillorsAttendance: DEFAULT_COUNCILLORS.map(c => ({ ...c, status: 'presente' as const }))
    };
  }
  return sanitized;
});

// Export all clean extracted and linked legislative propositions (excluding any parser artifacts)
export const ITAPURANGA_PROPOSICOES: LegislativeProcess[] = (rawData.propositions as unknown as LegislativeProcess[]).filter(p => {
  const num = (p.propositionNumber || p.processNumber || '').toLowerCase();
  const sum = (p.summary || '').trim().toUpperCase();
  if (num.includes('-ord-')) return false;
  if (sum === 'DISCUSSÃO E' || sum === 'DISCUSSÃO\nE' || sum === 'DISCUSSÃO') return false;
  return true;
});

/**
 * Busca todas as proposituras vinculadas a uma determinada sessão
 * (tanto as apresentadas no Pequeno Expediente quanto as votadas na Ordem do Dia)
 */
export function getPropositionsBySession(sessionId: string): {
  apresentadas: LegislativeProcess[];
  votadas: LegislativeProcess[];
} {
  const apresentadas = ITAPURANGA_PROPOSICOES.filter(
    p => p.presentationSessionId === sessionId
  );
  const votadas = ITAPURANGA_PROPOSICOES.filter(
    p => p.votingSessionId === sessionId || (p.votingSessions && p.votingSessions.some(vs => vs.sessionId === sessionId))
  );

  return { apresentadas, votadas };
}

/**
 * Retorna as sessões vinculadas a uma determinada propositura
 */
export function getSessionsForProposition(propIdOrNumber: string): {
  apresentacao?: PlenarySession;
  votacoes: PlenarySession[];
} {
  const prop = ITAPURANGA_PROPOSICOES.find(
    p => p.id === propIdOrNumber || p.processNumber === propIdOrNumber || p.propositionNumber === propIdOrNumber
  );

  if (!prop) return { votacoes: [] };

  const apresentacao = prop.presentationSessionId 
    ? ITAPURANGA_SESSIONS.find(s => s.id === prop.presentationSessionId) 
    : undefined;

  const votacoes = (prop.votingSessions || [])
    .map(vs => ITAPURANGA_SESSIONS.find(s => s.id === vs.sessionId))
    .filter((s): s is PlenarySession => Boolean(s));

  return { apresentacao, votacoes };
}

/**
 * Estatísticas globais do acervo de pautas e proposituras de Itapuranga
 */
export function getItapurangaStats() {
  const totalSessions = ITAPURANGA_SESSIONS.length;
  const totalPropositions = ITAPURANGA_PROPOSICOES.length;
  const totalPresented = ITAPURANGA_PROPOSICOES.filter(p => Boolean(p.presentationDate)).length;
  const totalVoted = ITAPURANGA_PROPOSICOES.filter(p => (p.votingDates && p.votingDates.length > 0) || Boolean(p.votingDate)).length;
  const bothPresentedAndVoted = ITAPURANGA_PROPOSICOES.filter(
    p => Boolean(p.presentationDate) && ((p.votingDates && p.votingDates.length > 0) || Boolean(p.votingDate))
  ).length;

  return {
    totalSessions,
    totalPropositions,
    totalPresented,
    totalVoted,
    bothPresentedAndVoted,
    years: ['2026', '2025', '2024', '2023', '2022', '2021']
  };
}
