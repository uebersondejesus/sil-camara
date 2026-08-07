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
  Award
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
  onImportProcessToAta
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('todos');
  const [statusFilter, setStatusFilter] = useState<string>('todos');

  const [isAutuarModalOpen, setIsAutuarModalOpen] = useState(!!selectedProtocolForAutuacao);
  const [activeProcessDetail, setActiveProcessDetail] = useState<LegislativeProcess | null>(null);
  const [activeTabDetail, setActiveTabDetail] = useState<'tramitacoes' | 'capa'>('tramitacoes');

  // New Process Form
  const [category, setCategory] = useState<ProcessCategory>('processo_legislativo');
  const [selectedProtocolId, setSelectedProtocolId] = useState<string>(selectedProtocolForAutuacao?.id || '');
  const [propType, setPropType] = useState<PropositionType>(
    (selectedProtocolForAutuacao?.documentType as any) || 'Projeto de Lei'
  );
  const [propNumber, setPropNumber] = useState(selectedProtocolForAutuacao?.documentNumber || '');
  const [processYear, setProcessYear] = useState<number>(new Date().getFullYear());
  const [author, setAuthor] = useState(selectedProtocolForAutuacao?.authorName || '');
  const [summary, setSummary] = useState(selectedProtocolForAutuacao?.summary || '');
  const [urgency, setUrgency] = useState<ProcessUrgency>('normal');
  const [commission, setCommission] = useState(COMMISSIONS[0]);
  const [rapporteur, setRapporteur] = useState(councillors[0]?.parliamentaryName || '');
  const [coverNotes, setCoverNotes] = useState('');

  // New Tramitação step inside detail modal
  const [tramOrigin, setTramOrigin] = useState('Mesa Diretora');
  const [tramDest, setTramDest] = useState('CCJR');
  const [tramAction, setTramAction] = useState('Encaminhamento para Emissão de Parecer');
  const [tramDespacho, setTramDespacho] = useState('');
  const [tramResponsible, setTramResponsible] = useState(councillors[0]?.parliamentaryName || 'Presidente da Câmara');
  const [tramNewStatus, setTramNewStatus] = useState<ProcessStatus | ''>('');

  const handleOpenAutuarModal = (prot?: DocumentProtocol) => {
    if (prot) {
      setSelectedProtocolId(prot.id);
      setPropType((prot.documentType as any) || 'Projeto de Lei');
      setPropNumber(prot.documentNumber || '');
      setAuthor(prot.authorName || '');
      setSummary(prot.summary || '');
    } else {
      setSelectedProtocolId('');
    }
    setIsAutuarModalOpen(true);
  };

  const handleCreateProcess = (e: React.FormEvent) => {
    e.preventDefault();
    if (!author.trim() || !summary.trim()) return;

    const prefix = category === 'processo_legislativo' ? 'PL' : 'PA';
    const numClean = propNumber.replace(/[^0-9]/g, '') || String(processes.length + 20);
    const generatedProcessNum = `${prefix}-${String(numClean).padStart(3, '0')}/${processYear}`;

    const initialTramitacao: ProcessTramitacao = {
      id: `tram_${Date.now()}`,
      date: new Date().toISOString().split('T')[0],
      time: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
      origin: 'Protocolo Geral',
      destination: 'Mesa Diretora / Presidência',
      action: 'Autuação de Processo e Abertura de Pasta Formal',
      despacho: coverNotes || 'Termo de Autuação assinado e numerado oficialmente.',
      responsible: 'Serviço de Protocolo e Redação Legislativa'
    };

    const linkedProt = protocols.find(p => p.id === selectedProtocolId);

    const newProc: LegislativeProcess = {
      id: `proc_${Date.now()}`,
      processNumber: generatedProcessNum,
      category,
      protocolId: linkedProt?.id,
      protocolNumber: linkedProt?.protocolNumber,
      propositionType: propType,
      propositionNumber: propNumber || `${numClean}/${processYear}`,
      year: processYear,
      author,
      summary,
      urgency,
      commission,
      rapporteur,
      status: 'autuado',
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

    // Open detail of created process
    setActiveProcessDetail(newProc);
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

    const updatedProc: LegislativeProcess = {
      ...activeProcessDetail,
      updatedAt: new Date().toISOString(),
      status: tramNewStatus ? (tramNewStatus as ProcessStatus) : activeProcessDetail.status,
      tramitacoes: [...activeProcessDetail.tramitacoes, newTram]
    };

    onUpdateProcess(updatedProc);
    setActiveProcessDetail(updatedProc);

    // Reset Tramitação form
    setTramDespacho('');
    setTramAction('Envio para Análise de Comissão');
  };

  const filteredProcesses = processes.filter(p => {
    const matchesSearch = 
      p.processNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.author.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.summary.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (p.protocolNumber && p.protocolNumber.toLowerCase().includes(searchTerm.toLowerCase()));

    const matchesCat = categoryFilter === 'todos' || p.category === categoryFilter;
    const matchesStatus = statusFilter === 'todos' || p.status === statusFilter;

    return matchesSearch && matchesCat && matchesStatus;
  });

  const countLegislativos = processes.filter(p => p.category === 'processo_legislativo').length;
  const countAdministrativos = processes.filter(p => p.category === 'processo_administrativo').length;
  const countUrgentes = processes.filter(p => p.urgency !== 'normal').length;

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

        <button
          onClick={() => handleOpenAutuarModal()}
          className="flex items-center gap-2 px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs uppercase tracking-wider rounded-lg transition-colors shadow-md shadow-emerald-600/20 cursor-pointer shrink-0"
        >
          <Sparkles className="w-4 h-4" />
          Autuar Novo Processo
        </button>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs text-slate-500 font-bold uppercase tracking-wider">Processos Legislativos</p>
            <p className="text-2xl font-extrabold text-blue-900 mt-1">{countLegislativos}</p>
          </div>
          <div className="w-10 h-10 rounded-full bg-blue-50 text-blue-700 flex items-center justify-center font-bold">
            <Layers className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs text-slate-500 font-bold uppercase tracking-wider">Processos Administrativos</p>
            <p className="text-2xl font-extrabold text-slate-900 mt-1">{countAdministrativos}</p>
          </div>
          <div className="w-10 h-10 rounded-full bg-slate-100 text-slate-700 flex items-center justify-center font-bold">
            <Briefcase className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white rounded-xl p-5 border border-rose-200 bg-rose-50/20 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs text-rose-800 font-bold uppercase tracking-wider">Tramitação em Urgência</p>
            <p className="text-2xl font-extrabold text-rose-900 mt-1">{countUrgentes}</p>
          </div>
          <div className="w-10 h-10 rounded-full bg-rose-100 text-rose-700 flex items-center justify-center font-bold">
            <Clock className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Filters & Search */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-5 flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="relative w-full md:w-96">
          <Search className="w-4.5 h-4.5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Buscar por nº do processo, autor, ementa..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-xs sm:text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 font-medium"
          />
        </div>

        <div className="flex items-center gap-3 w-full md:w-auto overflow-x-auto pb-1 md:pb-0">
          <div>
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="bg-slate-50 border border-slate-200 rounded-lg px-3.5 py-2.5 text-xs sm:text-sm font-bold text-slate-800 focus:outline-none"
            >
              <option value="todos">Todas as Categorias</option>
              <option value="processo_legislativo">Processo Legislativo</option>
              <option value="processo_administrativo">Processo Administrativo</option>
            </select>
          </div>

          <div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="bg-slate-50 border border-slate-200 rounded-lg px-3.5 py-2.5 text-xs sm:text-sm font-bold text-slate-800 focus:outline-none"
            >
              <option value="todos">Todos os Status</option>
              <option value="autuado">Autuado</option>
              <option value="em_comissao">Em Comissão</option>
              <option value="pronto_para_pauta">Pronto para Pauta</option>
              <option value="aprovado">Aprovado em Plenário</option>
              <option value="rejeitado">Rejeitado</option>
              <option value="sancionado">Sancionado / Promulgado</option>
              <option value="arquivado">Arquivado</option>
            </select>
          </div>
        </div>
      </div>

      {/* Processes Table */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs sm:text-sm">
            <thead>
              <tr className="bg-slate-100 text-slate-800 font-extrabold border-b border-slate-200 uppercase tracking-wider text-xs">
                <th className="py-3.5 px-4">Nº Processo</th>
                <th className="py-3.5 px-4">Categoria / Tipo</th>
                <th className="py-3.5 px-4">Autor / Origem</th>
                <th className="py-3.5 px-4">Ementa</th>
                <th className="py-3.5 px-4">Comissão / Relator</th>
                <th className="py-3.5 px-4 text-center">Situação</th>
                <th className="py-3.5 px-4 text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-slate-800 font-medium">
              {filteredProcesses.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-500 font-medium text-sm">
                    Nenhum processo encontrado com os filtros selecionados.
                  </td>
                </tr>
              ) : (
                filteredProcesses.map((proc) => (
                  <tr key={proc.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-4 px-4 font-bold font-mono text-emerald-800 whitespace-nowrap text-xs sm:text-sm">
                      <div className="flex items-center gap-2">
                        {proc.processNumber}
                        {proc.urgency !== 'normal' && (
                          <span className="px-2 py-0.5 text-[10px] font-black bg-rose-100 text-rose-800 border border-rose-200 rounded uppercase">
                            {proc.urgency === 'urgencia_especial' ? 'Urgência Esp.' : 'Urgente'}
                          </span>
                        )}
                      </div>
                      {proc.protocolNumber && (
                        <div className="text-xs text-slate-400 font-mono mt-0.5">
                          Prot: {proc.protocolNumber}
                        </div>
                      )}
                    </td>
                    <td className="py-4 px-4 whitespace-nowrap">
                      <div className="font-bold text-slate-900 text-xs sm:text-sm">{proc.propositionType}</div>
                      <span className="text-xs text-slate-500 uppercase font-bold">
                        {proc.category === 'processo_legislativo' ? 'Legislativo' : 'Administrativo'}
                      </span>
                    </td>
                    <td className="py-4 px-4 font-bold text-slate-900 text-xs sm:text-sm">
                      {proc.author}
                    </td>
                    <td className="py-4 px-4 max-w-md text-slate-800 leading-relaxed text-xs sm:text-sm font-medium">
                      {proc.summary}
                    </td>
                    <td className="py-4 px-4 text-slate-700 max-w-xs text-xs sm:text-sm">
                      <div className="font-bold text-slate-800 truncate">{proc.commission || 'Sem comissão'}</div>
                      {proc.rapporteur && (
                        <div className="text-xs text-blue-700 font-semibold">Relator: {proc.rapporteur}</div>
                      )}
                    </td>
                    <td className="py-4 px-4 text-center whitespace-nowrap">
                      <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase border ${
                        proc.status === 'aprovado' || proc.status === 'sancionado'
                          ? 'bg-emerald-100 text-emerald-800 border-emerald-200'
                          : proc.status === 'rejeitado'
                          ? 'bg-rose-100 text-rose-800 border-rose-200'
                          : proc.status === 'em_comissao'
                          ? 'bg-blue-100 text-blue-800 border-blue-200'
                          : 'bg-amber-100 text-amber-800 border-amber-200'
                      }`}>
                        {proc.status.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="py-4 px-4 text-right whitespace-nowrap">
                      <div className="flex items-center justify-end gap-2">
                        {/* Ver Tramitações e Capa */}
                        <button
                          onClick={() => setActiveProcessDetail(proc)}
                          className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs uppercase rounded-lg transition-colors shadow-sm cursor-pointer"
                        >
                          <Send className="w-3.5 h-3.5 text-emerald-400" />
                          Tramitação & Capa ({proc.tramitacoes.length})
                        </button>

                        {/* Export/Import directly to Ata Pauta */}
                        {onImportProcessToAta && (
                          <button
                            onClick={() => onImportProcessToAta(proc)}
                            className="p-1.5 text-blue-600 hover:bg-blue-50 rounded transition-colors"
                            title="Incluir este Processo na Pauta da Sessão (Ata)"
                          >
                            <Plus className="w-4 h-4" />
                          </button>
                        )}

                        <button
                          onClick={() => onDeleteProcess(proc.id)}
                          className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded transition-colors"
                          title="Excluir Processo"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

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
              {selectedProtocolId && (
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 flex items-center gap-2 text-blue-900">
                  <CheckCircle2 className="w-5 h-5 text-blue-600 shrink-0" />
                  <div>
                    <span className="font-bold">Atenção:</span> Este processo está sendo autuado a partir do 
                    <span className="font-bold text-blue-800 ml-1">
                      {protocols.find(p => p.id === selectedProtocolId)?.protocolNumber}
                    </span>.
                  </div>
                </div>
              )}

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

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-700 font-bold mb-1">
                    Tipo de Propositura <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={propType}
                    onChange={(e) => setPropType(e.target.value as PropositionType)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                  >
                    {PROPOSITION_TYPES.map((t) => (
                      <option key={t} value={t}>{t}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-slate-700 font-bold mb-1">
                    Número / Ano da Matéria <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Ex: 020/2026 ou Ofício 088/2026"
                    value={propNumber}
                    onChange={(e) => setPropNumber(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-700 font-bold mb-1">
                    Autor / Interessado <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Ex: Prefeito Municipal, Vereador Beto Ribeiro"
                    value={author}
                    onChange={(e) => setAuthor(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                  />
                </div>

                <div>
                  <label className="block text-slate-700 font-bold mb-1">
                    Ano do Exercício
                  </label>
                  <input
                    type="number"
                    value={processYear}
                    onChange={(e) => setProcessYear(parseInt(e.target.value) || 2026)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                  />
                </div>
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

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-700 font-bold mb-1">
                    Comissão Permanente de Destino
                  </label>
                  <select
                    value={commission}
                    onChange={(e) => setCommission(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                  >
                    {COMMISSIONS.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-slate-700 font-bold mb-1">
                    Relator Designado (Se houver)
                  </label>
                  <select
                    value={rapporteur}
                    onChange={(e) => setRapporteur(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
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

              <div>
                <label className="block text-slate-700 font-bold mb-1">
                  Observações Iniciais do Termo de Autuação
                </label>
                <input
                  type="text"
                  placeholder="Ex: Anexado expediente original com 12 folhas rubricadas..."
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
                  className="flex items-center gap-2 px-6 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-lg shadow-md shadow-emerald-600/20"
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
                <div className="p-2 bg-emerald-600 text-white font-mono font-black text-sm rounded">
                  {activeProcessDetail.processNumber}
                </div>
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-white">
                    {activeProcessDetail.propositionType} — {activeProcessDetail.author}
                  </h3>
                  <p className="text-[10px] text-slate-400 font-mono">
                    Criado em: {new Date(activeProcessDetail.createdAt).toLocaleDateString('pt-BR')}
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
                      <span className="px-2 py-0.5 text-[10px] font-bold rounded bg-emerald-100 text-emerald-800 uppercase">
                        {activeProcessDetail.status.replace('_', ' ')}
                      </span>
                    </div>
                    <p className="text-slate-800 font-medium text-xs leading-relaxed">
                      {activeProcessDetail.summary}
                    </p>
                    <div className="pt-2 border-t border-slate-200 flex flex-wrap gap-4 text-[11px] text-slate-600">
                      <div><span className="font-bold">Comissão Atual:</span> {activeProcessDetail.commission || 'Nenhuma'}</div>
                      <div><span className="font-bold">Relator:</span> {activeProcessDetail.rapporteur || 'Não designado'}</div>
                      {activeProcessDetail.protocolNumber && (
                        <div><span className="font-bold">Protocolo de Origem:</span> {activeProcessDetail.protocolNumber}</div>
                      )}
                    </div>
                  </div>

                  {/* Form to Register New Tramitação Step */}
                  <div className="bg-emerald-50/50 border border-emerald-200 rounded-lg p-4 space-y-3">
                    <div className="flex items-center gap-2 font-bold text-emerald-900 text-xs uppercase tracking-wider">
                      <Send className="w-4 h-4 text-emerald-700" />
                      Registrar Novo Andamento / Tramitação
                    </div>

                    <form onSubmit={handleAddTramitacao} className="space-y-3">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="block text-slate-700 font-bold mb-1">Setor / Órgão de Origem</label>
                          <input
                            type="text"
                            required
                            value={tramOrigin}
                            onChange={(e) => setTramOrigin(e.target.value)}
                            className="w-full bg-white border border-slate-300 rounded px-2.5 py-1.5 text-slate-900"
                          />
                        </div>

                        <div>
                          <label className="block text-slate-700 font-bold mb-1">Setor / Órgão de Destino</label>
                          <input
                            type="text"
                            required
                            value={tramDest}
                            onChange={(e) => setTramDest(e.target.value)}
                            className="w-full bg-white border border-slate-300 rounded px-2.5 py-1.5 text-slate-900"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="block text-slate-700 font-bold mb-1">Ação / Tipo de Movimentação</label>
                          <input
                            type="text"
                            required
                            placeholder="Ex: Emissão de Parecer Favorável, Pauta da Sessão"
                            value={tramAction}
                            onChange={(e) => setTramAction(e.target.value)}
                            className="w-full bg-white border border-slate-300 rounded px-2.5 py-1.5 text-slate-900"
                          />
                        </div>

                        <div>
                          <label className="block text-slate-700 font-bold mb-1">Atualizar Situação do Processo (Opcional)</label>
                          <select
                            value={tramNewStatus}
                            onChange={(e) => setTramNewStatus(e.target.value as any)}
                            className="w-full bg-white border border-slate-300 rounded px-2.5 py-1.5 text-slate-900 font-bold"
                          >
                            <option value="">Manter Situação Atual ({activeProcessDetail.status})</option>
                            <option value="autuado">Autuado</option>
                            <option value="em_comissao">Em Comissão</option>
                            <option value="pronto_para_pauta">Pronto para Pauta</option>
                            <option value="em_discussao_plenario">Em Discussão no Plenário</option>
                            <option value="aprovado">Aprovado em Plenário</option>
                            <option value="rejeitado">Rejeitado</option>
                            <option value="sancionado">Sancionado</option>
                            <option value="arquivado">Arquivado</option>
                          </select>
                        </div>
                      </div>

                      <div>
                        <label className="block text-slate-700 font-bold mb-1">Despacho / Parecer / Texto da Decisão</label>
                        <textarea
                          rows={2}
                          placeholder="Informe o teor do despacho assinado ou manifestação..."
                          value={tramDespacho}
                          onChange={(e) => setTramDespacho(e.target.value)}
                          className="w-full bg-white border border-slate-300 rounded p-2.5 text-slate-900"
                        />
                      </div>

                      <div className="flex items-center justify-between">
                        <div className="w-1/2">
                          <label className="block text-slate-700 font-bold mb-1">Responsável pela Movimentação</label>
                          <input
                            type="text"
                            value={tramResponsible}
                            onChange={(e) => setTramResponsible(e.target.value)}
                            className="w-full bg-white border border-slate-300 rounded px-2.5 py-1.5 text-slate-900"
                          />
                        </div>

                        <button
                          type="submit"
                          className="flex items-center gap-1.5 px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-lg transition-colors shadow"
                        >
                          <Send className="w-3.5 h-3.5" />
                          Salvar Movimentação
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
                      <div className="text-lg font-black font-mono text-emerald-800 border-2 border-emerald-800 px-3 py-1 rounded">
                        {activeProcessDetail.processNumber}
                      </div>
                      <span className="text-[9px] font-bold uppercase text-slate-500 block mt-1">
                        TERMO OFICIAL DE AUTUAÇÃO
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4 text-xs">
                    <div className="bg-slate-50 p-3 rounded border border-slate-200">
                      <span className="text-[10px] font-bold uppercase text-slate-500 block">Categoria</span>
                      <span className="font-bold text-slate-900 uppercase">
                        {activeProcessDetail.category === 'processo_legislativo' ? 'PROCESSO LEGISLATIVO' : 'PROCESSO ADMINISTRATIVO'}
                      </span>
                    </div>

                    <div className="bg-slate-50 p-3 rounded border border-slate-200">
                      <span className="text-[10px] font-bold uppercase text-slate-500 block">Regime de Urgência</span>
                      <span className="font-bold text-rose-800 uppercase">
                        {activeProcessDetail.urgency.replace('_', ' ')}
                      </span>
                    </div>

                    <div className="bg-slate-50 p-3 rounded border border-slate-200 col-span-2">
                      <span className="text-[10px] font-bold uppercase text-slate-500 block">Autor / Proponente</span>
                      <span className="font-extrabold text-slate-900 text-sm">
                        {activeProcessDetail.author}
                      </span>
                    </div>

                    <div className="bg-slate-50 p-3 rounded border border-slate-200 col-span-2">
                      <span className="text-[10px] font-bold uppercase text-slate-500 block">Matéria Original</span>
                      <span className="font-bold text-slate-900">
                        {activeProcessDetail.propositionType} nº {activeProcessDetail.propositionNumber}
                      </span>
                    </div>

                    <div className="bg-slate-50 p-3 rounded border border-slate-200 col-span-2">
                      <span className="text-[10px] font-bold uppercase text-slate-500 block">Ementa Principal</span>
                      <p className="text-slate-800 font-medium leading-relaxed mt-1">
                        {activeProcessDetail.summary}
                      </p>
                    </div>

                    <div className="bg-slate-50 p-3 rounded border border-slate-200">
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
    </div>
  );
};
