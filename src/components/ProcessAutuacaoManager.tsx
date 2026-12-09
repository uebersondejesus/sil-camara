import React, { useState } from 'react';
import { 
  Briefcase, 
  Plus, 
  Search, 
  Printer, 
  Calendar, 
  Building2, 
  CheckCircle2, 
  Clock, 
  X, 
  Sparkles, 
  ArrowRight, 
  Send, 
  Trash2, 
  Layers,
  Award,
  LayoutGrid,
  List,
  Maximize2,
  Minimize2,
  ChevronDown,
  ChevronUp,
  FileText,
  User,
  Download,
  ExternalLink,
  Eye,
  Paperclip,
  Vote,
  Scale,
  Landmark,
  FileCheck,
  Archive,
  MoreVertical,
  AlertTriangle,
  RefreshCw,
  Check
} from 'lucide-react';
import { 
  LegislativeProcess, 
  ProcessCategory, 
  ProcessUrgency, 
  ProcessStatus, 
  ProcessTramitacao, 
  DocumentProtocol, 
  Councillor, 
  PropositionType 
} from '../types';
import { ItapurangaLogo } from './ItapurangaLogo';
import { AuthorCombobox } from './AuthorCombobox';
import { DepartmentCombobox } from './DepartmentCombobox';
import { 
  buildProcessTripartiteNumber, 
  extractCleanNumber, 
  getNextProcessAutuacaoNumber, 
  getNextSequenceForType,
  regularizeBatchSequencesAndProcesses,
  formatProcessNumberDisplay
} from '../utils/legislativeNumbering';
import { 
  parsePropositionTypeAndAcronym, 
  formatNumberWithDot,
  buildProcessNumber
} from '../utils/acronyms';

const PROPOSITION_TYPES: PropositionType[] = [
  'Projeto de Lei',
  'Projeto de Lei Complementar',
  'Projeto de Decreto Legislativo',
  'Projeto de Resolução',
  'Proposta de Emenda à Lei Orgânica',
  'Requerimento',
  'Moção',
  'Indicação',
  'Ofício',
  'Ofício do Executivo',
  'Correspondência',
  'Relatório',
  'Parecer',
  'Parecer de Comissão',
  'Veto',
  'Prestação de Contas',
  'Pedido de Informação',
  'Substitutivo',
  'Outro',
];

const COMMISSIONS = [
  'Comissão de Constituição, Justiça e Redação (CCJR)',
  'Comissão de Finanças, Orçamento e Fiscalização',
  'Comissão de Obras, Serviços Públicos e Urbanismo',
  'Comissão de Educação, Saúde e Assistência Social',
  'Comissão de Meio Ambiente e Desenvolvimento Rural',
  'Mesa Diretora (Tramitação Direta)',
  'Procuradoria Jurídica Legislativa',
  'Diretoria Administrativa'
];

export const getFullProcessTitle = (proc: LegislativeProcess): string => {
  let numYear = proc.propositionNumber || '';
  if (!numYear && proc.processNumber) {
    numYear = proc.processNumber.replace(/^[A-Za-z\s-]+/, '').trim();
  }
  if (!numYear) {
    numYear = proc.processNumber || '';
  }

  let typeName = proc.propositionType || 'Projeto';
  const typeLower = typeName.toLowerCase();
  const rawProcNum = (proc.processNumber || '').toUpperCase();

  if (typeLower.includes('complementar') || rawProcNum.includes('PLC') || rawProcNum.includes('PCL')) {
    typeName = 'PROJETO DE LEI COMPLEMENTAR';
  } else if (typeLower.includes('projeto de lei') || rawProcNum.includes('PL-') || rawProcNum.includes('PL ')) {
    typeName = 'PROJETO DE LEI';
  } else if (typeLower.includes('requerimento') || rawProcNum.includes('REQ')) {
    typeName = 'REQUERIMENTO';
  } else if (typeLower.includes('moção') || typeLower.includes('mocao') || rawProcNum.includes('MOC')) {
    typeName = 'MOÇÃO';
  } else if (typeLower.includes('decreto') || rawProcNum.includes('PDL')) {
    typeName = 'PROJETO DE DECRETO LEGISLATIVO';
  } else if (typeLower.includes('emenda') || rawProcNum.includes('PEC')) {
    typeName = 'PROJETO DE EMENDA À LEI ORGÂNICA';
  } else if (typeLower.includes('portaria') || rawProcNum.includes('PORT')) {
    typeName = 'PORTARIA';
  } else if (typeLower.includes('ofício') || typeLower.includes('oficio')) {
    typeName = 'OFÍCIO';
  } else {
    typeName = typeName.toUpperCase();
  }

  const cleanNum = numYear.replace(/^nº\s*/i, '').trim();
  const formattedDisplay = formatProcessNumberDisplay(cleanNum);
  return formattedDisplay ? `${typeName} Nº ${formattedDisplay}` : typeName;
};

export const getStatusLabel = (status: ProcessStatus | string): string => {
  switch (status) {
    case 'autuado': return 'Autuado (Aguardando Despacho)';
    case 'em_analise_juridica': return 'Em Análise Jurídica';
    case 'em_comissao': return 'Em Comissão Permanente';
    case 'pronto_para_pauta': return 'Pronto para Pauta';
    case 'em_discussao_plenario': return 'Em Discussão no Plenário';
    case 'aprovado': return 'Aprovado em Plenário';
    case 'rejeitado': return 'Rejeitado';
    case 'sancionado': return 'Sancionado';
    case 'promulgado': return 'Promulgado';
    case 'arquivado': return 'Arquivado';
    default: return String(status || '').replace('_', ' ');
  }
};

export const getStatusBadgeClass = (status: ProcessStatus | string): string => {
  switch (status) {
    case 'aprovado':
    case 'sancionado':
    case 'promulgado':
      return 'bg-emerald-100 text-emerald-800 border-emerald-200';
    case 'rejeitado':
      return 'bg-rose-100 text-rose-800 border-rose-200';
    case 'em_analise_juridica':
      return 'bg-purple-100 text-purple-800 border-purple-200';
    case 'em_comissao':
      return 'bg-blue-100 text-blue-800 border-blue-200';
    case 'pronto_para_pauta':
      return 'bg-teal-100 text-teal-800 border-teal-200';
    case 'em_discussao_plenario':
      return 'bg-indigo-100 text-indigo-800 border-indigo-200';
    case 'arquivado':
      return 'bg-slate-100 text-slate-800 border-slate-200';
    default:
      return 'bg-amber-100 text-amber-800 border-amber-200';
  }
};

const getStatusBarBg = (status: ProcessStatus) => {
  switch (status) {
    case 'aprovado':
    case 'sancionado':
    case 'promulgado':
      return 'bg-emerald-500';
    case 'rejeitado':
      return 'bg-rose-500';
    case 'em_analise_juridica':
      return 'bg-purple-600';
    case 'em_comissao':
    case 'em_discussao_plenario':
      return 'bg-blue-500';
    case 'arquivado':
      return 'bg-slate-400';
    default:
      return 'bg-amber-500';
  }
};

interface ProcessAutuacaoManagerProps {
  processes: LegislativeProcess[];
  protocols: DocumentProtocol[];
  councillors: Councillor[];
  onAddProcess: (process: LegislativeProcess) => void;
  onUpdateProcess: (process: LegislativeProcess) => void;
  onDeleteProcess: (id: string) => void;
  selectedProtocolForAutuacao?: DocumentProtocol | null;
  onClearSelectedProtocol?: () => void;
  chamberName: string;
  onImportProcessToAta?: (process: LegislativeProcess) => void;
  onOpenImporter?: () => void;
  onClearFictitiousData?: () => void;
  onNavigate?: (tab: any) => void;
  onRegularizeProcesses?: () => { regularizedProcesses: LegislativeProcess[]; regularizedProtocols: DocumentProtocol[]; totalModified: number };
}

