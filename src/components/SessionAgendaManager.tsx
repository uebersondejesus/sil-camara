import React, { useState, useEffect } from 'react';
import { 
  Calendar, 
  FileText, 
  Plus, 
  Trash2, 
  CheckCircle2, 
  AlertCircle, 
  Printer, 
  Paperclip, 
  Download, 
  Eye, 
  ArrowUp, 
  ArrowDown, 
  Search, 
  Filter, 
  Sparkles, 
  Layers, 
  Building2, 
  Clock, 
  MapPin, 
  Users, 
  Check, 
  X, 
  Copy, 
  BookOpen, 
  Send, 
  FileUp, 
  Edit3, 
  ListOrdered,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  Tag,
  Scale,
  RefreshCw,
  FolderPlus,
  Lock,
  Unlock,
  Tv,
  ExternalLink,
  Ban,
  MoreVertical,
  AlertTriangle
} from 'lucide-react';
import { PlenaryDigitalPanel } from './PlenaryDigitalPanel';
import { 
  Councillor, 
  DocumentProtocol, 
  LegislativeProcess, 
  SessionInfo, 
  SessionType, 
  AgendaItem, 
  PequenoExpedienteItem, 
  VotingType, 
  VotingResult,
  PropositionType
} from '../types';
import { 
  PlenarySession, 
  PlenaryAgendaItem, 
  INITIAL_PLENARY_SESSIONS 
} from '../data/plenaryData';
import { sanitizePlenarySessions, sanitizePlenarySession, cleanPequenoExpedienteDestination } from '../utils/sanitizeAgenda';
import { subscribePlenarySessions, savePlenarySessionToFirestore, deletePlenarySessionFromFirestore } from '../lib/firestoreSync';
import { ItapurangaLogo } from './ItapurangaLogo';
import { AuthorCombobox } from './AuthorCombobox';
import { DEFAULT_COUNCILLORS, DEFAULT_SESSION_INFO } from '../data/defaults';
import { safeStorage } from '../utils/safeStorage';
import { formatProcessNumberDisplay } from '../utils/legislativeNumbering';

interface SessionAgendaManagerProps {
  councillors: Councillor[];
  processes: LegislativeProcess[];
  protocols: DocumentProtocol[];
  chamberName: string;
  onSendPautaToPlenary?: (sessionData: PlenarySession) => void;
  onSendPautaToGenerator?: (session: PlenarySession) => void;
  onViewAtaForSession?: (session: PlenarySession) => void;
  onNavigate: (tab: any) => void;
}

