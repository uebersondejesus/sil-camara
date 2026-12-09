import React, { useState } from 'react';
import { 
  FileCheck, 
  Plus, 
  Search, 
  Printer, 
  ArrowRight, 
  Building, 
  Trash2, 
  Clock, 
  X, 
  CheckCircle2, 
  Sparkles,
  FileText,
  Building2,
  Calendar,
  AlertCircle,
  LayoutGrid,
  List,
  ChevronDown,
  ChevronUp,
  User,
  FileSpreadsheet,
  Download,
  Eye,
  Paperclip,
  Upload
} from 'lucide-react';
import { DocumentProtocol, ProtocolOrigin, PropositionType, Councillor, LegislativeProcess } from '../types';
import { ItapurangaLogo } from './ItapurangaLogo';
import { AuthorCombobox } from './AuthorCombobox';
import { DepartmentCombobox } from './DepartmentCombobox';
import { 
  getNextSequenceForType, 
  getNextProtocolNumber, 
  extractCleanNumber,
  formatProcessNumberDisplay
} from '../utils/legislativeNumbering';
import { parsePropositionTypeAndAcronym, formatNumberWithDot } from '../utils/acronyms';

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

const ORIGINS: ProtocolOrigin[] = [
  'Poder Executivo',
  'Poder Legislativo',
  'Cidadão / Eleitor',
  'Entidade / Associação',
  'Outro Organismo'
];

interface DocumentProtocolManagerProps {
  protocols: DocumentProtocol[];
  processes?: LegislativeProcess[];
  onAddProtocol: (protocol: DocumentProtocol) => void;
  onDeleteProtocol: (id: string) => void;
  onAutuarProtocol: (protocol: DocumentProtocol) => void;
  councillors: Councillor[];
  chamberName: string;
  onOpenImporter?: () => void;
  onClearFictitiousData?: () => void;
}

