import React, { useState, useEffect } from 'react';
import { 
  Calendar, 
  Users, 
  FileCheck, 
  BookOpen, 
  MessageSquare, 
  Vote, 
  Sparkles, 
  Check, 
  X, 
  Clock, 
  Plus, 
  Trash2, 
  CheckCircle2, 
  AlertCircle, 
  Play, 
  Flag, 
  Building2, 
  Crown, 
  FileText, 
  Printer, 
  ChevronRight, 
  Search, 
  ArrowRight,
  ArrowLeft,
  ShieldAlert,
  Import,
  RefreshCw,
  Zap,
  CheckSquare,
  Square,
  Filter,
  Tv,
  Mic,
  Shuffle,
  Pause,
  RotateCcw,
  Lock,
  Unlock,
  AlertTriangle,
  Smartphone,
  ShieldCheck,
  Download,
  Ban,
  CheckCheck,
  XCircle,
  MinusCircle,
  Radio,
  SkipForward,
  FileSpreadsheet,
  Layers
} from 'lucide-react';
import { 
  Councillor, 
  DocumentProtocol, 
  LegislativeProcess, 
  SessionInfo, 
  SessionType, 
  AtaDraft,
  UserSessionProfile,
  BoardSubstitution,
  PequenoExpedienteItem
} from '../types';
import { 
  PlenarySession, 
  PlenaryAgendaItem, 
  IndividualVote, 
  INITIAL_PLENARY_SESSIONS, 
  generateAtaTextFromPlenary 
} from '../data/plenaryData';
import { ItapurangaLogo } from './ItapurangaLogo';
import { PlenaryDigitalPanel } from './PlenaryDigitalPanel';
import { VotingReportModal } from './VotingReportModal';
import { AttendanceReportModal } from './AttendanceReportModal';
import { exportSessionAttendancePdf } from '../utils/attendanceReportUtils';
import { MesaDiretoraElectionManager } from './MesaDiretoraElectionManager';
import { 
  getPresidingPresidentName, 
  isPresidingOfficer,
  exportIndividualVotingBoardPdf,
  exportBatchVotingBoardPdf,
  exportConsolidatedVotingMatrixPdf,
  exportAllVotedProjectsVotingBoardPdf 
} from '../utils/votingReportUtils';
import { formatAbbreviatedName, formatAbbreviatedRole } from '../utils/councillorFormatters';
import { BoardSubstitutionManager } from './BoardSubstitutionManager';
import { 
  subscribePlenarySessions, 
  savePlenarySessionToFirestore, 
  reopenPlenarySessionInFirestore, 
  updatePlenarySessionStatusInFirestore,
  deletePlenarySessionFromFirestore 
} from '../lib/firestoreSync';
import { unifyAndDeduplicateCouncillors } from '../utils/councillorUnification';
import { getCouncillorPhotoUrl } from '../utils/councillorPhotos';
import { sanitizePlenarySessions, sanitizePlenarySession } from '../utils/sanitizeAgenda';
import { ITAPURANGA_ATTENDANCE_RECORDS } from '../data/itapurangaAttendanceData';
import { safeStorage } from '../utils/safeStorage';
import { formatProcessNumberDisplay } from '../utils/legislativeNumbering';

interface PlenarySessionManagerProps {
  councillors: Councillor[];
  processes: LegislativeProcess[];
  protocols: DocumentProtocol[];
  onSaveAtaToLibrary: (draft: AtaDraft) => void;
  onNavigateToEditor: (draft: AtaDraft) => void;
  onSendToGenerator?: (session: PlenarySession) => void;
  chamberName: string;
  currentUser?: UserSessionProfile;
  onRegisterPresence?: (councillorId: string) => void;
  onNavigate?: (tab: any) => void;
  initialSessionId?: string;
  onActiveSessionChange?: (session: PlenarySession) => void;
}