export const SessionAgendaManager: React.FC<SessionAgendaManagerProps> = ({
  councillors,
  processes,
  protocols,
  chamberName,
  onSendPautaToPlenary,
  onSendPautaToGenerator,
  onViewAtaForSession,
  onNavigate
}) => {
  // Saved Pautas / Sessions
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

  // Sync with Firestore real-time listener to receive cleaned sessions, preserving any locally created custom sessions
  useEffect(() => {
    const unsub = subscribePlenarySessions((cloudSessions) => {
      if (cloudSessions && cloudSessions.length > 0) {
        setSessions(prev => {
          const cloudIds = new Set(cloudSessions.map(c => c.id));
          const localCustom = prev.filter(p => !cloudIds.has(p.id) && (p.id.startsWith('session_custom_') || p.id.startsWith('session_')));
          const merged = [...localCustom, ...cloudSessions];
          const cleaned = sanitizePlenarySessions(merged);
          safeStorage.setItem('redactor_plenary_sessions', JSON.stringify(cleaned));
          return cleaned;
        });
      }
    });
    return () => unsub();
  }, []);

  // Current active session ID being edited
  const [activeSessionId, setActiveSessionId] = useState<string>(() => {
    return sessions[0]?.id || 'session_15_2026';
  });

  const activeSession = sessions.find(s => s.id === activeSessionId) || sessions[0];

  // Active step inside the agenda builder
  const [activeTab, setActiveTab] = useState<'sessions' | 'info' | 'expediente' | 'ordemDoDia' | 'preview'>('sessions');

  // Search & Filter state for sessions list
  const [sessionSearchQuery, setSessionSearchQuery] = useState('');
  const [selectedSessionYear, setSelectedSessionYear] = useState<string>('todos');
  const [selectedSessionType, setSelectedSessionType] = useState<string>('todos');
  const [currentPage, setCurrentPage] = useState(1);
  const SESSIONS_PER_PAGE = 12;

  // Preview Mode: Regimental format or Raw Portal Text
  const [previewMode, setPreviewMode] = useState<'regimental' | 'portal_raw'>('regimental');

  // Active PDF modal view
  const [activePdfUrl, setActivePdfUrl] = useState<{ url: string; title: string } | null>(null);

  // Session Deletion & Dropdown states
  const [sessionToDelete, setSessionToDelete] = useState<PlenarySession | null>(null);
  const [isDeletingSession, setIsDeletingSession] = useState(false);
  const [openCardMenuId, setOpenCardMenuId] = useState<string | null>(null);

  // Close dropdown on window click
  useEffect(() => {
    const handleWindowClick = () => setOpenCardMenuId(null);
    window.addEventListener('click', handleWindowClick);
    return () => window.removeEventListener('click', handleWindowClick);
  }, []);

  const handleConfirmDeleteSession = async () => {
    if (!sessionToDelete) return;
    setIsDeletingSession(true);
    try {
      await deletePlenarySessionFromFirestore(sessionToDelete.id);
      setSessions(prev => {
        const filtered = prev.filter(s => s.id !== sessionToDelete.id);
        safeStorage.setItem('redactor_plenary_sessions', JSON.stringify(filtered));
        return filtered;
      });
      if (activeSessionId === sessionToDelete.id) {
        const remaining = sessions.filter(s => s.id !== sessionToDelete.id);
        if (remaining.length > 0) {
          setActiveSessionId(remaining[0].id);
        }
      }
      setSessionToDelete(null);
    } catch (e) {
      console.error('Erro ao excluir sessão plenária:', e);
    } finally {
      setIsDeletingSession(false);
    }
  };

  // Import Modal state
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [importTargetSection, setImportTargetSection] = useState<'expediente' | 'ordemDoDia'>('ordemDoDia');
  const [importSearch, setImportSearch] = useState('');
  const [importFilterStatus, setImportFilterStatus] = useState<'todos' | 'pronto_para_pauta' | 'urgente' | 'protocolos'>('pronto_para_pauta');
  const [selectedProcessIds, setSelectedProcessIds] = useState<string[]>([]);

  // Manual Add Form states
  const [showAddExpedienteForm, setShowAddExpedienteForm] = useState(false);
  const [expType, setExpType] = useState<string>('Ofício do Executivo');
  const [expNumber, setExpNumber] = useState('');
  const [expAuthor, setExpAuthor] = useState('');
  const [expSummary, setExpSummary] = useState('');
  const [expDestination, setExpDestination] = useState('Lido no Expediente');

  const [showAddOrdemForm, setShowAddOrdemForm] = useState(false);
  const [ordType, setOrdType] = useState<string>('Projeto de Lei');
  const [ordNumber, setOrdNumber] = useState('');
  const [ordAuthor, setOrdAuthor] = useState('');
  const [ordSummary, setOrdSummary] = useState('');
  const [ordVotingType, setOrdVotingType] = useState<VotingType>('unanimidade');
  const [ordQuorum, setOrdQuorum] = useState<'maioria_simples' | 'maioria_absoluta' | 'maioria_qualificada_2_3' | 'unanimidade'>('maioria_simples');
  const [ordStage, setOrdStage] = useState<'1a_discussao' | '2a_discussao' | 'discussao_unica' | 'redacao_final'>('discussao_unica');

  // Save changes to sessions list & localStorage & Firestore
  const updateActiveSession = (updater: (prev: PlenarySession) => PlenarySession) => {
    setSessions(prevSessions => {
      const updated = prevSessions.map(s => {
        if (s.id === activeSessionId) {
          const newSess = sanitizePlenarySession(updater(s));
          savePlenarySessionToFirestore(newSess);
          return newSess;
        }
        return s;
      });
      safeStorage.setItem('redactor_plenary_sessions', JSON.stringify(updated));
      return updated;
    });
  };

  // Helper to create new Session
  const handleCreateNewSessionAgenda = () => {
    // Determine the highest session number
    const maxNum = sessions.reduce((max, s) => {
      const n = parseInt(String(s.sessionInfo?.sessionNumber || '0').replace(/\D/g, ''), 10);
      return !isNaN(n) && n > max ? n : max;
    }, 246);
    const nextNum = maxNum + 1;
    const newId = `session_custom_${nextNum}_2026_${Date.now()}`;

    const presCouncillor = councillors.find(c => c.role === 'Presidente');
    const secCouncillor = councillors.find(c => c.role === '1º Secretário');

    const newSess: PlenarySession = {
      id: newId,
      status: 'agendada',
      sessionInfo: {
        chamberName: chamberName || 'Câmara Municipal de Itapuranga',
        state: 'GO',
        legislature: '19ª Legislatura (2025-2028)',
        legislativeSession: '2ª Sessão Legislativa',
        sessionType: 'ordinaria',
        sessionNumber: `${nextNum}ª`,
        date: new Date().toISOString().split('T')[0],
        startTime: '19:00',
        endTime: '21:30',
        location: 'Plenário Vereador Hugo Coelho',
        presidentName: presCouncillor?.fullName || 'Antônio Avelino da Silva Neto',
        secretaryName: secCouncillor?.fullName || 'Divino Teixeira de Rezende'
      },
      councillorsAttendance: councillors.map(c => ({ ...c, status: 'presente' })),
      previousAtaVoting: {
        previousSessionTitle: `Ata da ${nextNum - 1}ª Sessão Ordinária`,
        status: 'aprovada_unanimidade',
        notes: 'Ata aprovada sem restrições.'
      },
      pequenoExpedienteItems: [],
      speeches: [],
      agendaItems: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    setSessions(prev => {
      const updated = [newSess, ...prev];
      safeStorage.setItem('redactor_plenary_sessions', JSON.stringify(updated));
      return updated;
    });
    setActiveSessionId(newId);
    setActiveTab('info');
    savePlenarySessionToFirestore(newSess);
  };

  // Move item position in Pequeno Expediente
  const moveExpedienteItem = (index: number, direction: 'up' | 'down') => {
    if (!activeSession) return;
    const items = [...activeSession.pequenoExpedienteItems];
    const targetIdx = direction === 'up' ? index - 1 : index + 1;
    if (targetIdx < 0 || targetIdx >= items.length) return;

    const temp = items[index];
    items[index] = items[targetIdx];
    items[targetIdx] = temp;

    updateActiveSession(s => ({ ...s, pequenoExpedienteItems: items }));
  };

  // Remove item from Pequeno Expediente
  const removeExpedienteItem = (id: string) => {
    updateActiveSession(s => ({
      ...s,
      pequenoExpedienteItems: s.pequenoExpedienteItems.filter(i => i.id !== id)
    }));
  };

  // Set status for Pequeno Expediente item (Lida, Retirada, Pendente)
  const setExpedienteItemStatus = (id: string, status: 'pendente' | 'lida' | 'retirada', withdrawalReason?: string) => {
    const now = new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
    updateActiveSession(s => ({
      ...s,
      pequenoExpedienteItems: s.pequenoExpedienteItems.map(item => {
        if (item.id !== id) return item;
        if (status === 'lida') {
          return {
            ...item,
            status: 'lida',
            readAt: item.readAt || now,
            withdrawalReason: undefined,
            destination: item.destination || 'Lido no Pequeno Expediente.'
          };
        } else if (status === 'retirada') {
          const reason = withdrawalReason || 'Retirada de pauta a requerimento em sessão plenária.';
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

  // Move item position in Ordem do Dia
  const moveOrdemItem = (index: number, direction: 'up' | 'down') => {
    if (!activeSession) return;
    const items = [...activeSession.agendaItems];
    const targetIdx = direction === 'up' ? index - 1 : index + 1;
    if (targetIdx < 0 || targetIdx >= items.length) return;

    const temp = items[index];
    items[index] = items[targetIdx];
    items[targetIdx] = temp;

    updateActiveSession(s => ({ ...s, agendaItems: items }));
  };

  // Remove item from Ordem do Dia
  const removeOrdemItem = (id: string) => {
    updateActiveSession(s => ({
      ...s,
      agendaItems: s.agendaItems.filter(i => i.id !== id)
    }));
  };

  // Handle Manual Add Pequeno Expediente
  const handleAddManualExpediente = (e: React.FormEvent) => {
    e.preventDefault();
    if (!expNumber || !expSummary) {
      alert('Por favor, preencha o Número e a Ementa da matéria.');
      return;
    }

    const newItem: PequenoExpedienteItem = {
      id: `peq_man_${Date.now()}`,
      type: expType,
      number: expNumber,
      author: expAuthor || 'Poder Executivo Municipal',
      summary: expSummary,
      destination: cleanPequenoExpedienteDestination(expDestination) || 'Lido no Expediente.',
      status: 'pendente'
    };

    updateActiveSession(s => ({
      ...s,
      pequenoExpedienteItems: [...s.pequenoExpedienteItems, newItem]
    }));

    setExpNumber('');
    setExpSummary('');
    setShowAddExpedienteForm(false);
  };

  // Handle Manual Add Ordem do Dia
  const handleAddManualOrdem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!ordNumber || !ordSummary) {
      alert('Por favor, preencha o Número e a Ementa da proposição.');
      return;
    }

    const newItem: PlenaryAgendaItem = {
      id: `ord_man_${Date.now()}`,
      type: ordType,
      number: ordNumber,
      author: ordAuthor || 'Vereador Autor',
      summary: ordSummary,
      result: 'pendente',
      votingType: ordVotingType,
      quorumRequired: ordQuorum,
      stage: ordStage
    };

    updateActiveSession(s => ({
      ...s,
      agendaItems: [...s.agendaItems, newItem]
    }));

    setOrdNumber('');
    setOrdSummary('');
    setShowAddOrdemForm(false);
  };

  // Import selected Processed/Protocol items into active section
  const handleExecuteImport = () => {
    if (selectedProcessIds.length === 0) return;

    if (importTargetSection === 'expediente') {
      const newItems: PequenoExpedienteItem[] = [];

      selectedProcessIds.forEach(id => {
        const proc = processes.find(p => p.id === id);
        if (proc) {
          newItems.push({
            id: `peq_proc_${proc.id}_${Date.now()}`,
            type: proc.propositionType,
            number: proc.processNumber || proc.propositionNumber,
            author: proc.author,
            summary: proc.summary,
            destination: 'Lido no Pequeno Expediente.'
          });
          return;
        }

        const prot = protocols.find(p => p.id === id);
        if (prot) {
          newItems.push({
            id: `peq_prot_${prot.id}_${Date.now()}`,
            type: prot.documentType,
            number: prot.protocolNumber || prot.documentNumber,
            author: prot.authorName,
            summary: prot.summary,
            destination: `Lido no Expediente e recebido do ${prot.originType}`
          });
        }
      });

      updateActiveSession(s => ({
        ...s,
        pequenoExpedienteItems: [...s.pequenoExpedienteItems, ...newItems]
      }));
    } else {
      const newItems: PlenaryAgendaItem[] = [];

      selectedProcessIds.forEach(id => {
        const proc = processes.find(p => p.id === id);
        if (proc) {
          newItems.push({
            id: `ord_proc_${proc.id}_${Date.now()}`,
            type: proc.propositionType,
            number: proc.processNumber || proc.propositionNumber,
            author: proc.author,
            summary: proc.summary,
            result: 'pendente',
            votingType: proc.urgency === 'urgencia_especial' ? 'maioria_qualificada' : 'unanimidade',
            quorumRequired: proc.urgency === 'urgencia_especial' ? 'maioria_qualificada_2_3' : 'maioria_simples',
            stage: 'discussao_unica',
            rapporteurOpinion: proc.rapporteur ? `Parecer Favorável da Comissão relatoria por ${proc.rapporteur}` : undefined
          });
          return;
        }

        const prot = protocols.find(p => p.id === id);
        if (prot) {
          newItems.push({
            id: `ord_prot_${prot.id}_${Date.now()}`,
            type: prot.documentType,
            number: prot.protocolNumber || prot.documentNumber,
            author: prot.authorName,
            summary: prot.summary,
            result: 'pendente',
            votingType: 'unanimidade',
            quorumRequired: 'maioria_simples',
            stage: 'discussao_unica'
          });
        }
      });

      updateActiveSession(s => ({
        ...s,
        agendaItems: [...s.agendaItems, ...newItems]
      }));
    }

    setSelectedProcessIds([]);
    setIsImportModalOpen(false);
  };

  // Filter processes for import modal
  const filteredProcessesForImport = processes.filter(p => {
    const searchMatch = !importSearch || 
      p.processNumber.toLowerCase().includes(importSearch.toLowerCase()) ||
      p.propositionNumber.toLowerCase().includes(importSearch.toLowerCase()) ||
      p.author.toLowerCase().includes(importSearch.toLowerCase()) ||
      p.summary.toLowerCase().includes(importSearch.toLowerCase());

    if (!searchMatch) return false;

    if (importFilterStatus === 'pronto_para_pauta') {
      return p.status === 'pronto_para_pauta' || p.status === 'autuado';
    }
    if (importFilterStatus === 'urgente') {
      return p.urgency === 'urgencia' || p.urgency === 'urgencia_especial';
    }
    return true;
  });

  const filteredProtocolsForImport = protocols.filter(p => {
    if (importFilterStatus === 'pronto_para_pauta') return false; // Protocols are usually for Expediente
    return !importSearch || 
      p.protocolNumber.toLowerCase().includes(importSearch.toLowerCase()) ||
      p.authorName.toLowerCase().includes(importSearch.toLowerCase()) ||
      p.summary.toLowerCase().includes(importSearch.toLowerCase());
  });

  // Painel Digital state
  const [isDigitalPanelOpen, setIsDigitalPanelOpen] = useState(false);

  // Publish and link Pauta to Plenary session
  const handlePublishPautaToPlenary = () => {
    if (!activeSession) return;
    const updatedSess: PlenarySession = {
      ...activeSession,
      isPautaPublished: true,
      status: 'agendada'
    };

    updateActiveSession(() => updatedSess);

    if (onSendPautaToPlenary) {
      onSendPautaToPlenary(updatedSess);
    }

    alert("Pauta Publicada e Vinculada à Sessão Plenária com Sucesso! Conforme o Regimento Interno, a pauta da sessão foi oficializada e está bloqueada para alterações.");
  };

  // Export session agenda to Plenary module or Generator module
  const handleExportToPlenary = () => {
    if (!activeSession) return;
    if (onSendPautaToPlenary) {
      onSendPautaToPlenary({
        ...activeSession,
        isPautaPublished: true
      });
    }
    onNavigate('plenary');
  };

  const handleExportToGenerator = () => {
    if (!activeSession) return;
    if (onSendPautaToGenerator) {
      onSendPautaToGenerator(activeSession);
    }
    onNavigate('generator');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Top Banner & Title */}
      <div className="bg-gradient-to-r from-blue-900 via-slate-900 to-indigo-950 rounded-2xl shadow-xl p-6 sm:p-8 text-white border border-blue-800/50 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="space-y-2 max-w-3xl">
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-3 py-1 bg-blue-500/20 text-blue-200 border border-blue-400/30 rounded-full text-xs font-black uppercase tracking-wider flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-blue-400" />
              Sessão Plenária
            </span>
            <span className="px-3 py-1 bg-emerald-500/20 text-emerald-200 border border-emerald-400/30 rounded-full text-xs font-black uppercase tracking-wider flex items-center gap-1.5">
              <ListOrdered className="w-3.5 h-3.5 text-emerald-400" />
              Pauta Oficial da Casa
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
            Módulo Montar Pauta da Sessão
          </h1>
          <p className="text-slate-300 text-sm leading-relaxed">
            Organize de forma regimental a pauta da próxima Sessão Plenária da Câmara Municipal de Itapuranga: selecione os processos autuados, estruture o Expediente e ordene a pauta de votações para publicação.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            onClick={() => setIsDigitalPanelOpen(true)}
            className="px-4 py-2.5 bg-purple-600 hover:bg-purple-500 text-white font-extrabold text-xs rounded-xl flex items-center gap-2 shadow-md transition-all cursor-pointer border border-purple-400/30"
          >
            <Tv className="w-4 h-4 text-purple-200" />
            <span>PAINEL DIGITAL (TV)</span>
          </button>

          {!activeSession.isPautaPublished ? (
            <button
              onClick={handlePublishPautaToPlenary}
              className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs rounded-xl flex items-center gap-2 shadow-md transition-all cursor-pointer uppercase border border-emerald-400/40"
            >
              <Send className="w-4 h-4 text-emerald-200" />
              <span>PUBLICAR PAUTA PARA A SESSÃO</span>
            </button>
          ) : (
            <div className="px-4 py-2 bg-amber-500/20 text-amber-300 border border-amber-500/40 font-black text-xs rounded-xl flex items-center gap-2">
              <Lock className="w-4 h-4 text-amber-400" />
              <span>PAUTA PUBLICADA E OFICIALIZADA</span>
            </div>
          )}

          <button
            onClick={handleCreateNewSessionAgenda}
            className="px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-xs rounded-xl flex items-center gap-2 shadow-md transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>NOVA PAUTA</span>
          </button>
          
          <button
            onClick={() => setActiveTab('preview')}
            className="px-4 py-2.5 bg-white/10 hover:bg-white/20 text-white border border-white/20 font-extrabold text-xs rounded-xl flex items-center gap-2 transition-all cursor-pointer"
          >
            <Printer className="w-4 h-4 text-amber-300" />
            <span>IMPRIMIR PAUTA</span>
          </button>
        </div>
      </div>

      {/* Main Container Layout */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        {/* Navigation Stepper / Tabs */}
        <div className="bg-slate-50 border-b border-slate-200 p-3 sm:p-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => setActiveTab('sessions')}
              className={`px-3.5 py-2 rounded-xl text-xs font-black flex items-center gap-2 transition-all cursor-pointer ${
                activeTab === 'sessions'
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200'
              }`}
            >
              <Layers className="w-4 h-4 text-blue-500" />
              <span>Minhas Pautas ({sessions.length})</span>
            </button>

            <button
              onClick={() => setActiveTab('info')}
              className={`px-3.5 py-2 rounded-xl text-xs font-black flex items-center gap-2 transition-all cursor-pointer ${
                activeTab === 'info'
                  ? 'bg-blue-700 text-white shadow-xs'
                  : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200'
              }`}
            >
              <Building2 className="w-4 h-4 text-blue-600" />
              <span>1. Dados da Sessão</span>
            </button>

            <button
              onClick={() => setActiveTab('expediente')}
              className={`px-3.5 py-2 rounded-xl text-xs font-black flex items-center gap-2 transition-all cursor-pointer ${
                activeTab === 'expediente'
                  ? 'bg-blue-700 text-white shadow-xs'
                  : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200'
              }`}
            >
              <FileText className="w-4 h-4 text-amber-500" />
              <span>2. Pequeno Expediente ({activeSession?.pequenoExpedienteItems.length || 0})</span>
            </button>

            <button
              onClick={() => setActiveTab('ordemDoDia')}
              className={`px-3.5 py-2 rounded-xl text-xs font-black flex items-center gap-2 transition-all cursor-pointer ${
                activeTab === 'ordemDoDia'
                  ? 'bg-blue-700 text-white shadow-xs'
                  : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200'
              }`}
            >
              <Scale className="w-4 h-4 text-emerald-500" />
              <span>3. Ordem do Dia ({activeSession?.agendaItems.length || 0})</span>
            </button>

            <button
              onClick={() => setActiveTab('preview')}
              className={`px-3.5 py-2 rounded-xl text-xs font-black flex items-center gap-2 transition-all cursor-pointer ${
                activeTab === 'preview'
                  ? 'bg-rose-700 text-white shadow-xs'
                  : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200'
              }`}
            >
              <Printer className="w-4 h-4 text-rose-500" />
              <span>4. Documento Pauta Oficial</span>
            </button>
          </div>

          {activeSession && (
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-2 bg-blue-50 border border-blue-200 px-3 py-1.5 rounded-xl">
                <span className="text-[11px] font-extrabold text-blue-900 uppercase">
                  {activeSession.sessionInfo.sessionNumber} Sessão {activeSession.sessionInfo.sessionType} ({activeSession.sessionInfo.date})
                </span>
              </div>
              <button
                type="button"
                onClick={() => setSessionToDelete(activeSession)}
                title="Excluir esta sessão"
                className="p-1.5 text-red-500 hover:text-red-700 hover:bg-red-50 border border-transparent hover:border-red-200 rounded-xl transition-colors cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>

        {/* Tab 0: Sessions List */}
        {activeTab === 'sessions' && (() => {
          const filteredSessions = sessions.filter(s => {
            if (selectedSessionYear !== 'todos') {
              if (!s.sessionInfo.date.startsWith(selectedSessionYear)) return false;
            }
            if (selectedSessionType !== 'todos') {
              if (s.sessionInfo.sessionType !== selectedSessionType) return false;
            }
            if (sessionSearchQuery.trim()) {
              const q = sessionSearchQuery.toLowerCase().trim();
              const matchNum = s.sessionInfo.sessionNumber.toLowerCase().includes(q);
              const matchDate = s.sessionInfo.date.includes(q);
              const matchLoc = (s.sessionInfo.location || '').toLowerCase().includes(q);
              const matchExp = s.pequenoExpedienteItems.some(item => 
                (item.number || '').toLowerCase().includes(q) ||
                (item.summary || '').toLowerCase().includes(q) ||
                (item.author || '').toLowerCase().includes(q)
              );
              const matchOrd = s.agendaItems.some(item =>
                (item.number || '').toLowerCase().includes(q) ||
                (item.summary || '').toLowerCase().includes(q) ||
                (item.author || '').toLowerCase().includes(q)
              );
              const matchRaw = s.fullPautaRaw ? s.fullPautaRaw.toLowerCase().includes(q) : false;
              return matchNum || matchDate || matchLoc || matchExp || matchOrd || matchRaw;
            }
            return true;
          });

          const totalPages = Math.max(1, Math.ceil(filteredSessions.length / SESSIONS_PER_PAGE));
          const safeCurrentPage = Math.min(currentPage, totalPages);
          const startIndex = (safeCurrentPage - 1) * SESSIONS_PER_PAGE;
          const pagedSessions = filteredSessions.slice(startIndex, startIndex + SESSIONS_PER_PAGE);

          const availableYears = ['todos', '2026', '2025', '2024', '2023', '2022', '2021'];

          return (
            <div className="p-6 space-y-6">
              {/* Header */}
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 pb-5">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-0.5 bg-blue-100 text-blue-900 text-xs font-black rounded-full border border-blue-200">
                      {sessions.length} Pautas Oficiais
                    </span>
                    <span className="text-xs text-slate-500 font-bold">
                      Câmara Municipal de Itapuranga (2021-2026)
                    </span>
                  </div>
                  <h2 className="text-xl font-black text-slate-900 mt-1">
                    Acervo de Pautas e Sessões Plenárias
                  </h2>
                  <p className="text-xs text-slate-500 max-w-2xl">
                    Todas as pautas regimentais extraídas e sincronizadas com o Portal de Transparência, vinculando proposituras apresentadas no Pequeno Expediente e discutidas/votadas na Ordem do Dia.
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={handleCreateNewSessionAgenda}
                    className="px-4 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white font-extrabold text-xs rounded-xl flex items-center gap-2 shadow-sm cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Montar Nova Pauta</span>
                  </button>
                </div>
              </div>

              {/* Filters and Search Toolbar */}
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-3">
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
                  {/* Search Input */}
                  <div className="relative flex-1">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={sessionSearchQuery}
                      onChange={(e) => {
                        setSessionSearchQuery(e.target.value);
                        setCurrentPage(1);
                      }}
                      placeholder="Pesquisar por nº da sessão, data, propositura (ex: 3.318, 4.026), vereador, ementa..."
                      className="w-full pl-9 pr-4 py-2 bg-white border border-slate-300 rounded-lg text-xs font-semibold text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                    {sessionSearchQuery && (
                      <button
                        onClick={() => {
                          setSessionSearchQuery('');
                          setCurrentPage(1);
                        }}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 text-xs font-bold"
                      >
                        ✕
                      </button>
                    )}
                  </div>

                  {/* Session Type Filter */}
                  <div className="flex items-center gap-1.5 shrink-0">
                    <span className="text-xs font-bold text-slate-600">Tipo:</span>
                    <select
                      value={selectedSessionType}
                      onChange={(e) => {
                        setSelectedSessionType(e.target.value);
                        setCurrentPage(1);
                      }}
                      className="bg-white border border-slate-300 text-slate-800 text-xs font-bold rounded-lg px-2.5 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer"
                    >
                      <option value="todos">Todos os Tipos</option>
                      <option value="ordinaria">Sessões Ordinárias</option>
                      <option value="extraordinaria">Sessões Extraordinárias</option>
                      <option value="solene">Sessões Solenes</option>
                      <option value="especial">Sessões Especiais</option>
                    </select>
                  </div>
                </div>

                {/* Year Badges */}
                <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-slate-200/80">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-xs font-extrabold text-slate-500 uppercase mr-1">Ano:</span>
                    {availableYears.map(year => {
                      const countYear = year === 'todos' 
                        ? sessions.length 
                        : sessions.filter(s => s.sessionInfo.date.startsWith(year)).length;
                      const isActive = selectedSessionYear === year;
                      return (
                        <button
                          key={year}
                          onClick={() => {
                            setSelectedSessionYear(year);
                            setCurrentPage(1);
                          }}
                          className={`px-2.5 py-1 rounded-lg text-xs font-extrabold transition-all cursor-pointer ${
                            isActive
                              ? 'bg-blue-700 text-white shadow-xs'
                              : 'bg-white text-slate-600 hover:bg-slate-200 border border-slate-200'
                          }`}
                        >
                          {year === 'todos' ? 'Todos os Anos' : year} ({countYear})
                        </button>
                      );
                    })}
                  </div>

                  <span className="text-xs font-bold text-slate-500">
                    Exibindo {filteredSessions.length} pautas ({filteredSessions.length > 0 ? startIndex + 1 : 0} a {Math.min(startIndex + SESSIONS_PER_PAGE, filteredSessions.length)})
                  </span>
                </div>
              </div>

              {/* Grid of Sessions */}
              {pagedSessions.length === 0 ? (
                <div className="p-12 text-center bg-slate-50 rounded-2xl border border-slate-200 space-y-2">
                  <FileText className="w-10 h-10 text-slate-400 mx-auto" />
                  <p className="font-bold text-sm text-slate-700">Nenhuma pauta encontrada com os filtros selecionados.</p>
                  <p className="text-xs text-slate-500">Tente ajustar o termo de pesquisa ou o ano selecionado.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {pagedSessions.map(s => {
                    const isSelected = s.id === activeSessionId;
                    const sessionDateFormatted = s.sessionInfo.date 
                      ? new Date(s.sessionInfo.date + 'T12:00:00Z').toLocaleDateString('pt-BR') 
                      : s.sessionInfo.date;

                    return (
                      <div
                        key={s.id}
                        onClick={() => {
                          setActiveSessionId(s.id);
                          setActiveTab('expediente');
                        }}
                        className={`p-5 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between space-y-4 relative ${
                          isSelected
                            ? 'bg-blue-50/90 border-blue-400 ring-2 ring-blue-500/20 shadow-md'
                            : 'bg-white border-slate-200 hover:border-blue-300 hover:shadow-md'
                        }`}
                      >
                        <div className="space-y-3">
                          {/* Top row: Badges */}
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span className="px-2.5 py-1 bg-blue-100 text-blue-900 text-xs font-black rounded-lg uppercase">
                                {s.sessionInfo.sessionNumber} {s.sessionInfo.sessionType}
                              </span>
                              <span className="px-2 py-0.5 bg-slate-100 text-slate-700 text-[11px] font-mono font-bold rounded">
                                {s.sessionInfo.date.split('-')[0]}
                              </span>
                            </div>
                            <span className="text-xs font-mono font-bold text-slate-600 bg-slate-100 px-2 py-0.5 rounded">
                              {sessionDateFormatted}
                            </span>
                          </div>

                          {/* Session Location & President */}
                          <div>
                            <h3 className="font-black text-slate-900 text-sm leading-tight">
                              {s.sessionInfo.chamberName}
                            </h3>
                            <p className="text-xs text-slate-500 mt-0.5 font-medium flex items-center gap-1">
                              <MapPin className="w-3 h-3 text-slate-400 shrink-0" />
                              <span className="truncate">{s.sessionInfo.location || 'Plenário Vereador Hugo Coelho'}</span>
                            </p>
                          </div>

                          {/* Counters of Expediente and Ordem do Dia */}
                          <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200/80 grid grid-cols-2 gap-2 text-xs font-extrabold">
                            <div className="flex items-center gap-1.5 text-amber-800">
                              <FileText className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                              <span>{s.pequenoExpedienteItems.length} no Expediente</span>
                            </div>
                            <div className="flex items-center gap-1.5 text-emerald-800">
                              <Scale className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                              <span>{s.agendaItems.length} na Ordem do Dia</span>
                            </div>
                          </div>

                          {/* Preview of items (1 from Expediente + 1 from Ordem do Dia if available) */}
                          <div className="space-y-1.5 text-[11px] text-slate-600">
                            {s.pequenoExpedienteItems[0] && (
                              <p className="line-clamp-1">
                                <strong className="text-amber-900 font-bold">Expediente:</strong> {s.pequenoExpedienteItems[0].number} - {s.pequenoExpedienteItems[0].summary}
                              </p>
                            )}
                            {s.agendaItems[0] && (
                              <p className="line-clamp-1">
                                <strong className="text-emerald-900 font-bold">Ordem do Dia:</strong> {s.agendaItems[0].number} - {s.agendaItems[0].summary}
                              </p>
                            )}
                          </div>
                        </div>

                        {/* Card Footer: Clean Action Bar with Dropdown Menu */}
                        <div className="pt-3 border-t border-slate-200/80 flex items-center justify-between gap-2">
                          {/* Botão Principal: Abrir Pauta */}
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setActiveSessionId(s.id);
                              setActiveTab('expediente');
                            }}
                            className="px-3.5 py-2 bg-blue-700 hover:bg-blue-800 text-white rounded-xl text-xs font-black flex items-center gap-1.5 transition-all shadow-xs hover:shadow-md cursor-pointer"
                          >
                            <span>Abrir Pauta</span>
                            <ChevronRight className="w-3.5 h-3.5" />
                          </button>

                          {/* Botões Secundários e Menu Dropdown */}
                          <div className="flex items-center gap-1.5 relative">
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                if (onSendPautaToPlenary) {
                                  onSendPautaToPlenary(s);
                                }
                                onNavigate('plenary');
                              }}
                              title="Iniciar esta sessão no Plenário"
                              className="px-2.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-black transition-colors cursor-pointer flex items-center gap-1"
                            >
                              <span>Plenário</span>
                            </button>

                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                if (onSendPautaToGenerator) {
                                  onSendPautaToGenerator(s);
                                }
                                onNavigate('generator');
                              }}
                              title="Carregar todas as informações desta sessão no Gerador de Atas com IA"
                              className="px-2.5 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-xl text-xs font-black transition-colors flex items-center gap-1 cursor-pointer shadow-2xs"
                            >
                              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                              <span>Gerar Ata</span>
                            </button>

                            {/* Dropdown Menu com Links Externos e Exclusão */}
                            <div className="relative">
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setOpenCardMenuId(openCardMenuId === s.id ? null : s.id);
                                }}
                                className={`p-2 rounded-xl border text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer ${
                                  openCardMenuId === s.id ? 'bg-slate-200 border-slate-400' : 'bg-white border-slate-200'
                                }`}
                                title="Mais opções da sessão"
                              >
                                <MoreVertical className="w-4 h-4" />
                              </button>

                              {openCardMenuId === s.id && (
                                <div
                                  onClick={(e) => e.stopPropagation()}
                                  className="absolute right-0 bottom-full mb-1.5 w-56 bg-white rounded-xl shadow-2xl border border-slate-200 py-1.5 z-40 text-xs font-semibold text-slate-800 animate-in fade-in slide-in-from-bottom-2 duration-150"
                                >
                                  {onViewAtaForSession && (
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setOpenCardMenuId(null);
                                        onViewAtaForSession(s);
                                      }}
                                      className="w-full px-3 py-2 text-left hover:bg-slate-50 flex items-center gap-2 text-blue-700 font-bold cursor-pointer"
                                    >
                                      <FileText className="w-3.5 h-3.5" />
                                      <span>Ver Ata Oficial</span>
                                    </button>
                                  )}

                                  {s.portalUrl && (
                                    <a
                                      href={s.portalUrl}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      onClick={() => setOpenCardMenuId(null)}
                                      className="w-full px-3 py-2 text-left hover:bg-slate-50 flex items-center gap-2 text-slate-700 font-bold"
                                    >
                                      <ExternalLink className="w-3.5 h-3.5 text-blue-600" />
                                      <span>Portal da Câmara</span>
                                    </a>
                                  )}

                                  {s.youtubeUrl && (
                                    <a
                                      href={s.youtubeUrl}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      onClick={() => setOpenCardMenuId(null)}
                                      className="w-full px-3 py-2 text-left hover:bg-slate-50 flex items-center gap-2 text-red-700 font-bold"
                                    >
                                      <Tv className="w-3.5 h-3.5 text-red-600" />
                                      <span>Transmissão no YouTube</span>
                                    </a>
                                  )}

                                  {s.pdfUrl && (
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setOpenCardMenuId(null);
                                        setActivePdfUrl({
                                          url: s.pdfUrl!,
                                          title: `Pauta Oficial da ${s.sessionInfo.sessionNumber} Sessão (${s.sessionInfo.date})`
                                        });
                                      }}
                                      className="w-full px-3 py-2 text-left hover:bg-slate-50 flex items-center gap-2 text-rose-700 font-bold cursor-pointer"
                                    >
                                      <Paperclip className="w-3.5 h-3.5 text-rose-600" />
                                      <span>Visualizar PDF Oficial</span>
                                    </button>
                                  )}

                                  <div className="border-t border-slate-100 my-1"></div>

                                  <button
                                    type="button"
                                    onClick={() => {
                                      setOpenCardMenuId(null);
                                      setSessionToDelete(s);
                                    }}
                                    className="w-full px-3 py-2 text-left hover:bg-red-50 text-red-600 flex items-center gap-2 font-bold cursor-pointer"
                                  >
                                    <Trash2 className="w-3.5 h-3.5 text-red-500" />
                                    <span>Excluir Sessão</span>
                                  </button>
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Pagination Controls */}
              {totalPages > 1 && (
                <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-200">
                  <div className="text-xs font-bold text-slate-500">
                    Página {safeCurrentPage} de {totalPages} ({filteredSessions.length} pautas totais)
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                      disabled={safeCurrentPage === 1}
                      className="px-3 py-1.5 bg-white border border-slate-300 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed rounded-lg text-xs font-bold text-slate-700 cursor-pointer"
                    >
                      Anterior
                    </button>
                    {Array.from({ length: Math.min(7, totalPages) }).map((_, idx) => {
                      let pageNum: number;
                      if (totalPages <= 7) {
                        pageNum = idx + 1;
                      } else if (safeCurrentPage <= 4) {
                        pageNum = idx + 1;
                      } else if (safeCurrentPage >= totalPages - 3) {
                        pageNum = totalPages - 6 + idx;
                      } else {
                        pageNum = safeCurrentPage - 3 + idx;
                      }
                      return (
                        <button
                          key={pageNum}
                          onClick={() => setCurrentPage(pageNum)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-extrabold cursor-pointer ${
                            safeCurrentPage === pageNum
                              ? 'bg-blue-700 text-white'
                              : 'bg-white border border-slate-300 text-slate-700 hover:bg-slate-100'
                          }`}
                        >
                          {pageNum}
                        </button>
                      );
                    })}
                    <button
                      onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                      disabled={safeCurrentPage === totalPages}
                      className="px-3 py-1.5 bg-white border border-slate-300 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed rounded-lg text-xs font-bold text-slate-700 cursor-pointer"
                    >
                      Próxima
                    </button>
                  </div>
                </div>
              )}
            </div>
          );
        })()}

        {/* Tab 1: Info da Sessão */}
        {activeTab === 'info' && activeSession && (
          <div className="p-6 space-y-6 max-w-4xl mx-auto">
            <div className="border-b border-slate-200 pb-4">
              <h2 className="text-lg font-black text-slate-900">1. Informações Básicas da Sessão Plenária</h2>
              <p className="text-xs text-slate-500">Defina o tipo, número, data, horário e presidência da Sessão Plenária.</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Câmara Municipal / Órgão</label>
                <input
                  type="text"
                  value={activeSession.sessionInfo.chamberName}
                  onChange={(e) => updateActiveSession(s => ({
                    ...s,
                    sessionInfo: { ...s.sessionInfo, chamberName: e.target.value }
                  }))}
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900 text-xs font-bold"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Tipo de Sessão</label>
                <select
                  value={activeSession.sessionInfo.sessionType}
                  onChange={(e) => updateActiveSession(s => ({
                    ...s,
                    sessionInfo: { ...s.sessionInfo, sessionType: e.target.value as SessionType }
                  }))}
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900 text-xs font-bold"
                >
                  <option value="ordinaria">Sessão Ordinária</option>
                  <option value="extraordinaria">Sessão Extraordinária</option>
                  <option value="solene">Sessão Solene</option>
                  <option value="especial">Sessão Especial</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Número da Sessão</label>
                <input
                  type="text"
                  placeholder="Ex: 15ª"
                  value={activeSession.sessionInfo.sessionNumber}
                  onChange={(e) => updateActiveSession(s => ({
                    ...s,
                    sessionInfo: { ...s.sessionInfo, sessionNumber: e.target.value }
                  }))}
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900 text-xs font-bold"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Data da Realização</label>
                <input
                  type="date"
                  value={activeSession.sessionInfo.date}
                  onChange={(e) => updateActiveSession(s => ({
                    ...s,
                    sessionInfo: { ...s.sessionInfo, date: e.target.value }
                  }))}
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900 text-xs font-bold"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Horário de Início</label>
                <input
                  type="time"
                  value={activeSession.sessionInfo.startTime}
                  onChange={(e) => updateActiveSession(s => ({
                    ...s,
                    sessionInfo: { ...s.sessionInfo, startTime: e.target.value }
                  }))}
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900 text-xs font-bold"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Local / Plenário</label>
                <input
                  type="text"
                  value={activeSession.sessionInfo.location}
                  onChange={(e) => updateActiveSession(s => ({
                    ...s,
                    sessionInfo: { ...s.sessionInfo, location: e.target.value }
                  }))}
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900 text-xs font-bold"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Presidente da Mesa</label>
                <AuthorCombobox
                  value={activeSession.sessionInfo.presidentName}
                  onChange={(val) => updateActiveSession(s => ({
                    ...s,
                    sessionInfo: { ...s.sessionInfo, presidentName: val }
                  }))}
                  councillors={councillors}
                  placeholder="Nome do Presidente..."
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">1º Secretário da Mesa</label>
                <AuthorCombobox
                  value={activeSession.sessionInfo.secretaryName}
                  onChange={(val) => updateActiveSession(s => ({
                    ...s,
                    sessionInfo: { ...s.sessionInfo, secretaryName: val }
                  }))}
                  councillors={councillors}
                  placeholder="Nome do Secretário..."
                />
              </div>
            </div>

            <div className="pt-4 border-t border-slate-200 flex justify-end">
              <button
                onClick={() => setActiveTab('expediente')}
                className="px-5 py-2.5 bg-blue-700 hover:bg-blue-800 text-white font-extrabold text-xs rounded-xl flex items-center gap-2 shadow-xs cursor-pointer"
              >
                <span>Avançar para o Pequeno Expediente</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* Tab 2: Pequeno Expediente */}
        {activeTab === 'expediente' && activeSession && (
          <div className="p-6 space-y-6">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-200 pb-4">
              <div>
                <h2 className="text-lg font-black text-slate-900 flex items-center gap-2">
                  <FileText className="w-5 h-5 text-amber-600" />
                  <span>2. Pequeno Expediente (Leituras & Apresentações)</span>
                </h2>
                <p className="text-xs text-slate-500">
                  Cadastre ou importe correspondências, ofícios do executivo, indicações e proposições para leitura no início da sessão.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                {activeSession.pequenoExpedienteItems.length > 0 && (
                  <button
                    onClick={() => {
                      if (window.confirm("Deseja realmente remover todas as matérias do Pequeno Expediente desta pauta?")) {
                        updateActiveSession(s => ({ ...s, pequenoExpedienteItems: [] }));
                      }
                    }}
                    className="px-3 py-2 bg-rose-50 hover:bg-rose-100 text-rose-700 font-extrabold text-xs rounded-xl flex items-center gap-1.5 border border-rose-200 transition-colors cursor-pointer"
                    title="Limpar todos os itens do Pequeno Expediente"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Limpar Expediente</span>
                  </button>
                )}

                <button
                  onClick={() => {
                    setImportTargetSection('expediente');
                    setIsImportModalOpen(true);
                  }}
                  className="px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white font-extrabold text-xs rounded-xl flex items-center gap-1.5 shadow-xs cursor-pointer"
                >
                  <FolderPlus className="w-4 h-4" />
                  <span>IMPORTAR DE PROCESSOS/PROTOCOLOS</span>
                </button>

                <button
                  onClick={() => setShowAddExpedienteForm(!showAddExpedienteForm)}
                  className="px-3.5 py-2 bg-slate-800 hover:bg-slate-900 text-white font-extrabold text-xs rounded-xl flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Adicionar Manualmente</span>
                </button>
              </div>
            </div>

            {/* Manual Form Expediente */}
            {showAddExpedienteForm && (
              <form onSubmit={handleAddManualExpediente} className="bg-amber-50/60 border border-amber-200 p-5 rounded-2xl space-y-4">
                <h3 className="text-xs font-black text-amber-950 uppercase tracking-wider">Nova Matéria do Pequeno Expediente</h3>
                
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Tipo de Matéria</label>
                    <input
                      type="text"
                      placeholder="Ex: Ofício do Executivo, Indicação"
                      value={expType}
                      onChange={(e) => setExpType(e.target.value)}
                      className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-slate-900 text-xs font-bold"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Número / Identificação *</label>
                    <input
                      type="text"
                      placeholder="Ex: Ofício nº 089/2026-GAB"
                      value={expNumber}
                      onChange={(e) => setExpNumber(e.target.value)}
                      className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-slate-900 text-xs font-bold"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Autor / Origem</label>
                    <AuthorCombobox
                      value={expAuthor}
                      onChange={(val) => setExpAuthor(val)}
                      councillors={councillors}
                      placeholder="Ex: Poder Executivo Municipal"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Ementa / Resumo do Assunto *</label>
                  <textarea
                    rows={2}
                    placeholder="Ementa oficial da matéria para leitura no expediente..."
                    value={expSummary}
                    onChange={(e) => setExpSummary(e.target.value)}
                    className="w-full bg-white border border-slate-300 rounded-lg p-2.5 text-slate-900 text-xs font-medium"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Destino / Despacho Inicial</label>
                  <input
                    type="text"
                    placeholder="Ex: Lido no Plenário / Lido no Expediente"
                    value={expDestination}
                    onChange={(e) => setExpDestination(e.target.value)}
                    className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-slate-900 text-xs font-medium"
                  />
                </div>

                <div className="flex items-center justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowAddExpedienteForm(false)}
                    className="px-3 py-1.5 bg-white border border-slate-300 text-slate-700 font-bold text-xs rounded-lg"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-1.5 bg-amber-700 hover:bg-amber-800 text-white font-extrabold text-xs rounded-lg shadow-xs"
                  >
                    Salvar na Pauta do Expediente
                  </button>
                </div>
              </form>
            )}

            {/* Expediente Items List */}
            <div className="space-y-3">
              {activeSession.pequenoExpedienteItems.length === 0 ? (
                <div className="text-center py-12 bg-slate-50 rounded-2xl border border-dashed border-slate-300 p-6 space-y-3">
                  <FileText className="w-10 h-10 text-slate-400 mx-auto" />
                  <p className="text-sm font-bold text-slate-700">Nenhuma matéria adicionada ao Pequeno Expediente.</p>
                  <p className="text-xs text-slate-500 max-w-md mx-auto">
                    Clique em "Importar de Processos/Protocolos" para trazer matérias autuadas no sistema ou insira manualmente.
                  </p>
                </div>
              ) : (
                activeSession.pequenoExpedienteItems.map((item, idx) => (
                  <div
                    key={item.id}
                    className="bg-white border border-slate-200 hover:border-amber-300 p-4 rounded-2xl shadow-2xs flex items-start gap-4 transition-all"
                  >
                    <div className="flex flex-col items-center gap-1 shrink-0 pt-1">
                      <span className="w-6 h-6 rounded-full bg-amber-100 text-amber-900 text-xs font-black flex items-center justify-center">
                        {idx + 1}
                      </span>
                      <div className="flex flex-col gap-0.5 mt-1">
                        <button
                          type="button"
                          onClick={() => moveExpedienteItem(idx, 'up')}
                          disabled={idx === 0}
                          className="p-1 text-slate-400 hover:text-slate-800 disabled:opacity-30"
                          title="Mover para cima"
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => moveExpedienteItem(idx, 'down')}
                          disabled={idx === activeSession.pequenoExpedienteItems.length - 1}
                          className="p-1 text-slate-400 hover:text-slate-800 disabled:opacity-30"
                          title="Mover para baixo"
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="flex-1 space-y-2 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="px-2.5 py-0.5 bg-amber-100 text-amber-950 font-black text-[11px] rounded uppercase">
                          {item.type}
                        </span>
                        <span className="font-extrabold text-slate-900 text-xs">
                          {item.number}
                        </span>
                        <span className="text-xs text-slate-500 font-medium">
                          • Autor: <strong className="text-slate-800">{item.author}</strong>
                        </span>

                        {/* Status Badge */}
                        {item.status === 'lida' ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-black bg-emerald-100 text-emerald-900 border border-emerald-300">
                            <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                            LIDA {item.readAt ? `(${item.readAt})` : ''}
                          </span>
                        ) : item.status === 'retirada' ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-black bg-rose-100 text-rose-900 border border-rose-300">
                            <Ban className="w-3 h-3 text-rose-600" />
                            RETIRADA DA PAUTA
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-black bg-amber-100 text-amber-900 border border-amber-300">
                            <Clock className="w-3 h-3 text-amber-600" />
                            AGUARDANDO LEITURA
                          </span>
                        )}
                      </div>

                      <p className="text-xs text-slate-800 font-medium leading-relaxed">
                        {item.summary}
                      </p>

                      {item.status === 'retirada' && item.withdrawalReason && (
                        <p className="text-[11px] text-rose-800 bg-rose-50 px-2.5 py-1 rounded-md font-semibold border border-rose-200 inline-block">
                          Motivo da Retirada: {item.withdrawalReason}
                        </p>
                      )}

                      {item.destination && item.status !== 'retirada' && (
                        <p className="text-[11px] text-amber-800 bg-amber-50 px-2.5 py-1 rounded-md font-semibold border border-amber-200/60 inline-block">
                          Despacho: {cleanPequenoExpedienteDestination(item.destination)}
                        </p>
                      )}
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      {/* Botão Confirmar Leitura */}
                      <button
                        type="button"
                        onClick={() => setExpedienteItemStatus(item.id, item.status === 'lida' ? 'pendente' : 'lida')}
                        className={`px-2.5 py-1.5 rounded-lg text-xs font-black flex items-center gap-1 transition-all cursor-pointer ${
                          item.status === 'lida'
                            ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                            : 'bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-300'
                        }`}
                        title={item.status === 'lida' ? 'Clique para desmarcar leitura' : 'Confirmar leitura da matéria no expediente'}
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>{item.status === 'lida' ? 'Lida' : 'Confirmar Leitura'}</span>
                      </button>

                      {/* Botão Retirar de Pauta */}
                      <button
                        type="button"
                        onClick={() => {
                          if (item.status === 'retirada') {
                            setExpedienteItemStatus(item.id, 'pendente');
                          } else {
                            const reason = prompt('Informe o motivo regimental da retirada de pauta:', 'A requerimento verbal do Autor em sessão');
                            if (reason !== null) {
                              setExpedienteItemStatus(item.id, 'retirada', reason.trim() || 'A requerimento verbal do Autor em sessão');
                            }
                          }
                        }}
                        className={`px-2.5 py-1.5 rounded-lg text-xs font-black flex items-center gap-1 transition-all cursor-pointer ${
                          item.status === 'retirada'
                            ? 'bg-rose-600 hover:bg-rose-700 text-white'
                            : 'bg-rose-50 hover:bg-rose-100 text-rose-800 border border-rose-300'
                        }`}
                        title={item.status === 'retirada' ? 'Clique para desfazer retirada' : 'Registrar retirada desta matéria da pauta'}
                      >
                        <Ban className="w-3.5 h-3.5" />
                        <span>{item.status === 'retirada' ? 'Retirada' : 'Retirar da Pauta'}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => removeExpedienteItem(item.id)}
                        className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                        title="Remover da pauta"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>

            <div className="pt-4 border-t border-slate-200 flex items-center justify-between">
              <button
                onClick={() => setActiveTab('info')}
                className="px-4 py-2 border border-slate-300 text-slate-700 font-bold text-xs rounded-xl"
              >
                Voltar
              </button>

              <button
                onClick={() => setActiveTab('ordemDoDia')}
                className="px-5 py-2.5 bg-blue-700 hover:bg-blue-800 text-white font-extrabold text-xs rounded-xl flex items-center gap-2 shadow-xs cursor-pointer"
              >
                <span>Avançar para a Ordem do Dia</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* Tab 3: Ordem do Dia */}
        {activeTab === 'ordemDoDia' && activeSession && (
          <div className="p-6 space-y-6">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-200 pb-4">
              <div>
                <h2 className="text-lg font-black text-slate-900 flex items-center gap-2">
                  <Scale className="w-5 h-5 text-emerald-600" />
                  <span>3. Ordem do Dia (Matérias em Votação)</span>
                </h2>
                <p className="text-xs text-slate-500">
                  Defina os Projetos de Lei, Decretos e Proposições prontas para discussão e votação pelos Senhores Vereadores.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                {activeSession.agendaItems.length > 0 && (
                  <button
                    onClick={() => {
                      if (window.confirm("Deseja realmente remover todas as matérias da Ordem do Dia desta pauta?")) {
                        updateActiveSession(s => ({ ...s, agendaItems: [] }));
                      }
                    }}
                    className="px-3 py-2 bg-rose-50 hover:bg-rose-100 text-rose-700 font-extrabold text-xs rounded-xl flex items-center gap-1.5 border border-rose-200 transition-colors cursor-pointer"
                    title="Limpar todos os itens da Ordem do Dia"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Limpar Ordem do Dia</span>
                  </button>
                )}

                <button
                  onClick={() => {
                    setImportTargetSection('ordemDoDia');
                    setIsImportModalOpen(true);
                  }}
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs rounded-xl flex items-center gap-1.5 shadow-xs cursor-pointer"
                >
                  <FolderPlus className="w-4 h-4" />
                  <span>IMPORTAR PROCESSOS PRONTOS PARA PAUTA</span>
                </button>

                <button
                  onClick={() => setShowAddOrdemForm(!showAddOrdemForm)}
                  className="px-3.5 py-2 bg-slate-800 hover:bg-slate-900 text-white font-extrabold text-xs rounded-xl flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Adicionar Manualmente</span>
                </button>
              </div>
            </div>

            {/* Manual Form Ordem do Dia */}
            {showAddOrdemForm && (
              <form onSubmit={handleAddManualOrdem} className="bg-emerald-50/60 border border-emerald-200 p-5 rounded-2xl space-y-4">
                <h3 className="text-xs font-black text-emerald-950 uppercase tracking-wider">Nova Proposição na Ordem do Dia</h3>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Tipo de Proposição</label>
                    <select
                      value={ordType}
                      onChange={(e) => setOrdType(e.target.value)}
                      className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-slate-900 text-xs font-bold"
                    >
                      <option value="Projeto de Lei">Projeto de Lei</option>
                      <option value="Projeto de Lei Complementar">Projeto de Lei Complementar</option>
                      <option value="Projeto de Decreto Legislativo">Projeto de Decreto Legislativo</option>
                      <option value="Projeto de Resolução">Projeto de Resolução</option>
                      <option value="Requerimento">Requerimento</option>
                      <option value="Moção">Moção</option>
                      <option value="Veto">Veto</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Número / Identificação *</label>
                    <input
                      type="text"
                      placeholder="Ex: PL nº 018/2026"
                      value={ordNumber}
                      onChange={(e) => setOrdNumber(e.target.value)}
                      className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-slate-900 text-xs font-bold"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Autor</label>
                    <AuthorCombobox
                      value={ordAuthor}
                      onChange={(val) => setOrdAuthor(val)}
                      councillors={councillors}
                      placeholder="Ex: Prefeito Municipal"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Ementa do Objeto *</label>
                  <textarea
                    rows={2}
                    placeholder="Dispõe sobre a ementa completa do projeto..."
                    value={ordSummary}
                    onChange={(e) => setOrdSummary(e.target.value)}
                    className="w-full bg-white border border-slate-300 rounded-lg p-2.5 text-slate-900 text-xs font-medium"
                    required
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Quórum Exigido</label>
                    <select
                      value={ordQuorum}
                      onChange={(e) => setOrdQuorum(e.target.value as any)}
                      className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-slate-900 text-xs font-bold"
                    >
                      <option value="maioria_simples">Maioria Simples</option>
                      <option value="maioria_absoluta">Maioria Absoluta</option>
                      <option value="maioria_qualificada_2_3">Maioria Qualificada (2/3)</option>
                      <option value="unanimidade">Unanimidade</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Tipo de Votação</label>
                    <select
                      value={ordVotingType}
                      onChange={(e) => setOrdVotingType(e.target.value as any)}
                      className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-slate-900 text-xs font-bold"
                    >
                      <option value="unanimidade font-bold">Unanimidade / Simbólica</option>
                      <option value="maioria_simples">Maioria Simples</option>
                      <option value="nominal">Votação Nominal</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Estágio da Votação</label>
                    <select
                      value={ordStage}
                      onChange={(e) => setOrdStage(e.target.value as any)}
                      className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-slate-900 text-xs font-bold"
                    >
                      <option value="1a_discussao">1ª Discussão e Votação</option>
                      <option value="2a_discussao">2ª Discussão e Votação</option>
                      <option value="discussao_unica">Discussão e Votação Única</option>
                      <option value="redacao_final">Redação Final</option>
                    </select>
                  </div>
                </div>

                <div className="flex items-center justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowAddOrdemForm(false)}
                    className="px-3 py-1.5 bg-white border border-slate-300 text-slate-700 font-bold text-xs rounded-lg"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-1.5 bg-emerald-700 hover:bg-emerald-800 text-white font-extrabold text-xs rounded-lg shadow-xs"
                  >
                    Incluir na Ordem do Dia
                  </button>
                </div>
              </form>
            )}

            {/* Ordem do Dia Items List */}
            <div className="space-y-3">
              {activeSession.agendaItems.length === 0 ? (
                <div className="text-center py-12 bg-slate-50 rounded-2xl border border-dashed border-slate-300 p-6 space-y-3">
                  <Scale className="w-10 h-10 text-slate-400 mx-auto" />
                  <p className="text-sm font-bold text-slate-700">Nenhum projeto ou matéria cadastrada na Ordem do Dia.</p>
                  <p className="text-xs text-slate-500 max-w-md mx-auto">
                    Importe matérias autuadas no sistema ou insira manualmente as proposições para apreciação do plenário.
                  </p>
                </div>
              ) : (
                activeSession.agendaItems.map((item, idx) => (
                  <div
                    key={item.id}
                    className="bg-white border border-slate-200 hover:border-emerald-300 p-5 rounded-2xl shadow-2xs flex items-start gap-4 transition-all"
                  >
                    <div className="flex flex-col items-center gap-1 shrink-0 pt-1">
                      <span className="w-7 h-7 rounded-full bg-emerald-100 text-emerald-950 font-black text-xs flex items-center justify-center">
                        {idx + 1}º
                      </span>
                      <div className="flex flex-col gap-0.5 mt-1">
                        <button
                          type="button"
                          onClick={() => moveOrdemItem(idx, 'up')}
                          disabled={idx === 0}
                          className="p-1 text-slate-400 hover:text-slate-800 disabled:opacity-30"
                          title="Mover para cima"
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => moveOrdemItem(idx, 'down')}
                          disabled={idx === activeSession.agendaItems.length - 1}
                          className="p-1 text-slate-400 hover:text-slate-800 disabled:opacity-30"
                          title="Mover para baixo"
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="flex-1 space-y-2 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="px-3 py-0.5 bg-emerald-100 text-emerald-950 font-black text-xs rounded uppercase">
                          {item.type}
                        </span>
                        <span className="font-black text-slate-900 text-sm">
                          {item.number}
                        </span>
                        <span className="text-xs text-slate-500 font-medium">
                          • Autor: <strong className="text-slate-800">{item.author}</strong>
                        </span>
                      </div>

                      <p className="text-xs text-slate-800 font-medium leading-relaxed">
                        {item.summary}
                      </p>

                      <div className="flex flex-wrap items-center gap-2 pt-1">
                        {item.stage && (
                          <span className="px-2.5 py-0.5 bg-slate-100 text-slate-700 text-[11px] font-bold rounded border border-slate-200">
                            Fase: {item.stage === '1a_discussao' ? '1ª Discussão' : item.stage === '2a_discussao' ? '2ª Discussão' : 'Discussão Única'}
                          </span>
                        )}

                        <span className="px-2.5 py-0.5 bg-blue-50 text-blue-800 text-[11px] font-bold rounded border border-blue-200">
                          Quórum: {item.quorumRequired === 'maioria_qualificada_2_3' ? 'Maioria Qualificada (2/3)' : 'Maioria Simples'}
                        </span>

                        {item.rapporteurOpinion && (
                          <span className="px-2.5 py-0.5 bg-purple-50 text-purple-800 text-[11px] font-bold rounded border border-purple-200">
                            {item.rapporteurOpinion}
                          </span>
                        )}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => removeOrdemItem(item.id)}
                      className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors shrink-0"
                      title="Remover da Ordem do Dia"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))
              )}
            </div>

            <div className="pt-4 border-t border-slate-200 flex items-center justify-between">
              <button
                onClick={() => setActiveTab('expediente')}
                className="px-4 py-2 border border-slate-300 text-slate-700 font-bold text-xs rounded-xl"
              >
                Voltar
              </button>

              <button
                onClick={() => setActiveTab('preview')}
                className="px-5 py-2.5 bg-rose-700 hover:bg-rose-800 text-white font-extrabold text-xs rounded-xl flex items-center gap-2 shadow-xs cursor-pointer"
              >
                <span>Visualizar Documento da Pauta</span>
                <Printer className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* Tab 4: Visualização & Impressão da Pauta Oficial */}
        {activeTab === 'preview' && activeSession && (
          <div className="p-6 space-y-6">
            <div className="bg-slate-900 text-white p-4 rounded-xl flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-black text-sm">
                    Pauta da {activeSession.sessionInfo.sessionNumber} Sessão {activeSession.sessionInfo.sessionType} ({activeSession.sessionInfo.date})
                  </h3>
                  {activeSession.portalUrl && (
                    <span className="px-2 py-0.5 bg-blue-500/20 text-blue-300 text-[10px] font-bold rounded-full border border-blue-400/30">
                      Sincronizado com o Portal
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-300">Formato oficial chancelado para afixação, publicação e entrega aos Senhores Vereadores.</p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {activeSession.fullPautaRaw && (
                  <div className="flex items-center bg-slate-800 p-1 rounded-lg border border-slate-700 text-xs font-bold">
                    <button
                      type="button"
                      onClick={() => setPreviewMode('regimental')}
                      className={`px-3 py-1 rounded transition-colors cursor-pointer ${
                        previewMode === 'regimental' ? 'bg-blue-600 text-white' : 'text-slate-300 hover:text-white'
                      }`}
                    >
                      Pauta Regimental
                    </button>
                    <button
                      type="button"
                      onClick={() => setPreviewMode('portal_raw')}
                      className={`px-3 py-1 rounded transition-colors cursor-pointer ${
                        previewMode === 'portal_raw' ? 'bg-blue-600 text-white' : 'text-slate-300 hover:text-white'
                      }`}
                    >
                      Texto do Portal
                    </button>
                  </div>
                )}

                {activeSession.portalUrl && (
                  <a
                    href={activeSession.portalUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white border border-slate-700 font-bold text-xs rounded-lg flex items-center gap-1.5 transition-colors"
                  >
                    <span>Portal da Câmara</span>
                    <ExternalLink className="w-3.5 h-3.5 text-blue-400" />
                  </a>
                )}

                {activeSession.pdfUrl && (
                  <button
                    type="button"
                    onClick={() => setActivePdfUrl({
                      url: activeSession.pdfUrl!,
                      title: `Pauta Oficial da ${activeSession.sessionInfo.sessionNumber} Sessão (${activeSession.sessionInfo.date})`
                    })}
                    className="px-3 py-2 bg-rose-900/40 hover:bg-rose-900/60 text-rose-200 border border-rose-700/50 font-bold text-xs rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <Paperclip className="w-3.5 h-3.5 text-rose-400" />
                    <span>PDF Oficial</span>
                  </button>
                )}

                <button
                  onClick={() => window.print()}
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs rounded-lg flex items-center gap-1.5 shadow-xs cursor-pointer"
                >
                  <Printer className="w-4 h-4" />
                  <span>IMPRIMIR PAUTA</span>
                </button>

                <button
                  onClick={handleExportToPlenary}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-xs rounded-lg flex items-center gap-1.5 shadow-xs cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                  <span>ENVIAR PARA PLENÁRIO</span>
                </button>

                <button
                  onClick={handleExportToGenerator}
                  className="px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white font-extrabold text-xs rounded-lg flex items-center gap-1.5 shadow-xs cursor-pointer"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>USAR NO GERADOR DE ATA</span>
                </button>
              </div>
            </div>

            {/* Official Paper Preview */}
            {previewMode === 'portal_raw' && activeSession.fullPautaRaw ? (
              <div className="bg-white border border-slate-300 rounded-xl p-6 sm:p-10 max-w-4xl mx-auto shadow-md space-y-4">
                <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                  <div className="flex items-center gap-2">
                    <BookOpen className="w-5 h-5 text-blue-700" />
                    <h4 className="text-sm font-black text-slate-900 uppercase">
                      Texto Integral Publicado no Portal da Transparência da Câmara
                    </h4>
                  </div>
                  <span className="text-xs font-mono text-slate-500 font-bold">
                    {activeSession.sessionInfo.date}
                  </span>
                </div>
                <div className="bg-slate-50 border border-slate-200 p-6 rounded-xl font-mono text-xs text-slate-800 whitespace-pre-wrap leading-relaxed max-h-[700px] overflow-y-auto">
                  {activeSession.fullPautaRaw}
                </div>
              </div>
            ) : (
              <div className="bg-white border-2 border-slate-300 p-8 sm:p-12 rounded-xl max-w-4xl mx-auto shadow-lg space-y-8 print:p-0 print:border-0 print:shadow-none text-slate-900 font-sans">
                {/* Header Official Timbre */}
                <div className="text-center border-b-2 border-slate-900 pb-6 space-y-1">
                  <ItapurangaLogo className="w-20 h-20 mx-auto mb-2 text-rose-700" />
                  <h2 className="text-lg font-black tracking-wide uppercase text-slate-900">ESTADO DE GOIÁS</h2>
                  <h3 className="text-base font-extrabold tracking-wider uppercase text-slate-800">{activeSession.sessionInfo.chamberName.toUpperCase()}</h3>
                  <p className="text-xs text-slate-600 font-mono">Palácio Legislativo Mário de Castro • Itapuranga - GO</p>
                  <p className="text-xs font-bold text-slate-800 pt-2 uppercase">
                    PAUTA DA {activeSession.sessionInfo.sessionNumber.toUpperCase()} SESSÃO {activeSession.sessionInfo.sessionType.toUpperCase()} - {activeSession.sessionInfo.date}
                  </p>
                </div>

                {/* Session Meta Box */}
                <div className="bg-slate-50 border border-slate-300 rounded-lg p-4 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs font-medium">
                  <div>
                    <span className="block font-black text-slate-500 uppercase text-[10px]">Data e Hora</span>
                    <span className="font-bold">{activeSession.sessionInfo.date} às {activeSession.sessionInfo.startTime}h</span>
                  </div>
                  <div>
                    <span className="block font-black text-slate-500 uppercase text-[10px]">Local</span>
                    <span className="font-bold">{activeSession.sessionInfo.location}</span>
                  </div>
                  <div>
                    <span className="block font-black text-slate-500 uppercase text-[10px]">Presidente</span>
                    <span className="font-bold">{activeSession.sessionInfo.presidentName}</span>
                  </div>
                  <div>
                    <span className="block font-black text-slate-500 uppercase text-[10px]">1º Secretário</span>
                    <span className="font-bold">{activeSession.sessionInfo.secretaryName}</span>
                  </div>
                </div>

                {/* I. Expediente */}
                <div className="space-y-3">
                  <h4 className="font-black text-sm uppercase tracking-wider text-slate-900 border-b border-slate-300 pb-1">
                    I – PEQUENO EXPEDIENTE (LEITURA E ENCAMINHAMENTO DE MATÉRIAS)
                  </h4>

                  {activeSession.pequenoExpedienteItems.length === 0 ? (
                    <p className="text-xs text-slate-500 italic">Não há matérias registradas para o Pequeno Expediente.</p>
                  ) : (
                    <div className="space-y-3">
                      {activeSession.pequenoExpedienteItems.map((item, idx) => (
                        <div key={item.id} className="text-xs space-y-1">
                          <div className="flex items-center justify-between gap-2">
                            <p className="font-black text-slate-900">
                              {idx + 1}. {item.number.toLowerCase().includes(item.type.toLowerCase().trim()) ? item.number : `${item.type.toUpperCase()} Nº ${item.number}`} – Autor: {item.author}
                            </p>
                            {item.status === 'lida' ? (
                              <span className="text-[10px] font-black uppercase text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded border border-emerald-300">
                                [LIDA NO EXPEDIENTE]
                              </span>
                            ) : item.status === 'retirada' ? (
                              <span className="text-[10px] font-black uppercase text-rose-800 bg-rose-100 px-2 py-0.5 rounded border border-rose-300">
                                [RETIRADA DE PAUTA]
                              </span>
                            ) : (
                              <span className="text-[10px] font-bold uppercase text-slate-500 bg-slate-100 px-2 py-0.5 rounded border border-slate-200">
                                [Aguardando Leitura]
                              </span>
                            )}
                          </div>
                          <p className="text-slate-800 leading-relaxed font-normal pl-4">
                            <strong>Ementa:</strong> {item.summary}
                          </p>
                          {item.status === 'retirada' && item.withdrawalReason && (
                            <p className="text-rose-800 font-semibold italic pl-4 text-[11px]">
                              Motivo da Retirada: {item.withdrawalReason}
                            </p>
                          )}
                          {item.destination && item.status !== 'retirada' && (
                            <p className="text-slate-600 italic pl-4 text-[11px]">
                              Despacho: {cleanPequenoExpedienteDestination(item.destination)}
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* II. Ordem do Dia */}
                <div className="space-y-3 pt-4">
                  <h4 className="font-black text-sm uppercase tracking-wider text-slate-900 border-b border-slate-300 pb-1">
                    II – ORDEM DO DIA (MATÉRIAS EM DISCUSSÃO E VOTAÇÃO)
                  </h4>

                  {activeSession.agendaItems.length === 0 ? (
                    <p className="text-xs text-slate-500 italic">Não há proposições incluídas na Ordem do Dia.</p>
                  ) : (
                    <div className="space-y-4">
                      {activeSession.agendaItems.map((item, idx) => (
                        <div key={item.id} className="text-xs space-y-1">
                          <p className="font-black text-slate-900">
                            ITEM {idx + 1}: {item.type.toUpperCase()} Nº {item.number}
                          </p>
                          <p className="text-slate-800 leading-relaxed font-normal pl-4">
                            <strong>Autoria:</strong> {item.author}
                          </p>
                          <p className="text-slate-800 leading-relaxed font-normal pl-4">
                            <strong>Ementa:</strong> {item.summary}
                          </p>
                          <p className="text-slate-600 font-semibold pl-4 text-[11px]">
                            Regime: {item.quorumRequired === 'maioria_qualificada_2_3' ? 'Maioria Qualificada (2/3)' : 'Maioria Simples'} • Tipo de Votação: {item.votingType}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Signatures Box */}
                <div className="pt-16 grid grid-cols-2 gap-8 text-center text-xs font-bold border-t border-slate-200 mt-12">
                  <div>
                    <div className="border-t border-slate-900 w-48 mx-auto mb-1"></div>
                    <p>{activeSession.sessionInfo.presidentName}</p>
                    <p className="text-[10px] text-slate-500 font-normal">Presidente da Câmara Municipal</p>
                  </div>

                  <div>
                    <div className="border-t border-slate-900 w-48 mx-auto mb-1"></div>
                    <p>{activeSession.sessionInfo.secretaryName}</p>
                    <p className="text-[10px] text-slate-500 font-normal">1º Secretário da Mesa Diretora</p>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Modal Importar de Processos Autuados e Protocolos */}
      {isImportModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/80 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-3xl w-full max-h-[90vh] flex flex-col shadow-2xl overflow-hidden border border-slate-200 animate-in fade-in zoom-in-95">
            <div className="bg-slate-900 text-white p-5 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2">
                <FolderPlus className="w-5 h-5 text-amber-400" />
                <div>
                  <h3 className="font-black text-sm">
                    Importar Matérias para {importTargetSection === 'expediente' ? 'o Pequeno Expediente' : 'a Ordem do Dia'}
                  </h3>
                  <p className="text-xs text-slate-300">Selecione processos autuados e protocolos cadastrados no sistema.</p>
                </div>
              </div>
              <button
                onClick={() => setIsImportModalOpen(false)}
                className="p-1.5 text-slate-400 hover:text-white rounded-lg transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Controls */}
            <div className="p-4 bg-slate-50 border-b border-slate-200 space-y-3 shrink-0">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="relative flex-1 min-w-[200px]">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                  <input
                    type="text"
                    placeholder="Pesquisar número, autor, ementa..."
                    value={importSearch}
                    onChange={(e) => setImportSearch(e.target.value)}
                    className="w-full bg-white border border-slate-300 rounded-xl pl-9 pr-3 py-1.5 text-xs text-slate-900 font-medium"
                  />
                </div>

                <div className="flex items-center gap-1.5 bg-white border border-slate-300 p-1 rounded-xl text-xs font-bold">
                  <button
                    type="button"
                    onClick={() => setImportFilterStatus('pronto_para_pauta')}
                    className={`px-3 py-1 rounded-lg transition-colors ${importFilterStatus === 'pronto_para_pauta' ? 'bg-emerald-700 text-white' : 'text-slate-600 hover:bg-slate-100'}`}
                  >
                    Prontos para Pauta
                  </button>
                  <button
                    type="button"
                    onClick={() => setImportFilterStatus('urgente')}
                    className={`px-3 py-1 rounded-lg transition-colors ${importFilterStatus === 'urgente' ? 'bg-amber-600 text-white' : 'text-slate-600 hover:bg-slate-100'}`}
                  >
                    Urgentes
                  </button>
                  <button
                    type="button"
                    onClick={() => setImportFilterStatus('todos')}
                    className={`px-3 py-1 rounded-lg transition-colors ${importFilterStatus === 'todos' ? 'bg-slate-800 text-white' : 'text-slate-600 hover:bg-slate-100'}`}
                  >
                    Todos
                  </button>
                </div>
              </div>
            </div>

            {/* Modal Body / Items Selection */}
            <div className="flex-1 overflow-y-auto p-5 space-y-3">
              <h4 className="text-xs font-black text-slate-500 uppercase tracking-wider">
                Processos Autuados Disponíveis ({filteredProcessesForImport.length})
              </h4>

              {filteredProcessesForImport.length === 0 ? (
                <p className="text-xs text-slate-500 italic py-4 text-center">Nenhum processo autuado encontrado com os filtros selecionados.</p>
              ) : (
                filteredProcessesForImport.map(proc => {
                  const isChecked = selectedProcessIds.includes(proc.id);
                  return (
                    <div
                      key={proc.id}
                      onClick={() => {
                        if (isChecked) {
                          setSelectedProcessIds(prev => prev.filter(i => i !== proc.id));
                        } else {
                          setSelectedProcessIds(prev => [...prev, proc.id]);
                        }
                      }}
                      className={`p-4 rounded-xl border transition-all cursor-pointer flex items-start gap-3 ${
                        isChecked
                          ? 'bg-emerald-50/80 border-emerald-400 ring-1 ring-emerald-400/50'
                          : 'bg-white border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={() => {}}
                        className="mt-1 rounded text-emerald-600 focus:ring-emerald-500"
                      />
                      <div className="flex-1 space-y-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="px-2 py-0.5 bg-slate-100 text-slate-800 text-[11px] font-extrabold rounded uppercase">
                            {proc.propositionType}
                          </span>
                          <span className="font-extrabold text-xs text-emerald-900 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-300 font-mono">
                            Proc. ({formatProcessNumberDisplay(proc.processNumber, proc)})
                          </span>
                          <span className="text-xs text-slate-500">
                            • Autor: <strong>{proc.author}</strong>
                          </span>
                        </div>
                        <p className="text-xs text-slate-800 font-medium line-clamp-2">
                          {proc.summary}
                        </p>
                      </div>
                    </div>
                  );
                })
              )}

              {/* Protocols Section */}
              {importFilterStatus !== 'pronto_para_pauta' && (
                <div className="pt-4 border-t border-slate-200 space-y-3">
                  <h4 className="text-xs font-black text-slate-500 uppercase tracking-wider">
                    Protocolos Gerais de Entrada ({filteredProtocolsForImport.length})
                  </h4>

                  {filteredProtocolsForImport.map(prot => {
                    const isChecked = selectedProcessIds.includes(prot.id);
                    return (
                      <div
                        key={prot.id}
                        onClick={() => {
                          if (isChecked) {
                            setSelectedProcessIds(prev => prev.filter(i => i !== prot.id));
                          } else {
                            setSelectedProcessIds(prev => [...prev, prot.id]);
                          }
                        }}
                        className={`p-4 rounded-xl border transition-all cursor-pointer flex items-start gap-3 ${
                          isChecked
                            ? 'bg-blue-50/80 border-blue-400 ring-1 ring-blue-400/50'
                            : 'bg-white border-slate-200 hover:border-slate-300'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => {}}
                          className="mt-1 rounded text-blue-600 focus:ring-blue-500"
                        />
                        <div className="flex-1 space-y-1 min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="px-2 py-0.5 bg-blue-100 text-blue-900 text-[11px] font-extrabold rounded uppercase">
                              {prot.documentType}
                            </span>
                            <span className="font-extrabold text-xs text-slate-900">
                              {prot.protocolNumber}
                            </span>
                            <span className="text-xs text-slate-500">
                              • Origem: <strong>{prot.originType} ({prot.authorName})</strong>
                            </span>
                          </div>
                          <p className="text-xs text-slate-800 font-medium line-clamp-2">
                            {prot.summary}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between shrink-0">
              <span className="text-xs font-bold text-slate-600">
                {selectedProcessIds.length} matérias selecionadas
              </span>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setIsImportModalOpen(false)}
                  className="px-4 py-2 bg-white border border-slate-300 text-slate-700 font-bold text-xs rounded-xl"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  onClick={handleExecuteImport}
                  disabled={selectedProcessIds.length === 0}
                  className="px-5 py-2 bg-emerald-700 hover:bg-emerald-800 disabled:opacity-50 text-white font-extrabold text-xs rounded-xl shadow-xs cursor-pointer"
                >
                  Confirmar Importação
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Painel Digital Overlay */}
      {isDigitalPanelOpen && (
        <PlenaryDigitalPanel
          session={activeSession}
          councillors={councillors}
          activeAgendaItemId={activeSession.agendaItems[0]?.id}
          speakerQueue={activeSession.speakerDrawResults}
          onClose={() => setIsDigitalPanelOpen(false)}
        />
      )}

      {/* Confirmation Modal for Session Deletion */}
      {sessionToDelete && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4 animate-in fade-in zoom-in-95 duration-150">
            <div className="w-12 h-12 rounded-2xl bg-red-100 text-red-600 flex items-center justify-center mx-auto">
              <AlertTriangle className="w-6 h-6" />
            </div>

            <div className="text-center space-y-2">
              <h3 className="font-black text-lg text-slate-900">
                Excluir Sessão Plenária?
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Você está prestes a excluir a <strong className="text-slate-900">{sessionToDelete.sessionInfo?.sessionNumber} Sessão {sessionToDelete.sessionInfo?.sessionType}</strong> de <strong>{sessionToDelete.sessionInfo?.date}</strong>.
              </p>
              <p className="text-[11px] text-red-600 bg-red-50 border border-red-200 p-2.5 rounded-xl font-bold">
                ⚠️ Esta ação removerá os dados regimentais, itens de pauta e registros associados a esta sessão.
              </p>
            </div>

            <div className="flex items-center gap-3 pt-2">
              <button
                type="button"
                disabled={isDeletingSession}
                onClick={() => setSessionToDelete(null)}
                className="flex-1 py-2.5 px-4 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl transition-colors cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                disabled={isDeletingSession}
                onClick={handleConfirmDeleteSession}
                className="flex-1 py-2.5 px-4 bg-red-600 hover:bg-red-700 text-white font-black text-xs rounded-xl transition-colors shadow-md cursor-pointer flex items-center justify-center gap-2"
              >
                {isDeletingSession ? (
                  <>
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    <span>Excluindo...</span>
                  </>
                ) : (
                  <>
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Confirmar Exclusão</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