export const DocumentProtocolManager: React.FC<DocumentProtocolManagerProps> = ({
  protocols,
  processes = [],
  onAddProtocol,
  onDeleteProtocol,
  onAutuarProtocol,
  councillors = [],
  chamberName,
  onOpenImporter,
  onClearFictitiousData
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('recebido');
  const [originFilter, setOriginFilter] = useState<string>('todos');
  const [viewMode, setViewMode] = useState<'cards' | 'table'>('cards');
  
  const [isNewModalOpen, setIsNewModalOpen] = useState(false);
  const [selectedReceipt, setSelectedReceipt] = useState<DocumentProtocol | null>(null);
  const [activePdfUrl, setActivePdfUrl] = useState<{ url: string; title: string } | null>(null);

  // New Protocol Form state
  const [newOrigin, setNewOrigin] = useState<ProtocolOrigin>('Poder Executivo');
  const [newAuthor, setNewAuthor] = useState('');
  const [newDocType, setNewDocType] = useState<PropositionType>('Projeto de Lei');
  const [newDocNumber, setNewDocNumber] = useState('');
  const [newSummary, setNewSummary] = useState('');
  const [newContent, setNewContent] = useState('');
  const [newTargetDept, setNewTargetDept] = useState('Secretaria Geral');
  const [newPdfUrl, setNewPdfUrl] = useState('');
  const [newPdfName, setNewPdfName] = useState('');
  const [newPdfSize, setNewPdfSize] = useState('');
  const [pdfUploadTab, setPdfUploadTab] = useState<'upload' | 'url'>('upload');

  const currentYear = new Date().getFullYear();

  // Informações de sequenciamento regimental por tipo
  const typeSeqInfo = React.useMemo(() => {
    return getNextSequenceForType(newDocType, currentYear, processes, protocols);
  }, [newDocType, currentYear, processes, protocols]);

  const nextProtocolInfo = React.useMemo(() => {
    return getNextProtocolNumber(currentYear, protocols);
  }, [currentYear, protocols]);

  // Abre modal e pré-carrega sugestão de número sequencial do tipo
  const handleOpenNewModal = () => {
    const seq = getNextSequenceForType(newDocType, currentYear, processes, protocols);
    setNewDocNumber(`${seq.acronym} nº ${seq.formattedNext}`);
    setIsNewModalOpen(true);
  };

  const handlePdfFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) {
        alert('Por favor, selecione um arquivo em formato PDF.');
        return;
      }
      const sizeMb = (file.size / (1024 * 1024)).toFixed(2);
      setNewPdfName(file.name);
      setNewPdfSize(`${sizeMb} MB`);

      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          setNewPdfUrl(event.target.result as string);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleCreateProtocol = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAuthor.trim() || !newSummary.trim()) return;

    const todayStr = new Date().toISOString().split('T')[0];
    const timeStr = new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });

    // Sequenciador Oficial
    const cleanProject = extractCleanNumber(newDocNumber) || typeSeqInfo.nextNumber;
    const formattedProjectNum = formatNumberWithDot(cleanProject) || String(cleanProject).padStart(3, '0');
    const finalDocNumber = newDocNumber.trim() || `${typeSeqInfo.acronym} nº ${typeSeqInfo.formattedNext}`;

    const protocol: DocumentProtocol = {
      id: `prot_${Date.now()}`,
      protocolNumber: nextProtocolInfo.formattedProtocol,
      date: todayStr,
      time: timeStr,
      originType: newOrigin,
      authorName: newAuthor,
      documentType: typeSeqInfo.type as PropositionType,
      acronym: typeSeqInfo.acronym,
      documentNumber: finalDocNumber,
      projectNumber: formattedProjectNum,
      summary: newSummary,
      content: newContent,
      targetDepartment: newTargetDept,
      status: 'recebido',
      createdAt: new Date().toISOString(),
      pdfUrl: newPdfUrl || undefined,
      pdfTitle: newPdfName || (newPdfUrl ? `${newDocType} - Documento Anexo` : undefined),
      attachments: newPdfUrl ? [
        {
          id: `att_${Date.now()}`,
          title: newPdfName || 'Documento Oficial do Projeto (PDF)',
          url: newPdfUrl
        }
      ] : undefined
    };

    onAddProtocol(protocol);
    setIsNewModalOpen(false);

    // Reset Form
    setNewAuthor('');
    setNewDocNumber('');
    setNewSummary('');
    setNewContent('');
    setNewPdfUrl('');
    setNewPdfName('');
    setNewPdfSize('');

    // Open receipt modal automatically for printing
    setSelectedReceipt(protocol);
  };

  const filteredProtocols = protocols.filter(p => {
    const matchesSearch = 
      p.protocolNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.authorName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.summary.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.documentNumber.toLowerCase().includes(searchTerm.toLowerCase());

    const isAutuado = p.status === 'autuado' || Boolean(p.processId) || Boolean(p.processNumber);

    let matchesStatus = true;
    if (statusFilter === 'recebido') {
      matchesStatus = !isAutuado && p.status !== 'autuado';
    } else if (statusFilter === 'autuado') {
      matchesStatus = isAutuado || p.status === 'autuado';
    } else if (statusFilter !== 'todos') {
      matchesStatus = p.status === statusFilter;
    }

    const matchesOrigin = originFilter === 'todos' || p.originType === originFilter;

    return matchesSearch && matchesStatus && matchesOrigin;
  });

  const totalReceived = protocols.length;
  const totalAutuado = protocols.filter(p => p.status === 'autuado').length;
  const totalPendente = protocols.filter(p => p.status === 'recebido').length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Header Banner */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-lg bg-blue-50 text-blue-700 border border-blue-100">
              <FileCheck className="w-6 h-6" />
            </span>
            <div>
              <h2 className="text-xl font-bold text-slate-900">
                Módulo de Protocolo Geral de Documentos
              </h2>
              <p className="text-xs text-slate-500 font-medium">
                Recepção, registro oficial, chancela com código e triagem de matérias legislativas e administrativas.
              </p>
            </div>
          </div>
        </div>

        <button
          onClick={handleOpenNewModal}
          className="flex items-center gap-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs uppercase tracking-wider rounded-lg transition-colors shadow-md shadow-blue-600/20 cursor-pointer shrink-0"
        >
          <Plus className="w-4 h-4" />
          Registrar Novo Protocolo
        </button>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs text-slate-500 font-bold uppercase tracking-wider">Total de Protocolos</p>
            <p className="text-2xl font-extrabold text-slate-900 mt-1">{totalReceived}</p>
          </div>
          <div className="w-10 h-10 rounded-full bg-slate-100 text-slate-700 flex items-center justify-center font-bold">
            <FileText className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white rounded-xl p-5 border border-amber-200 bg-amber-50/20 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs text-amber-800 font-bold uppercase tracking-wider">Aguardando Autuação</p>
            <p className="text-2xl font-extrabold text-amber-900 mt-1">{totalPendente}</p>
          </div>
          <div className="w-10 h-10 rounded-full bg-amber-100 text-amber-700 flex items-center justify-center font-bold">
            <Clock className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white rounded-xl p-5 border border-emerald-200 bg-emerald-50/20 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs text-emerald-800 font-bold uppercase tracking-wider">Documentos Autuados</p>
            <p className="text-2xl font-extrabold text-emerald-900 mt-1">{totalAutuado}</p>
          </div>
          <div className="w-10 h-10 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold">
            <CheckCircle2 className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Informational Banner about Autuação */}
      <div className="bg-amber-50/80 border border-amber-200 rounded-xl p-3.5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-amber-900 font-medium shadow-2xs">
        <div className="flex items-center gap-2.5">
          <AlertCircle className="w-4 h-4 text-amber-700 shrink-0" />
          <span>
            Exibindo por padrão <strong>somente matérias e documentos sem autuação</strong> (pendentes). Projetos e matérias autuados são gerenciados diretamente no <strong>Módulo de Processos & Tramitação</strong>.
          </span>
        </div>
        {statusFilter === 'recebido' && (
          <button
            onClick={() => setStatusFilter('todos')}
            className="text-amber-900 bg-amber-100 hover:bg-amber-200 px-3 py-1 rounded-lg text-[11px] font-extrabold uppercase transition-colors shrink-0 cursor-pointer"
          >
            Exibir Todos os Protocolos
          </button>
        )}
      </div>

      {/* Filters & Search */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-5 flex flex-col md:flex-row items-center justify-between gap-4">
        {/* Search */}
        <div className="relative w-full md:w-80">
          <Search className="w-4.5 h-4.5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Buscar por protocolo, autor, ementa..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-xs sm:text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 font-medium"
          />
        </div>

        {/* Dropdown Filters & View Switcher */}
        <div className="flex flex-wrap items-center gap-3 w-full md:w-auto justify-between md:justify-end">
          <div className="flex items-center gap-2">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs sm:text-sm font-bold text-slate-800 focus:outline-none focus:border-blue-500"
            >
              <option value="recebido">Somente Sem Autuação (Pendentes)</option>
              <option value="autuado">Somente Autuados em Processo</option>
              <option value="todos">Todos os Protocolos (Geral)</option>
              <option value="encaminhado">Encaminhados</option>
              <option value="arquivado">Arquivados</option>
            </select>

            <select
              value={originFilter}
              onChange={(e) => setOriginFilter(e.target.value)}
              className="bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs sm:text-sm font-bold text-slate-800 focus:outline-none focus:border-blue-500"
            >
              <option value="todos">Todas as Origens</option>
              {ORIGINS.map(o => (
                <option key={o} value={o}>{o}</option>
              ))}
            </select>
          </div>

          {/* View Switcher Toggle */}
          <div className="bg-slate-100 p-1 rounded-lg border border-slate-200 flex items-center text-xs font-bold">
            <button
              onClick={() => setViewMode('cards')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md transition-all cursor-pointer ${
                viewMode === 'cards'
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
              title="Visão Expandida em Lista de Cartões com Ementa Completa"
            >
              <LayoutGrid className="w-4 h-4" /> Cartões (Ementa)
            </button>
            <button
              onClick={() => setViewMode('table')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md transition-all cursor-pointer ${
                viewMode === 'table'
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
              title="Visão Tabela Compacta"
            >
              <List className="w-4 h-4" /> Tabela
            </button>
          </div>
        </div>
      </div>

      {/* Protocols List - CARD VIEW (Default & Highly Accessible) */}
      {viewMode === 'cards' ? (
        <div className="space-y-4">
          {filteredProtocols.length === 0 ? (
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-12 text-center text-slate-500">
              <AlertCircle className="w-10 h-10 mx-auto mb-3 text-slate-400 opacity-60" />
              <p className="text-base font-bold text-slate-800">Nenhum protocolo encontrado</p>
              <p className="text-xs sm:text-sm text-slate-500 mt-1">Tente redefinir os filtros ou a busca por palavra-chave.</p>
            </div>
          ) : (
            filteredProtocols.map((p) => (
              <div
                key={p.id}
                className="bg-white rounded-xl border border-slate-200/90 shadow-sm hover:shadow-md transition-all p-5 space-y-4 relative overflow-hidden"
              >
                {/* Status Bar Indicator */}
                <div className={`absolute top-0 left-0 right-0 h-1.5 ${
                  p.status === 'autuado' ? 'bg-emerald-500' : 'bg-amber-500'
                }`} />

                {/* Top Meta Line */}
                <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-3 py-1 bg-blue-50 text-blue-800 border border-blue-200 font-mono font-black text-xs sm:text-sm rounded-md shadow-2xs flex items-center gap-1.5">
                      <FileCheck className="w-4 h-4 text-blue-600" />
                      {p.protocolNumber}
                    </span>

                    {p.status === 'autuado' ? (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-bold bg-emerald-100 text-emerald-800 border border-emerald-300 uppercase">
                        <CheckCircle2 className="w-4 h-4" />
                        Autuado {p.processNumber ? `(${formatProcessNumberDisplay(p.processNumber, p)})` : ''}
                      </span>
                    ) : p.status === 'recebido' ? (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-bold bg-amber-100 text-amber-800 border border-amber-300 uppercase">
                        <Clock className="w-4 h-4" />
                        Aguardando Autuação
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-bold bg-slate-100 text-slate-800 border border-slate-300 uppercase">
                        {p.status}
                      </span>
                    )}

                    <span className="text-xs text-slate-600 font-semibold flex items-center gap-1 bg-slate-100 px-2.5 py-1 rounded-md border border-slate-200">
                      <Calendar className="w-3.5 h-3.5 text-slate-500" />
                      {new Date(p.date + 'T00:00:00').toLocaleDateString('pt-BR')} às {p.time}h
                    </span>
                  </div>

                  {/* Origin & Department Badges & PDF Button */}
                  <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-slate-600">
                    {(p.pdfUrl || (p.attachments && p.attachments.length > 0)) && (
                      <button
                        type="button"
                        onClick={() => setActivePdfUrl({
                          url: p.pdfUrl || p.attachments?.[0]?.url || '',
                          title: `${p.protocolNumber} - ${p.documentType} (Portal Itapuranga)`
                        })}
                        className="px-3 py-1 bg-rose-600 hover:bg-rose-700 text-white font-extrabold text-xs rounded-lg flex items-center gap-1.5 transition-colors shadow-xs cursor-pointer"
                        title="Clique para visualizar o PDF do documento"
                      >
                        <Paperclip className="w-3.5 h-3.5" />
                        <span>Ver PDF</span>
                      </button>
                    )}
                    <span className="px-2.5 py-1 bg-slate-100 text-slate-700 border border-slate-200 rounded-md uppercase text-[11px] font-extrabold">
                      Origem: {p.originType}
                    </span>
                    <span className="px-2.5 py-1 bg-blue-50 text-blue-700 border border-blue-200 rounded-md text-[11px] font-bold flex items-center gap-1">
                      <Building className="w-3.5 h-3.5 text-blue-500" />
                      Destino: {p.targetDepartment || 'Secretaria Geral'}
                    </span>
                  </div>
                </div>

                {/* Document Main Info */}
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-baseline gap-2">
                    <h3 className="text-base sm:text-lg font-black text-slate-900">
                      {p.documentType} {p.documentNumber ? `nº ${p.documentNumber}` : ''}
                    </h3>
                  </div>

                  <div className="text-xs sm:text-sm text-slate-700 font-medium flex items-center gap-2">
                    <User className="w-4 h-4 text-slate-400 shrink-0" />
                    <span className="font-bold text-slate-800">Autor / Requerente:</span>
                    <span className="text-slate-900 font-bold bg-slate-100 px-2.5 py-0.5 rounded-md border border-slate-200">
                      {p.authorName}
                    </span>
                  </div>
                </div>

                {/* EMENTA COMPLETA - PROMINENT & HIGH READABILITY */}
                <div className="bg-slate-50 border-l-4 border-blue-600 rounded-r-xl p-4 text-xs sm:text-sm text-slate-800 leading-relaxed font-sans shadow-2xs space-y-1.5">
                  <span className="font-extrabold uppercase text-xs text-blue-900 block tracking-wider">
                    Ementa / Objeto do Protocolo:
                  </span>
                  <p className="text-slate-900 font-medium whitespace-pre-wrap leading-relaxed">
                    {p.summary}
                  </p>
                  {p.content && (
                    <div className="mt-2 pt-2 border-t border-slate-200 text-xs text-slate-600 font-mono">
                      <span className="font-bold text-slate-700 font-sans">Conteúdo / Observações:</span> {p.content}
                    </div>
                  )}
                </div>

                {/* PDF Attachment from Portal */}
                {(p.pdfUrl || (p.attachments && p.attachments.length > 0)) && (
                  <div className="bg-rose-50/80 border border-rose-200 p-3 rounded-xl flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <Paperclip className="w-5 h-5 text-rose-600 shrink-0" />
                      <div className="min-w-0">
                        <span className="text-xs font-extrabold text-rose-950 block">Anexo PDF do Portal de Transparência</span>
                        <span className="text-xs text-rose-800 font-medium truncate block">{p.pdfTitle || p.attachments?.[0]?.title || 'Documento Oficial em PDF'}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => setActivePdfUrl({
                          url: p.pdfUrl || p.attachments?.[0]?.url || '',
                          title: `${p.protocolNumber} - ${p.documentType} (Portal Itapuranga)`
                        })}
                        className="px-3.5 py-1.5 bg-rose-700 hover:bg-rose-800 text-white font-black text-xs rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer shadow-xs"
                      >
                        <Paperclip className="w-4 h-4" />
                        <span>Visualizar PDF</span>
                      </button>
                      <a
                        href={p.pdfUrl || p.attachments?.[0]?.url}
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

                {/* Bottom Action Toolbar */}
                <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
                  <div className="text-xs text-slate-400 font-mono">
                    ID Interno: {p.id}
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5">
                    {/* Imprimir Recibo */}
                    <button
                      onClick={() => setSelectedReceipt(p)}
                      className="flex items-center gap-1.5 px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-lg text-xs font-bold border border-slate-300 transition-colors cursor-pointer"
                      title="Imprimir Recibo de Protocolo"
                    >
                      <Printer className="w-4 h-4 text-slate-600" />
                      Comprovante
                    </button>

                    {/* Direct Action: Transform into Process */}
                    {p.status !== 'autuado' ? (
                      <button
                        onClick={() => onAutuarProtocol(p)}
                        className="flex items-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs uppercase rounded-lg transition-colors shadow-sm cursor-pointer"
                      >
                        <Sparkles className="w-4 h-4 text-amber-300" />
                        Autuar Processo
                      </button>
                    ) : (
                      <button
                        onClick={() => onAutuarProtocol(p)}
                        className="flex items-center gap-1.5 px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs uppercase rounded-lg transition-colors shadow-sm cursor-pointer"
                      >
                        <ArrowRight className="w-4 h-4 text-emerald-400" />
                        Ver Processo
                      </button>
                    )}

                    {/* Excluir */}
                    <button
                      title="Excluir Protocolo"
                      onClick={() => onDeleteProtocol(p.id)}
                      className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg border border-transparent hover:border-red-200 transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      ) : (
        /* TABLE VIEW MODE */
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs sm:text-sm">
              <thead>
                <tr className="bg-slate-100 text-slate-800 font-extrabold border-b border-slate-200 uppercase tracking-wider text-xs">
                  <th className="py-3.5 px-4">Nº Protocolo</th>
                  <th className="py-3.5 px-4">Data/Hora</th>
                  <th className="py-3.5 px-4">Origem / Requerente</th>
                  <th className="py-3.5 px-4">Tipo & Número</th>
                  <th className="py-3.5 px-4 max-w-md">Ementa / Resumo</th>
                  <th className="py-3.5 px-4">Destino</th>
                  <th className="py-3.5 px-4 text-center">Status</th>
                  <th className="py-3.5 px-4 text-right">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-slate-800 font-medium">
                {filteredProtocols.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="py-12 text-center text-slate-500 font-medium text-sm">
                      <AlertCircle className="w-8 h-8 mx-auto mb-2 opacity-50 text-slate-400" />
                      Nenhum protocolo encontrado com os filtros selecionados.
                    </td>
                  </tr>
                ) : (
                  filteredProtocols.map((p) => (
                    <tr key={p.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-4 px-4 font-bold text-blue-700 font-mono whitespace-nowrap text-xs sm:text-sm">
                        {p.protocolNumber}
                      </td>
                      <td className="py-4 px-4 text-slate-600 whitespace-nowrap text-xs">
                        <div className="flex items-center gap-1.5 font-semibold">
                          <Calendar className="w-3.5 h-3.5 text-slate-400" />
                          {new Date(p.date + 'T00:00:00').toLocaleDateString('pt-BR')}
                        </div>
                        <div className="text-xs text-slate-400 font-mono mt-0.5">{p.time}h</div>
                      </td>
                      <td className="py-4 px-4">
                        <div className="font-bold text-slate-900 text-xs sm:text-sm">{p.authorName}</div>
                        <span className="text-xs text-slate-500 uppercase tracking-wider font-bold">
                          {p.originType}
                        </span>
                      </td>
                      <td className="py-4 px-4 whitespace-nowrap">
                        <span className="font-bold text-slate-900 text-xs sm:text-sm">{p.documentType}</span>
                        <div className="text-xs text-slate-500 font-mono">{p.documentNumber}</div>
                      </td>
                      <td className="py-4 px-4 text-slate-800 leading-relaxed text-xs sm:text-sm font-medium max-w-sm">
                        {p.summary}
                      </td>
                      <td className="py-4 px-4 whitespace-nowrap text-slate-700 text-xs sm:text-sm font-medium">
                        <div className="flex items-center gap-1.5">
                          <Building className="w-4 h-4 text-slate-400" />
                          {p.targetDepartment || 'Secretaria Geral'}
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-center whitespace-nowrap">
                        {p.status === 'autuado' ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 border border-emerald-200 uppercase">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            Autuado ({formatProcessNumberDisplay(p.processNumber, p)})
                          </span>
                        ) : p.status === 'recebido' ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-800 border border-amber-200 uppercase">
                            <Clock className="w-3.5 h-3.5" />
                            Aguardando Autuação
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-slate-100 text-slate-700 border border-slate-200 uppercase">
                            {p.status}
                          </span>
                        )}
                      </td>
                      <td className="py-3.5 px-4 text-right whitespace-nowrap">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            title="Imprimir Comprovante de Protocolo"
                            onClick={() => setSelectedReceipt(p)}
                            className="p-1.5 text-slate-600 hover:text-blue-600 hover:bg-blue-50 rounded transition-colors"
                          >
                            <Printer className="w-4 h-4" />
                          </button>

                          {p.status !== 'autuado' ? (
                            <button
                              onClick={() => onAutuarProtocol(p)}
                              className="flex items-center gap-1 px-2.5 py-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs uppercase rounded transition-colors shadow-sm"
                              title="Transformar este documento em Processo Legislativo ou Administrativo"
                            >
                              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                              Autuar Processo
                            </button>
                          ) : (
                            <button
                              onClick={() => onAutuarProtocol(p)}
                              className="flex items-center gap-1 px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs uppercase rounded border border-slate-300 transition-colors"
                              title="Ver Processo Autuado"
                            >
                              <ArrowRight className="w-3.5 h-3.5" />
                              Ver Processo
                            </button>
                          )}

                          <button
                            title="Excluir Protocolo"
                            onClick={() => onDeleteProtocol(p.id)}
                            className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded transition-colors"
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
      )}

      {/* Modal: Register New Protocol */}
      {isNewModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-xl shadow-2xl border border-slate-200 w-full max-w-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200 my-8">
            <div className="bg-slate-900 text-white p-5 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FileCheck className="w-5 h-5 text-blue-400" />
                <h3 className="text-sm font-bold uppercase tracking-wider">
                  Registrar Novo Protocolo de Documento
                </h3>
              </div>
              <button
                onClick={() => setIsNewModalOpen(false)}
                className="text-slate-400 hover:text-white p-1 rounded-lg transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateProtocol} className="p-6 space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-700 font-bold mb-1">
                    Origem do Documento <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={newOrigin}
                    onChange={(e) => setNewOrigin(e.target.value as ProtocolOrigin)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  >
                    {ORIGINS.map((o) => (
                      <option key={o} value={o}>{o}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-slate-700 font-bold mb-1">
                    Autor / Requerente / Emissor <span className="text-red-500">*</span>
                  </label>
                  <AuthorCombobox
                    value={newAuthor}
                    onChange={setNewAuthor}
                    councillors={councillors}
                    required
                    placeholder="Selecione na tabela de autores ou digite..."
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-700 font-bold mb-1">
                    Tipo de Propositura / Documento <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={newDocType}
                    onChange={(e) => {
                      const nextType = e.target.value as PropositionType;
                      setNewDocType(nextType);
                      const seq = getNextSequenceForType(nextType, currentYear, processes, protocols);
                      setNewDocNumber(`${seq.acronym} nº ${seq.formattedNext}`);
                    }}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20 font-semibold"
                  >
                    {PROPOSITION_TYPES.map((t) => (
                      <option key={t} value={t}>{t}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-slate-700 font-bold mb-1">
                    Número / Identificação de Origem
                  </label>
                  <input
                    type="text"
                    placeholder="Ex: Ofício nº 089/2026, PL nº 020/2026"
                    value={newDocNumber}
                    onChange={(e) => setNewDocNumber(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20 font-medium font-mono"
                  />
                </div>
              </div>

              {/* Informações do Sequenciador Regimental */}
              <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-xl p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                <div className="space-y-0.5">
                  <div className="flex items-center gap-1.5 font-bold text-blue-950">
                    <Sparkles className="w-3.5 h-3.5 text-blue-600" />
                    <span>Sequência Individualizada por Espécie ({typeSeqInfo.acronym})</span>
                  </div>
                  <p className="text-slate-600 text-[11px]">
                    Próximo número sugerido para <strong>{typeSeqInfo.type}</strong>: <span className="font-mono font-bold text-blue-800 bg-white px-1.5 py-0.5 rounded border border-blue-200">{typeSeqInfo.acronym} nº {typeSeqInfo.formattedNext}</span> (Último registrado: {typeSeqInfo.lastNumber || 'Nenhum'})
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => setNewDocNumber(`${typeSeqInfo.acronym} nº ${typeSeqInfo.formattedNext}`)}
                    className="px-2.5 py-1 bg-white hover:bg-blue-100 text-blue-700 border border-blue-300 font-bold rounded text-[11px] transition-colors cursor-pointer"
                  >
                    Usar Sugestão
                  </button>
                  <div className="text-right pl-2 border-l border-blue-200">
                    <span className="text-[10px] uppercase font-bold text-slate-500 block">Protocolo Geral</span>
                    <span className="font-mono font-black text-slate-900 text-[11px]">{nextProtocolInfo.formattedProtocol}</span>
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-slate-700 font-bold mb-1">
                  Ementa / Resumo do Assunto <span className="text-red-500">*</span>
                </label>
                <textarea
                  required
                  rows={3}
                  placeholder="Descreva resumidamente o objetivo ou assunto principal do documento protocolado..."
                  value={newSummary}
                  onChange={(e) => setNewSummary(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg p-3 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20 font-medium"
                />
              </div>

              <div>
                <label className="block text-slate-700 font-bold mb-1">
                  Teor do Documento / Anexo (Opcional)
                </label>
                <textarea
                  rows={3}
                  placeholder="Texto integral do documento ou observações adicionais trazidas no ato do protocolo..."
                  value={newContent}
                  onChange={(e) => setNewContent(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg p-3 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20 font-mono text-[11px]"
                />
              </div>

              <div>
                <label className="block text-slate-700 font-bold mb-1">
                  Destino Inicial / Departamento Interno
                </label>
                <DepartmentCombobox
                  value={newTargetDept}
                  onChange={setNewTargetDept}
                  placeholder="Selecione na tabela de departamentos ou digite..."
                />
              </div>

              {/* Seção de Anexo PDF do Projeto / Documento */}
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <label className="block text-slate-800 font-black text-xs uppercase tracking-wider flex items-center gap-1.5">
                    <Paperclip className="w-4 h-4 text-rose-600" />
                    Anexar Arquivo PDF do Projeto / Documento (Opcional)
                  </label>
                  <div className="flex items-center gap-1 bg-slate-200/80 p-0.5 rounded-lg text-[11px] font-bold">
                    <button
                      type="button"
                      onClick={() => setPdfUploadTab('upload')}
                      className={`px-2.5 py-1 rounded-md transition-all ${
                        pdfUploadTab === 'upload' ? 'bg-white text-rose-700 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      Carregar Arquivo PDF
                    </button>
                    <button
                      type="button"
                      onClick={() => setPdfUploadTab('url')}
                      className={`px-2.5 py-1 rounded-md transition-all ${
                        pdfUploadTab === 'url' ? 'bg-white text-rose-700 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      Link / URL Web
                    </button>
                  </div>
                </div>

                {pdfUploadTab === 'upload' ? (
                  <div>
                    {!newPdfUrl ? (
                      <label className="border-2 border-dashed border-rose-200 hover:border-rose-400 bg-rose-50/40 hover:bg-rose-50 transition-all rounded-xl p-4 flex flex-col items-center justify-center cursor-pointer text-center group">
                        <div className="w-10 h-10 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mb-2 group-hover:scale-110 transition-transform">
                          <Upload className="w-5 h-5" />
                        </div>
                        <span className="text-xs font-black text-slate-800">Clique para selecionar o arquivo PDF no seu computador</span>
                        <span className="text-[11px] text-slate-500 mt-0.5">O arquivo será chancelado e anexado permanentemente ao protocolo</span>
                        <input
                          type="file"
                          accept=".pdf,application/pdf"
                          onChange={handlePdfFileSelect}
                          className="hidden"
                        />
                      </label>
                    ) : (
                      <div className="bg-white border border-rose-300 rounded-xl p-3 flex items-center justify-between gap-3 shadow-xs">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div className="w-9 h-9 rounded-lg bg-rose-100 text-rose-700 flex items-center justify-center shrink-0">
                            <FileText className="w-5 h-5" />
                          </div>
                          <div className="min-w-0">
                            <span className="text-xs font-black text-slate-900 truncate block">{newPdfName || 'Documento_Anexado.pdf'}</span>
                            <span className="text-[10px] text-slate-500 font-mono">{newPdfSize || 'Formato PDF'} • Anexo pronto para chancelar</span>
                          </div>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => setActivePdfUrl({ url: newPdfUrl, title: newPdfName || 'Anexo do Protocolo' })}
                            className="px-3 py-1.5 bg-rose-600 hover:bg-rose-700 text-white font-extrabold text-xs rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            <span>Visualizar</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setNewPdfUrl('');
                              setNewPdfName('');
                              setNewPdfSize('');
                            }}
                            className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                            title="Remover anexo PDF"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="space-y-2">
                    <input
                      type="url"
                      placeholder="Cole o Link / URL do arquivo PDF (Ex: https://portal.itapuranga.go.gov.br/doc.pdf)"
                      value={newPdfUrl}
                      onChange={(e) => {
                        setNewPdfUrl(e.target.value);
                        if (e.target.value && !newPdfName) {
                          setNewPdfName('Documento em PDF (Link Externo)');
                        }
                      }}
                      className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-rose-500/20 font-medium text-xs"
                    />
                    {newPdfUrl && (
                      <div className="flex items-center justify-between text-xs text-rose-800 bg-rose-50 p-2 rounded-lg border border-rose-200">
                        <span className="truncate font-medium">{newPdfUrl}</span>
                        <button
                          type="button"
                          onClick={() => setActivePdfUrl({ url: newPdfUrl, title: 'Anexo por Link URL' })}
                          className="text-xs font-black underline shrink-0 ml-2"
                        >
                          Testar Visualização
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>

              <div className="pt-4 border-t border-slate-200 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsNewModalOpen(false)}
                  className="px-4 py-2 text-slate-600 hover:text-slate-900 font-semibold"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="flex items-center gap-2 px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg shadow-md shadow-blue-600/20"
                >
                  <FileCheck className="w-4 h-4" />
                  Gerar Protocolo Oficial
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Printable Protocol Receipt */}
      {selectedReceipt && (
        <div className="fixed inset-0 bg-slate-900/70 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-xl shadow-2xl border border-slate-200 w-full max-w-2xl overflow-hidden my-8">
            <div className="bg-slate-900 text-white p-4 flex items-center justify-between print:hidden">
              <div className="flex items-center gap-2">
                <Printer className="w-5 h-5 text-blue-400" />
                <h3 className="text-xs font-bold uppercase tracking-wider">
                  Comprovante Oficial de Protocolo Geral
                </h3>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => window.print()}
                  className="flex items-center gap-1.5 px-3 py-1 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded text-xs transition-colors"
                >
                  <Printer className="w-3.5 h-3.5" />
                  Imprimir Comprovante
                </button>
                <button
                  onClick={() => setSelectedReceipt(null)}
                  className="text-slate-400 hover:text-white p-1 rounded transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Print Document Area */}
            <div className="p-8 space-y-6 text-slate-900 font-sans border-4 border-double border-slate-300 m-4 rounded">
              {/* Official Receipt Header */}
              <div className="text-center border-b pb-4 border-slate-300">
                <div className="flex justify-center mb-2">
                  <ItapurangaLogo className="w-16 h-16 sm:w-20 sm:h-20" />
                </div>
                <h2 className="text-base font-black uppercase tracking-widest text-slate-900">
                  {chamberName}
                </h2>
                <p className="text-[10px] text-slate-600 uppercase font-semibold">
                  ESTADO DE GOIÁS • SETOR DE PROTOCOLO E ARQUIVO
                </p>
                <div className="mt-3 inline-block bg-slate-100 border border-slate-300 px-4 py-1.5 rounded-lg">
                  <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
                    RECIBO DE PROTOCOLO DE DOCUMENTO
                  </span>
                  <span className="text-lg font-black font-mono text-blue-800">
                    {selectedReceipt.protocolNumber}
                  </span>
                </div>
              </div>

              {/* Protocol Details Grid */}
              <div className="grid grid-cols-2 gap-4 text-xs">
                <div className="bg-slate-50 p-3 rounded border border-slate-200">
                  <span className="text-[10px] text-slate-500 font-bold uppercase block">Data e Hora de Entrada</span>
                  <span className="font-bold text-slate-900 text-sm">
                    {new Date(selectedReceipt.date + 'T00:00:00').toLocaleDateString('pt-BR')} às {selectedReceipt.time}h
                  </span>
                </div>

                <div className="bg-slate-50 p-3 rounded border border-slate-200">
                  <span className="text-[10px] text-slate-500 font-bold uppercase block">Origem do Documento</span>
                  <span className="font-bold text-slate-900">
                    {selectedReceipt.originType}
                  </span>
                </div>

                <div className="bg-slate-50 p-3 rounded border border-slate-200 col-span-2">
                  <span className="text-[10px] text-slate-500 font-bold uppercase block">Autor / Requerente</span>
                  <span className="font-bold text-slate-900 text-sm">
                    {selectedReceipt.authorName}
                  </span>
                </div>

                <div className="bg-slate-50 p-3 rounded border border-slate-200 col-span-2">
                  <span className="text-[10px] text-slate-500 font-bold uppercase block">Matéria / Propositura</span>
                  <span className="font-bold text-blue-900">
                    {selectedReceipt.documentType} — {selectedReceipt.documentNumber}
                  </span>
                </div>

                <div className="bg-slate-50 p-3 rounded border border-slate-200 col-span-2">
                  <span className="text-[10px] text-slate-500 font-bold uppercase block">Ementa / Resumo do Assunto</span>
                  <p className="text-slate-800 leading-relaxed font-medium mt-1">
                    {selectedReceipt.summary}
                  </p>
                </div>

                {(selectedReceipt.pdfUrl || (selectedReceipt.attachments && selectedReceipt.attachments.length > 0)) && (
                  <div className="bg-rose-50 border border-rose-200 p-3 rounded-lg col-span-2 flex items-center justify-between gap-2 print:hidden">
                    <div className="flex items-center gap-2">
                      <Paperclip className="w-4 h-4 text-rose-600 shrink-0" />
                      <div>
                        <span className="text-xs font-black text-rose-950 block">Anexo PDF do Portal de Transparência</span>
                        <span className="text-[11px] text-rose-800 line-clamp-1">{selectedReceipt.pdfTitle || selectedReceipt.attachments?.[0]?.title || 'Documento Oficial em PDF'}</span>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setActivePdfUrl({
                          url: selectedReceipt.pdfUrl || selectedReceipt.attachments?.[0]?.url || '',
                          title: `${selectedReceipt.protocolNumber} - ${selectedReceipt.documentType}`
                        });
                      }}
                      className="px-3 py-1.5 bg-rose-700 hover:bg-rose-800 text-white font-black text-xs rounded flex items-center gap-1.5 transition-colors shadow-2xs"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>Visualizar PDF</span>
                    </button>
                  </div>
                )}

                <div className="bg-slate-50 p-3 rounded border border-slate-200 col-span-2 flex items-center justify-between">
                  <div>
                    <span className="text-[10px] text-slate-500 font-bold uppercase block">Destino Interno</span>
                    <span className="font-bold text-slate-900">
                      {selectedReceipt.targetDepartment || 'Secretaria Geral'}
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-500 font-bold uppercase block">Situação Atual</span>
                    <span className="font-bold text-emerald-800 uppercase">
                      {selectedReceipt.status}
                    </span>
                  </div>
                </div>
              </div>

              {/* Barcode Simulation & Stamps */}
              <div className="pt-6 border-t border-slate-300 flex items-end justify-between gap-4">
                <div className="text-center font-mono">
                  <div className="tracking-widest font-bold text-xs bg-slate-900 text-white px-3 py-1 rounded inline-block">
                    * {selectedReceipt.protocolNumber} *
                  </div>
                  <p className="text-[9px] text-slate-500 mt-1">Chancela Eletrônica de Entrada</p>
                </div>

                <div className="text-center w-56">
                  <div className="border-b border-slate-800 pb-1 mb-1"></div>
                  <p className="text-[10px] font-bold text-slate-800 uppercase">Atendente / Protocolista</p>
                  <p className="text-[9px] text-slate-500">Setor de Protocolo Geral</p>
                </div>
              </div>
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
                    <p className="text-xs text-slate-500 font-mono">Palácio Legislativo Mário de Castro - Protocolo Geral de Documentos</p>
                  </div>
                  <div className="bg-rose-50 border border-rose-200 p-4 rounded-lg flex items-center gap-3">
                    <Paperclip className="w-8 h-8 text-rose-600 shrink-0" />
                    <div>
                      <h4 className="font-extrabold text-sm text-rose-950">{activePdfUrl.title}</h4>
                      <p className="text-xs text-rose-800">Documento de Protocolo Oficial registrado e armazenado digitalmente.</p>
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
    </div>
  );
};
