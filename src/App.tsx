import React, { useState, useEffect } from 'react';
import { Header, TabType } from './components/Header';
import { DashboardPanel } from './components/DashboardPanel';
import { AtaGenerator } from './components/AtaGenerator';
import { AtaEditor } from './components/AtaEditor';
import { CouncillorsManager } from './components/CouncillorsManager';
import { TemplateManager } from './components/TemplateManager';
import { AtaLibrary } from './components/AtaLibrary';
import { HelpSection } from './components/HelpSection';
import { DocumentProtocolManager } from './components/DocumentProtocolManager';
import { ProcessAutuacaoManager } from './components/ProcessAutuacaoManager';
import { StandingCommissionsManager } from './components/StandingCommissionsManager';
import { PlenarySessionManager } from './components/PlenarySessionManager';
import { SessionAgendaManager } from './components/SessionAgendaManager';
import { MobileCouncillorTerminal } from './components/MobileCouncillorTerminal';
import { OfficialAttendanceManager } from './components/OfficialAttendanceManager';
import { MesaDiretoraElectionManager } from './components/MesaDiretoraElectionManager';
import { VotingCubeManager } from './components/VotingCubeManager';

import { Councillor, AtaDraft, DocumentProtocol, LegislativeProcess, UserSessionProfile } from './types';
import { PlenarySession, INITIAL_PLENARY_SESSIONS } from './data/plenaryData';
import { ITAPURANGA_PROPOSICOES, ITAPURANGA_SESSIONS } from './data/itapurangaPautasData';
import { ITAPURANGA_GENERATED_ATAS } from './data/generatedAtasData';
import { ExcelImporterModal } from './components/ExcelImporterModal';
import { 
  DEFAULT_COUNCILLORS, 
  DEFAULT_TEMPLATE_MODEL, 
  DEFAULT_SESSION_INFO, 
  DEFAULT_SAMPLE_AGENDA,
  DEFAULT_SAMPLE_PROTOCOLS,
  DEFAULT_SAMPLE_PROCESSES
} from './data/defaults';
import { unifyAndDeduplicateCouncillors } from './utils/councillorUnification';
import { 
  subscribeCouncillors, 
  saveAllCouncillorsToFirestore, 
  subscribeProtocols, 
  saveProtocolToFirestore, 
  saveAllProtocolsToFirestore,
  subscribeProcesses, 
  saveProcessToFirestore, 
  saveAllProcessesToFirestore,
  subscribeAtaLibrary, 
  saveAtaToFirestore, 
  deleteAtaFromFirestore, 
  subscribeChamberSettings, 
  saveChamberSettingsToFirestore,
  subscribePlenarySessions,
  savePlenarySessionToFirestore
} from './lib/firestoreSync';
import { regularizeBatchSequencesAndProcesses } from './utils/legislativeNumbering';
import { doc, deleteDoc } from 'firebase/firestore';
import { db } from './lib/firebase';
import { buildSessionDataForGenerator, SessionDataToGenerateAta } from './utils/sessionToGenerator';
import { sanitizePlenarySession, sanitizePlenarySessions } from './utils/sanitizeAgenda';
import { LOCAL_STORAGE_KEY, SYSTEM_LOGO_UPDATED_EVENT } from './utils/systemLogo';
import { safeStorage } from './utils/safeStorage';

