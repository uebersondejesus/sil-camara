import { 
  db, 
  collection, 
  doc, 
  setDoc, 
  deleteDoc, 
  onSnapshot 
} from './firebase';
import { Councillor, DocumentProtocol, LegislativeProcess, AtaDraft } from '../types';
import { PlenarySession, INITIAL_PLENARY_SESSIONS, PlenarySessionStatus } from '../data/plenaryData';
import { AttendanceRecord, ITAPURANGA_ATTENDANCE_RECORDS } from '../data/itapurangaAttendanceData';
import { ITAPURANGA_GENERATED_ATAS } from '../data/generatedAtasData';
import { unifyAndDeduplicateCouncillors } from '../utils/councillorUnification';
import { sanitizePlenarySession, sessionHasPhantomItems } from '../utils/sanitizeAgenda';
import { safeStorage } from '../utils/safeStorage';

/**
 * Remove recursivamente todas as propriedades com valor 'undefined' de objetos e arrays.
 * Garante que o Firestore (setDoc/updateDoc) nunca rejeite a gravação com o erro
 * "Function setDoc() called with invalid data. Unsupported field value: undefined".
 */
export function stripUndefined<T>(value: T): T {
  if (value === undefined || value === null) {
    return (value === undefined ? null : value) as unknown as T;
  }
  if (Array.isArray(value)) {
    return value.map(item => stripUndefined(item)) as unknown as T;
  }
  if (typeof value === 'object') {
    if (value instanceof Date) {
      return value.toISOString() as unknown as T;
    }
    const cleanObj: Record<string, any> = {};
    for (const [key, val] of Object.entries(value as Record<string, any>)) {
      if (val !== undefined) {
        cleanObj[key] = stripUndefined(val);
      }
    }
    return cleanObj as unknown as T;
  }
  return value;
}

// Collections
const COUNCILLORS_COL = 'councillors';
const PROTOCOLS_COL = 'protocols';
const PROCESSES_COL = 'processes';
const ATA_LIBRARY_COL = 'ata_drafts';
const PLENARY_SESSIONS_COL = 'plenary_sessions';
const SETTINGS_COL = 'settings';
const ATTENDANCE_RECORDS_COL = 'attendance_records';

/**
 * Real-time listener for Councillors with automatic deduplication & unification
 */
export function subscribeCouncillors(
  onData: (councillors: Councillor[]) => void,
  initialFallback: Councillor[]
) {
  const colRef = collection(db, COUNCILLORS_COL);
  return onSnapshot(
    colRef,
    async (snapshot) => {
      if (snapshot.empty) {
        // Seed default unified councillors to Firestore if collection is empty
        const unified = unifyAndDeduplicateCouncillors(initialFallback);
        for (const c of unified) {
          await setDoc(doc(db, COUNCILLORS_COL, c.id), c);
        }
        onData(unified);
      } else {
        const rawData = snapshot.docs.map(d => ({ ...d.data(), id: d.id } as Councillor));
        const unified = unifyAndDeduplicateCouncillors(rawData);
        
        // Se houver documentos duplicados ou sobras no Firestore, limpa em segundo plano
        const validIds = new Set(unified.map(u => u.id));
        const orphanDocs = snapshot.docs.filter(d => !validIds.has(d.id));
        if (orphanDocs.length > 0) {
          try {
            for (const orphan of orphanDocs) {
              await deleteDoc(doc(db, COUNCILLORS_COL, orphan.id));
            }
            for (const c of unified) {
              await setDoc(doc(db, COUNCILLORS_COL, c.id), c);
            }
          } catch (cleanErr) {
            console.warn('Silent cleanup of duplicate councillors:', cleanErr);
          }
        }

        onData(unified);
      }
    },
    (err) => {
      console.warn('Firestore councillors error, using fallback:', err);
      onData(unifyAndDeduplicateCouncillors(initialFallback));
    }
  );
}