export const ProcessAutuacaoManager: React.FC<ProcessAutuacaoManagerProps> = ({
  processes,
  protocols,
  councillors,
  onAddProcess,
  onUpdateProcess,
  onDeleteProcess,
  selectedProtocolForAutuacao,
  onClearSelectedProtocol,
  chamberName,
  onImportProcessToAta,
  onOpenImporter,
  onClearFictitiousData,
  onNavigate,
  onRegularizeProcesses
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('todos');
  const [statusFilter, setStatusFilter] = useState<string>('todos');
  const [plenaryFilter, setPlenaryFilter] = useState<'todos' | 'apresentados' | 'votados' | 'ambos'>('todos');
  const [yearFilter, setYearFilter] = useState<string>('todos');
  const [currentPage, setCurrentPage] = useState(1);
  const PROCESSES_PER_PAGE = 20;

  // View state: 'grid' (Cartões) vs 'table' (Tabela)
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid');
  // State for card expansion in grid view
  const [expandedCardIds, setExpandedCardIds] = useState<Record<string, boolean>>({});
  const [expandAll, setExpandAll] = useState<boolean>(false);

  const [isAutuarModalOpen, setIsAutuarModalOpen] = useState(!!selectedProtocolForAutuacao);
  const [activeProcessDetail, setActiveProcessDetail] = useState<LegislativeProcess | null>(null);
  const [activeTabDetail, setActiveTabDetail] = useState<'tramitacoes' | 'capa'>('tramitacoes');
  const [activePdfUrl, setActivePdfUrl] = useState<{ url: string; title: string } | null>(null);
  const [openProcessMenuId, setOpenProcessMenuId] = useState<string | null>(null);

  // Close dropdown menu when clicking outside
  React.useEffect(() => {
    const handleOutsideClick = () => setOpenProcessMenuId(null);
    window.addEventListener('click', handleOutsideClick);
    return () => window.removeEventListener('click', handleOutsideClick);
  }, []);

  // New Process Form: Tripartite Numbering (n.processo/n.projeto/ano)
  const [category, setCategory] = useState<ProcessCategory>('processo_legislativo');
  const [selectedProtocolId, setSelectedProtocolId] = useState<string>(selectedProtocolForAutuacao?.id || '');
  const [propType, setPropType] = useState<PropositionType>(
    (selectedProtocolForAutuacao?.documentType as any) || 'Projeto de Lei'
  );
  const [processAutuacaoNum, setProcessAutuacaoNum] = useState('');
  const [projectNumInput, setProjectNumInput] = useState('');
  const [processYear, setProcessYear] = useState<number>(new Date().getFullYear());
  const [author, setAuthor] = useState(selectedProtocolForAutuacao?.authorName || '');
  const [summary, setSummary] = useState(selectedProtocolForAutuacao?.summary || '');
  const [urgency, setUrgency] = useState<ProcessUrgency>('normal');
  const [initialDepartment, setInitialDepartment] = useState('Secretaria Geral da Câmara');
  const [coverNotes, setCoverNotes] = useState('');

  // Batch Regularization State
  const [isRegularizeModalOpen, setIsRegularizeModalOpen] = useState(false);
  const [regularizeFeedback, setRegularizeFeedback] = useState<string | null>(null);

  // New Tramitação / Despacho step inside detail modal
  const [tramOrigin, setTramOrigin] = useState('Secretaria Geral da Câmara');
  const [tramDest, setTramDest] = useState('Gabinete do Presidente');
  const [tramAction, setTramAction] = useState('Remessa ao Gabinete da Presidência');
  const [tramDespacho, setTramDespacho] = useState('');
  const [tramResponsible, setTramResponsible] = useState(councillors.find(c => c.role === 'Presidente')?.fullName || 'Presidente da Câmara');
  const [tramNewStatus, setTramNewStatus] = useState<ProcessStatus | ''>('');
  const [selectedCommission, setSelectedCommission] = useState('');
  const [selectedRapporteur, setSelectedRapporteur] = useState('');

  // Dynamic calculations for next sequential numbers
  const nextAutuacaoInfo = React.useMemo(() => {
    return getNextProcessAutuacaoNumber(processYear, processes);
  }, [processYear, processes]);

  const typeSeqInfo = React.useMemo(() => {
    return getNextSequenceForType(propType, processYear, processes, protocols);
  }, [propType, processYear, processes, protocols]);

  const previewProcessNumber = React.useMemo(() => {
    const cleanAut = extractCleanNumber(processAutuacaoNum) || nextAutuacaoInfo.nextNumber;
    const cleanProj = extractCleanNumber(projectNumInput) || typeSeqInfo.nextNumber;
    return buildProcessTripartiteNumber(
      formatNumberWithDot(cleanAut),
      formatNumberWithDot(cleanProj),
      processYear
    );
  }, [processAutuacaoNum, projectNumInput, processYear, nextAutuacaoInfo, typeSeqInfo]);

  const toggleCardExpansion = (id: string) => {
    setExpandedCardIds(prev => ({
      ...prev,
      [id]: !prev[id]
    }));
  };

  const handleToggleExpandAll = () => {
    const nextState = !expandAll;
    setExpandAll(nextState);
    const newExpandedMap: Record<string, boolean> = {};
    filteredProcesses.forEach(p => {
      newExpandedMap[p.id] = nextState;
    });
    setExpandedCardIds(newExpandedMap);
  };

  const handleOpenAutuarModal = (prot?: DocumentProtocol) => {
    const yr = new Date().getFullYear();
    setProcessYear(yr);

    const nextAut = getNextProcessAutuacaoNumber(yr, processes);
    setProcessAutuacaoNum(nextAut.formattedAutuacao);

    if (prot) {
      setSelectedProtocolId(prot.id);
      const pType = (prot.documentType as any) || 'Projeto de Lei';
      setPropType(pType);

      const cleanProj = extractCleanNumber(prot.projectNumber || prot.documentNumber);
      if (cleanProj > 0) {
        setProjectNumInput(formatNumberWithDot(cleanProj));
      } else {
        const nextSeq = getNextSequenceForType(pType, yr, processes, protocols);
        setProjectNumInput(nextSeq.formattedNext);
      }
      setAuthor(prot.authorName || '');
      setSummary(prot.summary || '');
      setInitialDepartment('Secretaria Geral da Câmara');
      setCoverNotes(`Documento autuado a partir do Protocolo Geral nº ${prot.protocolNumber}.`);
    } else {
      setSelectedProtocolId('');
      const nextSeq = getNextSequenceForType(propType, yr, processes, protocols);
      setProjectNumInput(nextSeq.formattedNext);
      setAuthor('');
      setSummary('');
      setInitialDepartment('Secretaria Geral da Câmara');
      setCoverNotes('');
    }
    setIsAutuarModalOpen(true);
  };

  // Sync when selectedProtocolForAutuacao changes from parent
  React.useEffect(() => {
    if (selectedProtocolForAutuacao) {
      handleOpenAutuarModal(selectedProtocolForAutuacao);
    }
  }, [selectedProtocolForAutuacao]);

  const handleOpenDespachoForProcess = (proc: LegislativeProcess) => {
    setActiveProcessDetail(proc);
    setActiveTabDetail('tramitacoes');
    const currentLoc = proc.currentLocation || proc.tramitacoes?.[proc.tramitacoes.length - 1]?.destination || 'Secretaria Geral da Câmara';
    setTramOrigin(currentLoc);
    setTramDest('Assessoria Jurídica da Câmara');
    setTramAction('Encaminhamento para Emissão de Parecer Jurídico');
    setTramDespacho('Encaminho o presente Processo à Assessoria Jurídica da Câmara para exame de admissibilidade, legalidade e parecer.');
    setTramResponsible(councillors.find(c => c.role === 'Presidente')?.fullName || 'Presidente da Câmara');
    setTramNewStatus('em_analise_juridica');
    setSelectedCommission(proc.commission || '');
    setSelectedRapporteur(proc.rapporteur || '');
  };

  const handleCreateProcess = (e: React.FormEvent) => {
    e.preventDefault();
    if (!author.trim() || !summary.trim()) return;

    const cleanAut = extractCleanNumber(processAutuacaoNum) || nextAutuacaoInfo.nextNumber;
    const cleanProj = extractCleanNumber(projectNumInput) || typeSeqInfo.nextNumber;
    const formattedAut = formatNumberWithDot(cleanAut);
    const formattedProj = formatNumberWithDot(cleanProj);

    const generatedProcessNum = buildProcessTripartiteNumber(formattedAut, formattedProj, processYear);

    const destInitial = initialDepartment.trim() || 'Secretaria Geral da Câmara';

    const initialTramitacao: ProcessTramitacao = {
      id: `tram_${Date.now()}`,
      date: new Date().toISOString().split('T')[0],
      time: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
      origin: 'Protocolo Geral',
      destination: destInitial,
      action: 'Autuação do Processo e Abertura de Pasta Formal',
      despacho: coverNotes || `Processo autuado sob Nº ${generatedProcessNum}. Matéria ${typeSeqInfo.acronym} nº ${formattedProj}/${processYear} cadastrada.`,
      responsible: 'Serviço de Protocolo e Redação Legislativa'
    };

    const linkedProt = protocols.find(p => p.id === selectedProtocolId);

    const newProc: LegislativeProcess = {
      id: `proc_${Date.now()}`,
      processNumber: generatedProcessNum,
      autuacaoNumber: formattedAut,
      projectNumber: formattedProj,
      category,
      protocolId: linkedProt?.id,
      protocolNumber: linkedProt?.protocolNumber,
      propositionType: propType,
      acronym: typeSeqInfo.acronym,
      propositionNumber: `${typeSeqInfo.acronym} nº ${formattedProj}/${processYear}`,
      year: processYear,
      author,
      summary,
      urgency,
      currentLocation: destInitial,
      commission: undefined,
      rapporteur: undefined,
      status: 'autuado',
      pdfUrl: linkedProt?.pdfUrl,
      pdfTitle: linkedProt?.pdfTitle,
      attachments: linkedProt?.attachments,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      tramitacoes: [initialTramitacao],
      coverSheetNotes: coverNotes
    };

    onAddProcess(newProc);
    setIsAutuarModalOpen(false);
    if (onClearSelectedProtocol) onClearSelectedProtocol();

    // Reset Form
    setSelectedProtocolId('');
    setAuthor('');
    setSummary('');
    setCoverNotes('');

    // Open detail of created process so user can inspect or immediately dispatch
    setActiveProcessDetail(newProc);
  };

  const handleRunRegularization = () => {
    if (onRegularizeProcesses) {
      const result = onRegularizeProcesses();
      setRegularizeFeedback(`Regularização concluída com sucesso! ${result.totalModified} registros foram verificados e padronizados no formato oficial.`);
    } else {
      const { regularizedProcesses, summaryChanges } = regularizeBatchSequencesAndProcesses(processes, protocols);
      regularizedProcesses.forEach(p => onUpdateProcess(p));
      setRegularizeFeedback(`Regularização concluída! ${summaryChanges.modifiedProcessesCount} processos ajustados.`);
    }
  };

  const handleAddTramitacao = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeProcessDetail || !tramAction.trim()) return;

    const newTram: ProcessTramitacao = {
      id: `tram_${Date.now()}`,
      date: new Date().toISOString().split('T')[0],
      time: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
      origin: tramOrigin,
      destination: tramDest,
      action: tramAction,
      despacho: tramDespacho,
      responsible: tramResponsible
    };

    const isCommissionDest = tramDest.toLowerCase().includes('comiss') || tramDest.toLowerCase().includes('ccjr') || Boolean(selectedCommission);

    const updatedProc: LegislativeProcess = {
      ...activeProcessDetail,
      updatedAt: new Date().toISOString(),
      currentLocation: tramDest,
      commission: isCommissionDest ? (selectedCommission || tramDest) : activeProcessDetail.commission,
      rapporteur: isCommissionDest && selectedRapporteur ? selectedRapporteur : activeProcessDetail.rapporteur,
      status: tramNewStatus ? (tramNewStatus as ProcessStatus) : activeProcessDetail.status,
      tramitacoes: [...activeProcessDetail.tramitacoes, newTram]
    };

    onUpdateProcess(updatedProc);
    setActiveProcessDetail(updatedProc);

    // Reset Tramitação form
    setTramDespacho('');
    setTramOrigin(tramDest);
    setTramAction('Nova Movimentação');
  };

  const filteredProcesses = processes.filter(p => {
    const q = searchTerm.toLowerCase().trim();
    const matchesSearch = !q ||
      p.processNumber.toLowerCase().includes(q) ||
      p.author.toLowerCase().includes(q) ||
      p.summary.toLowerCase().includes(q) ||
      (p.propositionNumber && p.propositionNumber.toLowerCase().includes(q)) ||
      (p.protocolNumber && p.protocolNumber.toLowerCase().includes(q)) ||
      (p.presentationDate && p.presentationDate.includes(q)) ||
      (p.votingDate && p.votingDate.includes(q));

    const matchesCat = categoryFilter === 'todos' || p.category === categoryFilter;
    const matchesStatus = statusFilter === 'todos' || p.status === statusFilter;
    const matchesYear = yearFilter === 'todos' || String(p.year) === yearFilter;
    const matchesPlenary = plenaryFilter === 'todos' ||
      (plenaryFilter === 'apresentados' && Boolean(p.presentationDate)) ||
      (plenaryFilter === 'votados' && (Boolean(p.votingDate) || (p.votingDates && p.votingDates.length > 0))) ||
      (plenaryFilter === 'ambos' && Boolean(p.presentationDate) && (Boolean(p.votingDate) || (p.votingDates && p.votingDates.length > 0)));

    return matchesSearch && matchesCat && matchesStatus && matchesYear && matchesPlenary;
  });

  const totalPages = Math.max(1, Math.ceil(filteredProcesses.length / PROCESSES_PER_PAGE));
  const safeCurrentPage = Math.min(currentPage, totalPages);
  const startIndex = (safeCurrentPage - 1) * PROCESSES_PER_PAGE;
  const pagedProcesses = filteredProcesses.slice(startIndex, startIndex + PROCESSES_PER_PAGE);

  const countLegislativos = processes.filter(p => p.category === 'processo_legislativo').length;
  const countAdministrativos = processes.filter(p => p.category === 'processo_administrativo').length;
  const countUrgentes = processes.filter(p => p.urgency !== 'normal').length;
  const countApresentados = processes.filter(p => !!p.presentationDate).length;
  const countVotados = processes.filter(p => !!p.votingDate || (p.votingDates && p.votingDates.length > 0)).length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Top Banner */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-100">
              <Briefcase className="w-6 h-6" />
            </span>
            <div>
              <h2 className="text-xl font-bold text-slate-900">
                Módulo de Autuação e Tramitação de Processos
              </h2>
              <p className="text-xs text-slate-500 font-medium">
                Abertura de Capa, autuação formal, controle de comissões, emissão de pareceres e histórico de andamentos.
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3 shrink-0 flex-wrap">
          <button
            type="button"
            onClick={() => setIsRegularizeModalOpen(true)}
            className="flex items-center gap-2 px-4 py-2.5 bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-300 font-bold text-xs uppercase tracking-wider rounded-lg transition-colors cursor-pointer shadow-xs"
            title="Padronizar e recalcular autuações e sequências independentes por tipo de matéria"
          >
            <RefreshCw className="w-4 h-4 text-amber-700" />
            Regularizar Autuações em Lote
          </button>

          <button
            type="button"
            onClick={() => handleOpenAutuarModal()}
            className="flex items-center gap-2 px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs uppercase tracking-wider rounded-lg transition-colors shadow-md shadow-emerald-600/20 cursor-pointer shrink-0"
          >
            <Sparkles className="w-4 h-4" />
            Autuar Novo Processo
          </button>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-[10px] text-slate-500 font-extrabold uppercase tracking-wider">Total Acervo</p>
            <p className="text-xl font-black text-blue-950 mt-0.5">{processes.length}</p>
          </div>
          <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-700 flex items-center justify-center font-bold">
            <Layers className="w-4 h-4" />
          </div>
        </div>

        <div className="bg-white rounded-xl p-4 border border-amber-200 bg-amber-50/20 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-[10px] text-amber-800 font-extrabold uppercase tracking-wider">Apresentados no Expediente</p>
            <p className="text-xl font-black text-amber-950 mt-0.5">{countApresentados}</p>
          </div>
          <div className="w-8 h-8 rounded-lg bg-amber-100 text-amber-800 flex items-center justify-center font-bold">
            <FileText className="w-4 h-4" />
          </div>
        </div>

        <div className="bg-white rounded-xl p-4 border border-emerald-200 bg-emerald-50/20 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-[10px] text-emerald-800 font-extrabold uppercase tracking-wider">Votados na Ordem do Dia</p>
            <p className="text-xl font-black text-emerald-950 mt-0.5">{countVotados}</p>
          </div>
          <div className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold">
            <CheckCircle2 className="w-4 h-4" />
          </div>
        </div>

        <div className="bg-white rounded-xl p-4 border border-indigo-200 bg-indigo-50/20 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-[10px] text-indigo-800 font-extrabold uppercase tracking-wider">Em Comissões</p>
            <p className="text-xl font-black text-indigo-950 mt-0.5">{processes.filter(p => p.status === 'em_comissao').length}</p>
          </div>
          <div className="w-8 h-8 rounded-lg bg-indigo-100 text-indigo-800 flex items-center justify-center font-bold">
            <Scale className="w-4 h-4" />
          </div>
        </div>

        <div className="bg-white rounded-xl p-4 border border-purple-200 bg-purple-50/20 shadow-xs flex items-center justify-between col-span-2 sm:col-span-1">
          <div>
            <p className="text-[10px] text-purple-800 font-extrabold uppercase tracking-wider">Aprovados / Sancionados</p>
            <p className="text-xl font-black text-purple-950 mt-0.5">{processes.filter(p => p.status === 'aprovado' || p.status === 'sancionado').length}</p>
          </div>
          <div className="w-8 h-8 rounded-lg bg-purple-100 text-purple-800 flex items-center justify-center font-bold">
            <Award className="w-4 h-4" />
          </div>
        </div>
      </div>

      {/* Filters, Controls & View Mode Toggle */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4 space-y-3">
        <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3">
          {/* Search */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Buscar por nº da propositura (ex: 3.318, 4.026), autor, ementa, data ou protocolo..."
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs sm:text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 font-medium"
            />
            {searchTerm && (
              <button
                type="button"
                onClick={() => {
                  setSearchTerm('');
                  setCurrentPage(1);
                }}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 text-xs font-bold"
              >
                ✕
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Plenary Filter */}
            <select
              value={plenaryFilter}
              onChange={(e) => {
                setPlenaryFilter(e.target.value as any);
                setCurrentPage(1);
              }}
              className="bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-2 text-xs font-bold text-slate-800 focus:outline-none cursor-pointer"
            >
              <option value="todos">Todas as Tramitações</option>
              <option value="apresentados">Apresentados no Plenário</option>
              <option value="votados">Votados na Ordem do Dia</option>
              <option value="ambos">Apresentados e Votados</option>
            </select>

            {/* Year Filter */}
            <select
              value={yearFilter}
              onChange={(e) => {
                setYearFilter(e.target.value);
                setCurrentPage(1);
              }}
              className="bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-2 text-xs font-bold text-slate-800 focus:outline-none cursor-pointer"
            >
              <option value="todos">Todos os Anos</option>
              <option value="2026">2026</option>
              <option value="2025">2025</option>
              <option value="2024">2024</option>
              <option value="2023">2023</option>
              <option value="2022">2022</option>
              <option value="2021">2021</option>
            </select>

            {/* Category Filter */}
            <select
              value={categoryFilter}
              onChange={(e) => {
                setCategoryFilter(e.target.value);
                setCurrentPage(1);
              }}
              className="bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-2 text-xs font-bold text-slate-800 focus:outline-none cursor-pointer"
            >
              <option value="todos">Todas as Categorias</option>
              <option value="processo_legislativo">Processo Legislativo</option>
              <option value="processo_administrativo">Processo Administrativo</option>
            </select>

            {/* Status Filter */}
            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setCurrentPage(1);
              }}
              className="bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-2 text-xs font-bold text-slate-800 focus:outline-none cursor-pointer"
            >
              <option value="todos">Todos os Status</option>
              <option value="autuado">Autuado</option>
              <option value="em_analise_juridica">Em Análise Jurídica</option>
              <option value="em_comissao">Em Comissão</option>
              <option value="pronto_para_pauta">Pronto para Pauta</option>
              <option value="aprovado">Aprovado em Plenário</option>
              <option value="rejeitado">Rejeitado</option>
              <option value="sancionado">Sancionado / Promulgado</option>
              <option value="arquivado">Arquivado</option>
            </select>

            {/* View Mode Toggle Controls */}
            <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-lg border border-slate-200">
              <button
                type="button"
                onClick={() => setViewMode('grid')}
                className={`flex items-center gap-1 px-2.5 py-1.5 rounded-md text-xs font-bold transition-all cursor-pointer ${
                  viewMode === 'grid'
                    ? 'bg-white text-emerald-800 shadow-xs border border-slate-200'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
                title="Exibir como Cartões Visuais"
              >
                <LayoutGrid className="w-3.5 h-3.5" />
                <span>Cartões</span>
              </button>

              <button
                type="button"
                onClick={() => setViewMode('table')}
                className={`flex items-center gap-1 px-2.5 py-1.5 rounded-md text-xs font-bold transition-all cursor-pointer ${
                  viewMode === 'table'
                    ? 'bg-white text-emerald-800 shadow-xs border border-slate-200'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
                title="Exibir como Tabela de Dados"
              >
                <List className="w-3.5 h-3.5" />
                <span>Tabela</span>
              </button>
            </div>
          </div>
        </div>

        {/* Results count & Expand/Collapse toggle */}
        <div className="flex items-center justify-between text-xs text-slate-500 pt-1 border-t border-slate-100">
          <span className="font-bold">
            Mostrando {filteredProcesses.length} proposituras ({filteredProcesses.length > 0 ? startIndex + 1 : 0} a {Math.min(startIndex + PROCESSES_PER_PAGE, filteredProcesses.length)})
          </span>

          {viewMode === 'grid' && (
            <button
              type="button"
              onClick={handleToggleExpandAll}
              className="flex items-center gap-1.5 font-bold text-slate-700 hover:text-emerald-700 cursor-pointer"
            >
              {expandAll ? <Minimize2 className="w-3.5 h-3.5 text-emerald-600" /> : <Maximize2 className="w-3.5 h-3.5 text-slate-600" />}
              <span>{expandAll ? "Recolher Todos" : "Expandir Detalhes de Todos"}</span>
            </button>
          )}
        </div>
      </div>

      {/* Main Processes View */}
      {filteredProcesses.length === 0 ? (
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-12 text-center">
          <FileText className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <p className="text-slate-600 font-bold text-sm">Nenhum processo encontrado com os filtros aplicados.</p>
          <p className="text-slate-400 text-xs mt-1">Tente ajustar o termo de busca ou limpar os filtros de categoria e situação.</p>
        </div>
      ) : viewMode === 'grid' ? (
        /* CARTÕES EXPANDÍVEIS (1 Por Linha - Visão Ampla e Leitura Direta sem rolagem lateral) */
        <div className="grid grid-cols-1 gap-4 w-full">
          {pagedProcesses.map((proc) => {
            const isExpanded = !!expandedCardIds[proc.id] || expandAll;

            return (
              <div
                key={proc.id}
                className={`bg-white rounded-xl shadow-sm border transition-all duration-200 flex flex-col justify-between overflow-hidden w-full relative ${
                  isExpanded
                    ? 'border-emerald-400 ring-2 ring-emerald-500/10 shadow-md'
                    : 'border-slate-200 hover:border-emerald-300 hover:shadow-md'
                }`}
              >
                {/* Status Bar Indicator - Borda Superior Estilo Protocolo */}
                <div className={`absolute top-0 left-0 right-0 h-1.5 ${getStatusBarBg(proc.status)}`} />

                {/* Card Header - Full Width Row Layout */}
                <div className="p-4 pt-5 bg-slate-50/80 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-3 flex-wrap">
                    <span className="font-mono font-extrabold text-sm sm:text-base text-emerald-950 bg-emerald-100/90 px-3.5 py-1 rounded-lg border border-emerald-300 shadow-2xs flex items-center gap-2">
                      <FileText className="w-4 h-4 text-emerald-700 shrink-0" />
                      {getFullProcessTitle(proc)}
                    </span>

                    {/* Destaque do Número Oficial do Processo (n.processo/n.projeto/ano) */}
                    <span 
                      className="font-mono font-black text-xs sm:text-sm text-emerald-900 bg-white px-3 py-1 rounded-lg border-2 border-emerald-600/80 flex items-center gap-1.5 shadow-2xs"
                      title="Número Oficial do Processo (n.processo/n.projeto/ano)"
                    >
                      <span className="text-[10px] text-emerald-700 font-bold uppercase tracking-wider">Proc. Oficial:</span>
                      <strong className="text-emerald-950 font-black">
                        ({formatProcessNumberDisplay(proc.processNumber, proc)})
                      </strong>
                    </span>
                    
                    {proc.protocolNumber && (
                      <span className="text-xs text-slate-600 font-mono bg-white px-2.5 py-1 rounded border border-slate-200">
                        Protocolo: <strong className="text-slate-800">{proc.protocolNumber}</strong>
                      </span>
                    )}

                    <span className="uppercase text-[11px] font-extrabold text-slate-500 bg-slate-200/70 px-2.5 py-1 rounded">
                      {proc.category === 'processo_legislativo' ? 'Processo Legislativo' : 'Processo Administrativo'}
                    </span>

                    {proc.urgency !== 'normal' && (
                      <span className="px-2.5 py-1 text-[11px] font-black bg-rose-100 text-rose-800 border border-rose-200 rounded uppercase">
                        {proc.urgency === 'urgencia_especial' ? 'Urgência Especial' : 'Urgente'}
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-2.5 shrink-0 justify-between sm:justify-end">
                    <span className={`px-3 py-1 rounded-full text-xs font-extrabold uppercase border ${getStatusBadgeClass(proc.status)}`}>
                      {getStatusLabel(proc.status)}
                    </span>
                  </div>
                </div>

                {/* Card Main Content */}
                <div className="p-4 space-y-4 text-xs sm:text-sm">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {/* Author Box */}
                    <div className="flex items-center gap-2.5 text-slate-800 font-bold bg-slate-50 p-3 rounded-xl border border-slate-100">
                      <User className="w-4 h-4 text-emerald-600 shrink-0" />
                      <div className="min-w-0">
                        <span className="text-[10px] uppercase text-slate-400 font-extrabold block leading-none mb-0.5">Autor / Requerente</span>
                        <p className="truncate text-slate-900 font-extrabold">{proc.author}</p>
                      </div>
                    </div>

                    {/* Department / Current Location */}
                    <div className="flex items-center gap-2.5 text-slate-800 font-bold bg-blue-50/50 p-3 rounded-xl border border-blue-100">
                      <Building2 className="w-4 h-4 text-blue-600 shrink-0" />
                      <div className="min-w-0">
                        <span className="text-[10px] uppercase text-blue-800/70 font-extrabold block leading-none mb-0.5">Localização / Setor Atual</span>
                        <p className="truncate text-slate-900 font-extrabold">
                          {proc.currentLocation || proc.tramitacoes?.[proc.tramitacoes.length - 1]?.destination || 'Secretaria Geral da Câmara'}
                        </p>
                      </div>
                    </div>

                    {/* Commission or Phase */}
                    <div className="flex items-center gap-2.5 text-slate-800 font-bold bg-emerald-50/50 p-3 rounded-xl border border-emerald-100">
                      {proc.commission ? (
                        <>
                          <Layers className="w-4 h-4 text-purple-600 shrink-0" />
                          <div className="min-w-0">
                            <span className="text-[10px] uppercase text-purple-800/70 font-extrabold block leading-none mb-0.5">Comissão Permanente</span>
                            <p className="truncate text-slate-900 font-extrabold">{proc.commission}</p>
                            {proc.rapporteur && (
                              <p className="text-[11px] text-blue-700 font-bold truncate">Relator: {proc.rapporteur}</p>
                            )}
                          </div>
                        </>
                      ) : (
                        <>
                          <Clock className="w-4 h-4 text-emerald-600 shrink-0" />
                          <div className="min-w-0">
                            <span className="text-[10px] uppercase text-emerald-800/70 font-extrabold block leading-none mb-0.5">Andamento dos Autos</span>
                            <p className="truncate text-slate-900 font-extrabold">
                              {proc.tramitacoes?.[proc.tramitacoes.length - 1]?.action || 'Autuado'}
                            </p>
                          </div>
                        </>
                      )}
                    </div>
                  </div>

                  {/* Summary / Ementa */}
                  <div>
                    <span className="text-[10px] uppercase text-slate-400 font-extrabold block mb-1">Ementa do Objeto</span>
                    <p className={`text-slate-800 font-medium leading-relaxed bg-slate-50/70 p-3.5 rounded-xl border border-slate-200/80 ${
                      isExpanded ? 'whitespace-pre-line text-slate-900 font-medium' : 'line-clamp-2 sm:line-clamp-3'
                    }`}>
                      {proc.summary}
                    </p>
                  </div>

                  {/* Trâmite no Plenário da Câmara (Apresentação no Expediente e Votação na Ordem do Dia) */}
                  {(proc.presentationDate || proc.votingDate || (proc.votingDates && proc.votingDates.length > 0)) && (
                    <div className="bg-gradient-to-r from-slate-50 via-blue-50/30 to-emerald-50/40 border border-slate-200/80 rounded-xl p-3.5 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-black uppercase text-slate-700 tracking-wider flex items-center gap-1.5">
                          <Vote className="w-3.5 h-3.5 text-blue-600" />
                          Trâmite em Sessões Plenárias da Câmara Municipal
                        </span>
                        {proc.votingResult && (
                          <span className="px-2 py-0.5 text-[10px] font-black uppercase rounded bg-emerald-100 text-emerald-800 border border-emerald-200">
                            {proc.votingResult}
                          </span>
                        )}
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                        {proc.presentationDate && (
                          <div className="bg-white p-2.5 rounded-lg border border-slate-200/80 flex items-start gap-2 shadow-2xs">
                            <FileText className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                            <div>
                              <span className="font-extrabold text-slate-800 block text-[11px]">
                                Apresentado no Pequeno Expediente
                              </span>
                              <p className="text-slate-600 text-[11px]">
                                Data: <strong className="text-slate-900">{proc.presentationDate}</strong>
                                {proc.presentationSessionType && ` (${proc.presentationSessionType})`}
                              </p>
                            </div>
                          </div>
                        )}

                        {(proc.votingDate || (proc.votingDates && proc.votingDates.length > 0)) && (
                          <div className="bg-white p-2.5 rounded-lg border border-slate-200/80 flex items-start gap-2 shadow-2xs">
                            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                            <div>
                              <span className="font-extrabold text-slate-800 block text-[11px]">
                                Discutido e Votado na Ordem do Dia
                              </span>
                              <p className="text-slate-600 text-[11px]">
                                {proc.votingDate && <>Data: <strong className="text-slate-900">{proc.votingDate}</strong></>}
                                {proc.votingStage && <span className="block text-slate-500 font-semibold">{proc.votingStage}</span>}
                                {proc.votingDates && proc.votingDates.length > 1 && (
                                  <span className="block text-[10px] text-slate-500">
                                    Datas: {proc.votingDates.join(' • ')}
                                  </span>
                                )}
                              </p>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Anexo PDF do Portal de Transparência */}
                  {(proc.pdfUrl || (proc.attachments && proc.attachments.length > 0)) && (
                    <div className="bg-rose-50/80 border border-rose-200 p-3 rounded-xl flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <Paperclip className="w-5 h-5 text-rose-600 shrink-0" />
                        <div className="min-w-0">
                          <span className="text-xs font-black text-rose-950 block">Anexo do Projeto (Portal de Itapuranga)</span>
                          <span className="text-xs text-rose-800 font-medium truncate block">{proc.pdfTitle || proc.attachments?.[0]?.title || 'Documento Oficial em PDF'}</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setActivePdfUrl({
                              url: proc.pdfUrl || proc.attachments?.[0]?.url || '',
                              title: `${getFullProcessTitle(proc)} - Anexo PDF Portal`
                            });
                          }}
                          className="px-3.5 py-1.5 bg-rose-700 hover:bg-rose-800 text-white font-black text-xs rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer shadow-xs"
                        >
                          <Paperclip className="w-4 h-4" />
                          <span>Visualizar PDF</span>
                        </button>
                        <a
                          href={proc.pdfUrl || proc.attachments?.[0]?.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-1.5 bg-white text-rose-800 border border-rose-300 hover:bg-rose-100 font-bold text-xs rounded-lg flex items-center justify-center transition-colors"
                          title="Baixar arquivo diretamente"
                        >
                          <Download className="w-4 h-4" />
                        </a>
                      </div>
                    </div>
                  )}

                  {/* Expanded View Section: Chronological Tramitações Preview */}
                  {isExpanded && (
                    <div className="pt-3 border-t border-slate-200 space-y-3 animate-in fade-in duration-200">
                      <div className="flex items-center justify-between text-xs font-extrabold text-slate-800 uppercase tracking-wider">
                        <span className="flex items-center gap-1.5">
                          <Clock className="w-4 h-4 text-emerald-600" />
                          Histórico da Tramitação ({proc.tramitacoes.length} registros)
                        </span>
                        <span className="text-slate-500 font-semibold text-xs">
                          Data de Autuação: {new Date(proc.createdAt).toLocaleDateString('pt-BR')}
                        </span>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                        {proc.tramitacoes.map((t, idx) => (
                          <div key={t.id || idx} className="bg-slate-50 border border-slate-200 p-3 rounded-xl text-xs flex flex-col justify-between">
                            <div>
                              <div className="flex items-center justify-between font-bold text-slate-900 mb-1">
                                <span className="text-emerald-800 font-extrabold">{t.action}</span>
                                <span className="text-[11px] text-slate-500 font-mono">{t.date}</span>
                              </div>
                              <div className="text-xs text-slate-600 space-y-0.5 my-1.5">
                                <p><strong>Origem:</strong> {t.origin}</p>
                                <p><strong>Destino:</strong> {t.destination}</p>
                              </div>
                            </div>
                            {t.despacho && (
                              <p className="text-xs text-slate-700 italic mt-2 border-l-2 border-emerald-500 pl-2 bg-white p-2 rounded-lg border border-slate-100">
                                "{t.despacho}"
                              </p>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Card Footer Actions */}
                <div className="p-3 bg-slate-50 border-t border-slate-100 flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => toggleCardExpansion(proc.id)}
                    className="flex items-center gap-1 text-slate-600 hover:text-emerald-700 text-xs font-bold px-2.5 py-1.5 rounded bg-white border border-slate-200 hover:border-emerald-300 transition-colors"
                  >
                    {isExpanded ? (
                      <>
                        <ChevronUp className="w-3.5 h-3.5 text-emerald-600" />
                        <span>Recolher</span>
                      </>
                    ) : (
                      <>
                        <ChevronDown className="w-3.5 h-3.5 text-slate-500" />
                        <span>Ver Detalhes</span>
                      </>
                    )}
                  </button>

                  <div className="flex items-center gap-2">
                    {/* Botão Principal: Fazer Despacho */}
                    <button
                      type="button"
                      onClick={() => handleOpenDespachoForProcess(proc)}
                      className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs rounded-lg transition-colors shadow-sm cursor-pointer"
                      title="Despachar para Gabinete, Assessoria Jurídica, Secretaria ou Comissões"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>Fazer Despacho</span>
                    </button>

                    {/* Menu Dropdown de Ações */}
                    <div className="relative">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setOpenProcessMenuId(openProcessMenuId === proc.id ? null : proc.id);
                        }}
                        className={`p-1.5 rounded-lg border transition-colors cursor-pointer flex items-center justify-center ${
                          openProcessMenuId === proc.id
                            ? 'bg-slate-200 border-slate-400 text-slate-900'
                            : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                        }`}
                        title="Mais opções da propositura"
                      >
                        <MoreVertical className="w-4 h-4" />
                      </button>

                      {openProcessMenuId === proc.id && (
                        <div
                          onClick={(e) => e.stopPropagation()}
                          className="absolute right-0 bottom-full mb-1.5 w-56 bg-white rounded-xl shadow-2xl border border-slate-200 py-1.5 z-40 text-xs font-semibold text-slate-800 animate-in fade-in slide-in-from-bottom-2 duration-150"
                        >
                          {(proc.pdfUrl || (proc.attachments && proc.attachments.length > 0)) && (
                            <button
                              type="button"
                              onClick={() => {
                                setOpenProcessMenuId(null);
                                setActivePdfUrl({
                                  url: proc.pdfUrl || proc.attachments?.[0]?.url || '',
                                  title: `${getFullProcessTitle(proc)} - Documento PDF`
                                });
                              }}
                              className="w-full px-3 py-2 text-left hover:bg-slate-50 flex items-center gap-2 text-rose-700 font-bold cursor-pointer"
                            >
                              <Paperclip className="w-3.5 h-3.5 text-rose-600" />
                              <span>Visualizar Arquivo PDF</span>
                            </button>
                          )}

                          <button
                            type="button"
                            onClick={() => {
                              setOpenProcessMenuId(null);
                              setActiveProcessDetail(proc);
                              setActiveTabDetail('tramitacoes');
                            }}
                            className="w-full px-3 py-2 text-left hover:bg-slate-50 flex items-center gap-2 text-slate-700 font-bold cursor-pointer"
                          >
                            <Clock className="w-3.5 h-3.5 text-emerald-600" />
                            <span>Histórico ({proc.tramitacoes?.length || 0})</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              setOpenProcessMenuId(null);
                              setActiveProcessDetail(proc);
                              setActiveTabDetail('capa');
                            }}
                            className="w-full px-3 py-2 text-left hover:bg-slate-50 flex items-center gap-2 text-slate-700 font-bold cursor-pointer"
                          >
                            <Briefcase className="w-3.5 h-3.5 text-slate-600" />
                            <span>Capa Processual e Autos</span>
                          </button>

                          {onNavigate && (
                            <button
                              type="button"
                              onClick={() => {
                                setOpenProcessMenuId(null);
                                onNavigate('commissions');
                              }}
                              className="w-full px-3 py-2 text-left hover:bg-slate-50 flex items-center gap-2 text-purple-700 font-bold cursor-pointer"
                            >
                              <Layers className="w-3.5 h-3.5 text-purple-600" />
                              <span>Módulo Comissões</span>
                            </button>
                          )}

                          {onImportProcessToAta && (
                            <button
                              type="button"
                              onClick={() => {
                                setOpenProcessMenuId(null);
                                onImportProcessToAta(proc);
                              }}
                              className="w-full px-3 py-2 text-left hover:bg-slate-50 flex items-center gap-2 text-blue-700 font-bold cursor-pointer"
                            >
                              <Plus className="w-3.5 h-3.5 text-blue-600" />
                              <span>Incluir na Pauta da Sessão</span>
                            </button>
                          )}

                          <div className="border-t border-slate-100 my-1"></div>

                          <button
                            type="button"
                            onClick={() => {
                              setOpenProcessMenuId(null);
                              onDeleteProcess(proc.id);
                            }}
                            className="w-full px-3 py-2 text-left hover:bg-red-50 text-red-600 flex items-center gap-2 font-bold cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5 text-red-500" />
                            <span>Excluir Propositura</span>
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
      ) : (
        /* TABELA DE PROCESSOS LEGISLATIVOS */
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs sm:text-sm">
              <thead>
                <tr className="bg-slate-100 text-slate-800 font-extrabold border-b border-slate-200 uppercase tracking-wider text-xs">
                  <th className="py-3.5 px-4">Nº Processo</th>
                  <th className="py-3.5 px-4">Categoria / Tipo</th>
                  <th className="py-3.5 px-4">Autor / Origem</th>
                  <th className="py-3.5 px-4">Ementa</th>
                  <th className="py-3.5 px-4">Localização / Setor</th>
                  <th className="py-3.5 px-4">Trâmite em Plenário</th>
                  <th className="py-3.5 px-4 text-center">Situação</th>
                  <th className="py-3.5 px-4 text-right">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-slate-800 font-medium">
                {pagedProcesses.map((proc) => (
                  <tr key={proc.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-4 px-4 font-bold font-mono text-emerald-950 whitespace-nowrap text-xs sm:text-sm">
                      <div className="flex items-center gap-2">
                        <span className="bg-emerald-100/90 text-emerald-900 px-2.5 py-1 rounded-md border border-emerald-300 font-extrabold text-xs">
                          {getFullProcessTitle(proc)}
                        </span>
                        {proc.urgency !== 'normal' && (
                          <span className="px-2 py-0.5 text-[10px] font-black bg-rose-100 text-rose-800 border border-rose-200 rounded uppercase">
                            {proc.urgency === 'urgencia_especial' ? 'Urgência Esp.' : 'Urgente'}
                          </span>
                        )}
                      </div>
                      {proc.protocolNumber && (
                        <div className="text-xs text-slate-500 font-mono mt-1">
                          Prot: <strong className="text-slate-700">{proc.protocolNumber}</strong>
                        </div>
                      )}
                    </td>
                    <td className="py-4 px-4 whitespace-nowrap">
                      <span className="text-xs text-slate-700 uppercase font-extrabold bg-slate-100 px-2.5 py-1 rounded border border-slate-200">
                        {proc.category === 'processo_legislativo' ? 'Processo Legislativo' : 'Processo Administrativo'}
                      </span>
                    </td>
                    <td className="py-4 px-4 font-bold text-slate-900 text-xs sm:text-sm">
                      {proc.author}
                    </td>
                    <td className="py-4 px-4 max-w-md text-slate-800 leading-relaxed text-xs sm:text-sm font-medium">
                      {proc.summary}
                    </td>
                    <td className="py-4 px-4 text-slate-700 max-w-xs text-xs sm:text-sm">
                      <div className="font-extrabold text-slate-900 truncate flex items-center gap-1.5">
                        <Building2 className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                        <span>{proc.currentLocation || proc.tramitacoes?.[proc.tramitacoes.length - 1]?.destination || 'Secretaria Geral'}</span>
                      </div>
                      {proc.commission ? (
                        <div className="text-[11px] text-purple-700 font-semibold truncate mt-0.5">
                          {proc.commission}{proc.rapporteur ? ` (Rel: ${proc.rapporteur})` : ''}
                        </div>
                      ) : (
                        <div className="text-[11px] text-slate-500 font-medium truncate mt-0.5">
                          {proc.tramitacoes?.[proc.tramitacoes.length - 1]?.action || 'Autuado'}
                        </div>
                      )}
                    </td>
                    <td className="py-4 px-4 text-xs whitespace-nowrap">
                      {proc.presentationDate && (
                        <div className="text-blue-800 font-bold flex items-center gap-1">
                          <span>Expediente:</span>
                          <span className="font-mono">{proc.presentationDate}</span>
                        </div>
                      )}
                      {proc.votingDate && (
                        <div className="text-emerald-800 font-bold flex items-center gap-1">
                          <span>Votação:</span>
                          <span className="font-mono">{proc.votingDate}</span>
                        </div>
                      )}
                      {!proc.presentationDate && !proc.votingDate && (
                        <span className="text-slate-400 italic">Em tramitação</span>
                      )}
                    </td>
                    <td className="py-4 px-4 text-center whitespace-nowrap">
                      <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase border ${getStatusBadgeClass(proc.status)}`}>
                        {getStatusLabel(proc.status)}
                      </span>
                    </td>
                    <td className="py-4 px-4 text-right whitespace-nowrap">
                      <div className="flex items-center justify-end gap-2">
                        {/* Fazer Despacho */}
                        <button
                          type="button"
                          onClick={() => handleOpenDespachoForProcess(proc)}
                          className="flex items-center gap-1 px-2.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs rounded-lg transition-colors shadow-xs cursor-pointer"
                          title="Fazer Despacho para Gabinete, Assessoria Jurídica, Secretaria ou Comissões"
                        >
                          <Send className="w-3.5 h-3.5" />
                          <span>Despachar</span>
                        </button>

                        {/* Menu Dropdown de Ações */}
                        <div className="relative">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setOpenProcessMenuId(openProcessMenuId === `tbl_${proc.id}` ? null : `tbl_${proc.id}`);
                            }}
                            className={`p-1.5 rounded-lg border transition-colors cursor-pointer flex items-center justify-center ${
                              openProcessMenuId === `tbl_${proc.id}`
                                ? 'bg-slate-200 border-slate-400 text-slate-900'
                                : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                            }`}
                            title="Mais opções da propositura"
                          >
                            <MoreVertical className="w-4 h-4" />
                          </button>

                          {openProcessMenuId === `tbl_${proc.id}` && (
                            <div
                              onClick={(e) => e.stopPropagation()}
                              className="absolute right-0 bottom-full mb-1.5 w-56 bg-white rounded-xl shadow-2xl border border-slate-200 py-1.5 z-40 text-xs font-semibold text-slate-800 text-left animate-in fade-in slide-in-from-bottom-2 duration-150"
                            >
                              {(proc.pdfUrl || (proc.attachments && proc.attachments.length > 0)) && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    setOpenProcessMenuId(null);
                                    setActivePdfUrl({
                                      url: proc.pdfUrl || proc.attachments?.[0]?.url || '',
                                      title: `${getFullProcessTitle(proc)} - Documento PDF`
                                    });
                                  }}
                                  className="w-full px-3 py-2 text-left hover:bg-slate-50 flex items-center gap-2 text-rose-700 font-bold cursor-pointer"
                                >
                                  <Paperclip className="w-3.5 h-3.5 text-rose-600" />
                                  <span>Visualizar Arquivo PDF</span>
                                </button>
                              )}

                              <button
                                type="button"
                                onClick={() => {
                                  setOpenProcessMenuId(null);
                                  setActiveProcessDetail(proc);
                                  setActiveTabDetail('tramitacoes');
                                }}
                                className="w-full px-3 py-2 text-left hover:bg-slate-50 flex items-center gap-2 text-slate-700 font-bold cursor-pointer"
                              >
                                <Clock className="w-3.5 h-3.5 text-emerald-600" />
                                <span>Histórico ({proc.tramitacoes?.length || 0})</span>
                              </button>

                              <button
                                type="button"
                                onClick={() => {
                                  setOpenProcessMenuId(null);
                                  setActiveProcessDetail(proc);
                                  setActiveTabDetail('capa');
                                }}
                                className="w-full px-3 py-2 text-left hover:bg-slate-50 flex items-center gap-2 text-slate-700 font-bold cursor-pointer"
                              >
                                <Briefcase className="w-3.5 h-3.5 text-slate-600" />
                                <span>Capa Processual e Autos</span>
                              </button>

                              {onNavigate && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    setOpenProcessMenuId(null);
                                    onNavigate('commissions');
                                  }}
                                  className="w-full px-3 py-2 text-left hover:bg-slate-50 flex items-center gap-2 text-purple-700 font-bold cursor-pointer"
                                >
                                  <Layers className="w-3.5 h-3.5 text-purple-600" />
                                  <span>Módulo Comissões</span>
                                </button>
                              )}

                              {onImportProcessToAta && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    setOpenProcessMenuId(null);
                                    onImportProcessToAta(proc);
                                  }}
                                  className="w-full px-3 py-2 text-left hover:bg-slate-50 flex items-center gap-2 text-blue-700 font-bold cursor-pointer"
                                >
                                  <Plus className="w-3.5 h-3.5 text-blue-600" />
                                  <span>Incluir na Pauta da Sessão</span>
                                </button>
                              )}

                              <div className="border-t border-slate-100 my-1"></div>

                              <button
                                type="button"
                                onClick={() => {
                                  setOpenProcessMenuId(null);
                                  onDeleteProcess(proc.id);
                                }}
                                className="w-full px-3 py-2 text-left hover:bg-red-50 text-red-600 flex items-center gap-2 font-bold cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5 text-red-500" />
                                <span>Excluir Propositura</span>
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Pagination Bar */}
      {filteredProcesses.length > PROCESSES_PER_PAGE && (
        <div className="bg-white rounded-xl shadow-xs border border-slate-200 p-4 flex flex-wrap items-center justify-between gap-3">
          <div className="text-xs text-slate-600 font-medium">
            Página <strong className="text-slate-900">{safeCurrentPage}</strong> de <strong className="text-slate-900">{totalPages}</strong> ({filteredProcesses.length} proposituras encontradas)
          </div>

          <div className="flex items-center gap-1">
            <button
              type="button"
              disabled={safeCurrentPage <= 1}
              onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
              className={`px-3 py-1.5 text-xs font-bold rounded-lg border transition-colors ${
                safeCurrentPage <= 1
                  ? 'bg-slate-100 text-slate-400 border-slate-200 cursor-not-allowed'
                  : 'bg-white text-slate-700 hover:bg-slate-100 border-slate-300 cursor-pointer'
              }`}
            >
              Anterior
            </button>

            {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
              let pageNum: number;
              if (totalPages <= 5) {
                pageNum = i + 1;
              } else if (safeCurrentPage <= 3) {
                pageNum = i + 1;
              } else if (safeCurrentPage >= totalPages - 2) {
                pageNum = totalPages - 4 + i;
              } else {
                pageNum = safeCurrentPage - 2 + i;
              }

              return (
                <button
                  key={pageNum}
                  type="button"
                  onClick={() => setCurrentPage(pageNum)}
                  className={`w-8 h-8 rounded-lg text-xs font-bold border transition-colors cursor-pointer ${
                    safeCurrentPage === pageNum
                      ? 'bg-emerald-600 text-white border-emerald-600'
                      : 'bg-white text-slate-700 hover:bg-slate-100 border-slate-300'
                  }`}
                >
                  {pageNum}
                </button>
              );
            })}

            <button
              type="button"
              disabled={safeCurrentPage >= totalPages}
              onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
              className={`px-3 py-1.5 text-xs font-bold rounded-lg border transition-colors ${
                safeCurrentPage >= totalPages
                  ? 'bg-slate-100 text-slate-400 border-slate-200 cursor-not-allowed'
                  : 'bg-white text-slate-700 hover:bg-slate-100 border-slate-300 cursor-pointer'
              }`}
            >
              Próxima
            </button>
          </div>
        </div>
      )}

      {/* Modal: Autuar Novo Processo */}
      {isAutuarModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-xl shadow-2xl border border-slate-200 w-full max-w-2xl overflow-hidden my-8 animate-in fade-in zoom-in-95 duration-200">
            <div className="bg-slate-900 text-white p-5 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-emerald-400" />
                <h3 className="text-sm font-bold uppercase tracking-wider">
                  Termo de Autuação de Processo
                </h3>
              </div>
              <button
                onClick={() => {
                  setIsAutuarModalOpen(false);
                  if (onClearSelectedProtocol) onClearSelectedProtocol();
                }}
                className="text-slate-400 hover:text-white p-1 rounded-lg transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateProcess} className="p-6 space-y-4 text-xs">
              {/* Protocol Link Alert */}
              {selectedProtocolId && (() => {
                const linkedProt = protocols.find(p => p.id === selectedProtocolId);
                return (
                  <div className="bg-emerald-50 border border-emerald-300 rounded-xl p-3.5 space-y-1.5 text-emerald-950 shadow-xs">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                        <span className="font-extrabold text-xs uppercase tracking-wide text-emerald-900">
                          Autuação vinculada ao Protocolo Geral
                        </span>
                      </div>
                      <span className="font-mono font-black text-sm bg-white px-2.5 py-0.5 rounded border border-emerald-200 text-emerald-900">
                        {linkedProt?.protocolNumber || 'Protocolo'}
                      </span>
                    </div>
                    {linkedProt && (
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-[11px] pt-1.5 border-t border-emerald-200/60 text-emerald-900">
                        <div><strong className="text-emerald-950">Doc. Origem:</strong> {linkedProt.documentType} nº {linkedProt.documentNumber}</div>
                        <div><strong className="text-emerald-950">Autor:</strong> {linkedProt.authorName}</div>
                        <div><strong className="text-emerald-950">Data:</strong> {linkedProt.date} às {linkedProt.time}</div>
                      </div>
                    )}
                  </div>
                );
              })()}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-700 font-bold mb-1">
                    Categoria do Processo <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as ProcessCategory)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                  >
                    <option value="processo_legislativo">Processo Legislativo (Propositura)</option>
                    <option value="processo_administrativo">Processo Administrativo (Interno)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-700 font-bold mb-1">
                    Regime de Tramitação / Urgência
                  </label>
                  <select
                    value={urgency}
                    onChange={(e) => setUrgency(e.target.value as ProcessUrgency)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 font-bold"
                  >
                    <option value="normal">Tramitação Ordinária (Normal)</option>
                    <option value="urgencia">Regime de Urgência</option>
                    <option value="urgencia_especial">Urgência Especial (Plenário)</option>
                  </select>
                </div>
              </div>

              {/* Tipo de Propositura e Ano de Exercício */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-700 font-bold mb-1">
                    Tipo de Propositura <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={propType}
                    onChange={(e) => {
                      const nextT = e.target.value as PropositionType;
                      setPropType(nextT);
                      const seq = getNextSequenceForType(nextT, processYear, processes, protocols);
                      setProjectNumInput(seq.formattedNext);
                    }}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 font-bold"
                  >
                    {PROPOSITION_TYPES.map((t) => (
                      <option key={t} value={t}>{t}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-slate-700 font-bold mb-1">
                    Ano do Exercício <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="number"
                    value={processYear}
                    onChange={(e) => {
                      const yr = parseInt(e.target.value) || new Date().getFullYear();
                      setProcessYear(yr);
                      const aut = getNextProcessAutuacaoNumber(yr, processes);
                      setProcessAutuacaoNum(aut.formattedAutuacao);
                      const seq = getNextSequenceForType(propType, yr, processes, protocols);
                      setProjectNumInput(seq.formattedNext);
                    }}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 font-bold font-mono"
                  />
                </div>
              </div>

              {/* Composição Tripartite: Processo + Projeto + Ano */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-emerald-50/50 p-3.5 rounded-xl border border-emerald-200">
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="block text-emerald-950 font-extrabold text-xs">
                      1. Nº do Processo (Autuação) <span className="text-red-500">*</span>
                    </label>
                    <span className="text-[10px] text-emerald-800 font-bold">Seq. Geral no Ano</span>
                  </div>
                  <input
                    type="text"
                    required
                    placeholder="Ex: 2.180 ou 12"
                    value={processAutuacaoNum}
                    onChange={(e) => setProcessAutuacaoNum(e.target.value)}
                    className="w-full bg-white border border-emerald-300 rounded-lg px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 font-mono font-bold"
                  />
                  <p className="text-[10px] text-emerald-800 mt-1">
                    Sugerido: <strong>{nextAutuacaoInfo.formattedAutuacao}</strong> (último: {nextAutuacaoInfo.nextNumber > 1 ? formatNumberWithDot(nextAutuacaoInfo.nextNumber - 1) : 'Nenhum'})
                  </p>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="block text-emerald-950 font-extrabold text-xs">
                      2. Nº do Projeto ({typeSeqInfo.acronym}) <span className="text-red-500">*</span>
                    </label>
                    <span className="text-[10px] text-emerald-800 font-bold">Seq. por Espécie</span>
                  </div>
                  <input
                    type="text"
                    required
                    placeholder="Ex: 2.880 ou 35"
                    value={projectNumInput}
                    onChange={(e) => setProjectNumInput(e.target.value)}
                    className="w-full bg-white border border-emerald-300 rounded-lg px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 font-mono font-bold"
                  />
                  <p className="text-[10px] text-emerald-800 mt-1">
                    Sugerido para {typeSeqInfo.acronym}: <strong>{typeSeqInfo.formattedNext}</strong> (último: {typeSeqInfo.lastNumber || 'Nenhum'})
                  </p>
                </div>
              </div>

              {/* Destaque Visual do Padrão Oficial Tripartite */}
              <div className="bg-gradient-to-r from-slate-900 via-emerald-950 to-slate-900 text-white p-4 rounded-xl border border-emerald-500/40 shadow-sm">
                <div className="flex items-center justify-between text-[11px] mb-1">
                  <span className="font-extrabold uppercase tracking-wider text-emerald-400 flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5" />
                    Número Oficial do Processo (n.processo/n.projeto/ano)
                  </span>
                  <span className="text-[10px] bg-emerald-800 text-emerald-200 px-2 py-0.5 rounded font-bold uppercase">
                    3 Informações Unificadas
                  </span>
                </div>
                <div className="font-mono text-xl sm:text-2xl font-black text-emerald-300 tracking-wider">
                  ({formatProcessNumberDisplay(previewProcessNumber)})
                </div>
                <div className="text-[11px] text-slate-300 mt-2 pt-2 border-t border-white/10 flex flex-wrap items-center gap-x-4 gap-y-1">
                  <span>• Nº do Processo (Autuação): <strong className="text-white">{processAutuacaoNum || '—'}</strong></span>
                  <span>• Nº do Projeto ({typeSeqInfo.acronym}): <strong className="text-white">{projectNumInput || '—'}</strong></span>
                  <span>• Exercício: <strong className="text-white">{processYear}</strong></span>
                </div>
              </div>

              <div>
                <label className="block text-slate-700 font-bold mb-1">
                  Autor / Interessado <span className="text-red-500">*</span>
                </label>
                <AuthorCombobox
                  value={author}
                  onChange={setAuthor}
                  councillors={councillors}
                  required
                  placeholder="Selecione na tabela de autores ou digite..."
                />
              </div>

              <div>
                <label className="block text-slate-700 font-bold mb-1">
                  Ementa / Síntese do Objeto <span className="text-red-500">*</span>
                </label>
                <textarea
                  required
                  rows={3}
                  placeholder="Resumo oficial da ementa a constar na capa do processo..."
                  value={summary}
                  onChange={(e) => setSummary(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg p-3 text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                />
              </div>

              {/* Localização Inicial dos Autos */}
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 space-y-2.5">
                <div>
                  <label className="block text-slate-800 font-extrabold mb-1">
                    Localização Inicial / Setor de Guarda dos Autos
                  </label>
                  <p className="text-[11px] text-slate-500 mb-2">
                    Indique onde os autos do processo ficarão custodiados inicialmente.
                  </p>
                </div>

                <div className="flex flex-wrap gap-1.5 mb-2">
                  <button
                    type="button"
                    onClick={() => setInitialDepartment('Secretaria Geral da Câmara')}
                    className={`px-2.5 py-1 rounded text-[11px] font-bold border transition-colors cursor-pointer ${
                      initialDepartment === 'Secretaria Geral da Câmara'
                        ? 'bg-emerald-600 text-white border-emerald-600'
                        : 'bg-white text-slate-700 hover:bg-slate-100 border-slate-300'
                    }`}
                  >
                    📑 Secretaria da Câmara
                  </button>
                  <button
                    type="button"
                    onClick={() => setInitialDepartment('Gabinete do Presidente')}
                    className={`px-2.5 py-1 rounded text-[11px] font-bold border transition-colors cursor-pointer ${
                      initialDepartment === 'Gabinete do Presidente'
                        ? 'bg-emerald-600 text-white border-emerald-600'
                        : 'bg-white text-slate-700 hover:bg-slate-100 border-slate-300'
                    }`}
                  >
                    🏛️ Gabinete da Presidência
                  </button>
                  <button
                    type="button"
                    onClick={() => setInitialDepartment('Assessoria Jurídica da Câmara')}
                    className={`px-2.5 py-1 rounded text-[11px] font-bold border transition-colors cursor-pointer ${
                      initialDepartment === 'Assessoria Jurídica da Câmara'
                        ? 'bg-emerald-600 text-white border-emerald-600'
                        : 'bg-white text-slate-700 hover:bg-slate-100 border-slate-300'
                    }`}
                  >
                    ⚖️ Assessoria Jurídica
                  </button>
                  <button
                    type="button"
                    onClick={() => setInitialDepartment('Diretoria do Processo Legislativo')}
                    className={`px-2.5 py-1 rounded text-[11px] font-bold border transition-colors cursor-pointer ${
                      initialDepartment === 'Diretoria do Processo Legislativo'
                        ? 'bg-emerald-600 text-white border-emerald-600'
                        : 'bg-white text-slate-700 hover:bg-slate-100 border-slate-300'
                    }`}
                  >
                    👥 Diretoria Legislativa
                  </button>
                </div>

                <DepartmentCombobox
                  value={initialDepartment}
                  onChange={setInitialDepartment}
                  required
                  placeholder="Selecione ou digite o setor inicial..."
                />

                <div className="bg-blue-50/80 border border-blue-200 rounded-lg p-2.5 text-[11px] text-blue-950 flex items-start gap-2">
                  <Clock className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                  <div>
                    <strong>Despachos Regimentais Posteriores:</strong> A autuação abre formalmente o processo. O encaminhamento para Comissões Permanentes, Assessoria Jurídica, Gabinete da Presidência ou outros setores pode ser feito a qualquer momento pelo botão <strong>"Fazer Despacho"</strong>.
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-slate-700 font-bold mb-1">
                  Observações Iniciais do Termo de Autuação
                </label>
                <input
                  type="text"
                  placeholder="Ex: Anexado expediente original com certidões e folhas rubricadas..."
                  value={coverNotes}
                  onChange={(e) => setCoverNotes(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                />
              </div>

              <div className="pt-4 border-t border-slate-200 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsAutuarModalOpen(false)}
                  className="px-4 py-2 text-slate-600 hover:text-slate-900 font-semibold"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="flex items-center gap-2 px-6 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-lg shadow-md shadow-emerald-600/20 cursor-pointer"
                >
                  <Briefcase className="w-4 h-4" />
                  Confirmar Autuação
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Process Detail & Tramitações / Printable Cover Page */}
      {activeProcessDetail && (
        <div className="fixed inset-0 bg-slate-900/70 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-xl shadow-2xl border border-slate-200 w-full max-w-4xl overflow-hidden my-8 flex flex-col max-h-[90vh]">
            {/* Header */}
            <div className="bg-slate-900 text-white p-4 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-emerald-600 text-white font-mono font-black text-xs sm:text-sm rounded-lg border border-emerald-500 shadow-xs">
                  {getFullProcessTitle(activeProcessDetail)}
                </div>
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-white">
                    Autor: {activeProcessDetail.author}
                  </h3>
                  <p className="text-[10px] text-slate-400 font-mono">
                    Data de Autuação: {new Date(activeProcessDetail.createdAt).toLocaleDateString('pt-BR')}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setActiveTabDetail(activeTabDetail === 'tramitacoes' ? 'capa' : 'tramitacoes')}
                  className="flex items-center gap-1 px-3 py-1 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold rounded border border-slate-700 transition-colors"
                >
                  {activeTabDetail === 'tramitacoes' ? 'Ver Capa do Processo' : 'Ver Histórico de Tramitação'}
                </button>
                <button
                  onClick={() => setActiveProcessDetail(null)}
                  className="text-slate-400 hover:text-white p-1 rounded transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Content Tabs */}
            <div className="p-6 overflow-y-auto flex-1 space-y-6 text-xs">
              {activeTabDetail === 'tramitacoes' ? (
                <>
                  {/* Summary Box */}
                  <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-bold uppercase text-slate-500">Objeto / Ementa do Processo</span>
                      <span className={`px-2.5 py-0.5 text-[10px] font-bold rounded-full uppercase border ${getStatusBadgeClass(activeProcessDetail.status)}`}>
                        {getStatusLabel(activeProcessDetail.status)}
                      </span>
                    </div>
                    <p className="text-slate-800 font-medium text-xs leading-relaxed">
                      {activeProcessDetail.summary}
                    </p>
                    <div className="pt-2 border-t border-slate-200 flex flex-wrap gap-4 text-[11px] text-slate-600">
                      <div>
                        <span className="font-bold">Localização Atual:</span>{' '}
                        <strong className="text-blue-900 bg-blue-50 px-2 py-0.5 rounded border border-blue-200">
                          {activeProcessDetail.currentLocation || (activeProcessDetail.tramitacoes?.[activeProcessDetail.tramitacoes.length - 1]?.destination) || 'Secretaria Geral da Câmara'}
                        </strong>
                      </div>
                      <div><span className="font-bold">Comissão:</span> {activeProcessDetail.commission || 'Nenhuma'}</div>
                      <div><span className="font-bold">Relator:</span> {activeProcessDetail.rapporteur || 'Não designado'}</div>
                      {activeProcessDetail.protocolNumber && (
                        <div><span className="font-bold">Protocolo de Origem:</span> <strong className="font-mono">{activeProcessDetail.protocolNumber}</strong></div>
                      )}
                    </div>
                  </div>

                  {/* Anexo PDF do Portal no Modal */}
                  {(activeProcessDetail.pdfUrl || (activeProcessDetail.attachments && activeProcessDetail.attachments.length > 0)) && (
                    <div className="bg-rose-50 border border-rose-200 p-4 rounded-xl flex items-center justify-between gap-3 shadow-xs">
                      <div className="flex items-center gap-3">
                        <Paperclip className="w-5 h-5 text-rose-600 shrink-0" />
                        <div>
                          <span className="text-xs font-black text-rose-950 block">Anexo do Projeto de Lei (Portal de Transparência)</span>
                          <span className="text-xs text-rose-800 font-medium line-clamp-1">{activeProcessDetail.pdfTitle || activeProcessDetail.attachments?.[0]?.title || 'Documento Oficial em PDF'}</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => setActivePdfUrl({
                            url: activeProcessDetail.pdfUrl || activeProcessDetail.attachments?.[0]?.url || '',
                            title: `${getFullProcessTitle(activeProcessDetail)} - Anexo PDF Portal`
                          })}
                          className="px-4 py-2 bg-rose-700 hover:bg-rose-800 text-white font-black text-xs rounded-lg flex items-center gap-2 transition-all shadow-md hover:shadow-lg cursor-pointer"
                        >
                          <Eye className="w-4 h-4" />
                          <span>Visualizar PDF</span>
                        </button>
                        <a
                          href={activeProcessDetail.pdfUrl || activeProcessDetail.attachments?.[0]?.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-3 py-2 bg-white text-rose-800 border border-rose-300 hover:bg-rose-100 font-black text-xs rounded-lg flex items-center gap-1.5 transition-colors"
                          title="Baixar arquivo diretamente"
                        >
                          <Download className="w-4 h-4" />
                          <span>Baixar</span>
                        </a>
                      </div>
                    </div>
                  )}

                  {/* Form to Register New Tramitação / Despacho Step */}
                  <div className="bg-gradient-to-br from-emerald-50/70 via-white to-blue-50/50 border border-emerald-300 rounded-xl p-4 sm:p-5 space-y-4 shadow-sm">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2 font-black text-emerald-950 text-xs sm:text-sm uppercase tracking-wider">
                        <Send className="w-4 h-4 text-emerald-600" />
                        <span>Novo Despacho / Encaminhamento dos Autos</span>
                      </div>
                      <span className="text-[11px] font-bold text-slate-500">
                        Localização atual: <strong className="text-slate-800">{tramOrigin}</strong>
                      </span>
                    </div>

                    {/* Quick Preset Buttons */}
                    <div className="space-y-1.5">
                      <span className="text-[10px] font-black uppercase text-slate-500 tracking-wider block">
                        Destinos Frequentes (Clique para preencher em 1 clique):
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            setTramDest('Assessoria Jurídica da Câmara');
                            setTramAction('Encaminhamento para Emissão de Parecer Jurídico');
                            setTramDespacho('Encaminho à Assessoria Jurídica da Câmara para exame de legalidade, constitucionalidade e emissão de parecer.');
                            setTramNewStatus('em_analise_juridica');
                            setSelectedCommission('');
                          }}
                          className="px-2.5 py-1.5 rounded-lg text-xs font-bold bg-purple-50 hover:bg-purple-100 text-purple-900 border border-purple-200 transition-colors flex items-center gap-1 cursor-pointer"
                        >
                          <Scale className="w-3.5 h-3.5 text-purple-700" />
                          <span>⚖️ Assessoria Jurídica</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            setTramDest('Gabinete do Presidente');
                            setTramAction('Remessa ao Gabinete da Presidência');
                            setTramDespacho('Encaminho ao Gabinete da Presidência para análise e definição dos despachos regimentais.');
                            setTramNewStatus('autuado');
                            setSelectedCommission('');
                          }}
                          className="px-2.5 py-1.5 rounded-lg text-xs font-bold bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200 transition-colors flex items-center gap-1 cursor-pointer"
                        >
                          <Landmark className="w-3.5 h-3.5 text-amber-700" />
                          <span>🏛️ Gabinete do Presidente</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            setTramDest('Secretaria Geral da Câmara');
                            setTramAction('Remessa à Secretaria Geral para Providências');
                            setTramDespacho('Encaminho à Secretaria da Câmara para instrução, juntada de certidões e providências cabíveis.');
                            setTramNewStatus('autuado');
                            setSelectedCommission('');
                          }}
                          className="px-2.5 py-1.5 rounded-lg text-xs font-bold bg-blue-50 hover:bg-blue-100 text-blue-900 border border-blue-200 transition-colors flex items-center gap-1 cursor-pointer"
                        >
                          <FileCheck className="w-3.5 h-3.5 text-blue-700" />
                          <span>📑 Secretaria da Câmara</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            const ccjr = 'Comissão de Constituição, Justiça e Redação (CCJR)';
                            setTramDest(ccjr);
                            setSelectedCommission(ccjr);
                            setTramAction('Distribuição à Comissão de Constituição e Justiça');
                            setTramDespacho('Encaminho à Comissão de Constituição, Justiça e Redação para emissão de parecer no prazo regimental.');
                            setTramNewStatus('em_comissao');
                          }}
                          className="px-2.5 py-1.5 rounded-lg text-xs font-bold bg-indigo-50 hover:bg-indigo-100 text-indigo-900 border border-indigo-200 transition-colors flex items-center gap-1 cursor-pointer"
                        >
                          <Layers className="w-3.5 h-3.5 text-indigo-700" />
                          <span>👥 Comissão de CCJR</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            const cofp = 'Comissão de Finanças, Orçamento e Fiscalização';
                            setTramDest(cofp);
                            setSelectedCommission(cofp);
                            setTramAction('Distribuição à Comissão de Finanças');
                            setTramDespacho('Encaminho à Comissão de Finanças e Orçamento para exame de impacto financeiro e orçamentário.');
                            setTramNewStatus('em_comissao');
                          }}
                          className="px-2.5 py-1.5 rounded-lg text-xs font-bold bg-teal-50 hover:bg-teal-100 text-teal-900 border border-teal-200 transition-colors flex items-center gap-1 cursor-pointer"
                        >
                          <Layers className="w-3.5 h-3.5 text-teal-700" />
                          <span>👥 Comissão de Finanças</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            setTramDest('Plenário da Câmara Municipal');
                            setTramAction('Encaminhamento para Inclusão na Pauta da Sessão');
                            setTramDespacho('Matéria instruída e com pareceres concluídos. Encaminho ao Plenário para deliberação na Ordem do Dia.');
                            setTramNewStatus('pronto_para_pauta');
                            setSelectedCommission('');
                          }}
                          className="px-2.5 py-1.5 rounded-lg text-xs font-bold bg-emerald-50 hover:bg-emerald-100 text-emerald-900 border border-emerald-200 transition-colors flex items-center gap-1 cursor-pointer"
                        >
                          <Vote className="w-3.5 h-3.5 text-emerald-700" />
                          <span>🗳️ Plenário (Pauta)</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            setTramDest('Arquivo Geral da Câmara');
                            setTramAction('Arquivamento dos Autos');
                            setTramDespacho('Determino o arquivamento definitivo dos presentes autos, após os trâmites regimentais e legais.');
                            setTramNewStatus('arquivado');
                            setSelectedCommission('');
                          }}
                          className="px-2.5 py-1.5 rounded-lg text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-300 transition-colors flex items-center gap-1 cursor-pointer"
                        >
                          <Archive className="w-3.5 h-3.5 text-slate-600" />
                          <span>📁 Arquivo</span>
                        </button>
                      </div>
                    </div>

                    <form onSubmit={handleAddTramitacao} className="space-y-3.5 pt-2 border-t border-slate-200">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="block text-slate-700 font-extrabold mb-1">Setor / Órgão de Origem</label>
                          <DepartmentCombobox
                            value={tramOrigin}
                            onChange={setTramOrigin}
                            required
                            placeholder="Selecione o setor de origem..."
                          />
                        </div>

                        <div>
                          <label className="block text-slate-700 font-extrabold mb-1">Setor / Órgão de Destino</label>
                          <DepartmentCombobox
                            value={tramDest}
                            onChange={setTramDest}
                            required
                            placeholder="Selecione o setor de destino..."
                          />
                        </div>
                      </div>

                      {/* If destination is a commission, provide Commission & Rapporteur assignment */}
                      {(tramDest.toLowerCase().includes('comiss') || tramDest.toLowerCase().includes('ccjr') || Boolean(selectedCommission)) && (
                        <div className="bg-indigo-50/70 border border-indigo-200 rounded-lg p-3 space-y-3 animate-in fade-in duration-150">
                          <span className="text-[11px] font-black uppercase text-indigo-900 tracking-wider flex items-center gap-1.5">
                            <Layers className="w-3.5 h-3.5 text-indigo-600" />
                            Designação de Comissão e Relatoria
                          </span>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div>
                              <label className="block text-slate-700 font-bold mb-1">Comissão Permanente</label>
                              <select
                                value={selectedCommission || tramDest}
                                onChange={(e) => {
                                  setSelectedCommission(e.target.value);
                                  setTramDest(e.target.value);
                                }}
                                className="w-full bg-white border border-indigo-200 rounded-lg px-2.5 py-1.5 text-slate-900 font-bold text-xs"
                              >
                                {COMMISSIONS.map((c) => (
                                  <option key={c} value={c}>{c}</option>
                                ))}
                              </select>
                            </div>

                            <div>
                              <label className="block text-slate-700 font-bold mb-1">Relator Designado (Vereador - se houver)</label>
                              <select
                                value={selectedRapporteur}
                                onChange={(e) => setSelectedRapporteur(e.target.value)}
                                className="w-full bg-white border border-indigo-200 rounded-lg px-2.5 py-1.5 text-slate-900 font-bold text-xs"
                              >
                                <option value="">Ainda não designado</option>
                                {councillors.map((c) => (
                                  <option key={c.id} value={c.parliamentaryName}>
                                    {c.parliamentaryName} ({c.party})
                                  </option>
                                ))}
                              </select>
                            </div>
                          </div>
                        </div>
                      )}

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="block text-slate-700 font-extrabold mb-1">Ação / Tipo de Movimentação</label>
                          <input
                            type="text"
                            required
                            placeholder="Ex: Emissão de Parecer Favorável, Pauta da Sessão"
                            value={tramAction}
                            onChange={(e) => setTramAction(e.target.value)}
                            className="w-full bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 text-slate-900 font-medium"
                          />
                        </div>

                        <div>
                          <label className="block text-slate-700 font-extrabold mb-1">Atualizar Situação do Processo</label>
                          <select
                            value={tramNewStatus}
                            onChange={(e) => setTramNewStatus(e.target.value as any)}
                            className="w-full bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 text-slate-900 font-bold"
                          >
                            <option value="">Manter Situação Atual ({getStatusLabel(activeProcessDetail.status)})</option>
                            <option value="autuado">Autuado (Aguardando Despacho)</option>
                            <option value="em_analise_juridica">Em Análise Jurídica</option>
                            <option value="em_comissao">Em Comissão Permanente</option>
                            <option value="pronto_para_pauta">Pronto para Pauta</option>
                            <option value="em_discussao_plenario">Em Discussão no Plenário</option>
                            <option value="aprovado">Aprovado em Plenário</option>
                            <option value="rejeitado">Rejeitado</option>
                            <option value="sancionado">Sancionado</option>
                            <option value="promulgado">Promulgado</option>
                            <option value="arquivado">Arquivado</option>
                          </select>
                        </div>
                      </div>

                      <div>
                        <label className="block text-slate-700 font-extrabold mb-1">Despacho / Parecer / Texto da Decisão</label>
                        <textarea
                          rows={2}
                          placeholder="Informe o teor do despacho assinado ou manifestação..."
                          value={tramDespacho}
                          onChange={(e) => setTramDespacho(e.target.value)}
                          className="w-full bg-white border border-slate-300 rounded-lg p-2.5 text-slate-900 font-medium"
                        />
                      </div>

                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
                        <div className="flex-1">
                          <label className="block text-slate-700 font-extrabold mb-1">Autoridade / Responsável pela Movimentação</label>
                          <input
                            type="text"
                            value={tramResponsible}
                            onChange={(e) => setTramResponsible(e.target.value)}
                            className="w-full bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 text-slate-900 font-medium"
                          />
                        </div>

                        <button
                          type="submit"
                          className="sm:self-end flex items-center justify-center gap-1.5 px-6 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold rounded-lg transition-colors shadow-md shadow-emerald-600/20 cursor-pointer"
                        >
                          <Send className="w-3.5 h-3.5" />
                          <span>Confirmar Despacho</span>
                        </button>
                      </div>
                    </form>
                  </div>

                  {/* Timeline History */}
                  <div className="space-y-3">
                    <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-2">
                      <Clock className="w-4 h-4 text-slate-500" />
                      Histórico Cronológico de Tramitações ({activeProcessDetail.tramitacoes.length})
                    </h4>

                    <div className="relative pl-6 space-y-6 before:absolute before:left-2.5 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-200">
                      {activeProcessDetail.tramitacoes.map((t, idx) => (
                        <div key={t.id || idx} className="relative bg-white border border-slate-200 rounded-lg p-4 shadow-sm">
                          {/* Dot */}
                          <div className="absolute -left-6 top-4 w-3.5 h-3.5 rounded-full bg-emerald-600 border-2 border-white ring-2 ring-emerald-100"></div>

                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 border-b border-slate-100 pb-2 mb-2">
                            <span className="font-extrabold text-slate-900 text-xs">{t.action}</span>
                            <span className="text-[10px] text-slate-500 font-mono">
                              {new Date(t.date + 'T00:00:00').toLocaleDateString('pt-BR')} às {t.time}h
                            </span>
                          </div>

                          <div className="grid grid-cols-2 gap-2 text-[11px] text-slate-600 mb-2">
                            <div><span className="font-bold text-slate-700">De:</span> {t.origin}</div>
                            <div><span className="font-bold text-slate-700">Para:</span> {t.destination}</div>
                          </div>

                          {t.despacho && (
                            <div className="bg-slate-50 border-l-2 border-emerald-500 p-2.5 text-[11px] text-slate-800 italic">
                              "{t.despacho}"
                            </div>
                          )}

                          <div className="mt-2 text-[10px] text-slate-400 font-medium text-right">
                            Assinado por: <span className="text-slate-600 font-bold">{t.responsible}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </>
              ) : (
                /* Capa do Processo / Termo de Autuação Visualizer */
                <div className="p-8 bg-white border-4 border-double border-slate-300 rounded space-y-6 text-slate-900 font-sans">
                  <div className="flex items-center justify-between border-b-2 border-slate-900 pb-4">
                    <div className="flex items-center gap-3">
                      <ItapurangaLogo className="w-16 h-16 sm:w-20 sm:h-20" />
                      <div>
                        <h2 className="text-base font-black uppercase text-slate-900 tracking-wider">
                          {chamberName}
                        </h2>
                        <p className="text-xs font-bold text-slate-600 uppercase">
                          PODER LEGISLATIVO MUNICIPAL • ESTADO DE GOIÁS
                        </p>
                      </div>
                    </div>

                    <div className="text-right">
                      <div className="text-lg font-black font-mono text-emerald-800 border-2 border-emerald-800 px-3 py-1 rounded bg-emerald-50 shadow-2xs">
                        ({formatProcessNumberDisplay(activeProcessDetail.processNumber, activeProcessDetail)})
                      </div>
                      <span className="text-[9px] font-bold uppercase text-slate-500 block mt-1 tracking-wider">
                        TERMO OFICIAL DE AUTUAÇÃO • (N.PROCESSO/N.PROJETO/ANO)
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
                    <div className="bg-slate-50 p-3 rounded border border-slate-200">
                      <span className="text-[10px] font-bold uppercase text-slate-500 block">Número Oficial do Processo</span>
                      <span className="font-extrabold text-emerald-800 font-mono text-sm block mt-0.5">
                        ({formatProcessNumberDisplay(activeProcessDetail.processNumber, activeProcessDetail)})
                      </span>
                    </div>

                    <div className="bg-slate-50 p-3 rounded border border-slate-200">
                      <span className="text-[10px] font-bold uppercase text-slate-500 block">Número do Projeto</span>
                      <span className="font-bold text-slate-900 font-mono text-sm">
                        {activeProcessDetail.projectNumber || activeProcessDetail.propositionNumber}
                      </span>
                    </div>

                    <div className="bg-slate-50 p-3 rounded border border-slate-200">
                      <span className="text-[10px] font-bold uppercase text-slate-500 block">Número de Autuação</span>
                      <span className="font-bold text-amber-800 font-mono text-sm">
                        {activeProcessDetail.autuacaoNumber || 'N/A'}
                      </span>
                    </div>

                    <div className="bg-slate-50 p-3 rounded border border-slate-200">
                      <span className="text-[10px] font-bold uppercase text-slate-500 block">Data da Propositura</span>
                      <span className="font-bold text-slate-800">
                        {activeProcessDetail.propositionDate || new Date(activeProcessDetail.createdAt).toLocaleDateString('pt-BR')}
                      </span>
                    </div>

                    <div className="bg-slate-50 p-3 rounded border border-slate-200">
                      <span className="text-[10px] font-bold uppercase text-slate-500 block">Data do Protocolo</span>
                      <span className="font-bold text-slate-800">
                        {activeProcessDetail.protocolDate || new Date(activeProcessDetail.createdAt).toLocaleDateString('pt-BR')}
                      </span>
                    </div>

                    <div className="bg-slate-50 p-3 rounded border border-slate-200">
                      <span className="text-[10px] font-bold uppercase text-slate-500 block">Data de Autuação</span>
                      <span className="font-bold text-slate-800">
                        {activeProcessDetail.autuacaoDate || new Date(activeProcessDetail.createdAt).toLocaleDateString('pt-BR')}
                      </span>
                    </div>

                    <div className="bg-slate-50 p-3 rounded border border-slate-200 col-span-2 sm:col-span-3">
                      <span className="text-[10px] font-bold uppercase text-slate-500 block">Autor / Proponente / Requerente</span>
                      <span className="font-extrabold text-slate-900 text-sm">
                        {activeProcessDetail.author}
                      </span>
                    </div>

                    <div className="bg-slate-50 p-3 rounded border border-slate-200 col-span-2 sm:col-span-3">
                      <span className="text-[10px] font-bold uppercase text-slate-500 block">Matéria / Espécie / Sigla</span>
                      <span className="font-bold text-slate-900">
                        {activeProcessDetail.acronym ? `${activeProcessDetail.acronym} — ` : ''}{activeProcessDetail.propositionType} nº {activeProcessDetail.projectNumber || activeProcessDetail.propositionNumber} ({activeProcessDetail.year})
                      </span>
                    </div>

                    <div className="bg-slate-50 p-3 rounded border border-slate-200 col-span-2 sm:col-span-3">
                      <span className="text-[10px] font-bold uppercase text-slate-500 block">Ementa Principal</span>
                      <p className="text-slate-800 font-medium leading-relaxed mt-1">
                        {activeProcessDetail.summary}
                      </p>
                    </div>

                    <div className="bg-slate-50 p-3 rounded border border-slate-200 sm:col-span-2">
                      <span className="text-[10px] font-bold uppercase text-slate-500 block">Comissão Destino</span>
                      <span className="font-bold text-slate-900">
                        {activeProcessDetail.commission || 'Nenhuma'}
                      </span>
                    </div>

                    <div className="bg-slate-50 p-3 rounded border border-slate-200">
                      <span className="text-[10px] font-bold uppercase text-slate-500 block">Relator Designado</span>
                      <span className="font-bold text-blue-900">
                        {activeProcessDetail.rapporteur || 'Não designado'}
                      </span>
                    </div>
                  </div>

                  <div className="pt-6 border-t-2 border-slate-900 flex items-center justify-between">
                    <div className="font-mono text-xs">
                      <div className="font-bold bg-slate-900 text-white px-3 py-1 rounded">
                        AUTUADO EM: {new Date(activeProcessDetail.createdAt).toLocaleDateString('pt-BR')}
                      </div>
                    </div>

                    <button
                      onClick={() => window.print()}
                      className="flex items-center gap-1 px-4 py-2 bg-blue-600 text-white font-bold rounded text-xs shadow hover:bg-blue-700 transition-colors"
                    >
                      <Printer className="w-4 h-4" />
                      Imprimir Capa do Processo
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* PDF Viewer Modal */}
      {activePdfUrl && (
        <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-md z-50 flex items-center justify-center p-3 sm:p-6 animate-in fade-in">
          <div className="bg-white w-full max-w-5xl h-[88vh] rounded-2xl shadow-2xl flex flex-col overflow-hidden border border-slate-200">
            <div className="bg-slate-950 text-white px-6 py-4 flex items-center justify-between shadow-md">
              <div className="flex items-center gap-3 min-w-0">
                <FileText className="w-6 h-6 text-rose-400 shrink-0" />
                <div className="min-w-0">
                  <h3 className="font-extrabold text-sm sm:text-base truncate">{activePdfUrl.title}</h3>
                  <p className="text-xs text-rose-300 font-medium">Anexo Oficial do Portal de Transparência de Itapuranga</p>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <a
                  href={activePdfUrl.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3.5 py-1.5 bg-rose-700 hover:bg-rose-800 text-white text-xs font-extrabold rounded-lg flex items-center gap-1.5 transition-colors"
                >
                  <Download className="w-4 h-4" />
                  <span>Baixar PDF</span>
                </a>
                <button
                  type="button"
                  onClick={() => setActivePdfUrl(null)}
                  className="p-2 text-slate-300 hover:text-white hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>
            <div className="flex-1 bg-slate-100 relative overflow-y-auto p-4 flex items-center justify-center">
              {activePdfUrl.url ? (
                <iframe
                  src={activePdfUrl.url}
                  className="w-full h-full border-0 bg-white shadow-inner"
                  title={activePdfUrl.title}
                />
              ) : (
                <div className="bg-white w-full max-w-3xl p-8 rounded-xl shadow-lg border border-slate-300 my-auto text-slate-800 space-y-6">
                  <div className="text-center border-b-2 border-slate-900 pb-4">
                    <ItapurangaLogo className="w-16 h-16 mx-auto mb-2 text-rose-700" />
                    <h2 className="text-lg font-black uppercase text-slate-900">ESTADO DE GOIÁS</h2>
                    <h3 className="text-base font-extrabold uppercase text-slate-800">CÂMARA MUNICIPAL DE ITAPURANGA</h3>
                    <p className="text-xs text-slate-500 font-mono">Palácio Legislativo Mário de Castro - Sistema de Autuação Digital</p>
                  </div>
                  <div className="bg-rose-50 border border-rose-200 p-4 rounded-lg flex items-center gap-3">
                    <Paperclip className="w-8 h-8 text-rose-600 shrink-0" />
                    <div>
                      <h4 className="font-extrabold text-sm text-rose-950">{activePdfUrl.title}</h4>
                      <p className="text-xs text-rose-800">Documento em Formato Digital Oficial autuado pela Secretaria do Poder Legislativo.</p>
                    </div>
                  </div>
                  <div className="text-center pt-4 border-t border-slate-200">
                    <button
                      onClick={() => window.print()}
                      className="px-6 py-2.5 bg-rose-700 hover:bg-rose-800 text-white font-extrabold text-xs rounded-lg inline-flex items-center gap-2 shadow-md transition-colors"
                    >
                      <Printer className="w-4 h-4" />
                      <span>Imprimir Folha do Documento</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
      {/* Modal: Regularização em Lote de Autuações e Sequências */}
      {isRegularizeModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-3xl overflow-hidden my-8 animate-in fade-in zoom-in-95 duration-200">
            <div className="bg-slate-900 text-white p-5 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <RefreshCw className="w-5 h-5 text-amber-400" />
                <div>
                  <h3 className="text-sm font-bold uppercase tracking-wider">
                    Regularização de Autuações e Numeração Tripartite em Lote
                  </h3>
                  <p className="text-xs text-slate-400 font-normal">
                    Padronização de matérias importadas pelo modelo oficial regimental
                  </p>
                </div>
              </div>
              <button
                onClick={() => {
                  setIsRegularizeModalOpen(false);
                  setRegularizeFeedback(null);
                }}
                className="text-slate-400 hover:text-white p-1 rounded-lg transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-5 text-xs sm:text-sm">
              {regularizeFeedback ? (
                <div className="bg-emerald-50 border border-emerald-300 rounded-xl p-5 text-center space-y-3">
                  <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-700 mx-auto flex items-center justify-center">
                    <Check className="w-6 h-6" />
                  </div>
                  <h4 className="font-extrabold text-base text-emerald-950">Sucesso!</h4>
                  <p className="text-emerald-800 font-medium text-xs">{regularizeFeedback}</p>
                  <button
                    type="button"
                    onClick={() => {
                      setIsRegularizeModalOpen(false);
                      setRegularizeFeedback(null);
                    }}
                    className="px-6 py-2 bg-emerald-700 hover:bg-emerald-800 text-white font-bold rounded-lg text-xs transition-colors cursor-pointer"
                  >
                    Fechar
                  </button>
                </div>
              ) : (
                <>
                  <div className="bg-amber-50/70 border border-amber-200 rounded-xl p-4 space-y-2 text-slate-800">
                    <div className="flex items-center gap-2 text-amber-900 font-extrabold text-xs uppercase tracking-wider">
                      <AlertTriangle className="w-4 h-4 text-amber-600" />
                      <span>Regras Regimentais Aplicadas na Regularização:</span>
                    </div>
                    <ul className="list-disc pl-5 space-y-1 text-xs text-slate-700">
                      <li>
                        <strong>Sequência Numérica Única:</strong> Projetos de Lei (PL), Lei Complementar (PLC), Decreto Legislativo (PDL), Resolução (PR) e Emenda à LOM (PELOM) compartilham a numeração regimental unificada de projetos.
                      </li>
                      <li>
                        <strong>Sequências Independentes:</strong> Indicações têm sua própria contagem sequencial; Requerimentos têm sua própria contagem; Moções têm sua própria contagem.
                      </li>
                      <li>
                        <strong>Padrão Tripartite Oficial:</strong> Cada processo recebe o formato <code>(n.processo/n.projeto/ano)</code> (Exemplo: <em>2.180/2.880/2020</em> ou <em>12/35/2026</em>), unindo o número de autuação geral, o número sequencial do projeto e o ano.
                      </li>
                    </ul>
                  </div>

                  <div className="border border-slate-200 rounded-xl overflow-hidden shadow-xs">
                    <div className="bg-slate-100 px-4 py-2.5 font-bold text-xs text-slate-700 uppercase tracking-wider flex items-center justify-between">
                      <span>Amostra de Registros ({processes.length} matérias no acervo)</span>
                      <span className="text-[11px] text-slate-500 font-normal">Exemplo de transformação</span>
                    </div>
                    <div className="overflow-x-auto max-h-56">
                      <table className="w-full text-left border-collapse text-xs">
                        <thead>
                          <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-bold">
                            <th className="py-2 px-3">Tipo</th>
                            <th className="py-2 px-3">Autor</th>
                            <th className="py-2 px-3">Nº Atual</th>
                            <th className="py-2 px-3">Formato Padronizado</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 text-slate-800">
                          {processes.slice(0, 5).map((proc, idx) => {
                            const cleanNum = extractCleanNumber(proc.projectNumber || proc.propositionNumber || String(idx + 1));
                            const formattedClean = formatNumberWithDot(cleanNum);
                            const autNum = formatNumberWithDot(extractCleanNumber(proc.autuacaoNumber) || (idx + 1));
                            const sampleTripartite = `${autNum}/${formattedClean}/${proc.year || 2026}`;

                            return (
                              <tr key={proc.id}>
                                <td className="py-2 px-3 font-semibold">{proc.propositionType}</td>
                                <td className="py-2 px-3 truncate max-w-[150px]">{proc.author}</td>
                                <td className="py-2 px-3 font-mono font-bold text-emerald-800">
                                  ({formatProcessNumberDisplay(proc.processNumber, proc)})
                                </td>
                                <td className="py-2 px-3 font-mono font-bold text-emerald-800 bg-emerald-50/50">
                                  {sampleTripartite}
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-3 border-t border-slate-200">
                    <p className="text-xs text-slate-500">
                      Total a verificar e reindexar: <strong className="text-slate-800">{processes.length} processos</strong>
                    </p>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setIsRegularizeModalOpen(false)}
                        className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-lg text-xs transition-colors cursor-pointer"
                      >
                        Cancelar
                      </button>
                      <button
                        type="button"
                        onClick={handleRunRegularization}
                        className="px-5 py-2 bg-amber-600 hover:bg-amber-700 text-white font-extrabold rounded-lg text-xs flex items-center gap-1.5 shadow-md shadow-amber-600/20 transition-colors cursor-pointer"
                      >
                        <RefreshCw className="w-3.5 h-3.5" />
                        <span>Confirmar e Regularizar em Lote</span>
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