export default function App() {
  // Check if opened as standalone mobile terminal (e.g. on councillor's phone or ?app=vereador)
  const isStandaloneQuery = typeof window !== 'undefined' && (
    new URLSearchParams(window.location.search).get('app') === 'vereador' ||
    new URLSearchParams(window.location.search).get('terminal') === '1' ||
    new URLSearchParams(window.location.search).get('view') === 'mobile'
  );

  const [activeTab, setActiveTab] = useState<TabType>(() => {
    return isStandaloneQuery ? 'mobile_terminal' : 'dashboard';
  });
  const [selectedPlenarySessionId, setSelectedPlenarySessionId] = useState<string | undefined>(undefined);
  const [isImporterOpen, setIsImporterOpen] = useState(false);
  const [isStandaloneMode, setIsStandaloneMode] = useState(isStandaloneQuery);

  // User Profile State (Councillor Login vs Admin)
  const [currentUser, setCurrentUser] = useState<UserSessionProfile>(() => {
    try {
      const saved = safeStorage.getItem('redactor_current_user');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && typeof parsed === 'object' && typeof parsed.name === 'string') {
          if (!parsed.name.includes('Alexandre Neto')) {
            return parsed;
          }
        }
      }
    } catch (e) {
      console.warn('Error reading currentUser from localStorage:', e);
    }
    return {
      id: 'admin_mesa',
      name: 'Mesa Diretora / Secretaria (Admin)',
      role: 'admin'
    };
  });

  // Active Plenary Session for realtime presence tracking
  const [activePlenarySession, setActivePlenarySession] = useState<PlenarySession>(() => {
    return sanitizePlenarySession(INITIAL_PLENARY_SESSIONS[0]);
  });

  useEffect(() => {
    const unsub = subscribePlenarySessions((sessionsList) => {
      if (sessionsList && sessionsList.length > 0) {
        const sess = sessionsList.find(s => s.id === selectedPlenarySessionId) || sessionsList[0];
        // Ensure attendance is unified
        const unifiedAttendance = unifyAndDeduplicateCouncillors(sess.councillorsAttendance || DEFAULT_COUNCILLORS);
        setActivePlenarySession(sanitizePlenarySession({
          ...sess,
          councillorsAttendance: unifiedAttendance
        }));
      }
    });
    return () => unsub();
  }, [selectedPlenarySessionId]);

  const isCurrentPresenceRegistered = Boolean(
    currentUser?.role === 'councillor' &&
    currentUser?.councillorId &&
    Array.isArray(activePlenarySession?.councillorsAttendance) &&
    activePlenarySession.councillorsAttendance.some(
      c => c?.id === currentUser.councillorId && c?.status === 'presente'
    )
  );

  const handleRegisterPresence = (councillorId: string) => {
    if (!activePlenarySession) return;
    const updatedAttendance = activePlenarySession.councillorsAttendance.map(c =>
      c.id === councillorId ? { ...c, status: 'presente' as const } : c
    );
    const updatedSession: PlenarySession = {
      ...activePlenarySession,
      councillorsAttendance: updatedAttendance,
      updatedAt: new Date().toISOString()
    };
    savePlenarySessionToFirestore(updatedSession);
  };

  const handleCastMobileVote = (
    agendaItemId: string, 
    councillorId: string, 
    councillorName: string, 
    vote: 'sim' | 'nao' | 'abstencao',
    authMethod: 'pin' | 'biometria' | 'painel'
  ) => {
    if (!activePlenarySession) return;
    
    const updatedAgenda = activePlenarySession.agendaItems.map(item => {
      if (item.id !== agendaItemId) return item;

      const currentVotes = item.individualVotes || [];
      const updatedIndividual = [
        ...currentVotes.filter(v => v.councillorId !== councillorId),
        { 
          councillorId, 
          councillorName, 
          vote,
          votedAt: new Date().toISOString(),
          authMethod,
          receiptHash: 'ITAP-' + Math.random().toString(36).substring(2, 9).toUpperCase()
        }
      ];

      const simVotes = updatedIndividual.filter(v => v.vote === 'sim').map(v => v.councillorName);
      const naoVotes = updatedIndividual.filter(v => v.vote === 'nao').map(v => v.councillorName);
      const abstentionVotes = updatedIndividual.filter(v => v.vote === 'abstencao').map(v => v.councillorName);

      let autoResult = item.result;
      const totalSim = simVotes.length;
      const totalNao = naoVotes.length;

      if (totalSim > 0 || totalNao > 0) {
        if (item.quorumRequired === 'maioria_qualificada_2_3') {
          const requiredTwoThirds = Math.ceil((councillors.length * 2) / 3);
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
        result: autoResult
      };
    });

    const updatedSession: PlenarySession = {
      ...activePlenarySession,
      agendaItems: updatedAgenda,
      updatedAt: new Date().toISOString()
    };
    setActivePlenarySession(updatedSession);
    savePlenarySessionToFirestore(updatedSession);
  };

  const handleRequestSpeech = (
    councillorId: string, 
    councillorName: string, 
    type: 'discussao' | 'aparte' | 'pela_ordem' | 'explicacao_pessoal'
  ) => {
    if (!activePlenarySession) return;
    const existingRequests = activePlenarySession.speechRequests || [];
    const newReq = {
      id: `speech_${Date.now()}`,
      councillorId,
      councillorName,
      type,
      requestedAt: new Date().toLocaleTimeString('pt-BR'),
      status: 'aguardando' as const
    };
    const updatedSession: PlenarySession = {
      ...activePlenarySession,
      speechRequests: [...existingRequests, newReq],
      updatedAt: new Date().toISOString()
    };
    savePlenarySessionToFirestore(updatedSession);
  };
  
  // Roster of councillors
  const [councillors, setCouncillors] = useState<Councillor[]>(() => {
    try {
      const saved = localStorage.getItem('redactor_councillors');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return unifyAndDeduplicateCouncillors(parsed);
        }
      }
    } catch (e) {
      console.warn('Error reading councillors from localStorage:', e);
    }
    return DEFAULT_COUNCILLORS;
  });

  // Reference Template Model
  const [referenceTemplate, setReferenceTemplate] = useState<string>(() => {
    try {
      const saved = localStorage.getItem('redactor_template');
      if (typeof saved === 'string' && saved.length > 0) return saved;
    } catch (e) {}
    return DEFAULT_TEMPLATE_MODEL;
  });

  // Current active Ata draft
  const [currentDraft, setCurrentDraft] = useState<AtaDraft | null>(null);

  // Document Protocols
  const [protocols, setProtocols] = useState<DocumentProtocol[]>(() => {
    try {
      const saved = localStorage.getItem('redactor_protocols');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          if (!parsed.some(p => p && p.id && String(p.id).startsWith('prot_itap_') && p.pdfUrl)) {
            return DEFAULT_SAMPLE_PROTOCOLS;
          }
          return parsed;
        }
      }
    } catch (e) {
      console.warn('Error reading protocols from localStorage:', e);
    }
    return DEFAULT_SAMPLE_PROTOCOLS;
  });

  // Legislative & Administrative Processes
  const [processes, setProcesses] = useState<LegislativeProcess[]>(() => {
    try {
      const saved = localStorage.getItem('redactor_processes');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length >= 50 && parsed.some(p => p && (p.presentationDate || p.votingDate))) {
          return parsed;
        }
      }
    } catch (e) {
      console.warn('Error reading processes from localStorage:', e);
    }
    return ITAPURANGA_PROPOSICOES;
  });

  const [selectedProtocolForAutuacao, setSelectedProtocolForAutuacao] = useState<DocumentProtocol | null>(null);

  // Library of saved Atas (Pre-populated with all 260 official Atas of Itapuranga)
  const [library, setLibrary] = useState<AtaDraft[]>(() => {
    try {
      const saved = localStorage.getItem('redactor_library');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length >= 200) return parsed;
        const map = new Map<string, AtaDraft>();
        ITAPURANGA_GENERATED_ATAS.forEach(a => map.set(a.id, a));
        if (Array.isArray(parsed)) {
          parsed.forEach(a => {
            if (a && a.id) map.set(a.id, a);
          });
        }
        return Array.from(map.values());
      }
    } catch (e) {
      console.warn('Error reading library from localStorage:', e);
    }
    return ITAPURANGA_GENERATED_ATAS;
  });

  // Synchronize state with Firestore real-time listeners and localStorage fallback
  useEffect(() => {
    const unsub = subscribeCouncillors((data) => setCouncillors(data), DEFAULT_COUNCILLORS);
    return () => unsub();
  }, []);

  useEffect(() => {
    const unsub = subscribeProtocols((data) => setProtocols(data), DEFAULT_SAMPLE_PROTOCOLS);
    return () => unsub();
  }, []);

  useEffect(() => {
    const unsub = subscribeProcesses((data) => setProcesses(data), DEFAULT_SAMPLE_PROCESSES);
    return () => unsub();
  }, []);

  useEffect(() => {
    const unsub = subscribeAtaLibrary((data) => {
      if (data && data.length > 0) {
        setLibrary(data);
      }
    });
    return () => unsub();
  }, []);

  useEffect(() => {
    const unsub = subscribeChamberSettings((s) => {
      if (s.referenceTemplate) setReferenceTemplate(s.referenceTemplate);
      if (s.systemLogo !== undefined) {
        if (s.systemLogo) {
          safeStorage.setItem(LOCAL_STORAGE_KEY, s.systemLogo);
        } else {
          safeStorage.removeItem(LOCAL_STORAGE_KEY);
        }
        window.dispatchEvent(new CustomEvent(SYSTEM_LOGO_UPDATED_EVENT));
      }
    });
    return () => unsub();
  }, []);

  // Catalog of plenary sessions for global reference and linking
  const [allSessions, setAllSessions] = useState<PlenarySession[]>(() => {
    try {
      const saved = safeStorage.getItem('redactor_plenary_sessions');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return sanitizePlenarySessions(parsed);
      }
    } catch (e) {
      console.warn('Error reading plenary sessions from storage:', e);
    }
    return sanitizePlenarySessions(INITIAL_PLENARY_SESSIONS);
  });

  useEffect(() => {
    const unsub = subscribePlenarySessions((cloudSessions) => {
      if (cloudSessions && cloudSessions.length > 0) {
        setAllSessions(sanitizePlenarySessions(cloudSessions));
      }
    });
    return () => unsub();
  }, []);

  // Session data prepared for the Ata Generator
  const [sessionForGenerator, setSessionForGenerator] = useState<SessionDataToGenerateAta | null>(null);

  const handleSendSessionToGenerator = (session: PlenarySession) => {
    const prepared = buildSessionDataForGenerator(session);
    setSessionForGenerator(prepared);
    setActiveTab('generator');
  };

  // Save changes to safeStorage & Firestore
  useEffect(() => {
    safeStorage.setItem('redactor_councillors', JSON.stringify(councillors));
  }, [councillors]);

  useEffect(() => {
    safeStorage.setItem('redactor_template', referenceTemplate);
  }, [referenceTemplate]);

  useEffect(() => {
    safeStorage.setItem('redactor_library', JSON.stringify(library));
  }, [library]);

  useEffect(() => {
    safeStorage.setItem('redactor_protocols', JSON.stringify(protocols));
  }, [protocols]);

  useEffect(() => {
    safeStorage.setItem('redactor_processes', JSON.stringify(processes));
  }, [processes]);

  // Protocol Handlers
  const handleAddProtocol = (newProtocol: DocumentProtocol) => {
    setProtocols([newProtocol, ...protocols]);
    saveProtocolToFirestore(newProtocol);
  };

  const handleDeleteProtocol = async (id: string) => {
    setProtocols(protocols.filter(p => p.id !== id));
    try {
      await deleteDoc(doc(db, 'protocols', id));
    } catch (e) {
      console.error('Error deleting protocol in Firestore:', e);
    }
  };

  const handleAutuarProtocolFromList = (protocol: DocumentProtocol) => {
    setSelectedProtocolForAutuacao(protocol);
    setActiveTab('process');
  };

  // Process Handlers
  const handleAddProcess = (newProcess: LegislativeProcess) => {
    setProcesses([newProcess, ...processes]);
    saveProcessToFirestore(newProcess);

    // Update status of linked protocol if exists
    if (newProcess.protocolId) {
      const updatedProtocols = protocols.map(p => {
        if (p.id === newProcess.protocolId) {
          const updated = {
            ...p,
            status: 'autuado' as const,
            processId: newProcess.id,
            processNumber: newProcess.processNumber
          };
          saveProtocolToFirestore(updated);
          return updated;
        }
        return p;
      });
      setProtocols(updatedProtocols);
    }
  };

  const handleUpdateProcess = (updatedProcess: LegislativeProcess) => {
    setProcesses(processes.map(p => p.id === updatedProcess.id ? updatedProcess : p));
    saveProcessToFirestore(updatedProcess);
  };

  const handleDeleteProcess = async (id: string) => {
    setProcesses(processes.filter(p => p.id !== id));
    try {
      await deleteDoc(doc(db, 'processes', id));
    } catch (e) {
      console.error('Error deleting process in Firestore:', e);
    }
  };

  const handleImportProcessToAta = (process: LegislativeProcess) => {
    setActiveTab('generator');
  };

  // Import Excel Data Handler
  const handleImportData = (
    importedProtocols: DocumentProtocol[],
    importedProcesses: LegislativeProcess[],
    clearExisting: boolean
  ) => {
    let nextProtocols: DocumentProtocol[];
    let nextProcesses: LegislativeProcess[];

    if (clearExisting) {
      nextProtocols = importedProtocols;
      nextProcesses = importedProcesses;
    } else {
      nextProtocols = [...importedProtocols, ...protocols];
      nextProcesses = [...importedProcesses, ...processes];
    }

    setProtocols(nextProtocols);
    setProcesses(nextProcesses);
    saveAllProtocolsToFirestore(nextProtocols);
    saveAllProcessesToFirestore(nextProcesses);
  };

  // Regularize batch sequences and autuações handler
  const handleRegularizeProcessesAndProtocols = () => {
    const { regularizedProcesses, regularizedProtocols, summaryChanges } = regularizeBatchSequencesAndProcesses(processes, protocols);
    setProcesses(regularizedProcesses);
    setProtocols(regularizedProtocols);
    saveAllProcessesToFirestore(regularizedProcesses);
    saveAllProtocolsToFirestore(regularizedProtocols);
    return { regularizedProcesses, regularizedProtocols, totalModified: summaryChanges.modifiedProcessesCount };
  };

  // Clear Fictitious / Sample Data Handler
  const handleClearFictitiousData = async () => {
    if (window.confirm("Deseja realmente apagar todas as matérias e processos de exemplo fictícios?")) {
      const protocolIds = protocols.map(p => p.id);
      const processIds = processes.map(pr => pr.id);
      setProtocols([]);
      setProcesses([]);
      for (const id of protocolIds) {
        deleteDoc(doc(db, 'protocols', id)).catch(() => {});
      }
      for (const id of processIds) {
        deleteDoc(doc(db, 'processes', id)).catch(() => {});
      }
    }
  };

  // Handle generation output from generator
  const handleGenerateSuccess = (resultData: any) => {
    const newDraft: AtaDraft = {
      id: `ata_${Date.now()}`,
      sessionInfo: resultData.sessionInfo,
      councillors: resultData.councillors,
      pequenoExpedienteItems: resultData.pequenoExpedienteItems,
      agendaItems: resultData.agendaItems,
      speeches: resultData.speeches,
      fullAtaText: resultData.fullAtaText,
      templateModelUsed: resultData.templateModelUsed,
      status: 'em_revisao',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      auditNotes: resultData.auditNotes,
      youtubeUrl: resultData.youtubeUrl,
    };

    setCurrentDraft(newDraft);
    setActiveTab('editor');
  };

  // Handle saving draft to library
  const handleSaveToLibrary = (approvedDraft: AtaDraft) => {
    const existingIdx = library.findIndex((item) => item.id === approvedDraft.id);
    let updatedLib: AtaDraft[];
    if (existingIdx >= 0) {
      updatedLib = [...library];
      updatedLib[existingIdx] = approvedDraft;
    } else {
      updatedLib = [approvedDraft, ...library];
    }
    setLibrary(updatedLib);
    setCurrentDraft(approvedDraft);
    saveAtaToFirestore(approvedDraft);
  };

  const handleDeleteAta = (id: string) => {
    const updated = library.filter((item) => item.id !== id);
    setLibrary(updated);
    deleteAtaFromFirestore(id);
    if (currentDraft && currentDraft.id === id) {
      setCurrentDraft(null);
    }
  };

  const chamberName = councillors[0] ? DEFAULT_SESSION_INFO.chamberName : 'Câmara Municipal';

  // If accessed directly as a standalone mobile app on phone (?app=vereador)
  if (isStandaloneMode) {
    return (
      <MobileCouncillorTerminal
        session={activePlenarySession}
        councillors={councillors}
        currentUser={currentUser}
        setCurrentUser={setCurrentUser}
        processes={processes}
        onCastVote={handleCastMobileVote}
        onRegisterPresence={handleRegisterPresence}
        onRequestSpeech={handleRequestSpeech}
        onOpenPdfModal={(url, title) => {
          window.open(url || 'https://sapl.itapuranga.go.leg.br', '_blank');
        }}
        isStandalone={true}
        onExitStandalone={() => {
          setIsStandaloneMode(false);
          setActiveTab('dashboard');
        }}
      />
    );
  }

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-900 flex flex-col font-sans selection:bg-blue-600 selection:text-white">
      {/* Header Bar */}
      <Header
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        chamberName={chamberName}
        hasDraft={currentDraft !== null}
        councillors={councillors}
        currentUser={currentUser}
        setCurrentUser={setCurrentUser}
        onOpenImporter={() => setIsImporterOpen(true)}
        onRegisterPresence={handleRegisterPresence}
        isCurrentPresenceRegistered={isCurrentPresenceRegistered}
      />

      {/* Main Container */}
      <main className="flex-1 pb-16">
        {activeTab === 'dashboard' && (
          <DashboardPanel
            onNavigate={(tab) => setActiveTab(tab)}
            protocols={protocols}
            processes={processes}
            library={library}
            councillors={councillors}
            chamberName={chamberName}
            onOpenImporter={() => setIsImporterOpen(true)}
          />
        )}

        {activeTab === 'generator' && (
          <AtaGenerator
            councillors={councillors}
            onGenerateSuccess={handleGenerateSuccess}
            referenceTemplate={referenceTemplate}
            processes={processes}
            protocols={protocols}
            onOpenImporter={() => setIsImporterOpen(true)}
            initialSessionData={sessionForGenerator}
            availableSessions={allSessions}
            onSelectSessionToLoad={(sess) => {
              handleSendSessionToGenerator(sess);
            }}
            onClearInitialSessionData={() => setSessionForGenerator(null)}
          />
        )}

        {activeTab === 'editor' && (
          <AtaEditor
            draft={currentDraft || (library[0] ?? null)}
            onUpdateDraft={(updatedText) => {
              if (currentDraft) {
                setCurrentDraft({ ...currentDraft, fullAtaText: updatedText });
              }
            }}
            onSaveToLibrary={handleSaveToLibrary}
          />
        )}

        {activeTab === 'protocol' && (
          <DocumentProtocolManager
            protocols={protocols}
            processes={processes}
            onAddProtocol={handleAddProtocol}
            onDeleteProtocol={handleDeleteProtocol}
            onAutuarProtocol={handleAutuarProtocolFromList}
            councillors={councillors}
            chamberName={chamberName}
            onOpenImporter={() => setIsImporterOpen(true)}
            onClearFictitiousData={handleClearFictitiousData}
          />
        )}

        {activeTab === 'process' && (
          <ProcessAutuacaoManager
            processes={processes}
            protocols={protocols}
            councillors={councillors}
            onAddProcess={handleAddProcess}
            onUpdateProcess={handleUpdateProcess}
            onDeleteProcess={handleDeleteProcess}
            selectedProtocolForAutuacao={selectedProtocolForAutuacao}
            onClearSelectedProtocol={() => setSelectedProtocolForAutuacao(null)}
            chamberName={chamberName}
            onImportProcessToAta={handleImportProcessToAta}
            onOpenImporter={() => setIsImporterOpen(true)}
            onClearFictitiousData={handleClearFictitiousData}
            onNavigate={(tab) => setActiveTab(tab)}
            onRegularizeProcesses={handleRegularizeProcessesAndProtocols}
          />
        )}

        {activeTab === 'commissions' && (
          <StandingCommissionsManager
            councillors={councillors}
            processes={processes}
            chamberName={chamberName}
            onUpdateProcess={(processId, updatedFields) => {
              const proc = processes.find(p => p.id === processId);
              if (proc) {
                handleUpdateProcess({ ...proc, ...updatedFields });
              }
            }}
            onNavigate={(tab) => setActiveTab(tab)}
          />
        )}

        {activeTab === 'pauta' && (
          <SessionAgendaManager
            councillors={councillors}
            processes={processes}
            protocols={protocols}
            chamberName={chamberName}
            onSendPautaToPlenary={(sess) => {
              setActivePlenarySession(sess);
              setActiveTab('plenary');
            }}
            onSendPautaToGenerator={(sessionData) => {
              handleSendSessionToGenerator(sessionData);
            }}
            onViewAtaForSession={(sess) => {
              const matchedAta = library.find(
                a => a.id === `ata_itap_${sess.id}` || 
                     (a.sessionInfo.sessionNumber === sess.sessionInfo.sessionNumber && a.sessionInfo.date === sess.sessionInfo.date)
              ) || ITAPURANGA_GENERATED_ATAS.find(
                a => a.id === `ata_itap_${sess.id}` || 
                     (a.sessionInfo.sessionNumber === sess.sessionInfo.sessionNumber && a.sessionInfo.date === sess.sessionInfo.date)
              );
              if (matchedAta) {
                setCurrentDraft(matchedAta);
                setActiveTab('editor');
              }
            }}
            onNavigate={(tab) => setActiveTab(tab)}
          />
        )}

        {activeTab === 'plenary' && (
          <PlenarySessionManager
            councillors={councillors}
            processes={processes}
            protocols={protocols}
            onSaveAtaToLibrary={handleSaveToLibrary}
            onNavigateToEditor={(draft) => {
              setCurrentDraft(draft);
              setActiveTab('editor');
            }}
            onSendToGenerator={(sess) => {
              handleSendSessionToGenerator(sess);
            }}
            chamberName={chamberName}
            currentUser={currentUser}
            onRegisterPresence={handleRegisterPresence}
            onNavigate={(tab) => setActiveTab(tab)}
            initialSessionId={selectedPlenarySessionId}
            onActiveSessionChange={(sess) => {
              setActivePlenarySession(sess);
              setSelectedPlenarySessionId(sess.id);
            }}
          />
        )}

        {activeTab === 'voting_cube' && (
          <VotingCubeManager
            sessions={allSessions}
            councillors={councillors}
            chamberName={chamberName}
            onOpenSessionPlenary={(sessionId) => {
              setSelectedPlenarySessionId(sessionId);
              setActiveTab('plenary');
            }}
          />
        )}

        {activeTab === 'mobile_terminal' && (
          <MobileCouncillorTerminal
            session={activePlenarySession}
            councillors={councillors}
            currentUser={currentUser}
            setCurrentUser={setCurrentUser}
            processes={processes}
            onCastVote={handleCastMobileVote}
            onRegisterPresence={handleRegisterPresence}
            onRequestSpeech={handleRequestSpeech}
            onOpenPdfModal={(url, title) => {
              window.open(url || 'https://sapl.itapuranga.go.leg.br', '_blank');
            }}
            onEnterStandalone={() => setIsStandaloneMode(true)}
          />
        )}


        {activeTab === 'attendance' && (
          <OfficialAttendanceManager
            onNavigateToPlenary={(sessionId) => {
              if (sessionId) {
                setSelectedPlenarySessionId(sessionId);
              }
              setActiveTab('plenary');
            }}
            onNavigateToGenerator={(sessionId) => {
              if (sessionId) {
                const target = INITIAL_PLENARY_SESSIONS.find(s => s.id === sessionId);
                if (target) {
                  handleSendSessionToGenerator(target);
                  return;
                }
              }
              setActiveTab('generator');
            }}
          />
        )}

        {activeTab === 'mesa_election' && (
          <MesaDiretoraElectionManager
            councillors={councillors}
            chamberName={chamberName}
            sessionContextDate={activePlenarySession?.sessionInfo?.date || '15/02/2026'}
            initialAttendanceStatus={activePlenarySession?.councillorsAttendance?.map(a => ({
              councillorId: a.id,
              status: a.status
            }))}
            onIntegrateWithAta={(summaryText) => {
              // Notificar e registrar
            }}
            onNavigateToPlenary={() => setActiveTab('plenary')}
          />
        )}

        {activeTab === 'councillors' && (
          <CouncillorsManager
            councillors={councillors}
            onUpdateCouncillors={(updated) => {
              setCouncillors(updated);
              saveAllCouncillorsToFirestore(updated);
            }}
          />
        )}

        {activeTab === 'template' && (
          <TemplateManager
            referenceTemplate={referenceTemplate}
            onUpdateTemplate={(updated) => {
              setReferenceTemplate(updated);
              saveChamberSettingsToFirestore({ referenceTemplate: updated });
            }}
          />
        )}

        {activeTab === 'library' && (
          <AtaLibrary
            library={library}
            onSelectAta={(selected) => {
              setCurrentDraft(selected);
              setActiveTab('editor');
            }}
            onDeleteAta={handleDeleteAta}
          />
        )}

        {activeTab === 'help' && <HelpSection />}
      </main>

      {/* Excel & CSV Importer Modal */}
      <ExcelImporterModal
        isOpen={isImporterOpen}
        onClose={() => setIsImporterOpen(false)}
        onImportData={handleImportData}
        chamberName={chamberName}
      />

      {/* Footer Bar */}
      <footer className="h-9 bg-slate-100 border-t border-slate-200 px-6 flex flex-col sm:flex-row items-center justify-between text-[10px] text-slate-500 font-medium">
        <span>
          Sistema de Gestão Legislativa, Protocolo, Autuação e Redação de Atas com IA Gemini
        </span>
        <span className="text-[10px] text-slate-500 font-mono uppercase">
          {chamberName} • EM CONFORMIDADE COM O REGIMENTO INTERNO
        </span>
      </footer>
    </div>
  );
}