export const PlenarySessionManager: React.FC<PlenarySessionManagerProps> = ({
  councillors,
  processes,
  protocols,
  onSaveAtaToLibrary,
  onNavigateToEditor,
  onSendToGenerator,
  chamberName,
  currentUser,
  onRegisterPresence,
  onNavigate,
  initialSessionId,
  onActiveSessionChange
}) => {
  // State for all sessions
  const [sessions, setSessions] = useState<PlenarySession[]>(() => {
    const saved = safeStorage.getItem('redactor_plenary_sessions');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          if (parsed.length < 50 || !parsed.some((s: any) => s.id.startsWith('session_itap_'))) {
            const initialMap = new Map(INITIAL_PLENARY_SESSIONS.map(s => [s.id, s]));
            const customOnly = parsed.filter((s: any) => !initialMap.has(s.id));
            return sanitizePlenarySessions([...customOnly, ...INITIAL_PLENARY_SESSIONS]);
          }
          return sanitizePlenarySessions(parsed);
        }
      } catch (e) {
        return sanitizePlenarySessions(INITIAL_PLENARY_SESSIONS);
      }
    }
    return sanitizePlenarySessions(INITIAL_PLENARY_SESSIONS);
  });

  // Currently selected session ID
  const [activeSessionId, setActiveSessionId] = useState<string>(() => {
    return sessions[0]?.id || 'session_14_2026';
  });

  // Active sub-tab inside Plenary Module
  const [subTab, setSubTab] = useState<
    'scheduling' | 'attendance' | 'previousAta' | 'pequenoExpediente' | 'speeches' | 'ordemDoDia' | 'mesaElection' | 'ataGeneration'
  >('attendance');

  // Sync with initialSessionId if navigated from outside
  useEffect(() => {
    if (initialSessionId) {
      setActiveSessionId(initialSessionId);
      setSubTab('attendance');
    }
  }, [initialSessionId]);

  // New Session Modal State
  const [isNewSessionModalOpen, setIsNewSessionModalOpen] = useState(false);

  // Import Modal State
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [importTarget, setImportTarget] = useState<'pequenoExpediente' | 'ordemDoDia'>('ordemDoDia');
  const [importFilter, setImportFilter] = useState<'urgentes' | 'conclusos' | 'todos'>('urgentes');
  const [selectedImportIds, setSelectedImportIds] = useState<string[]>([]);

  // Painel Digital state
  const [isDigitalPanelOpen, setIsDigitalPanelOpen] = useState(false);
  const [activeVotingItemId, setActiveVotingItemId] = useState<string>('');

  // Voting & Attendance Report Modal state
  const [isVotingReportModalOpen, setIsVotingReportModalOpen] = useState(false);
  const [votingReportItemId, setVotingReportItemId] = useState<string | null>(null);
  const [isFullPautaListOpen, setIsFullPautaListOpen] = useState(false);
  const [isAttendanceReportModalOpen, setIsAttendanceReportModalOpen] = useState(false);

  const handleExportAttendancePdf = () => {
    try {
      exportSessionAttendancePdf(activeSession, unifiedAttendance, chamberName);
      showToast('success', 'PDF da Lista Oficial de Presença gerado com sucesso!');
    } catch (e) {
      console.error('Erro ao exportar PDF de presença:', e);
      setIsAttendanceReportModalOpen(true);
    }
  };

  const handleOpenGeneralVotingReport = () => {
    setVotingReportItemId(null);
    setIsVotingReportModalOpen(true);
  };

  const handleOpenIndividualVotingReport = (itemId: string) => {
    setVotingReportItemId(itemId);
    setIsVotingReportModalOpen(true);
  };

  const handleExportBatchVotingPdf = (onlyVoted: boolean = false) => {
    try {
      const res = exportBatchVotingBoardPdf(activeSession, unifiedAttendance, { onlyVoted, chamberName });
      showToast('success', `Caderno com ${res.count} Quadros de Votação baixado com sucesso!`);
    } catch (e: any) {
      console.error('Erro ao exportar PDF em massa:', e);
      showToast('warning', e?.message || 'Erro ao exportar os quadros de votação em lote.');
    }
  };

  const handleExportAllVotedProjectsPdf = () => {
    try {
      const res = exportAllVotedProjectsVotingBoardPdf(activeSession, unifiedAttendance, {
        format: 'caderno_completo',
        chamberName
      });
      showToast('success', `Caderno Oficial com ${res.count} Quadros de Projetos Votados baixado com sucesso!`);
    } catch (e: any) {
      console.error('Erro ao exportar todos os projetos votados:', e);
      showToast('warning', e?.message || 'Nenhum projeto votado foi encontrado nesta sessão para exportação.');
    }
  };

  const handleExportConsolidatedMatrixPdf = () => {
    try {
      const res = exportConsolidatedVotingMatrixPdf(activeSession, unifiedAttendance, chamberName);
      showToast('success', `Mapa Geral Consolidado (Matriz de ${res.count} Projetos Votados) baixado em PDF com sucesso!`);
    } catch (e: any) {
      console.error('Erro ao exportar matriz consolidada de votação:', e);
      showToast('warning', e?.message || 'Nenhum projeto votado para gerar a matriz consolidada.');
    }
  };

  const handleExportCurrentItemVotingPdf = (item: PlenaryAgendaItem) => {
    try {
      exportIndividualVotingBoardPdf(activeSession, item, unifiedAttendance, chamberName);
      showToast('success', `PDF do Quadro de Votação do ${item.type} nº ${item.number} gerado com sucesso!`);
    } catch (e) {
      console.error('Erro ao exportar PDF do quadro:', e);
      handleOpenIndividualVotingReport(item.id);
    }
  };

  // Speaker & Timer state for Grande Expediente
  const [speakerName, setSpeakerName] = useState('');
  const [speakerParty, setSpeakerParty] = useState('');
  const [speakerSection, setSpeakerSection] = useState<'Grande Expediente' | 'Pequeno Expediente' | 'Explicações Pessoais' | 'Ordem do Dia'>('Grande Expediente');
  const [speakerSeconds, setSpeakerSeconds] = useState(300); // Default 5 mins
  const [speakerTotalSeconds, setSpeakerTotalSeconds] = useState(300);
  const [isTimerRunning, setIsTimerRunning] = useState(false);
  const [isShuffleAnimating, setIsShuffleAnimating] = useState(false);

  // Reopen Modal, Reset Vote Modal & In-App Toast
  const [isReopenModalOpen, setIsReopenModalOpen] = useState(false);
  const [itemToResetVote, setItemToResetVote] = useState<PlenaryAgendaItem | null>(null);
  const [toastNotification, setToastNotification] = useState<{ type: 'success' | 'warning' | 'info'; message: string } | null>(null);

  const showToast = (type: 'success' | 'warning' | 'info', message: string) => {
    setToastNotification({ type, message });
    setTimeout(() => {
      setToastNotification(prev => (prev?.message === message ? null : prev));
    }, 4500);
  };

  // Timer interval effect
  useEffect(() => {
    let interval: any = null;
    if (isTimerRunning && speakerSeconds > 0) {
      interval = setInterval(() => {
        setSpeakerSeconds(prev => prev - 1);
      }, 1000);
    } else if (speakerSeconds <= 0 && isTimerRunning) {
      setIsTimerRunning(false);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isTimerRunning, speakerSeconds]);

  // Real-time synchronization with Firestore, preserving any locally created custom sessions
  useEffect(() => {
    const unsub = subscribePlenarySessions((data) => {
      if (data && data.length > 0) {
        setSessions(prev => {
          const cloudIds = new Set(data.map(c => c.id));
          const localCustom = prev.filter(p => !cloudIds.has(p.id) && (p.id.startsWith('session_custom_') || p.id.startsWith('session_')));
          
          // Preserva ausências definidas localmente caso a versão remota ainda não as possua
          const merged = data.map(remoteSess => {
            const localSess = prev.find(p => p.id === remoteSess.id);
            if (localSess && localSess.councillorsAttendance && localSess.councillorsAttendance.some(c => c.status !== 'presente')) {
              if (!remoteSess.councillorsAttendance || !remoteSess.councillorsAttendance.some(c => c.status !== 'presente')) {
                return {
                  ...remoteSess,
                  councillorsAttendance: localSess.councillorsAttendance
                };
              }
            }
            return remoteSess;
          });

          const combined = [...localCustom, ...merged];
          const clean = sanitizePlenarySessions(combined);
          safeStorage.setItem('redactor_plenary_sessions', JSON.stringify(clean));
          return clean;
        });
      }
    });
    return () => unsub();
  }, []);

  // Synchronize with safeStorage
  useEffect(() => {
    const clean = sanitizePlenarySessions(sessions);
    safeStorage.setItem('redactor_plenary_sessions', JSON.stringify(clean));
  }, [sessions]);

  // Current session object with guaranteed sanitization and fallback
  const activeSession = React.useMemo(() => {
    const found = sessions.find(s => s.id === activeSessionId) || sessions[0] || INITIAL_PLENARY_SESSIONS[0];
    return sanitizePlenarySession(found);
  }, [sessions, activeSessionId]);

  // Trava de segurança regimental: quando a sessão é formalmente concluída/encerrada, edições diretas ficam bloqueadas
  const isSessionClosed = activeSession.status === 'concluida';

  // Update current session helper and save to Firestore
  const updateActiveSession = (updater: (prev: PlenarySession) => PlenarySession) => {
    const current = sessions.find(s => s.id === activeSession.id) || activeSession;
    const updatedSession = sanitizePlenarySession(updater(current));

    setSessions(prev => {
      const updatedList = prev.map(s => (s.id === activeSession.id ? updatedSession : s));
      safeStorage.setItem('redactor_plenary_sessions', JSON.stringify(updatedList));
      return updatedList;
    });

    savePlenarySessionToFirestore(updatedSession);
    if (onActiveSessionChange) {
      onActiveSessionChange(updatedSession);
    }
  };

  // =========================================================
  // CALCULATIONS FOR QUORUM & ATTENDANCE (UNIFIED)
  // =========================================================
  const unifiedAttendance = React.useMemo(() => {
    const rawList = activeSession.councillorsAttendance && activeSession.councillorsAttendance.length > 0
      ? activeSession.councillorsAttendance
      : councillors;
    return unifyAndDeduplicateCouncillors(rawList);
  }, [activeSession.councillorsAttendance, councillors]);

  const totalCouncillorsCount = unifiedAttendance.length;
  const presentCouncillors = unifiedAttendance.filter(c => c.status === 'presente');
  const presentCount = presentCouncillors.length;
  
  // Quorum Minimum for Session Opening (Maioria Absoluta: e.g. Math.floor(11 / 2) + 1 = 6)
  const minimumOpeningQuorum = Math.floor(totalCouncillorsCount / 2) + 1;
  const hasOpeningQuorum = presentCount >= minimumOpeningQuorum;

  // Item ativo na ordem sequencial da Ordem do Dia
  const currentSequentialItem = React.useMemo(() => {
    if (!activeSession.agendaItems || activeSession.agendaItems.length === 0) return null;
    const activeById = activeSession.agendaItems.find(i => i.id === activeSession.activeAgendaItemId);
    if (activeById) return activeById;
    const openItem = activeSession.agendaItems.find(i => i.votingStatus === 'aberta');
    if (openItem) return openItem;
    const pendingItem = activeSession.agendaItems.find(i => i.result === 'pendente' && i.votingStatus !== 'concluida');
    if (pendingItem) return pendingItem;
    return activeSession.agendaItems[0];
  }, [activeSession.agendaItems, activeSession.activeAgendaItemId]);

  const currentSequentialIndex = currentSequentialItem 
    ? activeSession.agendaItems.findIndex(i => i.id === currentSequentialItem.id) 
    : -1;

  // =========================================================
  // ATTENDANCE HANDLERS
  // =========================================================
  const handleToggleAttendance = (councillorId: string, status: Councillor['status']) => {
    if (isSessionClosed) {
      alert("A sessão está encerrada. Clique no botão 'REABRIR SESSÃO' no topo para alterar a frequência dos parlamentares.");
      return;
    }
    updateActiveSession(prev => {
      // Garante uma base completa e consistente dos 11 vereadores
      const sourceList = (prev.councillorsAttendance && prev.councillorsAttendance.length >= 11)
        ? prev.councillorsAttendance
        : unifiedAttendance;
      const base = unifyAndDeduplicateCouncillors(sourceList);
      
      const updatedAttendance = base.map(c => {
        if (c.id === councillorId) {
          return { ...c, status };
        }
        return c;
      });

      return {
        ...prev,
        councillorsAttendance: updatedAttendance
      };
    });
  };

  const handleMarkAllPresent = () => {
    if (isSessionClosed) {
      alert("A sessão está encerrada. Reabra a sessão para alterar a lista de presença.");
      return;
    }
    updateActiveSession(prev => {
      const base = unifyAndDeduplicateCouncillors(prev.councillorsAttendance || councillors);
      return {
        ...prev,
        councillorsAttendance: base.map(c => ({ ...c, status: 'presente' }))
      };
    });
  };

  // Identifica a lista oficial de presença vinculada a esta sessão
  const linkedOfficialAttendance = React.useMemo(() => {
    if (!activeSession) return null;
    const sessionDate = activeSession.sessionInfo?.date;
    const sessionDateIso = sessionDate?.includes('/')
      ? sessionDate.split('/').reverse().join('-')
      : sessionDate;

    return ITAPURANGA_ATTENDANCE_RECORDS.find(r => {
      if (activeSession.presenceRecordId && r.id === activeSession.presenceRecordId) return true;
      if (activeSession.presencePortalId && r.portalRowId === activeSession.presencePortalId) return true;
      return r.dateIso === sessionDateIso || r.date === sessionDate;
    }) || null;
  }, [activeSession]);

  // Restaura as presenças e ausências oficiais conforme a lista nominal assinada
  const handleResetToOfficialAttendance = () => {
    if (isSessionClosed) {
      alert("A sessão está encerrada. Reabra a sessão para sincronizar a frequência oficial.");
      return;
    }
    if (!activeSession || !linkedOfficialAttendance) return;
    updateActiveSession(prev => ({
      ...prev,
      presenceRecordId: linkedOfficialAttendance.id,
      presencePortalId: linkedOfficialAttendance.portalRowId,
      presencePdfUrl: linkedOfficialAttendance.pdfUrl,
      presencePdfTitle: linkedOfficialAttendance.pdfTitle,
      presencePortalUrl: linkedOfficialAttendance.portalUrl,
      presentCouncillorsCount: linkedOfficialAttendance.presentCount,
      absentCouncillorsCount: linkedOfficialAttendance.absentCount,
      attendanceRate: linkedOfficialAttendance.attendanceRate,
      officialPresencePublished: true,
      councillorsAttendance: linkedOfficialAttendance.councillorsAttendance && linkedOfficialAttendance.councillorsAttendance.length > 0
        ? linkedOfficialAttendance.councillorsAttendance
        : prev.councillorsAttendance
    }));
  };

  // =========================================================
  // GESTÃO DE SUBSTITUIÇÕES DA MESA DIRETORA (REGIMENTAL)
  // =========================================================
  const handleAssignBoardSubstitute = (
    role: 'Presidente' | 'Vice-Presidente' | '1º Secretário' | '2º Secretário',
    substituteId: string,
    substituteName: string,
    originalName: string
  ) => {
    if (isSessionClosed) {
      alert("A sessão está encerrada. Reabra a sessão para alterar os membros substitutos da Mesa Diretora.");
      return;
    }
    updateActiveSession(prev => {
      const currentSubs = prev.sessionInfo?.boardSubstitutions || [];
      const filtered = currentSubs.filter(s => s.role !== role);
      const newSub: BoardSubstitution = {
        role,
        originalMemberName: originalName,
        substituteCouncillorId: substituteId,
        substituteCouncillorName: substituteName,
        reason: 'Ausência regimental do titular'
      };

      const updatedSubs = [...filtered, newSub];

      const newInfo: SessionInfo = {
        ...prev.sessionInfo,
        boardSubstitutions: updatedSubs,
        ...(role === 'Presidente' ? { substitutedPresidentName: substituteName } : {}),
        ...(role === 'Vice-Presidente' ? { substitutedVicePresidentName: substituteName } : {}),
        ...(role === '1º Secretário' ? { substitutedSecretaryName: substituteName } : {}),
      };

      return {
        ...prev,
        sessionInfo: newInfo
      };
    });
  };

  const handleClearBoardSubstitute = (role: 'Presidente' | 'Vice-Presidente' | '1º Secretário' | '2º Secretário') => {
    if (isSessionClosed) {
      alert("A sessão está encerrada. Reabra a sessão para alterar os membros substitutos da Mesa Diretora.");
      return;
    }
    updateActiveSession(prev => {
      const currentSubs = prev.sessionInfo?.boardSubstitutions || [];
      const updatedSubs = currentSubs.filter(s => s.role !== role);
      const newInfo: SessionInfo = {
        ...prev.sessionInfo,
        boardSubstitutions: updatedSubs,
        ...(role === 'Presidente' ? { substitutedPresidentName: undefined } : {}),
        ...(role === 'Vice-Presidente' ? { substitutedVicePresidentName: undefined } : {}),
        ...(role === '1º Secretário' ? { substitutedSecretaryName: undefined } : {}),
      };
      return {
        ...prev,
        sessionInfo: newInfo
      };
    });
  };

  const hasUnresolvedMesaSubstitutions = React.useMemo(() => {
    if (!activeSession) return false;
    const info = activeSession.sessionInfo;
    const list = unifiedAttendance;

    const titPres = list.find(c => c.fullName === info.presidentName || (c.role && c.role.toLowerCase() === 'presidente'));
    const isPresAbsent = titPres ? titPres.status !== 'presente' : false;
    const hasPresSub = Boolean(info.substitutedPresidentName || info.boardSubstitutions?.some(s => s.role === 'Presidente'));

    const titSec = list.find(c => c.fullName === info.secretaryName || (c.role && (c.role.toLowerCase().includes('1º secretário') || c.role.toLowerCase() === 'secretário')));
    const isSecAbsent = titSec ? titSec.status !== 'presente' : false;
    const hasSecSub = Boolean(info.substitutedSecretaryName || info.boardSubstitutions?.some(s => s.role === '1º Secretário' || s.role === 'Secretário'));

    const titVice = list.find(c => c.fullName === info.vicePresidentName || (c.role && (c.role.toLowerCase().includes('vice-presidente') || c.role.toLowerCase().includes('vice presidente') || c.role.toLowerCase() === 'vice')));
    const isVicePresPresiding = Boolean(
      isPresAbsent &&
      titVice &&
      (
        info.substitutedPresidentName === titVice.fullName ||
        info.boardSubstitutions?.some(s => s.role === 'Presidente' && s.substituteCouncillorName === titVice.fullName)
      )
    );
    const isViceAbsent = titVice ? titVice.status !== 'presente' : false;
    const hasViceSub = Boolean(info.substitutedVicePresidentName || info.boardSubstitutions?.some(s => s.role === 'Vice-Presidente'));
    const isViceOpen = isVicePresPresiding || isViceAbsent;

    return (isPresAbsent && !hasPresSub) || (isSecAbsent && !hasSecSub) || (isViceOpen && !hasViceSub);
  }, [activeSession, unifiedAttendance]);

  // =========================================================
  // SESSION LIFECYCLE (INÍCIO, FIM, REABRIR SESSÃO)
  // =========================================================
  const handleStartPlenarySession = async () => {
    const startTime = new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
    const targetId = activeSession.id;
    let newSessionObj: PlenarySession | null = null;

    setSessions(prev => {
      const updatedList = prev.map(s => {
        if (s.id === targetId) {
          const updated: PlenarySession = sanitizePlenarySession({
            ...s,
            status: 'em_andamento' as const,
            actualStartTime: startTime,
            sessionInfo: {
              ...s.sessionInfo,
              startTime
            },
            updatedAt: new Date().toISOString()
          });
          newSessionObj = updated;
          return updated;
        }
        return s;
      });
      safeStorage.setItem('redactor_plenary_sessions', JSON.stringify(updatedList));
      return updatedList;
    });

    if (newSessionObj) {
      await savePlenarySessionToFirestore(newSessionObj);
    }
    await updatePlenarySessionStatusInFirestore(targetId, 'em_andamento', {
      actualStartTime: startTime
    });
    showToast('success', `Sessão iniciada às ${startTime}h! Painel e terminais sincronizados.`);
  };

  const handleConcludePlenarySession = async () => {
    const now = new Date();
    const endTime = now.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
    const closingDate = now.toLocaleDateString('pt-BR');
    const targetId = activeSession.id;

    // Preserva rigorosamente as presenças e ausências definidas pelo operador
    const attendanceToSave = (activeSession.councillorsAttendance && activeSession.councillorsAttendance.length >= 11)
      ? activeSession.councillorsAttendance
      : unifiedAttendance;

    const updatedSession: PlenarySession = sanitizePlenarySession({
      ...activeSession,
      status: 'concluida' as const,
      actualEndTime: endTime,
      closingDate,
      councillorsAttendance: attendanceToSave,
      sessionInfo: {
        ...activeSession.sessionInfo,
        endTime
      },
      updatedAt: now.toISOString()
    });

    setSessions(prev => {
      const updatedList = prev.map(s => (s.id === targetId ? updatedSession : s));
      safeStorage.setItem('redactor_plenary_sessions', JSON.stringify(updatedList));
      return updatedList;
    });

    // Salva a sessão com as presenças/ausências no Firestore
    await savePlenarySessionToFirestore(updatedSession);
    if (onActiveSessionChange) {
      onActiveSessionChange(updatedSession);
    }

    showToast('success', `Sessão concluída com sucesso (${closingDate} às ${endTime}h). Frequências e ausências preservadas e pauta oficializada.`);
    setSubTab('ataGeneration');
  };

  const handleUndoSessionOpening = async () => {
    const targetId = activeSession.id;

    const updatedSession: PlenarySession = sanitizePlenarySession({
      ...activeSession,
      status: 'concluida' as const,
      reopenedAt: undefined,
      reopenNotes: undefined,
      updatedAt: new Date().toISOString()
    });

    setSessions(prev => {
      const updatedList = prev.map(s => (s.id === targetId ? updatedSession : s));
      safeStorage.setItem('redactor_plenary_sessions', JSON.stringify(updatedList));
      return updatedList;
    });

    await savePlenarySessionToFirestore(updatedSession);
    if (onActiveSessionChange) {
      onActiveSessionChange(updatedSession);
    }
    showToast('info', 'Abertura da sessão desfeita. A sessão retornou ao estado fechado/concluído.');
  };

  const handleOpenReopenModal = () => {
    setIsReopenModalOpen(true);
  };

  const handleConfirmReopenSession = async () => {
    const now = new Date();
    const reopenTime = now.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
    const reopenDate = now.toLocaleDateString('pt-BR');
    const note = `Sessão reaberta para registros e alterações em ${reopenDate} às ${reopenTime}h`;
    const reopenedAt = now.toISOString();
    const targetId = activeSession.id;
    let newSessionObj: PlenarySession | null = null;

    // 1. Atualização otimista imediata do estado local
    setSessions(prev => {
      const updatedList = prev.map(s => {
        if (s.id === targetId) {
          const updated: PlenarySession = sanitizePlenarySession({
            ...s,
            status: 'em_andamento' as const,
            reopenedAt,
            reopenNotes: note,
            updatedAt: reopenedAt
          });
          newSessionObj = updated;
          return updated;
        }
        return s;
      });
      safeStorage.setItem('redactor_plenary_sessions', JSON.stringify(updatedList));
      return updatedList;
    });

    setIsReopenModalOpen(false);

    // 2. Persistência atômica no Firestore sem erros de campos indefinidos
    if (newSessionObj) {
      await savePlenarySessionToFirestore(newSessionObj);
    }
    await reopenPlenarySessionInFirestore(targetId, note);

    showToast('success', 'Sessão plenária reaberta com sucesso! Todos os registros, presenças e votações estão liberados.');
  };

  // =========================================================
  // SORTEIO DE ORADORES (GRANDE EXPEDIENTE)
  // =========================================================
  const handleRunSpeakerSorteio = () => {
    if (isSessionClosed) {
      alert("A sessão está encerrada. Reabra a sessão para realizar novo sorteio de oradores.");
      return;
    }
    setIsShuffleAnimating(true);
    setTimeout(() => {
      const presentList = activeSession.councillorsAttendance
        .filter(c => c.status === 'presente')
        .map(c => c.parliamentaryName || c.fullName);

      // Fisher-Yates shuffle
      const shuffled = [...presentList];
      for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
      }

      updateActiveSession(prev => ({
        ...prev,
        speakerDrawResults: shuffled
      }));

      setIsShuffleAnimating(false);
    }, 700);
  };

  const handleSelectSpeakerForTimer = (name: string, party?: string, totalSecs: number = 300) => {
    setSpeakerName(name);
    setSpeakerParty(party || '');
    setSpeakerSeconds(totalSecs);
    setSpeakerTotalSeconds(totalSecs);
    setIsTimerRunning(true);
  };

  // =========================================================
  // NEW SESSION FORM STATES
  // =========================================================
  const [newSessionType, setNewSessionType] = useState<SessionType>('ordinaria');
  const [newSessionNumber, setNewSessionNumber] = useState('15ª');
  const [newSessionDate, setNewSessionDate] = useState(new Date().toISOString().split('T')[0]);
  const [newSessionTime, setNewSessionTime] = useState('19:00');

  const handleCreateNewSession = (e: React.FormEvent) => {
    e.preventDefault();
    const newSession: PlenarySession = {
      id: `session_${Date.now()}`,
      status: 'agendada',
      sessionInfo: {
        chamberName,
        state: 'GO',
        legislature: '19ª Legislatura (2025-2028)',
        legislativeSession: '2ª Sessão Legislativa',
        sessionType: newSessionType,
        sessionNumber: newSessionNumber,
        date: newSessionDate,
        startTime: newSessionTime,
        endTime: '21:30',
        location: 'Plenário Vereador Hugo Coelho',
        presidentName: councillors.find(c => c.role === 'Presidente')?.fullName || 'Presidente da Mesa',
        secretaryName: councillors.find(c => c.role === '1º Secretário')?.fullName || '1º Secretário'
      },
      councillorsAttendance: councillors.map(c => ({ ...c, status: 'presente' })),
      previousAtaVoting: {
        previousSessionTitle: `Ata da ${activeSession.sessionInfo.sessionNumber} Sessão ${activeSession.sessionInfo.sessionType}`,
        status: 'aprovada_unanimidade',
        notes: 'Sem restrições.'
      },
      pequenoExpedienteItems: [],
      speeches: [],
      agendaItems: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    const updated = [newSession, ...sessions];
    setSessions(updated);
    safeStorage.setItem('redactor_plenary_sessions', JSON.stringify(updated));
    setActiveSessionId(newSession.id);
    setIsNewSessionModalOpen(false);
    savePlenarySessionToFirestore(newSession);
    showToast('success', `Nova sessão (${newSessionNumber} Sessão ${newSessionType}) criada com sucesso.`);
  };

  // =========================================================
  // EXCLUSÃO DE SESSÃO PLENÁRIA (ORDINÁRIA, EXTRAORDINÁRIA OU SOLENE)
  // =========================================================
  const [isDeleteSessionModalOpen, setIsDeleteSessionModalOpen] = useState(false);
  const [sessionToDelete, setSessionToDelete] = useState<PlenarySession | null>(null);

  const handleOpenDeleteModal = (session: PlenarySession) => {
    setSessionToDelete(session);
    setIsDeleteSessionModalOpen(true);
  };

  const handleConfirmDeleteSession = async () => {
    if (!sessionToDelete) return;
    const targetId = sessionToDelete.id;
    const sNum = sessionToDelete.sessionInfo?.sessionNumber || 'Sessão';
    const sType = sessionToDelete.sessionInfo?.sessionType || 'Ordinária';
    const sDate = sessionToDelete.sessionInfo?.date || '';
    const sessionTitle = `${sNum} Sessão ${sType} (${sDate})`;

    // Filter local sessions
    const updated = sessions.filter(s => s.id !== targetId);
    setSessions(updated);
    safeStorage.setItem('redactor_plenary_sessions', JSON.stringify(updated));

    // Switch active session to next available session
    if (activeSessionId === targetId) {
      if (updated.length > 0) {
        setActiveSessionId(updated[0].id);
      }
    }

    setIsDeleteSessionModalOpen(false);
    setSessionToDelete(null);

    // Persist deletion in Firestore and localStorage blacklist
    await deletePlenarySessionFromFirestore(targetId);
    showToast('success', `${sessionTitle} excluída com sucesso.`);
  };

  // =========================================================
  // IMPORT PROCESSES & PROTOCOLS MODAL HANDLERS
  // =========================================================
  const openImportModal = (target: 'pequenoExpediente' | 'ordemDoDia') => {
    if (isSessionClosed) {
      alert("A sessão está encerrada. Clique em 'REABRIR SESSÃO' no topo para importar novas matérias.");
      return;
    }
    setImportTarget(target);
    setSelectedImportIds([]);
    setIsImportModalOpen(true);
  };

  const handleConfirmImport = () => {
    if (isSessionClosed) {
      alert("A sessão está encerrada. Reabra a sessão para incluir matérias.");
      return;
    }
    if (selectedImportIds.length === 0) {
      alert("Selecione ao menos um item para importar.");
      return;
    }

    if (importTarget === 'ordemDoDia') {
      const selectedProcesses = processes.filter(p => selectedImportIds.includes(p.id));
      const newAgendaItems: PlenaryAgendaItem[] = selectedProcesses.map(p => ({
        id: `agenda_proc_${p.id}`,
        type: p.propositionType,
        number: p.propositionNumber,
        author: p.author,
        summary: p.summary,
        result: 'pendente',
        votingType: 'unanimidade',
        quorumRequired: p.urgency === 'urgencia_especial' ? 'maioria_qualificada_2_3' : 'maioria_simples',
        stage: '1a_discussao',
        votesInFavor: [],
        votesAgainst: [],
        abstentions: []
      }));

      // Filter out existing
      const existingIds = new Set(activeSession.agendaItems.map(item => item.id));
      const filteredNew = newAgendaItems.filter(item => !existingIds.has(item.id));

      updateActiveSession(prev => ({
        ...prev,
        agendaItems: [...prev.agendaItems, ...filteredNew]
      }));

      alert(`${filteredNew.length} matéria(s) inclusa(s) na Ordem do Dia!`);
    } else {
      // Import into Pequeno Expediente
      // Can be either protocols or processes
      const selectedProts = protocols.filter(p => selectedImportIds.includes(p.id));
      const selectedProcs = processes.filter(p => selectedImportIds.includes(p.id));

      const newPeqFromProt = selectedProts.map(p => ({
        id: `peq_prot_${p.id}`,
        type: p.documentType,
        number: p.documentNumber || p.protocolNumber,
        author: p.author,
        summary: p.summary,
        destination: p.targetDepartment || 'Lido em Plenário e encaminhado para autuação.',
        status: 'pendente' as const
      }));

      const newPeqFromProc = selectedProcs.map(p => ({
        id: `peq_proc_${p.id}`,
        type: p.propositionType,
        number: p.propositionNumber,
        author: p.author,
        summary: p.summary,
        destination: 'Lido no Pequeno Expediente.',
        status: 'pendente' as const
      }));

      const combined = [...newPeqFromProt, ...newPeqFromProc];

      updateActiveSession(prev => ({
        ...prev,
        pequenoExpedienteItems: [...prev.pequenoExpedienteItems, ...combined]
      }));

      alert(`${combined.length} matéria(s) adicionada(s) ao Pequeno Expediente!`);
    }

    setIsImportModalOpen(false);
  };

  // =========================================================
  // INDIVIDUAL VOTING HANDLER
  // =========================================================
  const handleCastIndividualVote = (agendaItemId: string, councillorId: string, councillorName: string, vote: 'sim' | 'nao' | 'abstencao' | 'nao_vota') => {
    if (isSessionClosed) {
      alert("A sessão está encerrada. Clique no botão 'REABRIR SESSÃO' no topo para poder lançar ou alterar votos.");
      return;
    }
    updateActiveSession(prev => ({
      ...prev,
      agendaItems: prev.agendaItems.map(item => {
        if (item.id !== agendaItemId) return item;

        const currentVotes = item.individualVotes || [];
        const updatedIndividual = [
          ...currentVotes.filter(v => v.councillorId !== councillorId),
          { councillorId, councillorName, vote }
        ];

        // Recalculate tally lists
        const simVotes = updatedIndividual.filter(v => v.vote === 'sim').map(v => v.councillorName);
        const naoVotes = updatedIndividual.filter(v => v.vote === 'nao').map(v => v.councillorName);
        const abstentionVotes = updatedIndividual.filter(v => v.vote === 'abstencao').map(v => v.councillorName);

        // Determine result based on required quorum
        let autoResult: PlenaryAgendaItem['result'] = 'pendente';
        const totalSim = simVotes.length;
        const totalNao = naoVotes.length;

        if (totalSim > 0 || totalNao > 0) {
          if (item.quorumRequired === 'maioria_qualificada_2_3') {
            const requiredTwoThirds = Math.ceil((totalCouncillorsCount * 2) / 3);
            autoResult = totalSim >= requiredTwoThirds ? 'aprovado' : 'rejeitado';
          } else {
            autoResult = totalSim > totalNao ? 'aprovado' : 'rejeitado';
          }
        }

        return {
          ...item,
          individualVotes: updatedIndividual,
          votesInFavor: simVotes,
          votesAgainst: naoVotes,
          abstentions: abstentionVotes,
          result: autoResult,
          votingType: (totalSim > 0 && totalNao === 0 && abstentionVotes.length === 0) ? 'unanimidade' : 'maioria_simples'
        };
      })
    }));
  };

  // Batch vote unanimous
  const handleQuickUnanimousApproval = (agendaItemId: string) => {
    if (isSessionClosed) {
      alert("A sessão está encerrada. Clique em 'REABRIR SESSÃO' no topo para registrar aprovação por unanimidade.");
      return;
    }
    const presidingName = getPresidingPresidentName(activeSession.sessionInfo);
    const targetItem = activeSession.agendaItems.find(i => i.id === agendaItemId);
    const requires23 = targetItem?.quorumRequired === 'maioria_qualificada_2_3';

    // Vereadores que votam favoravelmente (excluindo presidente da sessão se não for 2/3)
    const votingCouncillors = presentCouncillors.filter(c => {
      if (requires23) return true;
      return !isPresidingOfficer(c, presidingName);
    });
    const favorNames = votingCouncillors.map(c => c.parliamentaryName || c.fullName);

    const individualVotes = presentCouncillors.map(c => {
      const isPres = isPresidingOfficer(c, presidingName);
      if (isPres && !requires23) {
        return {
          councillorId: c.id,
          councillorName: c.parliamentaryName || c.fullName,
          vote: 'nao_vota' as const
        };
      }
      return {
        councillorId: c.id,
        councillorName: c.parliamentaryName || c.fullName,
        vote: 'sim' as const
      };
    });

    updateActiveSession(prev => ({
      ...prev,
      agendaItems: prev.agendaItems.map(item => {
        if (item.id !== agendaItemId) return item;
        return {
          ...item,
          result: 'aprovado',
          votingType: 'unanimidade',
          votesInFavor: favorNames,
          votesAgainst: [],
          abstentions: [],
          individualVotes
        };
      })
    }));
  };

  // =========================================================
  // RESET / CLEAR VOTING FOR AN AGENDA ITEM
  // =========================================================
  const handleResetAgendaItemVote = (agendaItemId: string) => {
    if (isSessionClosed) {
      showToast('warning', "A sessão está encerrada. Clique no botão 'REABRIR SESSÃO' no topo para desfazer ou reiniciar votações.");
      return;
    }
    const item = activeSession.agendaItems.find(i => i.id === agendaItemId);
    const hasVotes = item && (
      (item.individualVotes && item.individualVotes.length > 0) ||
      (item.votesInFavor && item.votesInFavor.length > 0) ||
      (item.votesAgainst && item.votesAgainst.length > 0) ||
      (item.abstentions && item.abstentions.length > 0) ||
      item.result !== 'pendente'
    );

    if (!hasVotes) {
      showToast('info', "Esta matéria ainda não possui votos registrados para serem desfeitos.");
      return;
    }

    if (item) {
      setItemToResetVote(item);
    }
  };

  const handleConfirmResetVote = () => {
    if (!itemToResetVote) return;
    const targetId = itemToResetVote.id;

    updateActiveSession(prev => ({
      ...prev,
      agendaItems: prev.agendaItems.map(it => {
        if (it.id !== targetId) return it;
        return {
          ...it,
          result: 'pendente',
          votingType: undefined,
          votesInFavor: [],
          votesAgainst: [],
          abstentions: [],
          individualVotes: []
        };
      })
    }));

    const label = `${itemToResetVote.type} nº ${itemToResetVote.number}`;
    setItemToResetVote(null);
    showToast('info', `Votação de ${label} desfeita com sucesso. Todos os votos foram limpos.`);
  };

  // =========================================================
  // GESTÃO SEQUENCIAL DE DISCUSSÃO & VOTAÇÃO DA ORDEM DO DIA
  // =========================================================
  const handleStartDiscussion = (agendaItemId: string) => {
    if (isSessionClosed) {
      showToast('warning', "A sessão está encerrada. Clique no botão 'REABRIR SESSÃO' no topo para poder realizar discussões.");
      return;
    }

    const targetItem = activeSession.agendaItems.find(i => i.id === agendaItemId);
    if (!targetItem) return;

    setActiveVotingItemId(agendaItemId);

    updateActiveSession(prev => ({
      ...prev,
      activeAgendaItemId: agendaItemId,
      agendaItems: prev.agendaItems.map(item => {
        if (item.id === agendaItemId) {
          return {
            ...item,
            discussionStatus: 'em_discussao',
            votingStatus: 'fechada'
          };
        }
        return item;
      })
    }));

    showToast(
      'info',
      `🎙️ Discussão iniciada para ${targetItem.type} nº ${targetItem.number}! A palavra está franqueada aos vereadores.`
    );
  };

  const handleFinishDiscussion = (agendaItemId: string) => {
    if (isSessionClosed) {
      showToast('warning', "A sessão está encerrada.");
      return;
    }

    const targetItem = activeSession.agendaItems.find(i => i.id === agendaItemId);
    if (!targetItem) return;

    updateActiveSession(prev => ({
      ...prev,
      agendaItems: prev.agendaItems.map(item => {
        if (item.id === agendaItemId) {
          return {
            ...item,
            discussionStatus: 'encerrada',
            votingStatus: 'fechada'
          };
        }
        return item;
      })
    }));

    showToast(
      'success',
      `✅ Discussão encerrada para ${targetItem.type} nº ${targetItem.number}! A matéria está liberada para início da votação nominal.`
    );
  };

  const handleReopenDiscussion = (agendaItemId: string) => {
    if (isSessionClosed) {
      showToast('warning', "A sessão está encerrada.");
      return;
    }

    const targetItem = activeSession.agendaItems.find(i => i.id === agendaItemId);
    if (!targetItem) return;

    updateActiveSession(prev => ({
      ...prev,
      agendaItems: prev.agendaItems.map(item => {
        if (item.id === agendaItemId) {
          return {
            ...item,
            discussionStatus: 'em_discussao',
            votingStatus: 'fechada'
          };
        }
        return item;
      })
    }));

    showToast(
      'info',
      `🎙️ Discussão reaberta para ${targetItem.type} nº ${targetItem.number}.`
    );
  };

  const handlePreviousAgendaItem = (currentItemId?: string) => {
    if (isSessionClosed) return;
    const items = activeSession.agendaItems;
    if (!items || items.length === 0) return;
    const currentId = currentItemId || activeSession.activeAgendaItemId || items[0].id;
    const currentIndex = items.findIndex(i => i.id === currentId);
    if (currentIndex > 0) {
      const prevItem = items[currentIndex - 1];
      setActiveVotingItemId(prevItem.id);
      updateActiveSession(prev => ({
        ...prev,
        activeAgendaItemId: prevItem.id
      }));
      showToast('info', `⬅️ Matéria anterior selecionada: ${prevItem.type} nº ${prevItem.number} (Item #${currentIndex} de ${items.length}).`);
    }
  };

  const handleEndDiscussionAndOpenVoting = (agendaItemId: string) => {
    if (isSessionClosed) {
      showToast('warning', "A sessão está encerrada.");
      return;
    }

    const targetItem = activeSession.agendaItems.find(i => i.id === agendaItemId);
    if (!targetItem) return;

    setActiveVotingItemId(agendaItemId);

    updateActiveSession(prev => ({
      ...prev,
      activeAgendaItemId: agendaItemId,
      agendaItems: prev.agendaItems.map(item => {
        if (item.id === agendaItemId) {
          return {
            ...item,
            discussionStatus: 'encerrada',
            votingStatus: 'aberta',
            votingStartedAt: new Date().toISOString()
          };
        }
        if (item.votingStatus === 'aberta') {
          return {
            ...item,
            votingStatus: item.result !== 'pendente' ? 'concluida' : 'fechada'
          };
        }
        return item;
      })
    }));

    showToast(
      'success',
      `🔴 Discussão encerrada e votação nominal aberta para ${targetItem.type} nº ${targetItem.number}! Projeto liberado aos terminais e telão.`
    );
  };

  const handleStartVoting = (agendaItemId: string) => {
    if (isSessionClosed) {
      showToast('warning', "A sessão está encerrada. Clique no botão 'REABRIR SESSÃO' no topo para poder realizar votações.");
      return;
    }

    const targetItem = activeSession.agendaItems.find(i => i.id === agendaItemId);
    if (!targetItem) return;

    setActiveVotingItemId(agendaItemId);

    updateActiveSession(prev => ({
      ...prev,
      activeAgendaItemId: agendaItemId,
      agendaItems: prev.agendaItems.map(item => {
        if (item.id === agendaItemId) {
          return {
            ...item,
            discussionStatus: 'encerrada',
            votingStatus: 'aberta',
            votingStartedAt: new Date().toISOString()
          };
        }
        // Fecha outros itens que porventura estivessem com votação aberta
        if (item.votingStatus === 'aberta') {
          return {
            ...item,
            votingStatus: item.result !== 'pendente' ? 'concluida' : 'fechada'
          };
        }
        return item;
      })
    }));

    showToast(
      'success',
      `🔴 Votação iniciada para ${targetItem.type} nº ${targetItem.number}! Projeto transmitido em tempo real aos Terminais dos Vereadores e Painel TV.`
    );
  };

  const handleFinishVoting = (agendaItemId: string) => {
    if (isSessionClosed) {
      showToast('warning', "A sessão está encerrada. Clique no botão 'REABRIR SESSÃO' no topo para alterar votações.");
      return;
    }

    const targetItem = activeSession.agendaItems.find(i => i.id === agendaItemId);
    if (!targetItem) return;

    // Calcula resultado final
    const currentVotes = targetItem.individualVotes || [];
    const simVotes = currentVotes.filter(v => v.vote === 'sim').map(v => v.councillorName);
    const naoVotes = currentVotes.filter(v => v.vote === 'nao').map(v => v.councillorName);
    const abstentionVotes = currentVotes.filter(v => v.vote === 'abstencao').map(v => v.councillorName);

    let finalResult: PlenaryAgendaItem['result'] = targetItem.result;
    const totalSim = simVotes.length;
    const totalNao = naoVotes.length;

    if (targetItem.quorumRequired === 'maioria_qualificada_2_3') {
      const requiredTwoThirds = Math.ceil((totalCouncillorsCount * 2) / 3);
      finalResult = totalSim >= requiredTwoThirds ? 'aprovado' : 'rejeitado';
    } else {
      finalResult = totalSim > totalNao ? 'aprovado' : (totalNao > totalSim ? 'rejeitado' : 'pendente');
    }

    if (totalSim === 0 && totalNao === 0 && abstentionVotes.length === 0) {
      finalResult = 'pendente';
    }

    updateActiveSession(prev => ({
      ...prev,
      agendaItems: prev.agendaItems.map(item => {
        if (item.id !== agendaItemId) return item;
        return {
          ...item,
          votingStatus: 'concluida',
          votingEndedAt: new Date().toISOString(),
          result: finalResult,
          votesInFavor: simVotes,
          votesAgainst: naoVotes,
          abstentions: abstentionVotes
        };
      })
    }));

    const resultLabel = finalResult === 'aprovado' ? 'APROVADO' : finalResult === 'rejeitado' ? 'REJEITADO' : 'PENDENTE';
    showToast(
      'info',
      `🏁 Votação de ${targetItem.type} nº ${targetItem.number} finalizada! Resultado: ${resultLabel} (${totalSim} SIM, ${totalNao} NÃO, ${abstentionVotes.length} ABS). Avance para o item seguinte da pauta.`
    );
  };

  const handleAdvanceToNextAgendaItem = (currentItemId?: string) => {
    if (isSessionClosed) {
      showToast('warning', "A sessão está encerrada.");
      return;
    }

    const items = activeSession.agendaItems;
    if (!items || items.length === 0) return;

    const currentId = currentItemId || activeSession.activeAgendaItemId || items[0].id;
    const currentIndex = items.findIndex(i => i.id === currentId);

    if (currentIndex >= 0 && currentIndex < items.length - 1) {
      const nextItem = items[currentIndex + 1];
      setActiveVotingItemId(nextItem.id);

      updateActiveSession(prev => ({
        ...prev,
        activeAgendaItemId: nextItem.id
      }));

      showToast(
        'info',
        `➡️ Item seguinte selecionado: ${nextItem.type} nº ${nextItem.number} (Item #${currentIndex + 2} de ${items.length}). Clique em "Iniciar Votação" para abrir aos vereadores.`
      );
    } else {
      showToast('info', '🏁 Esta já é a última matéria da Ordem do Dia!');
    }
  };

  // Generate Ata & Export to Library / Editor
  const handleGenerateFinalAta = () => {
    if (!isSessionClosed) {
      showToast('warning', 'A geração da Ata definitiva requer que a sessão esteja com status: Concluída. Conclua a sessão no topo para prosseguir.');
      return;
    }
    const fullAtaText = generateAtaTextFromPlenary(activeSession);
    const draft: AtaDraft = {
      id: `ata_${activeSession.id}_${Date.now()}`,
      sessionInfo: activeSession.sessionInfo,
      councillors: activeSession.councillorsAttendance,
      pequenoExpedienteItems: activeSession.pequenoExpedienteItems,
      agendaItems: activeSession.agendaItems,
      speeches: activeSession.speeches,
      fullAtaText,
      templateModelUsed: 'Sessão Plenária Regimental com IA',
      status: 'aprovada',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      auditNotes: [
        `Ata gerada e consolidada a partir do Módulo de Sessão Plenária em ${new Date().toLocaleDateString('pt-BR')}.`,
        `Quórum de abertura: ${presentCount} vereadores presentes.`
      ]
    };

    onSaveAtaToLibrary(draft);
    onNavigateToEditor(draft);
  };

  const handleSendToAtaGenerator = () => {
    if (!isSessionClosed) {
      showToast('warning', 'A geração da Ata com IA requer que a sessão esteja com status: Concluída. Conclua a sessão no topo para prosseguir.');
      return;
    }
    if (onSendToGenerator) {
      onSendToGenerator(activeSession);
    } else if (onNavigate) {
      onNavigate('generator');
    }
  };

  // Pequeno Expediente Status Management State & Handlers
  const [peqStatusFilter, setPeqStatusFilter] = useState<'todos' | 'pendente' | 'lida' | 'retirada'>('todos');
  const [withdrawingPeqItem, setWithdrawingPeqItem] = useState<PequenoExpedienteItem | null>(null);
  const [withdrawalReasonText, setWithdrawalReasonText] = useState('A requerimento verbal do Autor em sessão');

  const handleSetPeqItemStatus = (itemId: string, status: 'lida' | 'retirada' | 'pendente', withdrawalReason?: string) => {
    if (isSessionClosed) {
      alert("A sessão está encerrada. Clique em 'REABRIR SESSÃO' no topo para alterar o status das matérias do Pequeno Expediente.");
      return;
    }
    updateActiveSession(prev => ({
      ...prev,
      pequenoExpedienteItems: prev.pequenoExpedienteItems.map(item => {
        if (item.id !== itemId) return item;
        if (status === 'lida') {
          return {
            ...item,
            status: 'lida',
            readAt: undefined,
            withdrawalReason: undefined,
            destination: item.destination || 'Lido no Pequeno Expediente.'
          };
        } else if (status === 'retirada') {
          const reason = withdrawalReason || item.withdrawalReason || 'Retirada de pauta a requerimento em sessão plenária.';
          return {
            ...item,
            status: 'retirada',
            readAt: undefined,
            withdrawalReason: reason,
            destination: `Matéria retirada de pauta (${reason}).`
          };
        } else {
          return {
            ...item,
            status: 'pendente',
            readAt: undefined,
            withdrawalReason: undefined
          };
        }
      })
    }));
  };

  const handleMarkAllPendingAsRead = () => {
    if (isSessionClosed) {
      alert("A sessão está encerrada. Clique em 'REABRIR SESSÃO' no topo para marcar leituras em lote.");
      return;
    }
    updateActiveSession(prev => ({
      ...prev,
      pequenoExpedienteItems: prev.pequenoExpedienteItems.map(item => {
        if (item.status === 'retirada') return item;
        return {
          ...item,
          status: 'lida',
          readAt: undefined,
          destination: item.destination || 'Lido no Pequeno Expediente.'
        };
      })
    }));
  };

  const handleConfirmWithdrawal = () => {
    if (isSessionClosed) {
      alert("A sessão está encerrada. Reabra a sessão para retirar matérias de pauta.");
      return;
    }
    if (!withdrawingPeqItem) return;
    handleSetPeqItemStatus(withdrawingPeqItem.id, 'retirada', withdrawalReasonText);
    setWithdrawingPeqItem(null);
  };

  // Speech form state
  const [newSpeechSpeaker, setNewSpeechSpeaker] = useState('');
  const [newSpeechSection, setNewSpeechSection] = useState<'Pequeno Expediente' | 'Grande Expediente' | 'Explicações Pessoais' | 'Ordem do Dia'>('Grande Expediente');
  const [newSpeechText, setNewSpeechText] = useState('');

  const handleAddSpeech = (e: React.FormEvent) => {
    e.preventDefault();
    if (isSessionClosed) {
      alert("A sessão está encerrada. Clique em 'REABRIR SESSÃO' no topo para registrar discursos dos vereadores.");
      return;
    }
    if (!newSpeechSpeaker || !newSpeechText) return;

    updateActiveSession(prev => ({
      ...prev,
      speeches: [
        ...prev.speeches,
        {
          id: `sp_${Date.now()}`,
          councillorName: newSpeechSpeaker,
          section: newSpeechSection,
          summary2to4Lines: newSpeechText
        }
      ]
    }));

    setNewSpeechSpeaker('');
    setNewSpeechText('');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      {/* Top Banner & Session Selector */}
      <div className="bg-slate-900 border border-slate-800 text-white rounded-2xl p-5 sm:p-6 shadow-xl flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        {/* Left Side: Identity & Meta */}
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-2xl bg-blue-600/20 text-blue-400 flex items-center justify-center shrink-0 border border-blue-500/30 shadow-inner mt-0.5">
            <Vote className="w-6 h-6" />
          </div>
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] uppercase font-black tracking-wider px-2.5 py-0.5 bg-blue-500/20 text-blue-300 border border-blue-500/30 rounded-md">
                Módulo Sessão Plenária
              </span>
              <span className={`text-[11px] uppercase font-black tracking-wider px-2.5 py-0.5 rounded-md border ${
                activeSession.status === 'em_andamento'
                  ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
                  : activeSession.status === 'concluida'
                  ? 'bg-slate-700/60 text-slate-300 border-slate-600'
                  : 'bg-amber-500/20 text-amber-300 border-amber-500/30'
              }`}>
                {activeSession.status === 'em_andamento' && '🔴 Em Andamento'}
                {activeSession.status === 'agendada' && '📅 Agendada'}
                {activeSession.status === 'concluida' && '🔒 Concluída'}
              </span>

              {activeSession.officialPresencePublished && (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-[11px] font-black uppercase tracking-wider bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
                  <ShieldCheck className="w-3 h-3 text-emerald-400" />
                  <span>Presença Vinculada</span>
                </span>
              )}
            </div>

            <h2 className="text-xl sm:text-2xl lg:text-3xl font-black text-white uppercase tracking-tight">
              {activeSession.sessionInfo?.sessionNumber ?? 1}ª Sessão {activeSession.sessionInfo?.sessionType || 'Ordinária'}
            </h2>

            <div className="text-slate-300 text-xs sm:text-sm font-medium flex items-center gap-2 flex-wrap">
              <span>{chamberName} • {activeSession.sessionInfo?.location || 'Plenário Ver. Hugo Coelho'}</span>
              <span>•</span>
              <span>{activeSession.sessionInfo?.date ? (activeSession.sessionInfo.date.includes('/') ? activeSession.sessionInfo.date : new Date(activeSession.sessionInfo.date).toLocaleDateString('pt-BR')) : ''} às {activeSession.sessionInfo?.startTime || '19:00'}h</span>
              {activeSession.sessionInfo?.substitutedPresidentName && (
                <span className="px-2 py-0.5 bg-amber-500/20 text-amber-300 border border-amber-400/40 rounded text-[11px] font-bold">
                  Presidência: {activeSession.sessionInfo.substitutedPresidentName}
                </span>
              )}
              {activeSession.sessionInfo?.substitutedVicePresidentName && (
                <span className="px-2 py-0.5 bg-purple-500/20 text-purple-300 border border-purple-400/40 rounded text-[11px] font-bold">
                  Vice-Presidência: {activeSession.sessionInfo.substitutedVicePresidentName}
                </span>
              )}
              {activeSession.sessionInfo?.substitutedSecretaryName && (
                <span className="px-2 py-0.5 bg-indigo-500/20 text-indigo-300 border border-indigo-400/40 rounded text-[11px] font-bold">
                  Secretário: {activeSession.sessionInfo.substitutedSecretaryName}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Right Side: Command Toolbar (Clean & Organized) */}
        <div className="flex flex-col gap-2.5 lg:items-end shrink-0 border-t lg:border-t-0 border-slate-800 pt-3 lg:pt-0">
          {/* Top Row: Session Selector & + New Session */}
          <div className="flex items-center gap-2 w-full lg:w-auto">
            <select
              value={activeSessionId}
              onChange={(e) => setActiveSessionId(e.target.value)}
              className="bg-slate-800/90 hover:bg-slate-800 border border-slate-700 text-white font-bold text-xs rounded-xl px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer flex-1 lg:flex-initial lg:max-w-xs truncate"
              title="Selecionar Sessão Plenária"
            >
              {sessions.map(s => {
                const sNumber = s.sessionInfo?.sessionNumber ?? 1;
                const sType = s.sessionInfo?.sessionType || 'Ordinária';
                const sDate = s.sessionInfo?.date
                  ? (s.sessionInfo.date.includes('/') ? s.sessionInfo.date : new Date(s.sessionInfo.date).toLocaleDateString('pt-BR'))
                  : '';
                const sStatus = (s.status || 'agendada').toUpperCase();
                return (
                  <option key={s.id} value={s.id}>
                    {sNumber}ª Sessão {sType} {sDate ? `(${sDate})` : ''} - [{sStatus}]
                  </option>
                );
              })}
            </select>

            <button
              type="button"
              onClick={() => setIsNewSessionModalOpen(true)}
              className="px-3 py-2 bg-blue-600/90 hover:bg-blue-600 text-white font-bold text-xs rounded-xl transition-all shadow-sm cursor-pointer whitespace-nowrap flex items-center gap-1.5 shrink-0"
              title="Criar Nova Sessão Plenária"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Nova</span>
            </button>

            <button
              type="button"
              onClick={() => handleOpenDeleteModal(activeSession)}
              className="px-3 py-2 bg-rose-950/60 hover:bg-rose-900/80 text-rose-300 hover:text-rose-100 border border-rose-500/40 font-bold text-xs rounded-xl transition-all shadow-sm cursor-pointer whitespace-nowrap flex items-center gap-1.5 shrink-0"
              title={`Excluir esta sessão (${activeSession.sessionInfo?.sessionNumber} Sessão ${activeSession.sessionInfo?.sessionType})`}
            >
              <Trash2 className="w-3.5 h-3.5 text-rose-400" />
              <span>Excluir</span>
            </button>
          </div>

          {/* Bottom Row: Actions Bar */}
          <div className="flex flex-wrap items-center gap-2">
            {/* Primary Lifecycle Button */}
            {activeSession.status === 'agendada' && (
              <button
                type="button"
                onClick={handleStartPlenarySession}
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs rounded-xl transition-all shadow-md cursor-pointer uppercase flex items-center gap-1.5"
              >
                <Play className="w-3.5 h-3.5" />
                <span>Iniciar Sessão</span>
              </button>
            )}

            {activeSession.status === 'em_andamento' && (
              <>
                <button
                  type="button"
                  onClick={handleConcludePlenarySession}
                  className="px-4 py-2 bg-rose-600 hover:bg-rose-500 text-white font-black text-xs rounded-xl transition-all shadow-md cursor-pointer uppercase flex items-center gap-1.5"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Concluir Sessão</span>
                </button>
                <button
                  type="button"
                  onClick={handleUndoSessionOpening}
                  className="px-3 py-2 bg-slate-800 hover:bg-slate-700 text-amber-300 hover:text-amber-200 border border-amber-500/40 font-bold text-xs rounded-xl transition-all shadow-sm cursor-pointer flex items-center gap-1.5"
                  title="Desfazer abertura e retornar a sessão ao estado fechado/concluído"
                >
                  <RotateCcw className="w-3.5 h-3.5 text-amber-400" />
                  <span>Desfazer Abertura</span>
                </button>
              </>
            )}

            {activeSession.status === 'concluida' && (
              <>
                <button
                  type="button"
                  onClick={() => setIsAttendanceReportModalOpen(true)}
                  className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl transition-all shadow-md cursor-pointer flex items-center gap-1.5 border border-emerald-400/50"
                  title="Exportar Lista de Presença da Sessão em formato PDF"
                >
                  <Download className="w-3.5 h-3.5 text-emerald-200" />
                  <span>Presença (PDF)</span>
                </button>

                <button
                  type="button"
                  onClick={handleOpenReopenModal}
                  className="px-4 py-2 bg-amber-600 hover:bg-amber-500 text-white font-black text-xs rounded-xl transition-all shadow-md cursor-pointer uppercase flex items-center gap-1.5 border border-amber-400/60"
                  title="Reabrir sessão para retificações regimentais ou novos lançamentos"
                >
                  <RotateCcw className="w-3.5 h-3.5 text-amber-200" />
                  <span>Reabrir Sessão</span>
                </button>
              </>
            )}

            {/* Quick Tools Buttons */}
            <button
              type="button"
              onClick={() => setIsDigitalPanelOpen(true)}
              className="px-3 py-2 bg-slate-800 hover:bg-slate-700 text-purple-300 hover:text-purple-200 border border-purple-500/30 font-bold text-xs rounded-xl transition-all shadow-sm cursor-pointer flex items-center gap-1.5"
              title="Abrir Painel Digital Eletrônico para TV/Telão do Plenário"
            >
              <Tv className="w-3.5 h-3.5 text-purple-400" />
              <span>Painel TV</span>
            </button>

            {onNavigate && (
              <button
                type="button"
                onClick={() => onNavigate('mobile_terminal')}
                className="px-3 py-2 bg-slate-800 hover:bg-slate-700 text-emerald-300 hover:text-emerald-200 border border-emerald-500/30 font-bold text-xs rounded-xl transition-all shadow-sm cursor-pointer flex items-center gap-1.5"
                title="Abrir o Terminal Móvel do Vereador"
              >
                <Smartphone className="w-3.5 h-3.5 text-emerald-400" />
                <span>Terminal App</span>
              </button>
            )}

            <button
              type="button"
              onClick={handleSendToAtaGenerator}
              className="px-3 py-2 bg-slate-800 hover:bg-slate-700 text-amber-300 hover:text-amber-200 border border-amber-500/30 font-bold text-xs rounded-xl transition-all shadow-sm cursor-pointer flex items-center gap-1.5"
              title="Carregar todos os dados no Gerador de Atas com IA"
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              <span>Ata com IA</span>
            </button>

            <button
              type="button"
              onClick={handleGenerateFinalAta}
              className="px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700 font-bold text-xs rounded-xl transition-all shadow-sm cursor-pointer flex items-center gap-1.5"
              title="Abrir minuta de ata consolidada diretamente no Editor"
            >
              <FileText className="w-3.5 h-3.5 text-slate-400" />
              <span>Editor</span>
            </button>
          </div>
        </div>
      </div>

      {/* Lock Banner when Session is Closed */}
      {isSessionClosed && (
        <div className="bg-slate-900 border-2 border-amber-500/60 text-amber-100 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-lg animate-in fade-in duration-200">
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-2xl bg-amber-500/20 text-amber-300 flex items-center justify-center shrink-0 border border-amber-400/40 shadow-inner">
              <Lock className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 bg-amber-500/30 text-amber-200 border border-amber-400/50 rounded font-black text-[10px] uppercase">
                  Sessão Finalizada
                </span>
                <h4 className="font-black text-sm uppercase text-white">
                  Modo Protegido — Edições e Votações Bloqueadas
                </h4>
              </div>
              <p className="text-xs text-slate-300 font-medium mt-1 leading-relaxed">
                A sessão foi encerrada regimentalmente e seus dados estão preservados. Para alterar frequências, retificar votações ou lançar registros em momento posterior, clique em <strong className="text-amber-300">"REABRIR SESSÃO"</strong>.
              </p>
              {activeSession.reopenNotes && (
                <span className="block text-[11px] text-amber-200/90 font-mono font-bold mt-1">
                  ℹ️ Histórico: {activeSession.reopenNotes}
                </span>
              )}
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setIsAttendanceReportModalOpen(true)}
              className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs uppercase rounded-xl transition-all shadow-md cursor-pointer whitespace-nowrap flex items-center gap-2 border border-emerald-400/50"
              title="Gerar e baixar a Lista Oficial de Presença desta sessão em PDF"
            >
              <Download className="w-4 h-4 text-emerald-200" />
              <span>Exportar Presença PDF</span>
            </button>
            <button
              type="button"
              onClick={handleOpenReopenModal}
              className="px-4 py-2.5 bg-amber-600 hover:bg-amber-500 text-white font-black text-xs uppercase rounded-xl transition-all shadow-md cursor-pointer whitespace-nowrap flex items-center gap-2 border border-amber-300/40"
              title="Desbloquear sessão para edições e novos lançamentos"
            >
              <RotateCcw className="w-4 h-4 text-amber-200" />
              Reabrir Sessão
            </button>
          </div>
        </div>
      )}

      {/* Two-Column Responsive Layout: Menu Lateral (1 a 6) + Área Principal */}
      <div className="flex flex-col lg:flex-row items-start gap-6">
        {/* ========================================================= */}
        {/* NAVEGAÇÃO MOBILE (ROTEIRO COMPACTO / HORIZONTAL)          */}
        {/* ========================================================= */}
        <div className="lg:hidden w-full bg-white border border-slate-200/90 rounded-2xl p-3 shadow-xs space-y-2.5">
          <div className="flex items-center justify-between px-1">
            <span className="text-[11px] font-black text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-blue-600 animate-pulse"></span>
              Roteiro da Sessão Plenária
            </span>
            <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-tight ${
              isSessionClosed 
                ? 'bg-emerald-100 text-emerald-800' 
                : 'bg-amber-100 text-amber-800'
            }`}>
              {isSessionClosed ? 'Sessão Concluída' : 'Em Andamento'}
            </span>
          </div>

          {/* Horizontal Scrollable Tabs */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none text-xs">
            {/* 1. Presença */}
            <button
              type="button"
              onClick={() => setSubTab('attendance')}
              className={`px-3 py-2 rounded-xl font-black whitespace-nowrap flex items-center gap-2 shrink-0 transition-all cursor-pointer ${
                subTab === 'attendance'
                  ? 'bg-blue-600 text-white shadow-sm ring-2 ring-blue-500/20'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              <Users className="w-3.5 h-3.5" />
              <span>1. Presença</span>
              <span className={`px-1.5 py-0.5 rounded-full text-[10px] font-black ${
                subTab === 'attendance' ? 'bg-white/20 text-white' : 'bg-slate-200 text-slate-700'
              }`}>
                {presentCount}/{totalCouncillorsCount}
              </span>
              {hasUnresolvedMesaSubstitutions && (
                <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse"></span>
              )}
            </button>

            {/* 2. Ata Anterior */}
            <button
              type="button"
              onClick={() => setSubTab('previousAta')}
              className={`px-3 py-2 rounded-xl font-black whitespace-nowrap flex items-center gap-2 shrink-0 transition-all cursor-pointer ${
                subTab === 'previousAta'
                  ? 'bg-blue-600 text-white shadow-sm ring-2 ring-blue-500/20'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              <FileCheck className="w-3.5 h-3.5" />
              <span>2. Ata Anterior</span>
            </button>

            {/* 3. Pequeno Expediente */}
            <button
              type="button"
              onClick={() => setSubTab('pequenoExpediente')}
              className={`px-3 py-2 rounded-xl font-black whitespace-nowrap flex items-center gap-2 shrink-0 transition-all cursor-pointer ${
                subTab === 'pequenoExpediente'
                  ? 'bg-blue-600 text-white shadow-sm ring-2 ring-blue-500/20'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>3. Pequeno Exp.</span>
              <span className={`px-1.5 py-0.5 rounded-full text-[10px] font-black ${
                subTab === 'pequenoExpediente' ? 'bg-white/20 text-white' : 'bg-amber-100 text-amber-800'
              }`}>
                {activeSession.pequenoExpedienteItems.length}
              </span>
            </button>

            {/* 4. Grande Expediente */}
            <button
              type="button"
              onClick={() => setSubTab('speeches')}
              className={`px-3 py-2 rounded-xl font-black whitespace-nowrap flex items-center gap-2 shrink-0 transition-all cursor-pointer ${
                subTab === 'speeches'
                  ? 'bg-blue-600 text-white shadow-sm ring-2 ring-blue-500/20'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              <MessageSquare className="w-3.5 h-3.5" />
              <span>4. Grande Exp.</span>
              {activeSession.speeches.length > 0 && (
                <span className={`px-1.5 py-0.5 rounded-full text-[10px] font-black ${
                  subTab === 'speeches' ? 'bg-white/20 text-white' : 'bg-purple-100 text-purple-800'
                }`}>
                  {activeSession.speeches.length}
                </span>
              )}
            </button>

            {/* 5. Ordem do Dia */}
            <button
              type="button"
              onClick={() => setSubTab('ordemDoDia')}
              className={`px-3 py-2 rounded-xl font-black whitespace-nowrap flex items-center gap-2 shrink-0 transition-all cursor-pointer ${
                subTab === 'ordemDoDia'
                  ? 'bg-blue-600 text-white shadow-sm ring-2 ring-blue-500/20'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              <Vote className="w-3.5 h-3.5" />
              <span>5. Ordem do Dia</span>
              <span className={`px-1.5 py-0.5 rounded-full text-[10px] font-black ${
                subTab === 'ordemDoDia' ? 'bg-white/20 text-white' : 'bg-emerald-100 text-emerald-800'
              }`}>
                {activeSession.agendaItems.length}
              </span>
            </button>

            {/* 6. Eleição da Mesa Diretora */}
            <button
              type="button"
              onClick={() => setSubTab('mesaElection')}
              className={`px-3 py-2 rounded-xl font-black whitespace-nowrap flex items-center gap-2 shrink-0 transition-all cursor-pointer ${
                subTab === 'mesaElection'
                  ? 'bg-amber-600 text-white shadow-sm ring-2 ring-amber-500/20'
                  : 'bg-amber-50 text-amber-900 hover:bg-amber-100 border border-amber-200'
              }`}
            >
              <Vote className="w-3.5 h-3.5 text-amber-600" />
              <span>6. Eleição da Mesa</span>
            </button>

            {/* 7. Gerar Ata */}
            <button
              type="button"
              onClick={() => {
                if (!isSessionClosed) {
                  showToast('warning', 'A geração da Ata regimental requer que a sessão esteja com status: Concluída.');
                  return;
                }
                setSubTab('ataGeneration');
              }}
              className={`px-3 py-2 rounded-xl font-black whitespace-nowrap flex items-center gap-2 shrink-0 transition-all cursor-pointer border ${
                !isSessionClosed
                  ? 'bg-slate-50 text-slate-400 border-slate-200 cursor-not-allowed'
                  : subTab === 'ataGeneration'
                  ? 'bg-emerald-700 text-white border-emerald-800 shadow-sm'
                  : 'bg-emerald-50 text-emerald-900 border-emerald-200 hover:bg-emerald-100'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-500" />
              <span>7. Gerar Ata</span>
              {!isSessionClosed && <Lock className="w-3 h-3 text-slate-400" />}
            </button>
          </div>
        </div>

        {/* ========================================================= */}
        {/* MENU LATERAL DESKTOP (ITENS 1 AO 6)                       */}
        {/* ========================================================= */}
        <aside className="hidden lg:block lg:w-72 xl:w-80 shrink-0 bg-white border border-slate-200/90 rounded-2xl p-3 sm:p-4 shadow-sm space-y-3 lg:sticky lg:top-4">
          <div className="px-2 py-1 border-b border-slate-100 flex items-center justify-between">
            <span className="text-[11px] font-black text-slate-400 uppercase tracking-wider">
              Roteiro da Sessão
            </span>
            <span className={`px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-tight ${
              isSessionClosed 
                ? 'bg-emerald-100 text-emerald-800' 
                : 'bg-amber-100 text-amber-800 animate-pulse'
            }`}>
              {isSessionClosed ? 'Sessão Concluída' : 'Em Andamento'}
            </span>
          </div>

          <nav className="space-y-1.5" aria-label="Menu Lateral da Sessão Plenária">
            {/* Item 1: Presença e Quórum */}
            <button
              type="button"
              onClick={() => setSubTab('attendance')}
              className={`w-full text-left p-3 rounded-xl font-bold transition-all cursor-pointer flex items-center justify-between group ${
                subTab === 'attendance'
                  ? 'bg-blue-600 text-white shadow-md shadow-blue-600/20'
                  : 'text-slate-700 hover:bg-slate-50 hover:text-slate-900'
              }`}
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                  subTab === 'attendance' ? 'bg-white/20 text-white' : 'bg-blue-50 text-blue-700 group-hover:bg-blue-100'
                }`}>
                  <Users className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <span className="block text-xs font-extrabold leading-tight">1. Presença e Quórum</span>
                  <span className={`text-[11px] block mt-0.5 ${
                    subTab === 'attendance' ? 'text-blue-100' : 'text-slate-500'
                  }`}>
                    {presentCount}/{totalCouncillorsCount} presentes {hasOpeningQuorum ? '• Quórum OK' : '• Sem Quórum'}
                  </span>
                </div>
              </div>
              {hasUnresolvedMesaSubstitutions ? (
                <span className="px-1.5 py-0.5 bg-rose-500 text-white rounded-full text-[9px] font-black uppercase animate-pulse shrink-0">
                  Mesa
                </span>
              ) : (
                <ChevronRight className={`w-4 h-4 shrink-0 transition-transform ${
                  subTab === 'attendance' ? 'text-white translate-x-0.5' : 'text-slate-400 group-hover:translate-x-0.5'
                }`} />
              )}
            </button>

            {/* Item 2: Ata da Sessão Anterior */}
            <button
              type="button"
              onClick={() => setSubTab('previousAta')}
              className={`w-full text-left p-3 rounded-xl font-bold transition-all cursor-pointer flex items-center justify-between group ${
                subTab === 'previousAta'
                  ? 'bg-blue-600 text-white shadow-md shadow-blue-600/20'
                  : 'text-slate-700 hover:bg-slate-50 hover:text-slate-900'
              }`}
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                  subTab === 'previousAta' ? 'bg-white/20 text-white' : 'bg-blue-50 text-blue-700 group-hover:bg-blue-100'
                }`}>
                  <FileCheck className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <span className="block text-xs font-extrabold leading-tight">2. Ata da Sessão Anterior</span>
                  <span className={`text-[11px] block mt-0.5 ${
                    subTab === 'previousAta' ? 'text-blue-100' : 'text-slate-500'
                  }`}>
                    Leitura, votação e assinatura
                  </span>
                </div>
              </div>
              <ChevronRight className={`w-4 h-4 shrink-0 transition-transform ${
                subTab === 'previousAta' ? 'text-white translate-x-0.5' : 'text-slate-400 group-hover:translate-x-0.5'
              }`} />
            </button>

            {/* Item 3: Pequeno Expediente */}
            <button
              type="button"
              onClick={() => setSubTab('pequenoExpediente')}
              className={`w-full text-left p-3 rounded-xl font-bold transition-all cursor-pointer flex items-center justify-between group ${
                subTab === 'pequenoExpediente'
                  ? 'bg-blue-600 text-white shadow-md shadow-blue-600/20'
                  : 'text-slate-700 hover:bg-slate-50 hover:text-slate-900'
              }`}
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                  subTab === 'pequenoExpediente' ? 'bg-white/20 text-white' : 'bg-amber-50 text-amber-700 group-hover:bg-amber-100'
                }`}>
                  <BookOpen className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <span className="block text-xs font-extrabold leading-tight">3. Pequeno Expediente</span>
                  <span className={`text-[11px] block mt-0.5 ${
                    subTab === 'pequenoExpediente' ? 'text-blue-100' : 'text-slate-500'
                  }`}>
                    {activeSession.pequenoExpedienteItems.length} matérias ({activeSession.pequenoExpedienteItems.filter(i => i.status === 'lida').length} lidas)
                  </span>
                </div>
              </div>
              <ChevronRight className={`w-4 h-4 shrink-0 transition-transform ${
                subTab === 'pequenoExpediente' ? 'text-white translate-x-0.5' : 'text-slate-400 group-hover:translate-x-0.5'
              }`} />
            </button>

            {/* Item 4: Grande Expediente */}
            <button
              type="button"
              onClick={() => setSubTab('speeches')}
              className={`w-full text-left p-3 rounded-xl font-bold transition-all cursor-pointer flex items-center justify-between group ${
                subTab === 'speeches'
                  ? 'bg-blue-600 text-white shadow-md shadow-blue-600/20'
                  : 'text-slate-700 hover:bg-slate-50 hover:text-slate-900'
              }`}
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                  subTab === 'speeches' ? 'bg-white/20 text-white' : 'bg-purple-50 text-purple-700 group-hover:bg-purple-100'
                }`}>
                  <MessageSquare className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <span className="block text-xs font-extrabold leading-tight">4. Grande Expediente</span>
                  <span className={`text-[11px] block mt-0.5 ${
                    subTab === 'speeches' ? 'text-blue-100' : 'text-slate-500'
                  }`}>
                    {activeSession.speeches.length} oradores inscritos
                  </span>
                </div>
              </div>
              <ChevronRight className={`w-4 h-4 shrink-0 transition-transform ${
                subTab === 'speeches' ? 'text-white translate-x-0.5' : 'text-slate-400 group-hover:translate-x-0.5'
              }`} />
            </button>

            {/* Item 5: Ordem do Dia e Votações */}
            <button
              type="button"
              onClick={() => setSubTab('ordemDoDia')}
              className={`w-full text-left p-3 rounded-xl font-bold transition-all cursor-pointer flex items-center justify-between group ${
                subTab === 'ordemDoDia'
                  ? 'bg-blue-600 text-white shadow-md shadow-blue-600/20'
                  : 'text-slate-700 hover:bg-slate-50 hover:text-slate-900'
              }`}
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                  subTab === 'ordemDoDia' ? 'bg-white/20 text-white' : 'bg-emerald-50 text-emerald-700 group-hover:bg-emerald-100'
                }`}>
                  <Vote className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <span className="block text-xs font-extrabold leading-tight">5. Ordem do Dia e Votações</span>
                  <span className={`text-[11px] block mt-0.5 ${
                    subTab === 'ordemDoDia' ? 'text-blue-100' : 'text-slate-500'
                  }`}>
                    {activeSession.agendaItems.length} matérias ({activeSession.agendaItems.filter(i => i.result && i.result !== 'pendente').length} votadas)
                  </span>
                </div>
              </div>
              <ChevronRight className={`w-4 h-4 shrink-0 transition-transform ${
                subTab === 'ordemDoDia' ? 'text-white translate-x-0.5' : 'text-slate-400 group-hover:translate-x-0.5'
              }`} />
            </button>

            {/* Item 6: Eleição da Mesa Diretora */}
            <button
              type="button"
              onClick={() => setSubTab('mesaElection')}
              className={`w-full text-left p-3 rounded-xl font-bold transition-all cursor-pointer flex items-center justify-between group ${
                subTab === 'mesaElection'
                  ? 'bg-amber-600 text-white shadow-md shadow-amber-600/20'
                  : 'text-slate-700 hover:bg-slate-50 hover:text-slate-900'
              }`}
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                  subTab === 'mesaElection' ? 'bg-white/20 text-white' : 'bg-amber-50 text-amber-700 group-hover:bg-amber-100'
                }`}>
                  <Vote className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <span className="block text-xs font-extrabold leading-tight">6. Eleição da Mesa Diretora</span>
                  <span className={`text-[11px] block mt-0.5 ${
                    subTab === 'mesaElection' ? 'text-amber-100' : 'text-slate-500'
                  }`}>
                    Chapas, Quórum & Votação A-Z
                  </span>
                </div>
              </div>
              <ChevronRight className={`w-4 h-4 shrink-0 transition-transform ${
                subTab === 'mesaElection' ? 'text-white translate-x-0.5' : 'text-slate-400 group-hover:translate-x-0.5'
              }`} />
            </button>

            {/* Item 7: Gerar Ata da Sessão (Ícone Personalizado & Desbloqueio após status Concluída) */}
            <div className="pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => {
                  if (!isSessionClosed) {
                    showToast('warning', 'A geração da Ata regimental requer que a sessão esteja com status: Concluída. Conclua a sessão no topo.');
                    return;
                  }
                  setSubTab('ataGeneration');
                }}
                className={`w-full text-left p-3 rounded-xl font-black transition-all cursor-pointer flex items-center justify-between group relative border ${
                  !isSessionClosed
                    ? 'bg-slate-50 text-slate-400 border-slate-200 hover:bg-slate-100/80 cursor-not-allowed opacity-90'
                    : subTab === 'ataGeneration'
                    ? 'bg-gradient-to-r from-emerald-800 to-teal-800 text-white border-emerald-900 shadow-lg shadow-emerald-950/20'
                    : 'bg-gradient-to-r from-emerald-50 to-teal-50 text-emerald-900 border-emerald-200 hover:border-emerald-300 hover:shadow-xs'
                }`}
                title={!isSessionClosed ? 'Disponível após o encerramento regimental da sessão' : 'Gerar Ata da Sessão Concluída (Edições Travadas)'}
              >
                <div className="flex items-center gap-3 min-w-0">
                  {/* Ícone Personalizado com Destaque Especial */}
                  <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 transition-all ${
                    !isSessionClosed
                      ? 'bg-slate-200 text-slate-500 border border-slate-300'
                      : subTab === 'ataGeneration'
                      ? 'bg-amber-400 text-slate-950 shadow-md ring-2 ring-amber-300/60'
                      : 'bg-gradient-to-tr from-amber-500 to-emerald-600 text-white shadow-xs'
                  }`}>
                    <Sparkles className={`w-4 h-4 ${!isSessionClosed ? 'text-slate-400' : 'text-amber-100 animate-pulse'}`} />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="block text-xs font-black leading-tight">7. Gerar Ata da Sessão</span>
                      {!isSessionClosed && (
                        <Lock className="w-3 h-3 text-slate-400 shrink-0" />
                      )}
                    </div>
                    <span className={`text-[11px] block mt-0.5 ${
                      !isSessionClosed
                        ? 'text-slate-400 font-medium'
                        : subTab === 'ataGeneration'
                        ? 'text-emerald-100 font-semibold'
                        : 'text-emerald-700 font-bold'
                    }`}>
                      {!isSessionClosed ? 'Requer status Concluída' : 'Pronto p/ consolidação da Ata'}
                    </span>
                  </div>
                </div>
                {isSessionClosed && (
                  <ChevronRight className={`w-4 h-4 shrink-0 transition-transform ${
                    subTab === 'ataGeneration' ? 'text-white translate-x-0.5' : 'text-emerald-700 group-hover:translate-x-0.5'
                  }`} />
                )}
              </button>
            </div>
          </nav>
        </aside>

        {/* ========================================================= */}
        {/* ÁREA PRINCIPAL DE CONTEÚDO DA SESSÃO                      */}
        {/* ========================================================= */}
        <main className="flex-1 min-w-0 w-full space-y-6">

      {/* ========================================================= */}
      {/* SUB-TAB 1: PRESENCE & QUORUM VERIFICATION                */}
      {/* ========================================================= */}
      {subTab === 'attendance' && (
        <div className="space-y-6">
          {/* Councillor Login Attendance Action Banner */}
          {currentUser && currentUser.role === 'councillor' && currentUser.councillorId && (
            <div className="bg-gradient-to-r from-slate-900 via-blue-950 to-slate-900 border-2 border-emerald-500/50 rounded-2xl p-5 text-white shadow-xl flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-3.5">
                <div className="p-3 bg-emerald-500/20 text-emerald-400 rounded-xl border border-emerald-400/40 shrink-0">
                  <Building2 className="w-6 h-6 text-emerald-400" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 bg-emerald-500/30 text-emerald-200 border border-emerald-400/30 rounded font-black text-[10px] uppercase">
                      Sua Conta de Vereador
                    </span>
                    <span className="text-xs text-slate-300 font-bold">({currentUser.party})</span>
                  </div>
                  <h3 className="font-black text-lg text-white mt-0.5">
                    {currentUser.parliamentaryName || currentUser.name}
                  </h3>
                  <p className="text-xs text-slate-300 font-medium">
                    Acesso exclusivo ao Painel de Presença da Sessão Plenária em Tempo Real
                  </p>
                </div>
              </div>

              <div>
                {activeSession.councillorsAttendance.some(c => c.id === currentUser.councillorId && c.status === 'presente') ? (
                  <div className="px-4 py-2.5 bg-emerald-950 text-emerald-300 border border-emerald-500/60 rounded-xl font-black text-xs flex items-center gap-2 shadow-inner">
                    <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                    <span>PRESENÇA CONFIRMADA E REGISTRADA NO QUÓRUM</span>
                  </div>
                ) : (
                  <button
                    onClick={() => currentUser.councillorId && handleToggleAttendance(currentUser.councillorId, 'presente')}
                    className="px-6 py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs sm:text-sm rounded-xl shadow-lg transition-all cursor-pointer animate-pulse uppercase border border-emerald-400 flex items-center gap-2"
                  >
                    <CheckCircle2 className="w-5 h-5 text-amber-300" />
                    <span>REGISTRAR MINHA PRESENÇA NO PLENÁRIO</span>
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Quorum Metric Banner */}
          <div className={`p-6 rounded-2xl border flex flex-col md:flex-row items-center justify-between gap-4 shadow-sm ${
            hasOpeningQuorum
              ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
              : 'bg-rose-50 border-rose-200 text-rose-950'
          }`}>
            <div className="flex items-center gap-4">
              <div className={`p-3.5 rounded-xl shrink-0 ${
                hasOpeningQuorum ? 'bg-emerald-600 text-white' : 'bg-rose-600 text-white'
              }`}>
                {hasOpeningQuorum ? <CheckCircle2 className="w-7 h-7" /> : <AlertCircle className="w-7 h-7" />}
              </div>
              <div>
                <h3 className="text-lg font-black uppercase tracking-wide">
                  {hasOpeningQuorum ? 'Quórum Regimental Confirmado — Abertura Autorizada' : 'Sem Quórum Regimental para Abertura'}
                </h3>
                <p className="text-sm font-semibold opacity-90 mt-1">
                  Registrados <strong className="text-base">{presentCount} vereadores presentes</strong> de um total de {totalCouncillorsCount} parlamentares. (Mínimo exigido para maioria absoluta: <strong>{minimumOpeningQuorum} presenças</strong>).
                </p>
              </div>
            </div>
          </div>

          {/* Banner de Vínculo com a Lista Oficial de Presença */}
          {linkedOfficialAttendance && (
            <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-blue-950 text-white rounded-2xl p-5 sm:p-6 border border-blue-500/30 shadow-md">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-2.5 py-0.5 bg-emerald-500/20 text-emerald-300 border border-emerald-400/40 rounded-full text-xs font-black uppercase tracking-wider flex items-center gap-1.5">
                      <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                      Lista de Presença Oficial Vinculada
                    </span>
                    <span className="px-2.5 py-0.5 bg-blue-500/20 text-blue-200 border border-blue-400/30 rounded-full text-xs font-mono font-bold">
                      Portal Transparência #{linkedOfficialAttendance.portalRowId}
                    </span>
                    <span className="px-2.5 py-0.5 bg-slate-800 text-slate-300 border border-slate-700 rounded-full text-xs font-mono">
                      Data: {linkedOfficialAttendance.date}
                    </span>
                  </div>

                  <div>
                    <h4 className="text-base sm:text-lg font-black text-white flex items-center gap-2">
                      <span>{linkedOfficialAttendance.pdfTitle || 'Lista de Presença Nominal de Vereadores (Assinada)'}</span>
                    </h4>
                    <p className="text-xs sm:text-sm text-slate-300 font-medium mt-0.5">
                      Registrados na lista oficial: <strong className="text-emerald-400 font-bold">{linkedOfficialAttendance.presentCount} presentes</strong> e <strong className="text-amber-400 font-bold">{linkedOfficialAttendance.absentCount} ausente{linkedOfficialAttendance.absentCount !== 1 ? 's' : ''}</strong> (Assiduidade: {linkedOfficialAttendance.attendanceRate}%).
                    </p>
                  </div>

                  {linkedOfficialAttendance.absentCount > 0 && (
                    <div className="flex flex-wrap items-center gap-1.5 pt-1">
                      <span className="text-[11px] font-bold text-amber-300 uppercase tracking-wider">Ausências Registradas na Folha:</span>
                      {linkedOfficialAttendance.absentCouncillors.map((name, idx) => (
                        <span key={idx} className="px-2 py-0.5 bg-amber-500/20 text-amber-200 border border-amber-500/30 rounded text-xs font-medium">
                          {name}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div className="flex flex-col sm:items-end gap-2 shrink-0 w-full sm:w-auto">
                  {linkedOfficialAttendance.pdfUrl && (
                    <a
                      href={linkedOfficialAttendance.pdfUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 bg-purple-600 hover:bg-purple-500 text-white rounded-xl text-xs font-bold transition-all shadow-xs cursor-pointer w-full sm:w-56"
                      title="Baixar ou Visualizar PDF original assinado pelos vereadores"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Baixar PDF Assinado</span>
                    </a>
                  )}

                  {onNavigate && (
                    <button
                      type="button"
                      onClick={() => onNavigate('attendance')}
                      className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 bg-white/10 hover:bg-white/20 text-slate-200 border border-white/20 rounded-xl text-xs font-bold transition-all cursor-pointer w-full sm:w-56"
                    >
                      <FileCheck className="w-3.5 h-3.5 text-blue-300" />
                      <span>Ver Módulo de Listas</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={handleResetToOfficialAttendance}
                    className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold transition-all shadow-xs cursor-pointer w-full sm:w-56"
                    title="Restaurar o status exato de presença dos vereadores conforme a lista oficial desta sessão"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Restaurar Presenças da Lista</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Módulo Especial de Reconhecimento e Substituição da Mesa Diretora */}
          <BoardSubstitutionManager
            session={activeSession}
            councillorsAttendance={unifiedAttendance}
            onAssignSubstitute={handleAssignBoardSubstitute}
            onClearSubstitute={handleClearBoardSubstitute}
          />

          {/* Councillors Roster Grid */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="px-6 py-4 bg-slate-50 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="font-extrabold text-slate-900 text-base uppercase">
                  Lista de Chamada e Verificação de Presença
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 font-medium mt-0.5">
                  Marque o status de cada vereador presente na sessão plenária
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setIsAttendanceReportModalOpen(true)}
                  className="px-4 py-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-300 font-bold text-xs sm:text-sm rounded-xl shadow-2xs transition-all cursor-pointer flex items-center gap-1.5"
                  title="Visualizar e exportar a Lista de Presença da Sessão em PDF"
                >
                  <Download className="w-4 h-4 text-emerald-700" />
                  <span>Exportar Presença (PDF)</span>
                </button>
                <button
                  type="button"
                  onClick={handleMarkAllPresent}
                  className="px-4 py-2 bg-white border border-slate-300 hover:bg-slate-100 text-slate-900 font-bold text-xs sm:text-sm rounded-xl shadow-2xs transition-all cursor-pointer flex items-center gap-1.5"
                  title="Marcar todos os vereadores como presentes"
                >
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span>Marcar Todos como Presentes</span>
                </button>
                <span className="text-xs sm:text-sm font-mono font-bold text-slate-700 bg-slate-200 px-3.5 py-2 rounded-xl">
                  {presentCount} / {totalCouncillorsCount} Presentes
                </span>
              </div>
            </div>

            <div className="divide-y divide-slate-100">
              {unifiedAttendance.map((c) => {
                const isPresent = c.status === 'presente';
                const isJustified = c.status === 'ausente_justificado';

                return (
                  <div 
                    key={c.id} 
                    className={`p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 hover:bg-slate-50/80 transition-colors border-l-4 ${
                      isPresent
                        ? 'border-l-emerald-500 bg-emerald-50/15'
                        : isJustified
                        ? 'border-l-amber-500 bg-amber-50/15'
                        : 'border-l-rose-500 bg-rose-50/10'
                    }`}
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <div className="relative shrink-0">
                        <img
                          src={c.photoUrl || getCouncillorPhotoUrl(c)}
                          alt={c.parliamentaryName || c.fullName}
                          className="w-12 h-12 rounded-full object-cover border-2 border-slate-200 shadow-xs bg-slate-100"
                          onError={(e) => {
                            (e.target as HTMLElement).style.display = 'none';
                            const fallback = (e.target as HTMLElement).nextElementSibling as HTMLElement;
                            if (fallback) fallback.style.display = 'flex';
                          }}
                        />
                        <div className={`w-12 h-12 rounded-full items-center justify-center font-black text-sm shrink-0 hidden ${
                          c.role === 'Presidente' ? 'bg-amber-100 text-amber-900 border border-amber-300' : 'bg-slate-100 text-slate-800'
                        }`}>
                          {c.role === 'Presidente' ? <Crown className="w-5 h-5 text-amber-700" /> : (c.parliamentaryName || c.fullName).charAt(0)}
                        </div>
                        {c.role === 'Presidente' && (
                          <span className="absolute -bottom-1 -right-1 bg-amber-500 text-white p-0.5 rounded-full shadow-xs ring-1 ring-white" title="Presidente da Mesa">
                            <Crown className="w-3 h-3" />
                          </span>
                        )}
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-black text-slate-900 text-base">{c.parliamentaryName || c.fullName}</span>
                          <span className="text-xs font-bold text-slate-500 font-mono">({c.party})</span>
                          {c.role !== 'Vereador' && (
                            <span className="px-2.5 py-0.5 text-xs font-black uppercase bg-blue-100 text-blue-900 border border-blue-200 rounded">
                              {c.role}
                            </span>
                          )}
                          {activeSession.sessionInfo.substitutedPresidentName === c.fullName && (
                            <span className="px-2 py-0.5 text-[11px] font-black uppercase bg-amber-100 text-amber-900 border border-amber-300 rounded flex items-center gap-1">
                              <Crown className="w-3 h-3 text-amber-600" />
                              Presidente em exercício
                            </span>
                          )}
                          {activeSession.sessionInfo.substitutedSecretaryName === c.fullName && (
                            <span className="px-2 py-0.5 text-[11px] font-black uppercase bg-indigo-100 text-indigo-900 border border-indigo-300 rounded flex items-center gap-1">
                              <FileCheck className="w-3 h-3 text-indigo-600" />
                              Secretário ad hoc
                            </span>
                          )}
                          {activeSession.sessionInfo.substitutedVicePresidentName === c.fullName && (
                            <span className="px-2 py-0.5 text-[11px] font-black uppercase bg-purple-100 text-purple-900 border border-purple-300 rounded flex items-center gap-1">
                              <Crown className="w-3 h-3 text-purple-600" />
                              Vice-Pres. em subst.
                            </span>
                          )}
                          {!isPresent && (c.role === 'Presidente' || c.fullName === activeSession.sessionInfo.presidentName) && (
                            <span className="px-2 py-0.5 text-[10px] font-black uppercase bg-rose-100 text-rose-800 border border-rose-300 rounded">
                              Presidente Titular Ausente
                            </span>
                          )}
                          {!isPresent && (c.role === '1º Secretário' || c.fullName === activeSession.sessionInfo.secretaryName) && (
                            <span className="px-2 py-0.5 text-[10px] font-black uppercase bg-rose-100 text-rose-800 border border-rose-300 rounded">
                              1º Secretário Titular Ausente
                            </span>
                          )}
                          {!isPresent && (c.role === 'Vice-Presidente' || c.fullName === activeSession.sessionInfo.vicePresidentName) && (
                            <span className="px-2 py-0.5 text-[10px] font-black uppercase bg-rose-100 text-rose-800 border border-rose-300 rounded">
                              Vice-Presidente Titular Ausente
                            </span>
                          )}
                        </div>
                        <span className="text-xs sm:text-sm text-slate-500 font-medium block mt-0.5 truncate">{c.fullName}</span>
                      </div>
                    </div>

                    {/* Status Selection Buttons: Colocados um abaixo do outro no canto direito */}
                    <div className="w-full sm:w-48 shrink-0 flex flex-col gap-1.5 mt-2 sm:mt-0 sm:ml-auto items-stretch">
                      <button
                        type="button"
                        onClick={() => handleToggleAttendance(c.id, 'presente')}
                        className={`flex items-center justify-between px-3.5 py-2 rounded-xl text-xs font-black transition-all cursor-pointer border ${
                          isPresent
                            ? 'bg-emerald-600 text-white border-emerald-700 shadow-md ring-2 ring-emerald-400/40'
                            : 'bg-white border-slate-200 text-slate-700 hover:bg-emerald-50 hover:text-emerald-800 hover:border-emerald-300'
                        }`}
                        title="Marcar vereador como presente"
                      >
                        <div className="flex items-center gap-2">
                          <CheckCircle2 className={`w-4 h-4 shrink-0 ${isPresent ? 'text-white' : 'text-emerald-600'}`} />
                          <span>Presente</span>
                        </div>
                        {isPresent ? (
                          <span className="text-[10px] font-black uppercase tracking-wider bg-emerald-700/60 px-2 py-0.5 rounded text-white">
                            Ativo
                          </span>
                        ) : (
                          <span className="text-[10px] font-bold text-slate-400">Marcar</span>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => handleToggleAttendance(c.id, 'ausente_injustificado')}
                        className={`flex items-center justify-between px-3.5 py-2 rounded-xl text-xs font-black transition-all cursor-pointer border ${
                          c.status === 'ausente_injustificado'
                            ? 'bg-rose-600 text-white border-rose-700 shadow-md ring-2 ring-rose-400/40'
                            : 'bg-white border-slate-200 text-slate-700 hover:bg-rose-50 hover:text-rose-800 hover:border-rose-300'
                        }`}
                        title="Marcar vereador como ausente"
                      >
                        <div className="flex items-center gap-2">
                          <XCircle className={`w-4 h-4 shrink-0 ${c.status === 'ausente_injustificado' ? 'text-white' : 'text-rose-600'}`} />
                          <span>Ausente</span>
                        </div>
                        {c.status === 'ausente_injustificado' ? (
                          <span className="text-[10px] font-black uppercase tracking-wider bg-rose-700/60 px-2 py-0.5 rounded text-white">
                            Ativo
                          </span>
                        ) : (
                          <span className="text-[10px] font-bold text-slate-400">Marcar</span>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => handleToggleAttendance(c.id, 'ausente_justificado')}
                        className={`flex items-center justify-between px-3.5 py-2 rounded-xl text-xs font-black transition-all cursor-pointer border ${
                          isJustified
                            ? 'bg-amber-600 text-white border-amber-700 shadow-md ring-2 ring-amber-400/40'
                            : 'bg-white border-slate-200 text-slate-700 hover:bg-amber-50 hover:text-amber-800 hover:border-amber-300'
                        }`}
                        title="Ausência justificada regimentalmente (atestado médico ou representação oficial)"
                      >
                        <div className="flex items-center gap-2">
                          <AlertCircle className={`w-4 h-4 shrink-0 ${isJustified ? 'text-white' : 'text-amber-600'}`} />
                          <span>Aus. Justificada</span>
                        </div>
                        {isJustified ? (
                          <span className="text-[10px] font-black uppercase tracking-wider bg-amber-700/60 px-2 py-0.5 rounded text-white">
                            Ativo
                          </span>
                        ) : (
                          <span className="text-[10px] font-bold text-slate-400">Marcar</span>
                        )}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* SUB-TAB 2: VOTATION OF PREVIOUS ATA                       */}
      {/* ========================================================= */}
      {subTab === 'previousAta' && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-6">
          <div className="border-b border-slate-200 pb-4">
            <h3 className="text-lg font-black text-slate-900 uppercase">
              Votação e Deliberação da Ata da Sessão Anterior
            </h3>
            <p className="text-xs sm:text-sm text-slate-500 font-medium">
              Apreciação da redação e aprovação do plenário referente à sessão regimental anterior
            </p>
          </div>

          <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200 space-y-5">
            <div>
              <label className="block text-xs sm:text-sm font-extrabold uppercase text-slate-700 mb-1.5">
                Identificação da Ata Submetida à Votação
              </label>
              <input
                type="text"
                value={activeSession.previousAtaVoting.previousSessionTitle}
                onChange={(e) => {
                  const val = e.target.value;
                  updateActiveSession(s => ({
                    ...s,
                    previousAtaVoting: { ...s.previousAtaVoting, previousSessionTitle: val }
                  }));
                }}
                className="w-full bg-white border border-slate-300 rounded-xl px-4 py-2.5 text-sm sm:text-base font-bold text-slate-900"
              />
            </div>

            <div>
              <label className="block text-xs sm:text-sm font-extrabold uppercase text-slate-700 mb-2">
                Resultado da Deliberação
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <button
                  type="button"
                  onClick={() => {
                    updateActiveSession(s => ({
                      ...s,
                      previousAtaVoting: { ...s.previousAtaVoting, status: 'aprovada_unanimidade' }
                    }));
                  }}
                  className={`p-4 rounded-xl border font-bold text-xs sm:text-sm flex items-center justify-center gap-2 cursor-pointer transition-all ${
                    activeSession.previousAtaVoting.status === 'aprovada_unanimidade'
                      ? 'bg-emerald-600 text-white border-emerald-700 shadow-sm'
                      : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  <Check className="w-5 h-5" />
                  Aprovada por Unanimidade
                </button>

                <button
                  type="button"
                  onClick={() => {
                    updateActiveSession(s => ({
                      ...s,
                      previousAtaVoting: { ...s.previousAtaVoting, status: 'aprovada_com_emendas' }
                    }));
                  }}
                  className={`p-4 rounded-xl border font-bold text-xs sm:text-sm flex items-center justify-center gap-2 cursor-pointer transition-all ${
                    activeSession.previousAtaVoting.status === 'aprovada_com_emendas'
                      ? 'bg-amber-600 text-white border-amber-700 shadow-sm'
                      : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  <FileText className="w-5 h-5" />
                  Aprovada com Emendas
                </button>

                <button
                  type="button"
                  onClick={() => {
                    updateActiveSession(s => ({
                      ...s,
                      previousAtaVoting: { ...s.previousAtaVoting, status: 'rejeitada' }
                    }));
                  }}
                  className={`p-4 rounded-xl border font-bold text-xs sm:text-sm flex items-center justify-center gap-2 cursor-pointer transition-all ${
                    activeSession.previousAtaVoting.status === 'rejeitada'
                      ? 'bg-rose-600 text-white border-rose-700 shadow-sm'
                      : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  <X className="w-5 h-5" />
                  Sobrestada / Rejeitada
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs sm:text-sm font-extrabold uppercase text-slate-700 mb-1.5">
                Observações ou Pedidos de Retificação Solicitados
              </label>
              <textarea
                rows={3}
                value={activeSession.previousAtaVoting.notes || ''}
                onChange={(e) => {
                  const val = e.target.value;
                  updateActiveSession(s => ({
                    ...s,
                    previousAtaVoting: { ...s.previousAtaVoting, notes: val }
                  }));
                }}
                placeholder="Ex: O Vereador Zé Eduardo solicitou retificação quanto à grafia do seu nome na Ata anterior..."
                className="w-full bg-white border border-slate-300 rounded-xl p-3 text-sm text-slate-900 font-medium"
              />
            </div>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* SUB-TAB 3: PEQUENO EXPEDIENTE                             */}
      {/* ========================================================= */}
      {subTab === 'pequenoExpediente' && (
        <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-7">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="text-lg font-black text-slate-900 uppercase flex items-center gap-2">
                    <BookOpen className="w-5 h-5 text-blue-600" />
                    <span>Pequeno Expediente (Leitura da Pauta Publicada)</span>
                  </h3>
                  <span className="px-2.5 py-0.5 bg-blue-100 text-blue-900 border border-blue-200 rounded-full text-xs font-black uppercase">
                    Pauta Fechada e Publicada
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-slate-500 font-medium mt-1">
                  Acompanhe a leitura regimental dos ofícios, projetos e correspondências oficiais lidas pelo 1º Secretário conforme a pauta publicada da sessão.
                </p>
              </div>
            </div>
          </div>

          {/* List of Expedient Items with Status & Reading Controls */}
          {(() => {
            const totalPeq = activeSession.pequenoExpedienteItems.length;
            const lidasPeqCount = activeSession.pequenoExpedienteItems.filter(i => i.status === 'lida').length;
            const retiradasPeqCount = activeSession.pequenoExpedienteItems.filter(i => i.status === 'retirada').length;
            const pendentesPeqCount = activeSession.pequenoExpedienteItems.filter(i => !i.status || i.status === 'pendente').length;

            const filteredPeqItems = activeSession.pequenoExpedienteItems.filter(i => {
              if (peqStatusFilter === 'lida') return i.status === 'lida';
              if (peqStatusFilter === 'retirada') return i.status === 'retirada';
              if (peqStatusFilter === 'pendente') return !i.status || i.status === 'pendente';
              return true;
            });

            return (
              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-5">
                {/* Header & Status Dashboard */}
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-200 pb-4">
                  <div>
                    <h4 className="font-black text-slate-900 text-base uppercase flex items-center gap-2">
                      <BookOpen className="w-5 h-5 text-blue-600" />
                      Matérias Registradas no Pequeno Expediente ({totalPeq})
                    </h4>
                    <p className="text-xs text-slate-500 font-medium mt-0.5">
                      Confirme a leitura regimental realizada pelo 1º Secretário ou registre a retirada de pauta da propositura
                    </p>
                  </div>

                  {/* Quick Action: Marcar Todas como Lidas */}
                  {pendentesPeqCount > 0 && (
                    <button
                      type="button"
                      onClick={handleMarkAllPendingAsRead}
                      className="px-3.5 py-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-300 rounded-xl text-xs font-black flex items-center gap-2 transition-all cursor-pointer shrink-0 shadow-2xs"
                      title="Marcar todas as matérias pendentes como lidas no expediente"
                    >
                      <CheckCheck className="w-4 h-4 text-emerald-600" />
                      <span>MARCAR TODAS PENDENTES COMO LIDAS ({pendentesPeqCount})</span>
                    </button>
                  )}
                </div>

                {/* Status Counters & Filter Tabs */}
                {totalPeq > 0 && (
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <button
                      type="button"
                      onClick={() => setPeqStatusFilter('todos')}
                      className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                        peqStatusFilter === 'todos'
                          ? 'bg-blue-50/80 border-blue-400 ring-2 ring-blue-400/30'
                          : 'bg-slate-50 hover:bg-slate-100 border-slate-200'
                      }`}
                    >
                      <span className="text-[10px] font-bold uppercase text-slate-500 block">Total de Matérias</span>
                      <span className="text-xl font-black text-slate-900">{totalPeq}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setPeqStatusFilter('pendente')}
                      className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                        peqStatusFilter === 'pendente'
                          ? 'bg-amber-50/80 border-amber-400 ring-2 ring-amber-400/30'
                          : 'bg-slate-50 hover:bg-slate-100 border-slate-200'
                      }`}
                    >
                      <span className="text-[10px] font-bold uppercase text-amber-700 flex items-center gap-1">
                        <Clock className="w-3 h-3 text-amber-600" /> Aguardando Leitura
                      </span>
                      <span className="text-xl font-black text-amber-900">{pendentesPeqCount}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setPeqStatusFilter('lida')}
                      className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                        peqStatusFilter === 'lida'
                          ? 'bg-emerald-50/80 border-emerald-400 ring-2 ring-emerald-400/30'
                          : 'bg-slate-50 hover:bg-slate-100 border-slate-200'
                      }`}
                    >
                      <span className="text-[10px] font-bold uppercase text-emerald-700 flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3 text-emerald-600" /> Lidas no Expediente
                      </span>
                      <span className="text-xl font-black text-emerald-900">{lidasPeqCount}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setPeqStatusFilter('retirada')}
                      className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                        peqStatusFilter === 'retirada'
                          ? 'bg-rose-50/80 border-rose-400 ring-2 ring-rose-400/30'
                          : 'bg-slate-50 hover:bg-slate-100 border-slate-200'
                      }`}
                    >
                      <span className="text-[10px] font-bold uppercase text-rose-700 flex items-center gap-1">
                        <Ban className="w-3 h-3 text-rose-600" /> Retiradas de Pauta
                      </span>
                      <span className="text-xl font-black text-rose-900">{retiradasPeqCount}</span>
                    </button>
                  </div>
                )}

                {totalPeq === 0 ? (
                  <p className="text-sm text-slate-500 py-6 text-center font-medium">Nenhuma matéria registrada no Pequeno Expediente até o momento.</p>
                ) : filteredPeqItems.length === 0 ? (
                  <div className="p-6 bg-slate-50 rounded-xl border border-dashed border-slate-200 text-center">
                    <p className="text-sm font-bold text-slate-600">Nenhuma matéria com o filtro selecionado ({peqStatusFilter}).</p>
                    <button
                      onClick={() => setPeqStatusFilter('todos')}
                      className="mt-2 text-xs font-bold text-blue-600 hover:underline cursor-pointer"
                    >
                      Ver todas as {totalPeq} matérias
                    </button>
                  </div>
                ) : (
                  <div className="space-y-3.5">
                    {filteredPeqItems.map((item) => {
                      const isLida = item.status === 'lida';
                      const isRetirada = item.status === 'retirada';
                      const isPendente = !item.status || item.status === 'pendente';

                      return (
                        <div
                          key={item.id}
                          className={`p-5 rounded-2xl border transition-all ${
                            isLida
                              ? 'bg-emerald-50/30 border-emerald-300/80 border-l-4 border-l-emerald-600 shadow-2xs'
                              : isRetirada
                              ? 'bg-rose-50/30 border-rose-300/80 border-l-4 border-l-rose-600 shadow-2xs opacity-90'
                              : 'bg-slate-50 hover:bg-white border-slate-200 border-l-4 border-l-amber-500 shadow-2xs'
                          }`}
                        >
                          <div className="space-y-3">
                            {/* Header do Item: Número, Tipo, Autor e Status */}
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="font-mono font-black text-xs sm:text-sm bg-blue-100 text-blue-900 px-3 py-1 rounded-lg border border-blue-200">
                                  {item.number}
                                </span>
                                {item.type && !item.number.toLowerCase().includes(item.type.toLowerCase().trim()) && (
                                  <span className="text-sm font-black text-slate-900">{item.type}</span>
                                )}
                                <span className="text-xs sm:text-sm text-slate-600 font-bold">• Autor: <strong className="text-slate-900">{item.author}</strong></span>
                              </div>

                              {/* Status Badge: Não exibir 'LIDA NO EXPEDIENTE' pois o botão 'Leitura Confirmada' já indica o status */}
                              {isRetirada && (
                                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-black bg-rose-100 text-rose-900 border border-rose-300">
                                  <Ban className="w-3.5 h-3.5 text-rose-600" />
                                  <span>RETIRADA DA PAUTA</span>
                                </span>
                              )}
                            </div>

                            {/* Descrição / Ementa do Documento */}
                            <div>
                              <p className="text-sm text-slate-800 font-medium leading-relaxed">{item.summary}</p>
                            </div>

                            {isRetirada && item.withdrawalReason && (
                              <div className="p-2.5 bg-rose-100/80 rounded-xl border border-rose-200 text-xs text-rose-900 font-semibold flex items-center gap-2">
                                <Ban className="w-4 h-4 text-rose-600 shrink-0" />
                                <span><strong>Motivo da Retirada:</strong> {item.withdrawalReason}</span>
                              </div>
                            )}

                            {/* Ações do Pequeno Expediente: Alinhados em uma só linha, no mesmo padrão visual */}
                            <div className="pt-3 border-t border-slate-200/80 flex flex-wrap items-center gap-2.5">
                              {/* Botão: Confirmar Leitura */}
                              <button
                                type="button"
                                onClick={() => handleSetPeqItemStatus(item.id, 'lida')}
                                className={`inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-black transition-all cursor-pointer shadow-2xs border ${
                                  isLida
                                    ? 'bg-emerald-600 text-white border-emerald-700 shadow-sm ring-2 ring-emerald-400/40'
                                    : 'bg-white hover:bg-emerald-50 text-slate-700 hover:text-emerald-800 border-slate-300 hover:border-emerald-400'
                                }`}
                                title="Confirmar que esta matéria foi lida no expediente pelo 1º Secretário"
                              >
                                <CheckCircle2 className={`w-4 h-4 shrink-0 ${isLida ? 'text-white' : 'text-emerald-600'}`} />
                                <span>{isLida ? 'Leitura Confirmada ✓' : 'Confirmar Leitura'}</span>
                              </button>

                              {/* Botão: Retirar da Pauta */}
                              <button
                                type="button"
                                onClick={() => {
                                  setWithdrawingPeqItem(item);
                                  setWithdrawalReasonText(item.withdrawalReason || 'A requerimento verbal do Autor em sessão');
                                }}
                                className={`inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-black transition-all cursor-pointer shadow-2xs border ${
                                  isRetirada
                                    ? 'bg-rose-600 text-white border-rose-700 shadow-sm ring-2 ring-rose-400/40'
                                    : 'bg-white hover:bg-rose-50 text-slate-700 hover:text-rose-800 border-slate-300 hover:border-rose-400'
                                }`}
                                title="Registrar a retirada desta matéria da pauta"
                              >
                                <Ban className={`w-4 h-4 shrink-0 ${isRetirada ? 'text-white' : 'text-rose-600'}`} />
                                <span>{isRetirada ? 'Retirada de Pauta ✕' : 'Retirar da Pauta'}</span>
                              </button>

                              {/* Botão: Reverter para Aguardando Leitura */}
                              {!isPendente && (
                                <button
                                  type="button"
                                  onClick={() => handleSetPeqItemStatus(item.id, 'pendente')}
                                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-black transition-all cursor-pointer shadow-2xs border bg-white hover:bg-slate-100 text-slate-700 border-slate-300 hover:border-slate-400"
                                  title="Reverter status para Aguardando Leitura"
                                >
                                  <RotateCcw className="w-4 h-4 shrink-0 text-slate-500" />
                                  <span>Reverter para Pendente</span>
                                </button>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })()}

          {/* Modal para Confirmar Retirada de Pauta com Fundamentação Regimental */}
          {withdrawingPeqItem && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-xs">
              <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-7 shadow-2xl border border-slate-200 space-y-5 animate-in fade-in zoom-in duration-150">
                <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-4">
                  <div className="flex items-center gap-2.5">
                    <div className="w-10 h-10 rounded-2xl bg-rose-100 text-rose-700 flex items-center justify-center">
                      <Ban className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-base font-black text-slate-900 uppercase">Retirar Matéria da Pauta</h3>
                      <p className="text-xs text-slate-500 font-medium">Registro regimental de retirada no Pequeno Expediente</p>
                    </div>
                  </div>
                  <button
                    onClick={() => setWithdrawingPeqItem(null)}
                    className="p-1.5 text-slate-400 hover:text-slate-700 rounded-xl hover:bg-slate-100 cursor-pointer"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200 text-xs space-y-1">
                  <span className="font-mono font-black text-blue-900 bg-blue-100 px-2 py-0.5 rounded border border-blue-200">
                    {withdrawingPeqItem.number}
                  </span>
                  <span className="font-black text-slate-800 ml-2">{withdrawingPeqItem.type}</span>
                  <p className="text-slate-600 font-medium mt-1">{withdrawingPeqItem.summary}</p>
                  <p className="text-slate-500 text-[11px] font-bold">Autor: {withdrawingPeqItem.author}</p>
                </div>

                <div className="space-y-2">
                  <label className="block text-xs font-bold text-slate-700">Motivo / Fundamentação da Retirada:</label>
                  <div className="flex flex-wrap gap-1.5 mb-2">
                    {[
                      'A requerimento verbal do Autor em sessão',
                      'Por determinação da Presidência da Mesa',
                      'Para análise prévia das Comissões',
                      'Ausência de documentos regimentais obrigatórios'
                    ].map(preset => (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => setWithdrawalReasonText(preset)}
                        className={`text-[11px] px-2.5 py-1 rounded-lg font-bold border transition-colors cursor-pointer text-left ${
                          withdrawalReasonText === preset
                            ? 'bg-rose-100 border-rose-300 text-rose-900'
                            : 'bg-slate-100 hover:bg-slate-200 border-slate-200 text-slate-700'
                        }`}
                      >
                        {preset}
                      </button>
                    ))}
                  </div>
                  <textarea
                    rows={3}
                    value={withdrawalReasonText}
                    onChange={(e) => setWithdrawalReasonText(e.target.value)}
                    placeholder="Descreva o motivo ou circunstância da retirada..."
                    className="w-full bg-white border border-slate-300 rounded-xl p-3 text-xs text-slate-900 font-medium focus:ring-2 focus:ring-rose-500 focus:border-rose-500"
                  />
                </div>

                <div className="flex items-center justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setWithdrawingPeqItem(null)}
                    className="px-4 py-2.5 rounded-xl border border-slate-300 text-slate-700 font-bold text-xs hover:bg-slate-50 cursor-pointer"
                  >
                    Cancelar
                  </button>
                  <button
                    type="button"
                    onClick={handleConfirmWithdrawal}
                    className="px-5 py-2.5 bg-rose-600 hover:bg-rose-700 text-white font-extrabold text-xs rounded-xl shadow-xs flex items-center gap-2 cursor-pointer"
                  >
                    <Ban className="w-4 h-4" />
                    Confirmar Retirada da Pauta
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ========================================================= */}
      {/* SUB-TAB 4: SPEECHES & DEBATES                             */}
      {/* ========================================================= */}
      {subTab === 'speeches' && (
        <div className="space-y-6">
          {/* Sorteio dos Oradores do Grande Expediente */}
          <div className="bg-gradient-to-r from-amber-900 via-amber-950 to-slate-900 text-white rounded-2xl p-6 shadow-lg border border-amber-500/40 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-amber-500/30 pb-4">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="px-3 py-0.5 bg-amber-500/20 text-amber-300 font-extrabold text-xs rounded-md uppercase border border-amber-500/30">
                    GRANDE EXPEDIENTE
                  </span>
                  <span className="text-xs text-amber-200 font-bold">
                    ({presentCount} Vereadores Presentes)
                  </span>
                </div>
                <h3 className="text-xl font-black text-white uppercase tracking-tight flex items-center gap-2">
                  <Shuffle className="w-5 h-5 text-amber-400" />
                  <span>Sorteio Eletrônico da Ordem dos Oradores</span>
                </h3>
                <p className="text-xs text-amber-200/80 mt-0.5">
                  Realiza a chamada e sorteio regimental apenas entre os vereadores que confirmaram presença.
                </p>
              </div>

              <button
                onClick={handleRunSpeakerSorteio}
                disabled={isShuffleAnimating || presentCount === 0}
                className="px-5 py-3 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs sm:text-sm rounded-xl transition-all shadow-md cursor-pointer flex items-center justify-center gap-2 uppercase shrink-0 disabled:opacity-50"
              >
                <Shuffle className={`w-4 h-4 ${isShuffleAnimating ? 'animate-spin' : ''}`} />
                <span>{isShuffleAnimating ? 'SORTEANDO...' : 'SORTEAR ORDEM DOS DISCURSOS'}</span>
              </button>
            </div>

            {/* Sorteio Results Grid */}
            {activeSession.speakerDrawResults && activeSession.speakerDrawResults.length > 0 ? (
              <div className="space-y-3">
                <h4 className="text-xs font-extrabold text-amber-300 uppercase tracking-wider">
                  Resultado do Sorteio para o Grande Expediente:
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                  {activeSession.speakerDrawResults.map((speakerName, idx) => {
                    const councilObj = councillors.find(c => (c.parliamentaryName || c.fullName) === speakerName);
                    return (
                      <div
                        key={idx}
                        className="bg-slate-900/90 border border-amber-500/30 p-3 rounded-xl flex items-center justify-between gap-2 shadow-sm"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span className="w-7 h-7 rounded-lg bg-amber-500 text-slate-950 font-black text-xs flex items-center justify-center shrink-0 shadow-sm">
                            {idx + 1}º
                          </span>
                          <img
                            src={councilObj?.photoUrl || getCouncillorPhotoUrl(councilObj || speakerName)}
                            alt={speakerName}
                            className="w-8 h-8 rounded-full object-cover border border-amber-400/40 shrink-0 bg-slate-800"
                            onError={(e) => { (e.target as HTMLElement).style.display = 'none'; }}
                          />
                          <div className="truncate">
                            <span className="text-xs font-bold text-white block truncate">{speakerName}</span>
                            <span className="text-[10px] text-amber-300 font-semibold">{councilObj?.party || 'Vereador'}</span>
                          </div>
                        </div>

                        <button
                          onClick={() => handleSelectSpeakerForTimer(speakerName, councilObj?.party, 300)}
                          className="px-2.5 py-1.5 bg-amber-600 hover:bg-amber-500 text-slate-950 font-extrabold text-[11px] rounded-lg transition-all shrink-0 cursor-pointer flex items-center gap-1 uppercase"
                          title="Enviar orador para o cronômetro do painel digital"
                        >
                          <Mic className="w-3 h-3" /> FALA
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : (
              <p className="text-xs text-amber-200/70 italic text-center py-2">
                Nenhum sorteio realizado ainda nesta sessão. Clique no botão acima para sortear os oradores.
              </p>
            )}

            {/* Active Speaker Timer Box */}
            {speakerName && (
              <div className="bg-slate-950 border border-amber-500/50 p-5 rounded-xl space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <span className="text-[11px] font-black uppercase tracking-wider text-amber-400">
                      ORADOR ATUAL NA TRIBUNA
                    </span>
                    <h4 className="text-lg font-black text-white">{speakerName} ({speakerParty})</h4>
                  </div>

                  {/* Timer Display */}
                  <div className="flex items-center gap-4">
                    <div className="font-mono text-3xl font-black text-amber-400">
                      {Math.floor(speakerSeconds / 60).toString().padStart(2, '0')}:{(speakerSeconds % 60).toString().padStart(2, '0')}
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => setIsTimerRunning(!isTimerRunning)}
                        className={`p-2 rounded-lg font-bold text-xs cursor-pointer flex items-center gap-1 ${
                          isTimerRunning ? 'bg-amber-600 text-white' : 'bg-emerald-600 text-white'
                        }`}
                      >
                        {isTimerRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                      </button>

                      <button
                        onClick={() => setSpeakerSeconds(speakerTotalSeconds)}
                        className="p-2 bg-slate-800 text-slate-300 hover:text-white rounded-lg cursor-pointer"
                        title="Reiniciar tempo"
                      >
                        <RotateCcw className="w-4 h-4" />
                      </button>

                      <button
                        onClick={() => setSpeakerSeconds(prev => prev + 60)}
                        className="px-2.5 py-1.5 bg-slate-800 text-amber-300 font-extrabold text-xs rounded-lg cursor-pointer"
                      >
                        +1 MIN
                      </button>

                      <button
                        onClick={() => setIsDigitalPanelOpen(true)}
                        className="px-3 py-1.5 bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs rounded-lg cursor-pointer flex items-center gap-1"
                      >
                        <Tv className="w-3.5 h-3.5" /> PAINEL TV
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-6">
            <div>
              <h3 className="text-lg font-black text-slate-900 uppercase">
                Grande Expediente & Pronunciamentos de Vereadores
              </h3>
              <p className="text-xs sm:text-sm text-slate-500 font-medium mt-0.5">
                Anote os discursos e falas dos parlamentares no Grande Expediente ou Explicações Pessoais
              </p>
            </div>

            <form onSubmit={handleAddSpeech} className="space-y-4 bg-slate-50 p-5 rounded-2xl border border-slate-200">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Vereador Orador *</label>
                  <select
                    required
                    value={newSpeechSpeaker}
                    onChange={(e) => setNewSpeechSpeaker(e.target.value)}
                    className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2.5 text-sm font-bold text-slate-900"
                  >
                    <option value="">Selecione o vereador...</option>
                    {councillors.map(c => (
                      <option key={c.id} value={c.parliamentaryName || c.fullName}>
                        {c.parliamentaryName || c.fullName} ({c.party})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Seção / Momento da Sessão</label>
                  <select
                    value={newSpeechSection}
                    onChange={(e) => setNewSpeechSection(e.target.value as any)}
                    className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2.5 text-sm font-bold text-slate-900"
                  >
                    <option value="Grande Expediente">Grande Expediente</option>
                    <option value="Explicações Pessoais">Explicações Pessoais</option>
                    <option value="Pequeno Expediente">Pequeno Expediente</option>
                    <option value="Ordem do Dia">Ordem do Dia (Encaminhamento de Voto)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Resumo do Pronunciamento (2 a 4 linhas) *</label>
                <textarea
                  rows={3}
                  required
                  placeholder="Ex: Usou da palavra para tratar da necessidade de patrolamento nas estradas rurais e agradeceu pela aprovação do Projeto de Lei..."
                  value={newSpeechText}
                  onChange={(e) => setNewSpeechText(e.target.value)}
                  className="w-full bg-white border border-slate-300 rounded-xl p-3 text-sm text-slate-900 font-medium"
                />
              </div>

              <div className="flex justify-end">
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs sm:text-sm rounded-xl shadow-sm transition-all cursor-pointer flex items-center gap-2"
                >
                  <Plus className="w-4 h-4" />
                  REGISTRAR DISCURSO
                </button>
              </div>
            </form>
          </div>

          {/* List of Speeches */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-4">
            <h4 className="font-extrabold text-slate-900 text-base uppercase">
              Pronunciamentos Registrados ({activeSession.speeches.length})
            </h4>

            {activeSession.speeches.length === 0 ? (
              <p className="text-sm text-slate-500 py-6 text-center font-medium">Nenhum pronunciamento registrado nesta sessão.</p>
            ) : (
              <div className="space-y-3">
                {activeSession.speeches.map((sp) => (
                  <div key={sp.id} className="p-4 sm:p-5 bg-slate-50 rounded-2xl border border-slate-200 flex items-start justify-between gap-4">
                    <div className="space-y-1.5">
                      <div className="flex items-center gap-2.5">
                        <span className="font-black text-sm text-slate-900">{sp.councillorName}</span>
                        <span className="text-xs uppercase font-extrabold px-2.5 py-0.5 bg-purple-100 text-purple-900 border border-purple-200 rounded-lg">
                          {sp.section}
                        </span>
                      </div>
                      <p className="text-sm text-slate-800 font-medium leading-relaxed">{sp.summary2to4Lines}</p>
                    </div>

                    <button
                      onClick={() => {
                        updateActiveSession(s => ({
                          ...s,
                          speeches: s.speeches.filter(i => i.id !== sp.id)
                        }));
                      }}
                      className="p-2 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 transition-colors cursor-pointer shrink-0"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* SUB-TAB 5: ORDEM DO DIA & PAUTA DE VOTAÇÕES (1 PROJETO POR VEZ) */}
      {/* ========================================================= */}
      {subTab === 'ordemDoDia' && (() => {
        const agendaCount = activeSession.agendaItems.length;
        if (agendaCount === 0) {
          return (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                <div>
                  <h3 className="text-lg font-black text-slate-900 uppercase">
                    Pauta da Ordem do Dia — Matérias Conclusas e em Urgência (0 Matérias)
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-500 font-medium mt-0.5">
                    Projetos com regime de urgência, urgência especial e matérias conclusas para votação
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    onClick={() => openImportModal('ordemDoDia')}
                    className="px-5 py-3 bg-emerald-700 hover:bg-emerald-600 text-white font-extrabold text-xs sm:text-sm rounded-xl shadow-sm transition-all cursor-pointer flex items-center gap-2"
                  >
                    <Import className="w-5 h-5 text-emerald-200" />
                    IMPORTAR MATÉRIAS CONCLUSAS / URGÊNCIAS
                  </button>
                </div>
              </div>

              <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center text-slate-500 space-y-4 shadow-sm">
                <div className="w-16 h-16 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
                  <FileText className="w-8 h-8" />
                </div>
                <div className="max-w-md mx-auto space-y-1">
                  <p className="font-black text-slate-800 text-base sm:text-lg">Nenhuma matéria na Ordem do Dia no momento.</p>
                  <p className="text-xs sm:text-sm text-slate-500 leading-relaxed font-medium">
                    Importe processos autuados em regime de urgência ou matérias conclusas das comissões para conduzir a deliberação sequencial na Ordem do Dia.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => openImportModal('ordemDoDia')}
                  className="px-6 py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs sm:text-sm rounded-xl transition-all shadow-md cursor-pointer inline-flex items-center gap-2 uppercase"
                >
                  <Import className="w-4 h-4" />
                  <span>Importar Matérias Agora</span>
                </button>
              </div>
            </div>
          );
        }

        const currentItem = currentSequentialItem || activeSession.agendaItems[0];
        const currentIndex = currentSequentialIndex >= 0 ? currentSequentialIndex : 0;
        const isFirstItem = currentIndex === 0;
        const isLastItem = currentIndex === agendaCount - 1;

        const isItemInDiscussion = currentItem.discussionStatus === 'em_discussao';
        const isDiscussionFinished = currentItem.discussionStatus === 'encerrada';
        const isItemVotingOpen = currentItem.votingStatus === 'aberta';
        const isItemVotingConcluded = currentItem.votingStatus === 'concluida' || currentItem.result !== 'pendente';

        const presidingName = getPresidingPresidentName(activeSession.sessionInfo);
        const requires23 = currentItem.quorumRequired === 'maioria_qualificada_2_3';

        const eligibleVoters = presentCouncillors.filter(c => {
          const isPres = isPresidingOfficer(c, presidingName);
          return !isPres || requires23;
        });

        const currentItemVotes = currentItem.individualVotes || [];
        const votedEligibleCouncillors = eligibleVoters.filter(c => 
          currentItemVotes.some(v => v.councillorId === c.id && v.vote !== 'nao_vota')
        );
        const votedCount = votedEligibleCouncillors.length;
        const totalEligibleCount = eligibleVoters.length;
        const allEligibleVoted = totalEligibleCount > 0 && votedCount >= totalEligibleCount;

        const simVotesCount = currentItemVotes.filter(v => v.vote === 'sim').length;
        const naoVotesCount = currentItemVotes.filter(v => v.vote === 'nao').length;
        const abstentionVotesCount = currentItemVotes.filter(v => v.vote === 'abstencao').length;

        const totalVotedInPauta = activeSession.agendaItems.filter(i => i.votingStatus === 'concluida' || i.result !== 'pendente').length;

        return (
          <div className="space-y-6">
            {/* Top Control Bar with Clean Structured Responsive Actions */}
            <div className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
              {/* Row 1: Title & Primary Live Controls */}
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pb-3 border-b border-slate-100">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
                    <span className="text-xs font-black uppercase tracking-wider text-emerald-700">
                      Deliberação Sequencial • 1 Matéria por Vez
                    </span>
                  </div>
                  <h3 className="text-lg sm:text-xl font-black text-slate-900 uppercase">
                    Ordem do Dia ({agendaCount} {agendaCount === 1 ? 'Matéria' : 'Matérias'})
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-500 font-medium">
                    Controle da Mesa Diretora: <strong>Discussão</strong> → <strong>Votação Nominal</strong> → <strong>Proclamação</strong> → <strong>Próximo Item</strong>
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setIsFullPautaListOpen(true)}
                    className="px-3.5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-800 font-extrabold text-xs rounded-xl border border-slate-300 transition-all cursor-pointer flex items-center gap-1.5 shadow-2xs"
                    title="Ver lista completa de todas as matérias da pauta"
                  >
                    <FileText className="w-4 h-4 text-slate-600" />
                    <span>Ver Pauta Completa ({agendaCount})</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setActiveVotingItemId(currentItem.id);
                      setIsDigitalPanelOpen(true);
                    }}
                    className="px-3.5 py-2.5 bg-purple-700 hover:bg-purple-600 text-white font-extrabold text-xs rounded-xl shadow-sm transition-all cursor-pointer flex items-center gap-1.5 border border-purple-500"
                    title="Abrir o Telão Digital da Câmara para os vereadores e público"
                  >
                    <Tv className="w-4 h-4 text-purple-200" />
                    <span>Painel Telão TV</span>
                  </button>
                </div>
              </div>

              {/* Row 2: Secondary Toolbars (Exportação em PDF & Acesso ao Cubo) */}
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs">
                {/* Group 1: Relatórios e PDF Oficial desta Sessão */}
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mr-1 hidden sm:inline">
                    Documentos:
                  </span>

                  <button
                    type="button"
                    onClick={handleExportAllVotedProjectsPdf}
                    className="px-3 py-2 bg-emerald-700 hover:bg-emerald-600 active:scale-95 text-white font-extrabold rounded-xl shadow-xs transition-all cursor-pointer flex items-center gap-1.5 border border-emerald-500"
                    title="Exportar Caderno em PDF com os Quadros de Votação Nominal de todos os projetos votados"
                  >
                    <Download className="w-3.5 h-3.5 text-emerald-200" />
                    <span>Quadros Votados (PDF)</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleExportConsolidatedMatrixPdf}
                    className="px-3 py-2 bg-indigo-700 hover:bg-indigo-600 active:scale-95 text-white font-extrabold rounded-xl shadow-xs transition-all cursor-pointer flex items-center gap-1.5 border border-indigo-500"
                    title="Exportar Mapa Geral Consolidado de Votação (Matriz Paisagem A4)"
                  >
                    <FileSpreadsheet className="w-3.5 h-3.5 text-indigo-200" />
                    <span>Mapa Matriz (PDF)</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleOpenGeneralVotingReport}
                    className="px-3 py-2 bg-blue-700 hover:bg-blue-600 active:scale-95 text-white font-extrabold rounded-xl shadow-xs transition-all cursor-pointer flex items-center gap-1.5 border border-blue-500"
                    title="Visualizar e Imprimir o Relatório Geral com todos os projetos"
                  >
                    <Printer className="w-3.5 h-3.5 text-blue-200" />
                    <span>Relatórios / Painel</span>
                  </button>
                </div>

                {/* Group 2: Cubo Global & Importação */}
                <div className="flex flex-wrap items-center gap-2 pt-2 md:pt-0 border-t md:border-t-0 border-slate-100">
                  {onNavigate && (
                    <button
                      type="button"
                      onClick={() => onNavigate('voting_cube')}
                      className="px-3 py-2 bg-slate-900 hover:bg-slate-800 text-blue-300 font-extrabold rounded-xl shadow-xs transition-all cursor-pointer flex items-center gap-1.5 border border-slate-700"
                      title="Acessar o Cubo de Votação com o histórico de todas as sessões e exportação individual por matéria"
                    >
                      <Layers className="w-3.5 h-3.5 text-blue-400" />
                      <span>Cubo de Votações</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => openImportModal('ordemDoDia')}
                    className="px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-extrabold rounded-xl transition-all cursor-pointer flex items-center gap-1.5 border border-slate-300"
                  >
                    <Import className="w-3.5 h-3.5 text-slate-600" />
                    <span>Importar</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Sequential Progress Stepper (Navigation Across Items) */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-5 text-white space-y-3 shadow-md">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs font-bold text-slate-300">
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-1 bg-blue-500/20 text-blue-300 border border-blue-400/30 rounded-lg text-xs font-black font-mono">
                    MATÉRIA ATUAL: #{currentIndex + 1} DE {agendaCount}
                  </span>
                  <span className="text-slate-400">•</span>
                  <span className="text-slate-200 font-extrabold">
                    {currentItem.type} nº {currentItem.number}
                  </span>
                </div>
                <div className="flex items-center gap-3 text-xs">
                  <span className="text-slate-400">Progresso da Pauta:</span>
                  <span className="text-emerald-400 font-black font-mono">
                    {totalVotedInPauta} de {agendaCount} votadas ({Math.round((totalVotedInPauta / agendaCount) * 100)}%)
                  </span>
                </div>
              </div>

              {/* Horizontally Scrollable Item Pills */}
              <div className="flex items-center gap-2 overflow-x-auto pb-1.5 scrollbar-thin">
                {activeSession.agendaItems.map((item, idx) => {
                  const isSelected = item.id === currentItem.id;
                  const isOpen = item.votingStatus === 'aberta';
                  const isDone = item.votingStatus === 'concluida' || item.result !== 'pendente';
                  const inDiscussion = item.discussionStatus === 'em_discussao';

                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setActiveVotingItemId(item.id);
                        updateActiveSession(prev => ({
                          ...prev,
                          activeAgendaItemId: item.id
                        }));
                      }}
                      className={`px-3 py-2 rounded-xl text-xs font-black shrink-0 transition-all flex items-center gap-2 cursor-pointer border ${
                        isSelected
                          ? 'bg-blue-600 text-white border-blue-400 ring-2 ring-blue-400/50 shadow-md'
                          : isOpen
                          ? 'bg-emerald-600 text-white border-emerald-400 animate-pulse'
                          : inDiscussion
                          ? 'bg-amber-600 text-white border-amber-400'
                          : isDone
                          ? 'bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-750'
                          : 'bg-slate-950/70 text-slate-400 border-slate-800 hover:border-slate-700'
                      }`}
                      title={`Ir para o Item #${idx + 1}: ${item.type} nº ${item.number}`}
                    >
                      <span className="w-5 h-5 rounded-full bg-white/20 text-white flex items-center justify-center text-[10px]">
                        {idx + 1}
                      </span>
                      <span className="truncate max-w-[140px]">{item.type} {item.number}</span>
                      {isOpen && <span className="w-2 h-2 rounded-full bg-emerald-300 animate-ping" />}
                      {inDiscussion && <Mic className="w-3 h-3 text-amber-200" />}
                      {isDone && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* ========================================================= */}
            {/* THE ONLY PROJECT SHOWN FOR VOTING AT A TIME               */}
            {/* ========================================================= */}
            <div
              id={`agenda_item_${currentItem.id}`}
              className={`bg-white rounded-3xl border-2 shadow-xl overflow-hidden transition-all duration-200 ${
                isItemVotingOpen
                  ? 'border-emerald-500 ring-4 ring-emerald-500/20'
                  : isItemInDiscussion
                  ? 'border-amber-500 ring-4 ring-amber-500/20'
                  : isItemVotingConcluded
                  ? 'border-blue-500/40 shadow-blue-900/5'
                  : 'border-slate-300'
              }`}
            >
              {/* Live Stage Banner */}
              {isItemVotingOpen ? (
                <div className="bg-gradient-to-r from-emerald-700 via-emerald-600 to-emerald-700 text-white px-5 sm:px-6 py-3.5 text-xs sm:text-sm font-black uppercase flex flex-col sm:flex-row sm:items-center justify-between gap-2 tracking-wide animate-pulse shadow-inner">
                  <div className="flex items-center gap-2.5">
                    <span className="w-3 h-3 rounded-full bg-white animate-ping" />
                    <span>🔴 VOTAÇÃO NOMINAL ABERTA EM TEMPO REAL • TRANSMITINDO AOS TERMINAIS DOS VEREADORES</span>
                  </div>
                  <span className="text-[11px] font-bold bg-emerald-950/70 border border-emerald-400/50 px-3 py-1 rounded-lg">
                    🔒 SIGILO ATÉ A PROCLAMAÇÃO OFICIAL
                  </span>
                </div>
              ) : isItemInDiscussion ? (
                <div className="bg-gradient-to-r from-amber-600 via-amber-500 to-amber-600 text-white px-5 sm:px-6 py-3.5 text-xs sm:text-sm font-black uppercase flex flex-col sm:flex-row sm:items-center justify-between gap-2 tracking-wide shadow-inner">
                  <div className="flex items-center gap-2.5">
                    <Mic className="w-4 h-4 text-amber-200 animate-bounce" />
                    <span>🗣️ MATÉRIA EM DISCUSSÃO NO PLENÁRIO • PALAVRA FRANQUEADA AOS ORADORES</span>
                  </div>
                  <span className="text-[11px] font-bold bg-amber-950/60 border border-amber-300/40 px-3 py-1 rounded-lg">
                    Finalize a discussão para liberar a votação
                  </span>
                </div>
              ) : isDiscussionFinished && !isItemVotingConcluded ? (
                <div className="bg-gradient-to-r from-indigo-700 to-blue-700 text-white px-5 sm:px-6 py-3.5 text-xs sm:text-sm font-black uppercase flex flex-col sm:flex-row sm:items-center justify-between gap-2 tracking-wide shadow-inner">
                  <div className="flex items-center gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-300" />
                    <span>✅ DISCUSSÃO ENCERRADA • MATÉRIA LIBERADA PARA ABERTURA DA VOTAÇÃO NOMINAL</span>
                  </div>
                  <span className="text-[11px] font-bold bg-indigo-950/60 border border-indigo-300/40 px-3 py-1 rounded-lg">
                    Pronto para Votar
                  </span>
                </div>
              ) : isItemVotingConcluded ? (
                <div className="bg-slate-900 text-white px-5 sm:px-6 py-3.5 text-xs sm:text-sm font-black uppercase flex flex-col sm:flex-row sm:items-center justify-between gap-2 tracking-wide border-b border-slate-800">
                  <div className="flex items-center gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    <span>
                      🏁 VOTAÇÃO CONCLUÍDA E PROCLAMADA PELA MESA: {currentItem.result === 'aprovado' ? '✅ APROVADO' : '❌ REJEITADO'}
                    </span>
                  </div>
                  <span className="text-[11px] font-bold text-slate-300">
                    Votos nominais computados e disponíveis na Ata Oficial
                  </span>
                </div>
              ) : (
                <div className="bg-slate-100 text-slate-700 px-5 sm:px-6 py-2.5 text-xs font-black uppercase flex items-center justify-between border-b border-slate-200">
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-slate-500" />
                    <span>⏳ MATÉRIA NA ORDEM DO DIA • AGUARDANDO INÍCIO DA DISCUSSÃO REGIMENTAL</span>
                  </div>
                  <span className="text-[11px] font-bold text-slate-500 font-mono">
                    Matéria #{currentIndex + 1} de {agendaCount}
                  </span>
                </div>
              )}

              {/* Project Details Header (Responsive for Mobile and Desktop) */}
              <div className="p-5 sm:p-7 md:p-8 bg-gradient-to-b from-slate-50/80 to-white border-b border-slate-200 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono font-black text-xs sm:text-sm bg-blue-100 text-blue-900 px-3 py-1 rounded-xl border border-blue-300 shadow-2xs">
                      MATÉRIA #{currentIndex + 1} DE {agendaCount}
                    </span>

                    <span className="font-mono font-black text-xs sm:text-sm bg-emerald-100 text-emerald-950 px-3 py-1 rounded-xl border border-emerald-300 shadow-2xs">
                      PROCESSO Nº ({formatProcessNumberDisplay(currentItem.processNumber, currentItem)})
                    </span>

                    {requires23 ? (
                      <span className="text-xs font-black uppercase px-3 py-1 bg-purple-100 text-purple-900 border border-purple-300 rounded-xl">
                        ⚡ Urgência Especial • Quórum 2/3
                      </span>
                    ) : (
                      <span className="text-xs font-black uppercase px-3 py-1 bg-slate-200 text-slate-800 border border-slate-300 rounded-xl">
                        Maioria Simples
                      </span>
                    )}

                    <span className="text-xs font-black uppercase px-3 py-1 bg-slate-100 text-slate-700 border border-slate-300 rounded-xl">
                      {currentItem.stage === '1a_discussao' ? '1ª Discussão e Votação' :
                       currentItem.stage === '2a_discussao' ? '2ª Discussão e Votação' :
                       currentItem.stage === 'redacao_final' ? 'Redação Final' : 'Discussão Única'}
                    </span>
                  </div>

                  {/* Outcome Status Badge */}
                  <div>
                    <span className={`px-4 py-1.5 text-xs sm:text-sm font-black uppercase rounded-xl border shadow-xs ${
                      currentItem.result === 'aprovado'
                        ? 'bg-emerald-100 text-emerald-900 border-emerald-300'
                        : currentItem.result === 'rejeitado'
                        ? 'bg-rose-100 text-rose-900 border-rose-300'
                        : isItemVotingOpen
                        ? 'bg-emerald-50 text-emerald-800 border-emerald-400 animate-pulse font-black'
                        : isItemInDiscussion
                        ? 'bg-amber-100 text-amber-900 border-amber-300 font-black'
                        : 'bg-slate-100 text-slate-800 border-slate-300'
                    }`}>
                      {currentItem.result === 'aprovado' && '✅ APROVADO'}
                      {currentItem.result === 'rejeitado' && '❌ REJEITADO'}
                      {currentItem.result === 'pendente' && (
                        isItemVotingOpen ? '🔴 VOTAÇÃO EM ANDAMENTO' :
                        isItemInDiscussion ? '🗣️ EM DISCUSSÃO' :
                        isDiscussionFinished ? '⏳ PRONTO P/ VOTAÇÃO' : '⏳ AGUARDANDO'
                      )}
                    </span>
                  </div>
                </div>

                {/* Project Name and Number - Responsive font and clean word-breaking */}
                <div className="space-y-1.5">
                  <h2 className="text-xl sm:text-2xl md:text-3xl font-black text-slate-900 tracking-tight leading-snug break-words">
                    {currentItem.type} nº {currentItem.number}
                  </h2>
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs sm:text-sm text-slate-600 font-bold">
                    <span className="flex items-center gap-1.5 text-slate-800">
                      <strong>Autor:</strong> {currentItem.author || 'Mesa Diretora'}
                    </span>
                    <span>•</span>
                    <span className="text-slate-600">
                      <strong>Comissões:</strong> Pareceres regulares favoráveis emitidos
                    </span>
                  </div>
                </div>

                {/* Ementa / Summary Box */}
                <div className="bg-white border border-slate-200/90 rounded-2xl p-4 sm:p-5 shadow-2xs space-y-1.5">
                  <span className="text-[11px] font-black uppercase tracking-wider text-slate-400 block">
                    Ementa / Resumo da Proposição:
                  </span>
                  <p className="text-sm sm:text-base text-slate-800 font-medium leading-relaxed">
                    {currentItem.summary || 'Sem ementa disponível.'}
                  </p>
                </div>
              </div>

              {/* Voting Body Content */}
              <div className="p-4 sm:p-7 space-y-6">
                {/* Score & Tally Bar (With Secrecy Rule During Open Voting) */}
                <div className="bg-slate-50 p-4 sm:p-5 rounded-2xl border border-slate-200 space-y-3">
                  {isItemVotingOpen ? (
                    /* DURANTE A VOTAÇÃO ABERTA: O VOTO É SECRETO ATÉ A PROCLAMAÇÃO */
                    <div className="space-y-3">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="space-y-1">
                          <span className="text-xs font-black uppercase text-emerald-800 flex items-center gap-1.5">
                            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                            Registro de Votos em Tempo Real
                          </span>
                          <div className="text-base sm:text-lg font-black text-slate-900">
                            {votedCount} de {totalEligibleCount} parlamentares já votaram
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <span className="px-3 py-1.5 bg-blue-100 text-blue-900 border border-blue-300 rounded-xl text-xs font-bold flex items-center gap-1.5">
                            <Users className="w-4 h-4 text-blue-600" />
                            Quórum Presente: {presentCount} / {totalCouncillorsCount}
                          </span>
                        </div>
                      </div>

                      {/* Progress Bar of Voted Councillors */}
                      <div className="w-full bg-slate-200 rounded-full h-3 overflow-hidden">
                        <div
                          className="bg-emerald-600 h-3 rounded-full transition-all duration-300"
                          style={{ width: `${totalEligibleCount > 0 ? (votedCount / totalEligibleCount) * 100 : 0}%` }}
                        />
                      </div>

                      <div className="bg-blue-50 border border-blue-200 rounded-xl p-3 text-xs text-blue-900 font-medium flex items-center gap-2">
                        <ShieldAlert className="w-4 h-4 text-blue-600 shrink-0" />
                        <span>
                          <strong>Sigilo Regimental Ativo:</strong> Durante a votação, a tela exibe apenas a confirmação de que o vereador já votou. A posição nominal (SIM / NÃO / ABSTENÇÃO) de cada parlamentar será revelada automaticamente após a proclamação do resultado oficial pela Presidência.
                        </span>
                      </div>

                      {allEligibleVoted && (
                        <div className="bg-emerald-100 border-2 border-emerald-400 rounded-xl p-3 text-xs sm:text-sm text-emerald-950 font-black flex items-center gap-2 animate-bounce">
                          <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0" />
                          <span>
                            ✨ Todos os {totalEligibleCount} vereadores presentes já votaram! Clique no botão abaixo para Finalizar a Votação e Proclamar o Resultado Oficial.
                          </span>
                        </div>
                      )}
                    </div>
                  ) : isItemVotingConcluded ? (
                    /* APÓS PROCLAMAR O RESULTADO: EXIBE O RESULTADO E OS TOTAIS */
                    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                      <div className="grid grid-cols-3 gap-2.5 w-full lg:w-auto font-mono font-black text-xs sm:text-sm">
                        <div className="text-emerald-950 bg-emerald-100/80 px-4 py-2.5 rounded-xl border border-emerald-300 flex flex-col sm:flex-row items-center justify-center gap-1.5 shadow-2xs">
                          <span className="text-[11px] uppercase font-bold text-emerald-800 flex items-center gap-1">
                            <CheckCircle2 className="w-4 h-4 text-emerald-600" /> SIM
                          </span>
                          <span className="text-lg sm:text-xl font-black">{simVotesCount}</span>
                        </div>

                        <div className="text-rose-950 bg-rose-100/80 px-4 py-2.5 rounded-xl border border-rose-300 flex flex-col sm:flex-row items-center justify-center gap-1.5 shadow-2xs">
                          <span className="text-[11px] uppercase font-bold text-rose-800 flex items-center gap-1">
                            <XCircle className="w-4 h-4 text-rose-600" /> NÃO
                          </span>
                          <span className="text-lg sm:text-xl font-black">{naoVotesCount}</span>
                        </div>

                        <div className="text-amber-950 bg-amber-100/80 px-4 py-2.5 rounded-xl border border-amber-300 flex flex-col sm:flex-row items-center justify-center gap-1.5 shadow-2xs">
                          <span className="text-[11px] uppercase font-bold text-amber-800 flex items-center gap-1">
                            <MinusCircle className="w-4 h-4 text-amber-600" /> ABS
                          </span>
                          <span className="text-lg sm:text-xl font-black">{abstentionVotesCount}</span>
                        </div>
                      </div>

                      <div className="flex items-center gap-3">
                        <div className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-black uppercase tracking-wide border shadow-sm ${
                          currentItem.result === 'aprovado'
                            ? 'bg-emerald-600 text-white border-emerald-500'
                            : 'bg-rose-600 text-white border-rose-500'
                        }`}>
                          Resultado Oficial: {currentItem.result === 'aprovado' ? 'MATÉRIA APROVADA' : 'MATÉRIA REJEITADA'}
                        </div>
                        <span className="text-xs text-slate-500 font-bold">
                          ({requires23 ? 'Quórum Qualificado de 2/3' : 'Maioria Simples dos Votos Válidos'})
                        </span>
                      </div>
                    </div>
                  ) : (
                    /* AGUARDANDO / EM DISCUSSÃO */
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs sm:text-sm">
                      <div className="flex items-center gap-2 text-slate-700 font-bold">
                        <Clock className="w-4 h-4 text-slate-500" />
                        <span>
                          {isItemInDiscussion
                            ? 'Discussão em andamento no Plenário da Câmara.'
                            : isDiscussionFinished
                            ? 'Discussão regimental finalizada. Liberado para votação nominal.'
                            : 'Aguardando abertura da discussão regimental pela Mesa Diretora.'}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 text-slate-500 text-xs font-mono font-bold">
                        <span>Quórum Exigido:</span>
                        <span className="text-slate-800 font-black">
                          {requires23 ? '2/3 dos Membros (Maioria Qualificada)' : 'Maioria Simples'}
                        </span>
                      </div>
                    </div>
                  )}
                </div>

                {/* Individual Councillor Voting Roster */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <span className="text-xs sm:text-sm font-extrabold text-slate-800 uppercase flex items-center gap-2">
                      <Vote className="w-4 h-4 text-blue-600" />
                      Votação Nominal por Vereador ({presentCouncillors.length} Presentes):
                    </span>
                    <span className="text-[11px] text-slate-500 font-medium">
                      {isItemVotingOpen
                        ? 'Exibindo status do registro do voto (opção individual revelada após a proclamação)'
                        : isItemVotingConcluded
                        ? 'Votos oficiais de cada vereador revelados após proclamação'
                        : 'Toque nos botões para lançar manualmente ou aguarde os terminais'}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3">
                    {presentCouncillors.map(c => {
                      const isPres = isPresidingOfficer(c, presidingName);
                      const currentVoteObj = currentItem.individualVotes?.find(v => v.councillorId === c.id);
                      const currentVote = currentVoteObj?.vote;
                      const hasVoted = Boolean(currentVote && currentVote !== 'nao_vota');

                      // Presiding officer regular rule
                      if (isPres && !requires23) {
                        return (
                          <div key={c.id} className="p-3.5 bg-amber-50/90 rounded-2xl border-2 border-amber-300 shadow-xs flex flex-col justify-between gap-2.5">
                            <div className="flex items-center justify-between gap-2">
                              <div className="flex items-center gap-2.5 min-w-0">
                                <div className="relative shrink-0">
                                  <img
                                    src={c.photoUrl || getCouncillorPhotoUrl(c)}
                                    alt={c.parliamentaryName || c.fullName}
                                    className="w-9 h-9 rounded-lg object-cover border border-amber-300 shadow-2xs bg-amber-100"
                                    onError={(e) => { (e.target as HTMLElement).style.display = 'none'; }}
                                  />
                                </div>
                                <div className="min-w-0">
                                  <span className="text-xs sm:text-sm font-black text-amber-950 truncate block">
                                    {formatAbbreviatedName(c.parliamentaryName || c.fullName)}
                                  </span>
                                  <span className="text-[10px] font-bold text-amber-800">
                                    {c.party} • Presidência da Sessão
                                  </span>
                                </div>
                              </div>
                              <span className="px-2 py-0.5 text-[10px] font-black rounded-md uppercase shrink-0 bg-amber-200 text-amber-900 border border-amber-300">
                                {currentVote === 'sim' ? 'MINERVA: SIM' : currentVote === 'nao' ? 'MINERVA: NÃO' : 'NÃO VOTA (PRES.)'}
                              </span>
                            </div>

                            <div className="pt-2 border-t border-amber-200 flex items-center justify-between gap-2">
                              <span className="text-[10px] font-extrabold text-amber-900 uppercase">Regra:</span>
                              <span className="text-[10px] text-amber-800 font-bold">
                                Não vota regimentalmente (apenas em caso de empate)
                              </span>
                            </div>
                          </div>
                        );
                      }

                      return (
                        <div
                          key={c.id}
                          className={`p-3.5 rounded-2xl border transition-all flex flex-col justify-between gap-3 ${
                            isItemVotingOpen && hasVoted
                              ? 'bg-blue-50/70 border-blue-400 ring-2 ring-blue-400/20 shadow-xs'
                              : isItemVotingConcluded && currentVote === 'sim'
                              ? 'bg-emerald-50 border-emerald-300 shadow-xs'
                              : isItemVotingConcluded && currentVote === 'nao'
                              ? 'bg-rose-50 border-rose-300 shadow-xs'
                              : isItemVotingConcluded && currentVote === 'abstencao'
                              ? 'bg-amber-50 border-amber-300 shadow-xs'
                              : 'bg-slate-50 hover:bg-white border-slate-200 shadow-2xs'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2.5 min-w-0">
                              <div className="relative shrink-0">
                                <img
                                  src={c.photoUrl || getCouncillorPhotoUrl(c)}
                                  alt={c.parliamentaryName || c.fullName}
                                  className="w-9 h-9 rounded-lg object-cover border border-slate-200 shadow-2xs bg-slate-100"
                                  onError={(e) => { (e.target as HTMLElement).style.display = 'none'; }}
                                />
                              </div>
                              <div className="min-w-0">
                                <span className="text-xs sm:text-sm font-black text-slate-900 truncate block">
                                  {formatAbbreviatedName(c.parliamentaryName || c.fullName)}
                                </span>
                                <div className="flex items-center gap-1.5 flex-wrap">
                                  <span className="text-[11px] font-bold text-slate-500 font-mono">({c.party})</span>
                                  {isPres && requires23 && (
                                    <span className="text-[10px] font-black text-purple-700 bg-purple-100 px-1.5 py-0.2 rounded border border-purple-200 flex items-center gap-0.5">
                                      <Crown className="w-2.5 h-2.5" /> 2/3
                                    </span>
                                  )}
                                </div>
                              </div>
                            </div>

                            {/* Status Indicator Badge */}
                            <div>
                              {isItemVotingOpen ? (
                                hasVoted ? (
                                  <span className="px-2.5 py-1 text-[11px] font-black rounded-lg uppercase bg-emerald-600 text-white shadow-xs flex items-center gap-1">
                                    <CheckCircle2 className="w-3.5 h-3.5 text-white" />
                                    JÁ VOTOU ✓
                                  </span>
                                ) : (
                                  <span className="px-2.5 py-1 text-[11px] font-bold rounded-lg uppercase bg-slate-200 text-slate-600 border border-slate-300 flex items-center gap-1 animate-pulse">
                                    <Clock className="w-3 h-3 text-slate-500" />
                                    AGUARDANDO
                                  </span>
                                )
                              ) : isItemVotingConcluded ? (
                                <span className={`px-2.5 py-1 text-[11px] font-black rounded-lg uppercase border shadow-2xs ${
                                  currentVote === 'sim'
                                    ? 'bg-emerald-600 text-white border-emerald-500'
                                    : currentVote === 'nao'
                                    ? 'bg-rose-600 text-white border-rose-500'
                                    : currentVote === 'abstencao'
                                    ? 'bg-amber-600 text-white border-amber-500'
                                    : 'bg-slate-200 text-slate-600 border-slate-300'
                                }`}>
                                  {currentVote === 'sim' && 'SIM ✓'}
                                  {currentVote === 'nao' && 'NÃO ✕'}
                                  {currentVote === 'abstencao' && 'ABSTENÇÃO'}
                                  {!currentVote && 'NÃO VOTOU'}
                                </span>
                              ) : (
                                <span className="px-2 py-0.5 text-[10px] font-bold rounded-md uppercase bg-slate-200 text-slate-600">
                                  {currentVote ? 'VOTO REGISTRADO' : 'PENDENTE'}
                                </span>
                              )}
                            </div>
                          </div>

                          {/* Operator Direct Voting Controls (SIM / NÃO / ABS) */}
                          <div className="grid grid-cols-3 gap-1.5 bg-slate-100/90 p-1 rounded-xl border border-slate-200/80">
                            <button
                              type="button"
                              onClick={() => handleCastIndividualVote(currentItem.id, c.id, c.parliamentaryName || c.fullName, 'sim')}
                              disabled={isSessionClosed}
                              className={`flex items-center justify-center gap-1 py-1.5 px-1 text-xs font-black rounded-lg cursor-pointer transition-all ${
                                !isItemVotingOpen && currentVote === 'sim'
                                  ? 'bg-emerald-600 text-white shadow-sm ring-2 ring-emerald-400/40'
                                  : 'text-slate-700 hover:text-emerald-700 hover:bg-emerald-50'
                              }`}
                              title="Votar SIM (Favorável à matéria)"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                              <span>SIM</span>
                            </button>

                            <button
                              type="button"
                              onClick={() => handleCastIndividualVote(currentItem.id, c.id, c.parliamentaryName || c.fullName, 'nao')}
                              disabled={isSessionClosed}
                              className={`flex items-center justify-center gap-1 py-1.5 px-1 text-xs font-black rounded-lg cursor-pointer transition-all ${
                                !isItemVotingOpen && currentVote === 'nao'
                                  ? 'bg-rose-600 text-white shadow-sm ring-2 ring-rose-400/40'
                                  : 'text-slate-700 hover:text-rose-700 hover:bg-rose-50'
                              }`}
                              title="Votar NÃO (Contrário à matéria)"
                            >
                              <XCircle className="w-3.5 h-3.5 text-rose-600" />
                              <span>NÃO</span>
                            </button>

                            <button
                              type="button"
                              onClick={() => handleCastIndividualVote(currentItem.id, c.id, c.parliamentaryName || c.fullName, 'abstencao')}
                              disabled={isSessionClosed}
                              className={`flex items-center justify-center gap-1 py-1.5 px-1 text-xs font-black rounded-lg cursor-pointer transition-all ${
                                !isItemVotingOpen && currentVote === 'abstencao'
                                  ? 'bg-amber-600 text-white shadow-sm ring-2 ring-amber-400/40'
                                  : 'text-slate-700 hover:text-amber-700 hover:bg-amber-50'
                              }`}
                              title="Votar ABSTENÇÃO"
                            >
                              <MinusCircle className="w-3.5 h-3.5 text-amber-600" />
                              <span>ABS</span>
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* ========================================================= */}
                {/* IMPROVED BOTTOM ACTION BAR (BOTÕES MELHORES NA PARTE DE BAIXO) */}
                {/* ========================================================= */}
                <div className="bg-slate-900 border-2 border-slate-800 rounded-3xl p-5 sm:p-7 text-white shadow-2xl space-y-5">
                  {/* Step Guidance Header */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800 pb-3 text-xs">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-black text-slate-400 uppercase tracking-wider text-[11px]">
                        Controle Operacional da Matéria #{currentIndex + 1}:
                      </span>
                      <span className={`px-2 py-0.5 rounded font-black text-[10px] uppercase ${
                        isItemVotingConcluded
                          ? 'bg-blue-500/20 text-blue-300 border border-blue-500/30'
                          : isItemVotingOpen
                          ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 animate-pulse'
                          : isItemInDiscussion
                          ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                          : 'bg-slate-800 text-slate-300'
                      }`}>
                        Etapa Atual: {
                          isItemVotingConcluded ? 'Votação Concluída e Proclamada' :
                          isItemVotingOpen ? 'Votação Nominal Aberta' :
                          isItemInDiscussion ? 'Discussão Regimental em Andamento' :
                          isDiscussionFinished ? 'Discussão Concluída (Pronto p/ Votar)' :
                          'Aguardando Início da Discussão'
                        }
                      </span>
                    </div>

                    <div className="text-slate-400 text-[11px] font-mono">
                      Projeto {currentIndex + 1} de {agendaCount}
                    </div>
                  </div>

                  {/* Main Primary Action Buttons - Clean, Responsive, High-Contrast */}
                  <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
                    {/* Previous Item Button */}
                    <button
                      type="button"
                      onClick={() => handlePreviousAgendaItem(currentItem.id)}
                      disabled={isFirstItem || isSessionClosed}
                      className={`px-4 py-3.5 rounded-2xl font-black text-xs sm:text-sm flex items-center justify-center gap-2 transition-all cursor-pointer border ${
                        isFirstItem || isSessionClosed
                          ? 'bg-slate-950/50 text-slate-600 border-slate-800/80 cursor-not-allowed opacity-50'
                          : 'bg-slate-800 hover:bg-slate-700 text-white border-slate-700 hover:border-slate-600 active:scale-95'
                      }`}
                      title={isFirstItem ? 'Esta já é a primeira matéria' : 'Voltar para a matéria anterior da pauta'}
                    >
                      <ArrowLeft className="w-4 h-4" />
                      <span>Matéria Anterior</span>
                    </button>

                    {/* Central Stage Buttons (Discussion, Voting, Proclamation, Next Item) */}
                    <div className="flex flex-1 flex-col sm:flex-row items-stretch justify-center gap-2.5">
                      {/* 1. AGUARDANDO DISCUSSÃO */}
                      {!isItemInDiscussion && !isDiscussionFinished && !isItemVotingOpen && !isItemVotingConcluded && (
                        <>
                          <button
                            type="button"
                            onClick={() => handleStartDiscussion(currentItem.id)}
                            disabled={isSessionClosed}
                            className="flex-1 py-3.5 px-6 bg-amber-600 hover:bg-amber-500 active:scale-95 text-white font-black text-xs sm:text-sm rounded-2xl transition-all shadow-lg shadow-amber-950/50 cursor-pointer flex items-center justify-center gap-2 border border-amber-400/50 uppercase"
                            title="Abre o debate e concede a palavra aos vereadores inscritos na tribuna"
                          >
                            <Mic className="w-4 h-4 text-white" />
                            <span>INICIAR DISCUSSÃO REGIMENTAL</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => handleStartVoting(currentItem.id)}
                            disabled={isSessionClosed}
                            className="py-3.5 px-4 bg-slate-800 hover:bg-slate-750 text-slate-300 font-bold text-xs rounded-2xl transition-all cursor-pointer flex items-center justify-center gap-1.5 border border-slate-700"
                            title="Pular discussão se houver dispensa regimental aprovada"
                          >
                            <span>Pular para Votação</span>
                            <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
                          </button>
                        </>
                      )}

                      {/* 2. EM DISCUSSÃO */}
                      {isItemInDiscussion && !isItemVotingOpen && !isItemVotingConcluded && (
                        <button
                          type="button"
                          onClick={() => handleFinishDiscussion(currentItem.id)}
                          disabled={isSessionClosed}
                          className="flex-1 py-4 px-6 bg-amber-500 hover:bg-amber-400 active:scale-95 text-slate-950 font-black text-xs sm:text-sm rounded-2xl transition-all shadow-xl shadow-amber-950/60 cursor-pointer flex items-center justify-center gap-2 border-2 border-amber-300 ring-4 ring-amber-400/30 uppercase animate-pulse"
                          title="Encerra o debate dos vereadores e libera a matéria para a votação nominal"
                        >
                          <Square className="w-4 h-4 fill-slate-950" />
                          <span>FINALIZAR DISCUSSÃO E LIBERAR VOTAÇÃO</span>
                        </button>
                      )}

                      {/* 3. DISCUSSÃO ENCERRADA (LIBERADA PARA VOTAÇÃO) */}
                      {isDiscussionFinished && !isItemVotingOpen && !isItemVotingConcluded && (
                        <>
                          <button
                            type="button"
                            onClick={() => handleStartVoting(currentItem.id)}
                            disabled={isSessionClosed}
                            className="flex-1 py-4 px-6 bg-emerald-600 hover:bg-emerald-500 active:scale-95 text-white font-black text-xs sm:text-sm rounded-2xl transition-all shadow-xl shadow-emerald-950/60 cursor-pointer flex items-center justify-center gap-2 border-2 border-emerald-400 ring-4 ring-emerald-400/30 uppercase animate-pulse"
                            title="Abre a votação deste projeto para todos os vereadores nos terminais móveis e telão em tempo real"
                          >
                            <Play className="w-4 h-4 fill-white" />
                            <span>LIBERAR PARA VOTAÇÃO NOMINAL</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => handleReopenDiscussion(currentItem.id)}
                            disabled={isSessionClosed}
                            className="py-3.5 px-4 bg-slate-800 hover:bg-slate-750 text-slate-300 font-bold text-xs rounded-2xl transition-all cursor-pointer flex items-center justify-center gap-1.5 border border-slate-700"
                            title="Reabrir a fase de discussão se solicitado pela Mesa"
                          >
                            <RotateCcw className="w-3.5 h-3.5 text-slate-400" />
                            <span>Reabrir Discussão</span>
                          </button>
                        </>
                      )}

                      {/* 4. VOTAÇÃO NOMINAL ABERTA */}
                      {isItemVotingOpen && (
                        <button
                          type="button"
                          onClick={() => handleFinishVoting(currentItem.id)}
                          disabled={isSessionClosed}
                          className="flex-1 py-4 px-6 bg-rose-600 hover:bg-rose-500 active:scale-95 text-white font-black text-xs sm:text-sm rounded-2xl transition-all shadow-2xl shadow-rose-950/80 cursor-pointer flex items-center justify-center gap-2 border-2 border-rose-400 ring-4 ring-rose-400/40 uppercase animate-pulse"
                          title="Encerra a votação, apura os votos e proclama oficialmente o resultado de aprovação ou rejeição"
                        >
                          <Square className="w-4 h-4 fill-white" />
                          <span>FINALIZAR VOTAÇÃO E PROCLAMAR RESULTADO ({votedCount}/{totalEligibleCount} VOTOS)</span>
                        </button>
                      )}

                      {/* 5. VOTAÇÃO CONCLUÍDA: AVANÇAR PARA O PRÓXIMO ITEM */}
                      {isItemVotingConcluded && (
                        !isLastItem ? (
                          <button
                            type="button"
                            onClick={() => handleAdvanceToNextAgendaItem(currentItem.id)}
                            disabled={isSessionClosed}
                            className="flex-1 py-4 px-6 bg-blue-600 hover:bg-blue-500 active:scale-95 text-white font-black text-xs sm:text-sm rounded-2xl transition-all shadow-xl shadow-blue-950/60 cursor-pointer flex items-center justify-center gap-2 border-2 border-blue-400 ring-4 ring-blue-400/40 uppercase animate-pulse"
                            title="Passa para a próxima matéria da pauta na Ordem do Dia"
                          >
                            <span>PASSAR PARA O PRÓXIMO ITEM (#{currentIndex + 2})</span>
                            <ArrowRight className="w-4 h-4" />
                          </button>
                        ) : (
                          <div className="flex flex-1 flex-col sm:flex-row items-stretch gap-2">
                            <button
                              type="button"
                              onClick={handleExportAllVotedProjectsPdf}
                              className="py-4 px-4 bg-blue-700 hover:bg-blue-600 active:scale-95 text-white font-black text-xs sm:text-sm rounded-2xl transition-all shadow-xl shadow-blue-950/60 cursor-pointer flex items-center justify-center gap-2 border-2 border-blue-400 uppercase"
                              title="Exportar todos os Quadros de Votação Nominal dos projetos votados em PDF (Caderno Oficial)"
                            >
                              <Download className="w-4 h-4 text-blue-200" />
                              <span>QUADROS VOTADOS (PDF)</span>
                            </button>

                            <button
                              type="button"
                              onClick={handleExportConsolidatedMatrixPdf}
                              className="py-4 px-4 bg-indigo-700 hover:bg-indigo-600 active:scale-95 text-white font-black text-xs sm:text-sm rounded-2xl transition-all shadow-xl shadow-indigo-950/60 cursor-pointer flex items-center justify-center gap-2 border-2 border-indigo-400 uppercase"
                              title="Exportar Mapa Geral Consolidado (Matriz Paisagem de todos os projetos votados em PDF)"
                            >
                              <FileSpreadsheet className="w-4 h-4 text-indigo-200" />
                              <span>MAPA MATRIZ (PDF)</span>
                            </button>

                            <button
                              type="button"
                              onClick={() => setSubTab('ataGeneration')}
                              className="flex-1 py-4 px-5 bg-emerald-700 hover:bg-emerald-600 active:scale-95 text-white font-black text-xs sm:text-sm rounded-2xl transition-all shadow-xl shadow-emerald-950/60 cursor-pointer flex items-center justify-center gap-2 border-2 border-emerald-400 uppercase"
                              title="Todas as matérias da pauta foram votadas! Avançar para a geração da ata"
                            >
                              <Sparkles className="w-4 h-4 text-amber-300" />
                              <span>PAUTA CONCLUÍDA • AVANÇAR P/ ATA</span>
                            </button>
                          </div>
                        )
                      )}
                    </div>

                    {/* Next Item Button */}
                    <button
                      type="button"
                      onClick={() => handleAdvanceToNextAgendaItem(currentItem.id)}
                      disabled={isLastItem || isSessionClosed}
                      className={`px-4 py-3.5 rounded-2xl font-black text-xs sm:text-sm flex items-center justify-center gap-2 transition-all cursor-pointer border ${
                        isLastItem || isSessionClosed
                          ? 'bg-slate-950/50 text-slate-600 border-slate-800/80 cursor-not-allowed opacity-50'
                          : 'bg-slate-800 hover:bg-slate-700 text-white border-slate-700 hover:border-slate-600 active:scale-95'
                      }`}
                      title={isLastItem ? 'Esta já é a última matéria da pauta' : 'Avançar para a próxima matéria da pauta'}
                    >
                      <span>Próxima Matéria</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Auxiliary Controls Bottom Row */}
                  <div className="flex flex-wrap items-center justify-between gap-2.5 pt-3 border-t border-slate-800 text-xs">
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleResetAgendaItemVote(currentItem.id)}
                        disabled={isSessionClosed}
                        className={`px-3 py-2 rounded-xl transition-all cursor-pointer flex items-center gap-1.5 font-bold ${
                          isSessionClosed
                            ? 'bg-slate-950 text-slate-600 cursor-not-allowed'
                            : 'bg-slate-800 hover:bg-rose-950/80 hover:text-rose-300 text-slate-300 border border-slate-700'
                        }`}
                        title="Limpar todos os votos nominais registrados e reiniciar a matéria"
                      >
                        <RotateCcw className="w-3.5 h-3.5 text-rose-400" />
                        <span>Desfazer / Reiniciar Votação</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleExportCurrentItemVotingPdf(currentItem)}
                        className="px-3 py-2 bg-blue-700 hover:bg-blue-600 text-white font-bold rounded-xl transition-all cursor-pointer flex items-center gap-1.5 border border-blue-500 shadow-2xs"
                        title="Baixar diretamente em PDF o Quadro Oficial de Votação Nominal desta matéria"
                      >
                        <Download className="w-3.5 h-3.5 text-blue-200" />
                        <span>Baixar Quadro PDF</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleOpenIndividualVotingReport(currentItem.id)}
                        className="px-3 py-2 bg-slate-800 hover:bg-slate-750 text-slate-200 font-bold rounded-xl transition-all cursor-pointer flex items-center gap-1.5 border border-slate-700"
                        title="Visualizar o Relatório Oficial de Votação Nominal desta matéria"
                      >
                        <Printer className="w-3.5 h-3.5 text-blue-300" />
                        <span>Ver / Imprimir Quadro</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleQuickUnanimousApproval(currentItem.id)}
                        disabled={isSessionClosed}
                        className={`px-3 py-2 font-bold rounded-xl transition-all cursor-pointer flex items-center gap-1.5 border ${
                          isSessionClosed
                            ? 'bg-slate-950 text-slate-600 border-slate-800 cursor-not-allowed'
                            : 'bg-slate-800 hover:bg-slate-750 text-slate-200 border-slate-700'
                        }`}
                        title="Aprovar com voto favorável de todos os vereadores presentes"
                      >
                        <CheckCheck className="w-3.5 h-3.5 text-emerald-400" />
                        <span>Aprovar por Unanimidade</span>
                      </button>
                    </div>

                    <div className="text-[11px] text-slate-400 font-mono">
                      Câmara Municipal de Itapuranga • Plenário Hugo Coelho
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
      })()}

      {/* ========================================================= */}
      {/* SUB-TAB 6: ELEIÇÃO DA MESA DIRETORA (REGIMENTO ITAPURANGA) */}
      {/* ========================================================= */}
      {subTab === 'mesaElection' && (
        <div className="space-y-6">
          <MesaDiretoraElectionManager
            councillors={councillors}
            chamberName={chamberName}
            sessionContextDate={activeSession.sessionInfo.date}
            initialAttendanceStatus={activeSession.councillorsAttendance.map(a => ({
              councillorId: a.id,
              status: a.status
            }))}
            onIntegrateWithAta={(summaryText) => {
              showToast('success', 'Resultado da eleição da Mesa Diretora registrado para a Ata da Sessão.');
            }}
            onNavigateToPlenary={() => setSubTab('ordemDoDia')}
          />
        </div>
      )}

      {/* ========================================================= */}
      {/* SUB-TAB 7: EMISSÃO / GERADOR DA ATA DA SESSÃO             */}
      {/* ========================================================= */}
      {subTab === 'ataGeneration' && (
        !isSessionClosed ? (
          <div className="bg-white rounded-2xl border-2 border-amber-300/80 shadow-md p-6 sm:p-10 text-center space-y-5 animate-in fade-in duration-200">
            <div className="w-16 h-16 rounded-2xl bg-amber-500/10 text-amber-600 border border-amber-300 flex items-center justify-center mx-auto shadow-inner">
              <Lock className="w-8 h-8" />
            </div>
            <div className="max-w-lg mx-auto space-y-2">
              <span className="px-3 py-1 bg-amber-100 text-amber-900 border border-amber-300/60 rounded-full text-xs font-black uppercase tracking-wide inline-block">
                Etapa 6 • Regra Regimental
              </span>
              <h3 className="text-xl font-black text-slate-900 uppercase">
                Geração da Ata Disponível Somente com Sessão Concluída
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed font-medium">
                Para assegurar a fidelidade jurídica do documento, a ata definitiva só pode ser gerada após o encerramento regimental da sessão, quando todos os registros de presença, expedientes e votações estiverem concluídos e não permitirem mais edições.
              </p>
            </div>
            <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={handleConcludePlenarySession}
                className="px-6 py-3 bg-emerald-700 hover:bg-emerald-600 text-white font-black text-xs sm:text-sm rounded-xl transition-all shadow-md cursor-pointer flex items-center gap-2 uppercase"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Concluir Sessão Plenária Agora</span>
              </button>
              <button
                type="button"
                onClick={() => setSubTab('ordemDoDia')}
                className="px-5 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs sm:text-sm rounded-xl transition-all cursor-pointer"
              >
                Voltar à Ordem do Dia
              </button>
            </div>
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-6">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-200 pb-4">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="px-2.5 py-0.5 bg-emerald-100 text-emerald-800 border border-emerald-300 rounded-full text-[10px] font-black uppercase">
                    ✓ Sessão Concluída • Edições Bloqueadas
                  </span>
                </div>
                <h3 className="text-xl font-black text-slate-900 uppercase">
                  Consolidação e Minuta da Ata Oficial
                </h3>
                <p className="text-xs sm:text-sm text-slate-500 font-medium mt-0.5">
                  Sintetizado automaticamente do registro de presenças, votações da Ordem do Dia e pronunciamentos
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setIsAttendanceReportModalOpen(true)}
                  className="px-5 py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs sm:text-sm rounded-xl shadow-md transition-all cursor-pointer flex items-center gap-2 border border-emerald-400/50"
                  title="Exportar Lista Oficial de Presença desta Sessão em formato PDF"
                >
                  <Download className="w-4 h-4 text-emerald-200" />
                  <span>PRESENÇA EM PDF</span>
                </button>
                <button
                  onClick={handleSendToAtaGenerator}
                  className="px-5 py-3 bg-purple-600 hover:bg-purple-700 text-white font-black text-xs sm:text-sm rounded-xl shadow-md transition-all cursor-pointer flex items-center gap-2"
                  title="Carregar todas as informações desta sessão e abrir no Gerador de Atas com IA"
                >
                  <Sparkles className="w-4 h-4 text-amber-300" />
                  GERADOR DE ATA COM IA
                </button>
                <button
                  onClick={handleGenerateFinalAta}
                  className="px-5 py-3 bg-emerald-700 hover:bg-emerald-600 text-white font-black text-xs sm:text-sm rounded-xl shadow-md transition-all cursor-pointer flex items-center gap-2"
                >
                  <FileText className="w-4 h-4 text-emerald-200" />
                  ABRIR NO EDITOR
                </button>
              </div>
            </div>

            <div className="bg-slate-900 text-slate-100 font-mono text-xs sm:text-sm p-6 sm:p-8 rounded-2xl leading-relaxed whitespace-pre-wrap max-h-[500px] overflow-y-auto border border-slate-800 shadow-inner selection:bg-blue-600 selection:text-white">
              {generateAtaTextFromPlenary(activeSession)}
            </div>
          </div>
        )
      )}
        </main>
      </div>

      {/* ========================================================= */}
      {/* MODAL: NOVA SESSÃO PLENÁRIA                               */}
      {/* ========================================================= */}
      {isNewSessionModalOpen && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 sm:p-8 shadow-2xl border border-slate-200 space-y-5">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h3 className="font-black text-slate-900 text-lg uppercase">Agendar Nova Sessão Plenária</h3>
              <button onClick={() => setIsNewSessionModalOpen(false)} className="text-slate-400 hover:text-slate-600 cursor-pointer">
                <X className="w-6 h-6" />
              </button>
            </div>

            <form onSubmit={handleCreateNewSession} className="space-y-4 text-sm font-semibold text-slate-800">
              <div>
                <label className="block text-slate-700 mb-1 font-bold">Tipo de Sessão</label>
                <select
                  value={newSessionType}
                  onChange={(e) => setNewSessionType(e.target.value as SessionType)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl p-3 font-bold text-sm"
                >
                  <option value="ordinaria">Sessão Ordinária</option>
                  <option value="extraordinaria">Sessão Extraordinária</option>
                  <option value="solene">Sessão Solene</option>
                  <option value="especial">Sessão Especial</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-700 mb-1 font-bold">Número da Sessão</label>
                <input
                  type="text"
                  required
                  placeholder="Ex: 15ª"
                  value={newSessionNumber}
                  onChange={(e) => setNewSessionNumber(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl p-3 font-bold text-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 mb-1 font-bold">Data da Sessão</label>
                  <input
                    type="date"
                    required
                    value={newSessionDate}
                    onChange={(e) => setNewSessionDate(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl p-3 font-bold text-sm"
                  />
                </div>

                <div>
                  <label className="block text-slate-700 mb-1 font-bold">Horário de Início</label>
                  <input
                    type="time"
                    required
                    value={newSessionTime}
                    onChange={(e) => setNewSessionTime(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl p-3 font-bold text-sm"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setIsNewSessionModalOpen(false)}
                  className="px-5 py-2.5 bg-slate-100 text-slate-700 font-bold text-sm rounded-xl hover:bg-slate-200 transition-colors cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 bg-blue-600 text-white font-black text-sm rounded-xl hover:bg-blue-700 transition-colors cursor-pointer shadow-sm"
                >
                  CRIAR SESSÃO
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* MODAL: IMPORTAR MATÉRIAS PARA PAUTA / SESSÃO               */}
      {/* ========================================================= */}
      {isImportModalOpen && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full p-6 sm:p-8 shadow-2xl border border-slate-200 space-y-5 max-h-[90vh] flex flex-col">
            <div className="flex items-center justify-between border-b border-slate-200 pb-4 shrink-0">
              <div>
                <h3 className="font-black text-slate-900 text-lg uppercase flex items-center gap-2">
                  <Import className="w-5 h-5 text-blue-600" />
                  {importTarget === 'ordemDoDia' ? 'Importar Matérias Conclusas p/ Ordem do Dia' : 'Importar Matérias p/ Pequeno Expediente'}
                </h3>
                <p className="text-xs sm:text-sm text-slate-500 font-medium mt-0.5">
                  {importTarget === 'ordemDoDia'
                    ? 'Selecione os processos autuados conclusos, em urgência ou prontos para deliberação'
                    : 'Selecione documentos protocolados e autuados para leitura no expediente'}
                </p>
              </div>
              <button onClick={() => setIsImportModalOpen(false)} className="text-slate-400 hover:text-slate-600 cursor-pointer">
                <X className="w-6 h-6" />
              </button>
            </div>

            {/* Content List */}
            <div className="overflow-y-auto space-y-3 flex-1 pr-1">
              {importTarget === 'ordemDoDia' ? (
                // Show processes for Ordem do Dia
                processes.length === 0 ? (
                  <p className="text-center py-8 text-slate-500 font-medium text-sm">Nenhum processo autuado cadastrado no sistema.</p>
                ) : (
                  processes.map(proc => {
                    const isSelected = selectedImportIds.includes(proc.id);
                    const isUrgent = proc.urgency === 'urgencia_especial' || proc.urgency === 'urgencia';
                    const isConcluso = proc.status === 'pronto_para_pauta' || proc.status === 'em_discussao_plenario';

                    return (
                      <div
                        key={proc.id}
                        onClick={() => {
                          setSelectedImportIds(prev =>
                            prev.includes(proc.id) ? prev.filter(id => id !== proc.id) : [...prev, proc.id]
                          );
                        }}
                        className={`p-4 rounded-xl border cursor-pointer transition-all flex items-start gap-3.5 ${
                          isSelected
                            ? 'bg-blue-50 border-blue-400 shadow-2xs'
                            : 'bg-slate-50 border-slate-200 hover:bg-slate-100/80'
                        }`}
                      >
                        <div className="mt-0.5 text-blue-600 shrink-0">
                          {isSelected ? <CheckSquare className="w-5 h-5" /> : <Square className="w-5 h-5 text-slate-400" />}
                        </div>

                        <div className="space-y-1 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-mono font-black text-xs bg-emerald-100 text-emerald-950 px-2.5 py-0.5 rounded border border-emerald-300">
                              PROCESSO Nº ({formatProcessNumberDisplay(proc.processNumber, proc)})
                            </span>
                            <span className="font-bold text-sm text-slate-900">
                              {proc.propositionType} nº {proc.propositionNumber}
                            </span>
                            {isUrgent && (
                              <span className="text-xs font-black uppercase px-2 py-0.5 bg-purple-100 text-purple-900 border border-purple-200 rounded">
                                ⚡ URGÊNCIA
                              </span>
                            )}
                            {isConcluso && (
                              <span className="text-xs font-black uppercase px-2 py-0.5 bg-emerald-100 text-emerald-900 border border-emerald-200 rounded">
                                ✅ PRONTO P/ PAUTA
                              </span>
                            )}
                          </div>

                          <p className="text-xs sm:text-sm text-slate-700 font-medium leading-relaxed">{proc.summary}</p>
                          <span className="text-xs text-slate-500 font-bold block">Autor: {proc.author}</span>
                        </div>
                      </div>
                    );
                  })
                )
              ) : (
                // Show both protocols and processes for Pequeno Expediente
                <div className="space-y-4">
                  <div>
                    <h4 className="font-black text-xs uppercase text-slate-500 mb-2">Documentos Protocolados</h4>
                    {protocols.map(prot => {
                      const isSelected = selectedImportIds.includes(prot.id);
                      return (
                        <div
                          key={prot.id}
                          onClick={() => {
                            setSelectedImportIds(prev =>
                              prev.includes(prot.id) ? prev.filter(id => id !== prot.id) : [...prev, prot.id]
                            );
                          }}
                          className={`p-3.5 rounded-xl border cursor-pointer transition-all flex items-start gap-3 mb-2 ${
                            isSelected ? 'bg-blue-50 border-blue-400' : 'bg-slate-50 border-slate-200 hover:bg-slate-100'
                          }`}
                        >
                          <div className="mt-0.5 text-blue-600 shrink-0">
                            {isSelected ? <CheckSquare className="w-5 h-5" /> : <Square className="w-5 h-5 text-slate-400" />}
                          </div>
                          <div className="space-y-1">
                            <div className="flex items-center gap-2">
                              <span className="font-mono font-bold text-xs bg-slate-200 text-slate-800 px-2 py-0.5 rounded">
                                {prot.protocolNumber}
                              </span>
                              <span className="font-bold text-sm text-slate-900">{prot.documentType} {prot.documentNumber}</span>
                            </div>
                            <p className="text-xs sm:text-sm text-slate-700">{prot.summary}</p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Footer buttons */}
            <div className="flex items-center justify-between border-t border-slate-200 pt-4 shrink-0">
              <span className="text-xs sm:text-sm font-bold text-slate-600">
                {selectedImportIds.length} item(ns) selecionado(s)
              </span>

              <div className="flex items-center gap-3">
                <button
                  onClick={() => setIsImportModalOpen(false)}
                  className="px-4 py-2 bg-slate-100 text-slate-700 font-bold text-xs sm:text-sm rounded-xl hover:bg-slate-200 transition-colors cursor-pointer"
                >
                  Cancelar
                </button>

                <button
                  onClick={handleConfirmImport}
                  className="px-5 py-2 bg-blue-600 text-white font-black text-xs sm:text-sm rounded-xl hover:bg-blue-700 transition-colors cursor-pointer shadow-sm flex items-center gap-2"
                >
                  <Import className="w-4 h-4" />
                  IMPORTAR SELECIONADOS
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* PAINEL DIGITAL DE VOTAÇÃO (TV OVERLAY)                    */}
      {/* ========================================================= */}
      {isDigitalPanelOpen && (
        <PlenaryDigitalPanel
          session={activeSession}
          councillors={councillors}
          activeAgendaItemId={activeVotingItemId || activeSession.agendaItems[0]?.id}
          activeSpeaker={speakerName ? {
            name: speakerName,
            party: speakerParty,
            section: speakerSection,
            secondsRemaining: speakerSeconds,
            totalSeconds: speakerTotalSeconds,
            isRunning: isTimerRunning
          } : undefined}
          speakerQueue={activeSession.speakerDrawResults}
          onClose={() => setIsDigitalPanelOpen(false)}
          onCastVote={handleCastIndividualVote}
          onResetVote={handleResetAgendaItemVote}
        />
      )}
      {/* ========================================================= */}
      {/* MODAL DE LISTA COMPLETA DA PAUTA DA ORDEM DO DIA           */}
      {/* ========================================================= */}
      {isFullPautaListOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-4xl w-full p-6 sm:p-8 text-slate-900 shadow-2xl space-y-5 max-h-[90vh] flex flex-col animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between border-b border-slate-200 pb-4">
              <div>
                <span className="text-xs font-black uppercase text-blue-700 tracking-wider">
                  Visão Geral da Ordem do Dia
                </span>
                <h3 className="text-xl font-black text-slate-900 uppercase">
                  Pauta Completa das Matérias ({activeSession.agendaItems.length} Proposições)
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsFullPautaListOpen(false)}
                className="p-2 text-slate-400 hover:text-slate-700 rounded-xl transition-colors cursor-pointer"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto space-y-3 pr-1">
              {activeSession.agendaItems.map((item, idx) => {
                const isSelected = item.id === (currentSequentialItem?.id || activeSession.agendaItems[0]?.id);
                const isOpen = item.votingStatus === 'aberta';
                const isDone = item.votingStatus === 'concluida' || item.result !== 'pendente';
                const inDiscussion = item.discussionStatus === 'em_discussao';

                return (
                  <div
                    key={item.id}
                    className={`p-4 rounded-2xl border transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                      isSelected
                        ? 'bg-blue-50/60 border-blue-400 ring-2 ring-blue-400/20'
                        : isOpen
                        ? 'bg-emerald-50/60 border-emerald-400 ring-2 ring-emerald-400/20'
                        : isDone
                        ? 'bg-slate-50 border-slate-200'
                        : 'bg-white border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    <div className="space-y-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono font-bold text-xs bg-slate-200 text-slate-800 px-2 py-0.5 rounded">
                          Item #{idx + 1}
                        </span>
                        <span className="font-mono text-xs font-bold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded border border-emerald-200">
                          Proc. ({formatProcessNumberDisplay(item.processNumber, item)})
                        </span>
                        <span className="font-black text-sm text-slate-900">
                          {item.type} nº {item.number}
                        </span>
                        <span className="text-xs text-slate-500 font-bold">• Autor: {item.author}</span>
                      </div>
                      <p className="text-xs sm:text-sm text-slate-600 line-clamp-2">{item.summary}</p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <span className={`px-2.5 py-1 text-[11px] font-black uppercase rounded-lg border ${
                        item.result === 'aprovado'
                          ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                          : item.result === 'rejeitado'
                          ? 'bg-rose-100 text-rose-800 border-rose-300'
                          : isOpen
                          ? 'bg-emerald-600 text-white animate-pulse'
                          : inDiscussion
                          ? 'bg-amber-500 text-white'
                          : 'bg-slate-100 text-slate-700 border-slate-300'
                      }`}>
                        {item.result === 'aprovado' ? 'Aprovado' :
                         item.result === 'rejeitado' ? 'Rejeitado' :
                         isOpen ? 'Votação Aberta' :
                         inDiscussion ? 'Em Discussão' : 'Pendente'}
                      </span>

                      <button
                        type="button"
                        onClick={() => {
                          setActiveVotingItemId(item.id);
                          updateActiveSession(prev => ({
                            ...prev,
                            activeAgendaItemId: item.id
                          }));
                          setIsFullPautaListOpen(false);
                        }}
                        className={`px-3 py-1.5 rounded-xl font-bold text-xs transition-all cursor-pointer flex items-center gap-1 ${
                          isSelected
                            ? 'bg-blue-600 text-white shadow-xs'
                            : 'bg-slate-100 hover:bg-slate-200 text-slate-800'
                        }`}
                      >
                        <span>{isSelected ? 'Em Exibição' : 'Ir para esta Matéria'}</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="flex items-center justify-end border-t border-slate-200 pt-4">
              <button
                type="button"
                onClick={() => setIsFullPautaListOpen(false)}
                className="px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs sm:text-sm rounded-xl transition-all cursor-pointer"
              >
                Fechar Pauta
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* MODAL DE REABRIR SESSÃO PLENÁRIA                          */}
      {/* ========================================================= */}
      {isReopenModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border-2 border-amber-500/60 rounded-3xl max-w-lg w-full p-6 sm:p-8 text-white shadow-2xl space-y-6 animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-2xl bg-amber-500/20 text-amber-300 border border-amber-400/40 flex items-center justify-center shrink-0 shadow-inner">
                <RotateCcw className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <span className="text-[11px] font-black uppercase tracking-wider px-2 py-0.5 bg-amber-500/20 text-amber-300 border border-amber-400/30 rounded">
                  Desbloqueio Regimental
                </span>
                <h3 className="text-xl font-black uppercase text-white">
                  Reabrir Sessão Plenária?
                </h3>
              </div>
            </div>

            <div className="bg-slate-800/80 border border-slate-700/80 rounded-2xl p-4 text-xs sm:text-sm text-slate-300 space-y-2.5 leading-relaxed">
              <p>
                Você está prestes a reabrir a <strong className="text-white">{activeSession.sessionInfo.sessionNumber} Sessão {activeSession.sessionInfo.sessionType}</strong>.
              </p>
              <ul className="list-disc pl-5 space-y-1 text-slate-300">
                <li>O status da sessão voltará para <strong className="text-emerald-400 font-bold">Em Andamento</strong>.</li>
                <li>Todas as edições de presença, expediente, oradores e votações serão <strong className="text-amber-300 font-bold">desbloqueadas</strong>.</li>
                <li>Você poderá lançar, retificar ou registrar matérias em momento posterior.</li>
              </ul>
              <p className="text-[11px] text-slate-400 pt-1">
                Após concluir as alterações, basta clicar em <em>"Concluir Sessão"</em> no cabeçalho para finalizar novamente.
              </p>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setIsReopenModalOpen(false)}
                className="px-5 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs sm:text-sm rounded-xl transition-all cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleConfirmReopenSession}
                className="px-6 py-2.5 bg-amber-600 hover:bg-amber-500 text-white font-black text-xs sm:text-sm rounded-xl transition-all shadow-lg hover:shadow-amber-500/20 cursor-pointer flex items-center gap-2 uppercase border border-amber-400/50"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Confirmar e Reabrir</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* MODAL DE DESFAZER / REINICIAR VOTAÇÃO                     */}
      {/* ========================================================= */}
      {itemToResetVote && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border-2 border-rose-500/60 rounded-3xl max-w-lg w-full p-6 sm:p-8 text-white shadow-2xl space-y-6 animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-2xl bg-rose-500/20 text-rose-300 border border-rose-400/40 flex items-center justify-center shrink-0 shadow-inner">
                <RotateCcw className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <span className="text-[11px] font-black uppercase tracking-wider px-2 py-0.5 bg-rose-500/20 text-rose-300 border border-rose-400/30 rounded">
                  Limpar e Reiniciar Votação
                </span>
                <h3 className="text-xl font-black uppercase text-white">
                  Desfazer Votação da Matéria?
                </h3>
              </div>
            </div>

            <div className="bg-slate-800/80 border border-slate-700/80 rounded-2xl p-4 text-xs sm:text-sm text-slate-300 space-y-2.5 leading-relaxed">
              <p>
                Matéria: <strong className="text-white">{itemToResetVote.type} nº {itemToResetVote.number}</strong>
              </p>
              <p className="text-slate-300">
                Esta ação irá remover todos os votos nominais registrados nesta matéria e restaurar o status para <strong className="text-amber-400 font-bold">Pendente</strong>, permitindo uma nova rodada de votação tanto no painel quanto no terminal.
              </p>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setItemToResetVote(null)}
                className="px-5 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs sm:text-sm rounded-xl transition-all cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleConfirmResetVote}
                className="px-6 py-2.5 bg-rose-600 hover:bg-rose-500 text-white font-black text-xs sm:text-sm rounded-xl transition-all shadow-lg hover:shadow-rose-500/20 cursor-pointer flex items-center gap-2 uppercase border border-rose-400/50"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Desfazer Votação</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* MODAL DE CONFIRMAÇÃO DE EXCLUSÃO DE SESSÃO PLENÁRIA       */}
      {/* ========================================================= */}
      {isDeleteSessionModalOpen && sessionToDelete && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md z-50 flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="bg-slate-900 border-2 border-rose-500/50 rounded-2xl w-full max-w-lg p-6 space-y-5 shadow-2xl text-white">
            <div className="flex items-center gap-3 text-rose-400">
              <div className="w-10 h-10 rounded-xl bg-rose-500/20 flex items-center justify-center border border-rose-500/40">
                <Trash2 className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-black uppercase tracking-wider text-white">
                  Confirmar Exclusão de Sessão
                </h3>
                <p className="text-xs text-rose-300">
                  Ação com efeito permanente no plenário
                </p>
              </div>
            </div>

            <div className="bg-slate-950/70 border border-slate-800 rounded-xl p-4 space-y-2 text-xs text-slate-300">
              <div className="flex items-center justify-between text-sm font-bold text-white">
                <span>{sessionToDelete.sessionInfo?.sessionNumber} Sessão {sessionToDelete.sessionInfo?.sessionType || 'Ordinária'}</span>
                <span className="font-mono text-xs text-amber-400">{sessionToDelete.sessionInfo?.date}</span>
              </div>
              <p className="text-slate-400">
                Você está prestes a excluir esta sessão plenária do sistema. Todas as presenças registradas, matérias em pauta, expedientes e registros desta sessão serão desvinculados e a sessão será removida.
              </p>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => {
                  setIsDeleteSessionModalOpen(false);
                  setSessionToDelete(null);
                }}
                className="px-5 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs rounded-xl transition-all cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleConfirmDeleteSession}
                className="px-6 py-2.5 bg-rose-600 hover:bg-rose-500 text-white font-black text-xs rounded-xl transition-all shadow-lg hover:shadow-rose-500/30 cursor-pointer flex items-center gap-2 uppercase border border-rose-400/50"
              >
                <Trash2 className="w-4 h-4" />
                <span>Sim, Excluir Sessão</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* IN-APP TOAST NOTIFICATION                                 */}
      {/* ========================================================= */}
      {toastNotification && (
        <div className="fixed bottom-6 right-6 z-50 animate-in fade-in slide-in-from-bottom-5 duration-300">
          <div className={`flex items-center gap-3 px-5 py-3.5 rounded-2xl shadow-2xl text-white font-bold text-sm border ${
            toastNotification.type === 'success'
              ? 'bg-emerald-900/95 border-emerald-500 text-emerald-100 shadow-emerald-950/40'
              : toastNotification.type === 'warning'
              ? 'bg-amber-900/95 border-amber-500 text-amber-100 shadow-amber-950/40'
              : 'bg-blue-900/95 border-blue-500 text-blue-100 shadow-blue-950/40'
          }`}>
            {toastNotification.type === 'success' && <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />}
            {toastNotification.type === 'warning' && <Lock className="w-5 h-5 text-amber-400 shrink-0" />}
            {toastNotification.type === 'info' && <RotateCcw className="w-5 h-5 text-blue-400 shrink-0" />}
            <span>{toastNotification.message}</span>
            <button
              type="button"
              onClick={() => setToastNotification(null)}
              className="ml-2 text-slate-300 hover:text-white text-xs font-black p-1"
            >
              ✕
            </button>
          </div>
        </div>
      )}
      {/* ========================================================= */}
      {/* MODAL DE RELATÓRIO DE VOTAÇÃO (GERAL E INDIVIDUAL)        */}
      {/* ========================================================= */}
      {isVotingReportModalOpen && (
        <VotingReportModal
          isOpen={isVotingReportModalOpen}
          onClose={() => setIsVotingReportModalOpen(false)}
          session={activeSession}
          councillors={councillors}
          initialSelectedItemId={votingReportItemId}
          chamberName={chamberName}
        />
      )}

      {/* ========================================================= */}
      {/* MODAL DE LISTA OFICIAL DE PRESENÇA (PDF DA SESSÃO)        */}
      {/* ========================================================= */}
      {isAttendanceReportModalOpen && (
        <AttendanceReportModal
          isOpen={isAttendanceReportModalOpen}
          onClose={() => setIsAttendanceReportModalOpen(false)}
          session={activeSession}
          councillors={councillors}
          chamberName={chamberName}
        />
      )}
    </div>
  );
};