export async function saveCouncillorToFirestore(councillor: Councillor) {
  try {
    await setDoc(doc(db, COUNCILLORS_COL, councillor.id), councillor);
  } catch (e) {
    console.error('Error saving councillor to Firestore:', e);
  }
}

export async function saveAllCouncillorsToFirestore(councillors: Councillor[]) {
  try {
    const unified = unifyAndDeduplicateCouncillors(councillors);
    for (const c of unified) {
      await setDoc(doc(db, COUNCILLORS_COL, c.id), c);
    }
    // Salva cópia local limpa
    safeStorage.setItem('redactor_councillors', JSON.stringify(unified));
  } catch (e) {
    console.error('Error saving councillors to Firestore:', e);
  }
}

/**
 * Força a unificação completa e limpeza de quaisquer duplicidades no banco de dados Firestore
 */
export async function unifyAndCleanCouncillorsInFirestore(customList?: Councillor[]): Promise<Councillor[]> {
  try {
    const raw = customList && customList.length > 0 ? customList : [];
    const unified = unifyAndDeduplicateCouncillors(raw);
    
    // Grava os 11 vereadores canônicos
    for (const c of unified) {
      await setDoc(doc(db, COUNCILLORS_COL, c.id), c);
    }

    safeStorage.setItem('redactor_councillors', JSON.stringify(unified));

    return unified;
  } catch (e) {
    console.error('Error in unifyAndCleanCouncillorsInFirestore:', e);
    return unifyAndDeduplicateCouncillors(customList || []);
  }
}

/**
 * Real-time listener for Document Protocols
 */
export function subscribeProtocols(
  onData: (protocols: DocumentProtocol[]) => void,
  initialFallback: DocumentProtocol[]
) {
  const colRef = collection(db, PROTOCOLS_COL);
  return onSnapshot(
    colRef,
    async (snapshot) => {
      if (snapshot.empty) {
        for (const p of initialFallback) {
          await setDoc(doc(db, PROTOCOLS_COL, p.id), p);
        }
        onData(initialFallback);
      } else {
        const data = snapshot.docs.map(d => ({ ...d.data(), id: d.id } as DocumentProtocol));
        // Sort descending by protocolNumber or date
        data.sort((a, b) => b.protocolNumber.localeCompare(a.protocolNumber, undefined, { numeric: true }));
        onData(data);
      }
    },
    (err) => {
      console.warn('Firestore protocols error, using fallback:', err);
      onData(initialFallback);
    }
  );
}

export async function saveProtocolToFirestore(protocol: DocumentProtocol) {
  try {
    await setDoc(doc(db, PROTOCOLS_COL, protocol.id), stripUndefined(protocol));
  } catch (e) {
    console.error('Error saving protocol to Firestore:', e);
  }
}

export async function saveAllProtocolsToFirestore(protocols: DocumentProtocol[]) {
  try {
    for (const p of protocols) {
      await setDoc(doc(db, PROTOCOLS_COL, p.id), stripUndefined(p));
    }
  } catch (e) {
    console.error('Error saving all protocols to Firestore:', e);
  }
}

/**
 * Real-time listener for Legislative Processes
 */
export function subscribeProcesses(
  onData: (processes: LegislativeProcess[]) => void,
  initialFallback: LegislativeProcess[]
) {
  const colRef = collection(db, PROCESSES_COL);
  return onSnapshot(
    colRef,
    async (snapshot) => {
      if (snapshot.empty) {
        for (const pr of initialFallback) {
          await setDoc(doc(db, PROCESSES_COL, pr.id), stripUndefined(pr));
        }
        onData(initialFallback);
      } else {
        const data = snapshot.docs.map(d => ({ ...d.data(), id: d.id } as LegislativeProcess));
        data.sort((a, b) => b.processNumber.localeCompare(a.processNumber, undefined, { numeric: true }));
        onData(data);
      }
    },
    (err) => {
      console.warn('Firestore processes error, using fallback:', err);
      onData(initialFallback);
    }
  );
}

