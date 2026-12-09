import { Councillor } from '../types';
import rawAttendance from './itapurangaAttendanceData.json';

export interface AttendanceRecord {
  id: string;
  portalRowId: number;
  date: string; // DD/MM/YYYY
  dateIso: string; // YYYY-MM-DD
  year: '2025' | '2026' | string;
  sessionType: string;
  presentCount: number;
  absentCount: number;
  totalCouncillors: number;
  attendanceRate: number;
  presentCouncillors: string[];
  absentCouncillors: string[];
  pdfTitle: string;
  pdfUrl: string;
  portalUrl: string;
  councillorsAttendance: Councillor[];
  // Campos de vínculo com a Sessão Plenária
  sessionId?: string;
  sessionNumber?: string;
  sessionTitle?: string;
}

export const ITAPURANGA_ATTENDANCE_RECORDS: AttendanceRecord[] = rawAttendance as unknown as AttendanceRecord[];

export interface CouncillorAttendanceSummary {
  fullName: string;
  parliamentaryName: string;
  party: string;
  totalSessions: number;
  presences: number;
  absences: number;
  attendanceRate: number; // 0 - 100%
  rank: number;
}

export interface AttendanceGlobalStats {
  totalSessions: number;
  sessions2025: number;
  sessions2026: number;
  overallAttendanceRate: number;
  perfectAttendanceCount: number;
  councillors: CouncillorAttendanceSummary[];
}

/**
 * Retorna estatísticas de assiduidade consolidadas para 2025, 2026 ou período global
 */
export function getAttendanceStats(filterYear?: 'all' | '2025' | '2026'): AttendanceGlobalStats {
  const filtered = filterYear && filterYear !== 'all'
    ? ITAPURANGA_ATTENDANCE_RECORDS.filter(r => r.year === filterYear)
    : ITAPURANGA_ATTENDANCE_RECORDS;

  const totalSessions = filtered.length;
  const sessions2025 = ITAPURANGA_ATTENDANCE_RECORDS.filter(r => r.year === '2025').length;
  const sessions2026 = ITAPURANGA_ATTENDANCE_RECORDS.filter(r => r.year === '2026').length;

  const councillorMap = new Map<string, {
    fullName: string;
    parliamentaryName: string;
    party: string;
    presences: number;
    absences: number;
  }>();

  filtered.forEach(session => {
    session.councillorsAttendance.forEach(c => {
      if (!councillorMap.has(c.fullName)) {
        councillorMap.set(c.fullName, {
          fullName: c.fullName,
          parliamentaryName: c.parliamentaryName || c.fullName,
          party: c.party || 'Câmara',
          presences: 0,
          absences: 0
        });
      }
      const record = councillorMap.get(c.fullName)!;
      if (c.status === 'presente') {
        record.presences += 1;
      } else {
        record.absences += 1;
      }
    });
  });

  const summaries: CouncillorAttendanceSummary[] = Array.from(councillorMap.values())
    .map(c => {
      const councillorTotal = c.presences + c.absences;
      const rate = councillorTotal > 0 ? Math.round((c.presences / councillorTotal) * 1000) / 10 : 0;
      return {
        fullName: c.fullName,
        parliamentaryName: c.parliamentaryName,
        party: c.party,
        totalSessions: councillorTotal,
        presences: c.presences,
        absences: c.absences,
        attendanceRate: rate,
        rank: 0
      };
    })
    .sort((a, b) => {
      if (b.attendanceRate !== a.attendanceRate) {
        return b.attendanceRate - a.attendanceRate;
      }
      return b.presences - a.presences;
    });

  summaries.forEach((s, idx) => {
    s.rank = idx + 1;
  });

  const totalPossiblePresences = summaries.reduce((acc, c) => acc + c.totalSessions, 0);
  const totalActualPresences = summaries.reduce((acc, c) => acc + c.presences, 0);
  const overallRate = totalPossiblePresences > 0 
    ? Math.round((totalActualPresences / totalPossiblePresences) * 1000) / 10 
    : 0;

  const perfectAttendanceCount = summaries.filter(s => s.absences === 0).length;

  return {
    totalSessions,
    sessions2025,
    sessions2026,
    overallAttendanceRate: overallRate,
    perfectAttendanceCount,
    councillors: summaries
  };
}

/**
 * Busca o registro de presença pelo formato DD/MM/YYYY ou YYYY-MM-DD
 */
export function getAttendanceRecordByDate(dateStr: string): AttendanceRecord | undefined {
  if (!dateStr) return undefined;
  return ITAPURANGA_ATTENDANCE_RECORDS.find(
    r => r.date === dateStr || r.dateIso === dateStr
  );
}

/**
 * Busca o registro de presença pelo ID da linha no Portal da Transparência
 */
export function getAttendanceRecordByPortalId(rowId: number): AttendanceRecord | undefined {
  return ITAPURANGA_ATTENDANCE_RECORDS.find(r => r.portalRowId === rowId);
}
