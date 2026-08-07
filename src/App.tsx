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

import { Councillor, AtaDraft, DocumentProtocol, LegislativeProcess } from './types';
import { ExcelImporterModal } from './components/ExcelImporterModal';
import { 
  DEFAULT_COUNCILLORS, 
  DEFAULT_TEMPLATE_MODEL, 
  DEFAULT_SESSION_INFO, 
  DEFAULT_SAMPLE_AGENDA,
  DEFAULT_SAMPLE_PROTOCOLS,
  DEFAULT_SAMPLE_PROCESSES
} from './data/defaults';

export default function App() {
  const [activeTab, setActiveTab] = useState<TabType>('dashboard');
  const [isImporterOpen, setIsImporterOpen] = useState(false);
  
  // Roster of councillors
  const [councillors, setCouncillors] = useState<Councillor[]>(() => {
    const saved = localStorage.getItem('redactor_councillors');
    return saved ? JSON.parse(saved) : DEFAULT_COUNCILLORS;
  });

  // Reference Template Model
  const [referenceTemplate, setReferenceTemplate] = useState<string>(() => {
    const saved = localStorage.getItem('redactor_template');
    return saved || DEFAULT_TEMPLATE_MODEL;
  });

  // Current active Ata draft
  const [currentDraft, setCurrentDraft] = useState<AtaDraft | null>(null);

  // Document Protocols
  const [protocols, setProtocols] = useState<DocumentProtocol[]>(() => {
    const saved = localStorage.getItem('redactor_protocols');
    return saved ? JSON.parse(saved) : DEFAULT_SAMPLE_PROTOCOLS;
  });

  // Legislative & Administrative Processes
  const [processes, setProcesses] = useState<LegislativeProcess[]>(() => {
    const saved = localStorage.getItem('redactor_processes');
    return saved ? JSON.parse(saved) : DEFAULT_SAMPLE_PROCESSES;
  });

  const [selectedProtocolForAutuacao, setSelectedProtocolForAutuacao] = useState<DocumentProtocol | null>(null);

  // Library of saved Atas
  const [library, setLibrary] = useState<AtaDraft[]>(() => {
    const saved = localStorage.getItem('redactor_library');
    if (saved) return JSON.parse(saved);
    
    // Pre-populate with a sample approved Ata for instant previewing
    const initialSample: AtaDraft = {
      id: 'sample_ata_14',
      sessionInfo: DEFAULT_SESSION_INFO,
      councillors: DEFAULT_COUNCILLORS,
      agendaItems: DEFAULT_SAMPLE_AGENDA,
      speeches: [],
      fullAtaText: `ATA DA DÉCIMA QUARTA SESSÃO ORDINÁRIA DA DÉCIMA NONA LEGISLATURA DA CÂMARA MUNICIPAL DE ITAPURANGA, REALIZADA EM 07 DE AGOSTO DE 2026.

Aos sete dias do mês de agosto do ano de dois mil e vinte e seis, às dezenove horas, no Plenário da Câmara Municipal de Itapuranga, localizado no Plenário Ulisses Guimarães, sob a Presidência do Vereador Antônio Carlos de Oliveira e secretariada pelo Vereador Roberto Ribeiro da Silva, reuniu-se ordinariamente o Poder Legislativo Municipal.

EXPEDIENTE E VERIFICAÇÃO DE QUÓRUM:
Registrou-se a presença dos seguintes Senhores Vereadores: Antônio Carlos de Oliveira, Maria Lúcia Fernandes Guimarães, Roberto Ribeiro da Silva, Cláudio José dos Santos, Alexandre Pereira Neto, Aparecida das Graças Souza, Francisco de Assis Lima, Gerson Martins Barbosa, José Eduardo Rodrigues e Luciano Ramos de Almeida. Verificado o quórum regimental com a presença de dez parlamentares, o Senhor Presidente declarou aberta a sessão com a seguinte invocação: "Sob a proteção de Deus e em nome do povo de Itapuranga, declaramos abertos os nossos trabalhos". Registrou-se a ausência justificada do Vereador Waldir Pereira de Castro por razões de saúde.

LEITURA E APRECIAÇÃO DA ATA ANTERIOR:
Colocada em discussão e votação a Ata da Décima Terceira Sessão Ordinária, a mesma foi APROVADA por unanimidade dos presentes, sem restrições.

ORDEM DO DIA:
Passou-se à apreciação das matérias constantes da Pauta da Ordem do Dia:

1. PROJETO DE LEI Nº 018/2026 – Autoria: Poder Executivo Municipal. Ementa: Dispõe sobre a abertura de crédito adicional suplementar no orçamento vigente para reformas das Escolas Municipais e aquisição de transporte escolar. Em discussão e votação em regime de urgência especial. Resultado: APROVADO por unanimidade dos presentes.

2. REQUERIMENTO Nº 042/2026 – Autoria: Vereador Beto Ribeiro. Ementa: Solicita ao Secretário Municipal de Obras a operação tapa-buracos e recapeamento asfáltico na Avenida Bernardo Sayão, Bairro Alto da Boa Vista. Resultado: APROVADO por unanimidade dos presentes.

3. MOÇÃO Nº 009/2026 – Autoria: Vereadora Professora Lucinha. Ementa: Moção de Aplausos e Congratulações aos profissionais da Saúde do Hospital Municipal pelos relevantes serviços prestados à comunidade itapuranguense. Resultado: APROVADA por unanimidade dos presentes.

GRANDE EXPEDIENTE E EXPLICAÇÕES PESSOAIS:
Franqueada a palavra aos Senhores Vereadores inscritos:

- O Vereador Alexandre Neto usou da palavra para parabenizar a aprovação do Projeto de Lei nº 018/2026, ressaltando a relevância dos recursos para o início do ano letivo. Em seguida, requereu à Secretaria de Obras atenção especial para a iluminação pública no setor rural.

- A Vereadora Professora Lucinha usou da palavra para agradecer a todos os parlamentares pela aprovação unânime da Moção de Aplausos aos profissionais de saúde. Na oportunidade, cobrou reforço nos programas de assistência social às famílias vulneráveis do município.

- O Vereador Zé Eduardo usou da palavra para parabenizar a Mesa Diretora pela condução célere dos trabalhos plenários. Abordou a necessidade de patrolamento das estradas vicinais para o escoamento agrícola e fez um apelo público referente às interrupções de energia na região.

ENCERRAMENTO:
Nada mais havendo a tratar, o Senhor Presidente agradeceu a presença de todos e declarou encerrada a presente Sessão às vinte e uma horas e quinze minutos, determinando a lavratura da presente Ata que, após lida e approveda, será assinada pela Mesa Diretora.

Plenário da Câmara Municipal de Itapuranga, em 07 de agosto de 2026.`,
      templateModelUsed: DEFAULT_TEMPLATE_MODEL,
      status: 'aprovada',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      auditNotes: ['Ata aprovada sem emendas.'],
    };
    return [initialSample];
  });

  // Save changes to localStorage
  useEffect(() => {
    localStorage.setItem('redactor_councillors', JSON.stringify(councillors));
  }, [councillors]);

  useEffect(() => {
    localStorage.setItem('redactor_template', referenceTemplate);
  }, [referenceTemplate]);

  useEffect(() => {
    localStorage.setItem('redactor_library', JSON.stringify(library));
  }, [library]);

  useEffect(() => {
    localStorage.setItem('redactor_protocols', JSON.stringify(protocols));
  }, [protocols]);

  useEffect(() => {
    localStorage.setItem('redactor_processes', JSON.stringify(processes));
  }, [processes]);

  // Protocol Handlers
  const handleAddProtocol = (newProtocol: DocumentProtocol) => {
    setProtocols([newProtocol, ...protocols]);
  };

  const handleDeleteProtocol = (id: string) => {
    setProtocols(protocols.filter(p => p.id !== id));
  };

  const handleAutuarProtocolFromList = (protocol: DocumentProtocol) => {
    setSelectedProtocolForAutuacao(protocol);
    setActiveTab('process');
  };

  // Process Handlers
  const handleAddProcess = (newProcess: LegislativeProcess) => {
    setProcesses([newProcess, ...processes]);

    // Update status of linked protocol if exists
    if (newProcess.protocolId) {
      setProtocols(protocols.map(p => {
        if (p.id === newProcess.protocolId) {
          return {
            ...p,
            status: 'autuado',
            processId: newProcess.id,
            processNumber: newProcess.processNumber
          };
        }
        return p;
      }));
    }
  };

  const handleUpdateProcess = (updatedProcess: LegislativeProcess) => {
    setProcesses(processes.map(p => p.id === updatedProcess.id ? updatedProcess : p));
  };

  const handleDeleteProcess = (id: string) => {
    setProcesses(processes.filter(p => p.id !== id));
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
    if (clearExisting) {
      setProtocols(importedProtocols);
      setProcesses(importedProcesses);
    } else {
      setProtocols([...importedProtocols, ...protocols]);
      setProcesses([...importedProcesses, ...processes]);
    }
  };

  // Clear Fictitious / Sample Data Handler
  const handleClearFictitiousData = () => {
    if (window.confirm("Deseja realmente apagar todas as matérias e processos de exemplo fictícios?")) {
      setProtocols([]);
      setProcesses([]);
    }
  };

  // Handle generation output from generator
  const handleGenerateSuccess = (resultData: any) => {
    const newDraft: AtaDraft = {
      id: `ata_${Date.now()}`,
      sessionInfo: resultData.sessionInfo,
      councillors: resultData.councillors,
      agendaItems: resultData.agendaItems,
      speeches: resultData.speeches,
      fullAtaText: resultData.fullAtaText,
      templateModelUsed: resultData.templateModelUsed,
      status: 'em_revisao',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      auditNotes: resultData.auditNotes,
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
  };

  const handleDeleteAta = (id: string) => {
    const updated = library.filter((item) => item.id !== id);
    setLibrary(updated);
    if (currentDraft && currentDraft.id === id) {
      setCurrentDraft(null);
    }
  };

  const chamberName = councillors[0] ? DEFAULT_SESSION_INFO.chamberName : 'Câmara Municipal';

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-900 flex flex-col font-sans selection:bg-blue-600 selection:text-white">
      {/* Header Bar */}
      <Header
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        chamberName={chamberName}
        hasDraft={currentDraft !== null}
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
          />
        )}

        {activeTab === 'generator' && (
          <AtaGenerator
            councillors={councillors}
            onGenerateSuccess={handleGenerateSuccess}
            referenceTemplate={referenceTemplate}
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
          />
        )}

        {activeTab === 'councillors' && (
          <CouncillorsManager
            councillors={councillors}
            onUpdateCouncillors={setCouncillors}
          />
        )}

        {activeTab === 'template' && (
          <TemplateManager
            referenceTemplate={referenceTemplate}
            onUpdateTemplate={setReferenceTemplate}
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