export async function saveProcessToFirestore(process: LegislativeProcess) {
  try {
    await setDoc(doc(db, PROCESSES_COL, process.id), stripUndefined(process));
  } catch (e) {
    console.error('Error saving process to Firestore:', e);
  }
}

export async function saveAllProcessesToFirestore(processes: LegislativeProcess[]) {
  try {
    for (const pr of processes) {
      await setDoc(doc(db, PROCESSES_COL, pr.id), stripUndefined(pr));
    }
  } catch (e) {
    console.error('Error saving all processes to Firestore:', e);
  }
}

export function getDeletedSessionIds(): string[] {
  try {
    const raw = localStorage.getItem('redactor_deleted_sessions');
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

/**
 * Real-time listener for Plenary Sessions with guaranteed retention of all 260 official sessions & YouTube links
 */
export function subscribePlenarySessions(
  onData: (sessions: PlenarySession[]) => void
) {
  const colRef = collection(db, PLENARY_SESSIONS_COL);
  return onSnapshot(
    colRef,
    (snapshot) => {
      const deletedIds = new Set(getDeletedSessionIds());
      // Build master session map with all 260 official Itapuranga sessions, excluding deleted ones
      const sessionMap = new Map<string, PlenarySession>();
      for (const s of INITIAL_PLENARY_SESSIONS) {
        if (!deletedIds.has(s.id)) {
          sessionMap.set(s.id, sanitizePlenarySession(s));
        }
      }

      if (!snapshot.empty) {
        for (const docSnap of snapshot.docs) {
          const remoteData = (docSnap.data() || {}) as Partial<PlenarySession> & { isDeleted?: boolean };
          const remoteId = docSnap.id;

          if (remoteData.isDeleted || remoteData.status === 'cancelada' || deletedIds.has(remoteId)) {
            sessionMap.delete(remoteId);
            continue;
          }

          const existingStatic = sessionMap.get(remoteId) || INITIAL_PLENARY_SESSIONS.find(s => s.id === remoteId);

          let mergedSession: PlenarySession;

          if (existingStatic) {
            // Safe merge for pre-seeded official sessions
            const rawSessionInfo = {
              ...(existingStatic.sessionInfo || {}),
              ...(remoteData.sessionInfo || {})
            };

            mergedSession = sanitizePlenarySession({
              ...existingStatic,
              ...remoteData,
              id: remoteId,
              status: remoteData.status || existingStatic.status || 'agendada',
              sessionInfo: rawSessionInfo,
              agendaItems: Array.isArray(remoteData.agendaItems)
                ? remoteData.agendaItems
                : existingStatic.agendaItems,
              pequenoExpedienteItems: Array.isArray(remoteData.pequenoExpedienteItems)
                ? remoteData.pequenoExpedienteItems
                : existingStatic.pequenoExpedienteItems,
              speeches: Array.isArray(remoteData.speeches)
                ? remoteData.speeches
                : (existingStatic.speeches || []),
              councillorsAttendance: Array.isArray(remoteData.councillorsAttendance)
                ? remoteData.councillorsAttendance
                : existingStatic.councillorsAttendance,
              reopenedAt: remoteData.reopenedAt !== undefined ? remoteData.reopenedAt : existingStatic.reopenedAt,
              reopenNotes: remoteData.reopenNotes !== undefined ? remoteData.reopenNotes : existingStatic.reopenNotes,
              actualStartTime: remoteData.actualStartTime || existingStatic.actualStartTime,
              actualEndTime: remoteData.actualEndTime || existingStatic.actualEndTime,
              closingDate: remoteData.closingDate || existingStatic.closingDate,
              presenceRecordId: remoteData.presenceRecordId || existingStatic.presenceRecordId,
              presencePdfUrl: remoteData.presencePdfUrl || existingStatic.presencePdfUrl,
              presencePdfTitle: remoteData.presencePdfTitle || existingStatic.presencePdfTitle,
              presencePortalId: remoteData.presencePortalId || existingStatic.presencePortalId,
              presencePortalUrl: remoteData.presencePortalUrl || existingStatic.presencePortalUrl,
              presentCouncillorsCount: remoteData.presentCouncillorsCount !== undefined ? remoteData.presentCouncillorsCount : existingStatic.presentCouncillorsCount,
              absentCouncillorsCount: remoteData.absentCouncillorsCount !== undefined ? remoteData.absentCouncillorsCount : existingStatic.absentCouncillorsCount,
              officialPresencePublished: remoteData.officialPresencePublished !== undefined ? remoteData.officialPresencePublished : existingStatic.officialPresencePublished,
              youtubeUrl: remoteData.youtubeUrl || existingStatic.youtubeUrl,
              youtubeVideoId: remoteData.youtubeVideoId || existingStatic.youtubeVideoId,
              youtubeTitle: remoteData.youtubeTitle || existingStatic.youtubeTitle,
              youtubeMetadata: remoteData.youtubeMetadata || existingStatic.youtubeMetadata,
              youtubeThumbnail: remoteData.youtubeThumbnail || existingStatic.youtubeThumbnail,
              updatedAt: remoteData.updatedAt || existingStatic.updatedAt || new Date().toISOString()
            });
          } else {
            // New user-created session: NEVER inherit items, agenda, or speeches from another session!
            mergedSession = sanitizePlenarySession({
              ...remoteData,
              id: remoteId,
              status: remoteData.status || 'agendada',
              agendaItems: Array.isArray(remoteData.agendaItems) ? remoteData.agendaItems : [],
              pequenoExpedienteItems: Array.isArray(remoteData.pequenoExpedienteItems) ? remoteData.pequenoExpedienteItems : [],
              speeches: Array.isArray(remoteData.speeches) ? remoteData.speeches : [],
              councillorsAttendance: Array.isArray(remoteData.councillorsAttendance) ? remoteData.councillorsAttendance : [],
              updatedAt: remoteData.updatedAt || new Date().toISOString(),
              createdAt: remoteData.createdAt || new Date().toISOString()
            });
          }

          sessionMap.set(remoteId, mergedSession);
        }
      }

      const mergedList = Array.from(sessionMap.values());
      // Sort chronologically descending
      mergedList.sort((a, b) => {
        const dateA = a.sessionInfo?.date || a.createdAt || '';
        const dateB = b.sessionInfo?.date || b.createdAt || '';
        return dateB.localeCompare(dateA);
      });

      onData(mergedList);
    },
    (err) => {
      console.warn('Firestore plenary sessions error, using fallback:', err);
      onData(INITIAL_PLENARY_SESSIONS.map(s => sanitizePlenarySession(s)));
    }
  );
}

export async function savePlenarySessionToFirestore(session: PlenarySession): Promise<boolean> {
  try {
    const cleanSession = stripUndefined(sanitizePlenarySession(session));
    await setDoc(doc(db, PLENARY_SESSIONS_COL, session.id), cleanSession, { merge: true });
    return true;
  } catch (e) {
    console.error('Error saving plenary session to Firestore:', e);
    return false;
  }
}

/**
 * Atualiza o status de uma sessão plenária diretamente no Firestore de forma atômica
 * e sem conflitos de serialização.
 */
export async function updatePlenarySessionStatusInFirestore(
  sessionId: string,
  status: PlenarySessionStatus,
  metadata?: {
    reopenedAt?: string;
    reopenNotes?: string;
    actualStartTime?: string;
    actualEndTime?: string;
    closingDate?: string;
  }
): Promise<boolean> {
  try {
    const sessionDocRef = doc(db, PLENARY_SESSIONS_COL, sessionId);
    const payload = stripUndefined({
      status,
      updatedAt: new Date().toISOString(),
      ...(metadata || {})
    });
    await setDoc(sessionDocRef, payload, { merge: true });
    return true;
  } catch (e) {
    console.error('Error updating plenary session status in Firestore:', e);
    return false;
  }
}

/**
 * Reabre uma sessão concluída para novos lançamentos e retificações regimentais,
 * atualizando o status no Firestore para 'em_andamento'.
 */
export async function reopenPlenarySessionInFirestore(
  sessionId: string,
  notes?: string
): Promise<boolean> {
  const now = new Date();
  const reopenTime = now.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
  const reopenDate = now.toLocaleDateString('pt-BR');
  const note = notes || `Sessão reaberta para registros e alterações em ${reopenDate} às ${reopenTime}h`;
  const reopenedAt = now.toISOString();

  return updatePlenarySessionStatusInFirestore(sessionId, 'em_andamento', {
    reopenedAt,
    reopenNotes: note
  });
}

/**
 * Exclui uma sessão plenária do Firestore e da lista local em cache,
 * garantindo que mesmo sessões pré-carregadas sejam marcadas como excluídas.
 */
export async function deletePlenarySessionFromFirestore(sessionId: string): Promise<boolean> {
  try {
    // 1. Persiste nos IDs excluídos do safeStorage para resposta imediata
    try {
      const raw = safeStorage.getItem('redactor_deleted_sessions');
      const deletedList: string[] = raw ? JSON.parse(raw) : [];
      if (!deletedList.includes(sessionId)) {
        deletedList.push(sessionId);
        safeStorage.setItem('redactor_deleted_sessions', JSON.stringify(deletedList));
      }
    } catch (e) {
      console.warn('Erro ao atualizar redactor_deleted_sessions:', e);
    }

    // 2. Remove da lista de sessões cacheadas
    try {
      const saved = safeStorage.getItem('redactor_plenary_sessions');
      if (saved) {
        const parsed: any[] = JSON.parse(saved);
        const filtered = parsed.filter(s => s.id !== sessionId);
        safeStorage.setItem('redactor_plenary_sessions', JSON.stringify(filtered));
      }
    } catch (e) {
      console.warn('Erro ao remover sessão do cache local:', e);
    }

    // 3. Marca como excluída no Firestore com merge para não sobrescrever outros campos se falhar
    const sessionDocRef = doc(db, PLENARY_SESSIONS_COL, sessionId);
    await setDoc(sessionDocRef, {
      isDeleted: true,
      status: 'cancelada',
      updatedAt: new Date().toISOString()
    }, { merge: true });

    // 4. Tenta deletar o documento físico se permitido
    try {
      await deleteDoc(sessionDocRef);
    } catch {
      // Se deleteDoc falhar por regras, o isDeleted: true já garante que o listener ignore
    }

    return true;
  } catch (e) {
    console.error('Erro ao excluir sessão plenária no Firestore:', e);
    return false;
  }
}

/**
 * Real-time listener for Ata Library with all 260 official generated Atas & YouTube streams
 */
export function subscribeAtaLibrary(
  onData: (library: AtaDraft[]) => void,
  initialSample?: AtaDraft
) {
  const colRef = collection(db, ATA_LIBRARY_COL);
  return onSnapshot(
    colRef,
    (snapshot) => {
      const ataMap = new Map<string, AtaDraft>();
      // Initialize with all 260 pre-generated official Atas
      for (const a of ITAPURANGA_GENERATED_ATAS) {
        ataMap.set(a.id, a);
      }
      if (initialSample) {
        ataMap.set(initialSample.id, initialSample);
      }

      if (!snapshot.empty) {
        for (const docSnap of snapshot.docs) {
          const remoteAta = { ...docSnap.data(), id: docSnap.id } as AtaDraft;
          const base = ataMap.get(remoteAta.id);
          if (base) {
            ataMap.set(remoteAta.id, {
              ...base,
              ...remoteAta,
              youtubeUrl: remoteAta.youtubeUrl || base.youtubeUrl,
              youtubeVideoId: remoteAta.youtubeVideoId || base.youtubeVideoId,
              youtubeTitle: remoteAta.youtubeTitle || base.youtubeTitle,
              youtubeMetadata: remoteAta.youtubeMetadata || base.youtubeMetadata,
            });
          } else {
            ataMap.set(remoteAta.id, remoteAta);
          }
        }
      }

      const list = Array.from(ataMap.values());
      // Sort chronologically descending
      list.sort((a, b) => {
        const dateA = a.sessionInfo?.date || a.createdAt || '';
        const dateB = b.sessionInfo?.date || b.createdAt || '';
        return dateB.localeCompare(dateA);
      });

      onData(list);
    },
    (err) => {
      console.warn('Firestore ata library error, using fallback:', err);
      onData(ITAPURANGA_GENERATED_ATAS);
    }
  );
}

export async function saveAtaToFirestore(draft: AtaDraft) {
  try {
    await setDoc(doc(db, ATA_LIBRARY_COL, draft.id), draft);
  } catch (e) {
    console.error('Error saving Ata to Firestore:', e);
  }
}

export async function deleteAtaFromFirestore(id: string) {
  try {
    await deleteDoc(doc(db, ATA_LIBRARY_COL, id));
  } catch (e) {
    console.error('Error deleting Ata from Firestore:', e);
  }
}

/**
 * Chamber Settings & Reference Template
 */
export function subscribeChamberSettings(
  onData: (settings: { chamberName?: string; referenceTemplate?: string; systemLogo?: string | null }) => void
) {
  const docRef = doc(db, SETTINGS_COL, 'chamber');
  return onSnapshot(
    docRef,
    (snapshot) => {
      if (snapshot.exists()) {
        onData(snapshot.data() as any);
      }
    },
    (err) => {
      console.warn('Firestore settings error:', err);
    }
  );
}

export async function saveChamberSettingsToFirestore(settings: { chamberName?: string; referenceTemplate?: string; systemLogo?: string | null }) {
  try {
    await setDoc(doc(db, SETTINGS_COL, 'chamber'), settings, { merge: true });
  } catch (e) {
    console.error('Error saving settings to Firestore:', e);
  }
}

/**
 * Real-time listener for Official Attendance Records (Listas de Presença 2025/2026)
 */
export function subscribeAttendanceRecords(
  onData: (records: AttendanceRecord[]) => void
) {
  const colRef = collection(db, ATTENDANCE_RECORDS_COL);
  return onSnapshot(
    colRef,
    async (snapshot) => {
      if (snapshot.empty) {
        // Popula automaticamente com os registros oficiais de 2025 e 2026
        for (const record of ITAPURANGA_ATTENDANCE_RECORDS) {
          await setDoc(doc(db, ATTENDANCE_RECORDS_COL, record.id), record);
        }
        onData(ITAPURANGA_ATTENDANCE_RECORDS);
      } else {
        const localMap = new Map(ITAPURANGA_ATTENDANCE_RECORDS.map(r => [r.id, r]));
        const data = snapshot.docs.map(d => {
          const remote = { ...d.data(), id: d.id } as AttendanceRecord;
          const local = localMap.get(remote.id);
          return {
            ...local,
            ...remote,
            sessionId: remote.sessionId || local?.sessionId,
            sessionNumber: remote.sessionNumber || local?.sessionNumber,
            sessionTitle: remote.sessionTitle || local?.sessionTitle,
            councillorsAttendance: (remote.councillorsAttendance && remote.councillorsAttendance.length > 0) 
              ? remote.councillorsAttendance 
              : (local?.councillorsAttendance || []),
          };
        });
        data.sort((a, b) => b.dateIso.localeCompare(a.dateIso));
        onData(data);
      }
    },
    (err) => {
      console.warn('Firestore attendance records error, using local dataset fallback:', err);
      onData(ITAPURANGA_ATTENDANCE_RECORDS);
    }
  );
}

export async function saveAttendanceRecordToFirestore(record: AttendanceRecord) {
  try {
    await setDoc(doc(db, ATTENDANCE_RECORDS_COL, record.id), record);
  } catch (e) {
    console.error('Error saving attendance record to Firestore:', e);
  }
}


