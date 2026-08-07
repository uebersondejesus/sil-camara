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
  FileSpreadsheet
} from 'lucide-react';
import { DocumentProtocol, ProtocolOrigin, PropositionType, Councillor } from '../types';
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

const ORIGINS: ProtocolOrigin[] = [
  'Poder Executivo',
  'Poder Legislativo',
  'Cidadão / Eleitor',
  'Entidade / Associação',
  'Outro Organismo'
];

interface DocumentProtocolManagerProps {
  protocols: DocumentProtocol[];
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
  onAddProtocol,
  onDeleteProtocol,
  onAutuarProtocol,
  chamberName,
  onOpenImporter,
  onClearFictitiousData
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('todos');
  const [originFilter, setOriginFilter] = useState<string>('todos');
  const [viewMode, setViewMode] = useState<'cards' | 'table'>('cards');
  
  const [isNewModalOpen, setIsNewModalOpen] = useState(false);
  const [selectedReceipt, setSelectedReceipt] = useState<DocumentProtocol | null>(null);

  // New Protocol Form state
  const [newOrigin, setNewOrigin] = useState<ProtocolOrigin>('Poder Executivo');
  const [newAuthor, setNewAuthor] = useState('');
  const [newDocType, setNewDocType] = useState<PropositionType>('Projeto de Lei');
  const [newDocNumber, setNewDocNumber] = useState('');
  const [newSummary, setNewSummary] = useState('');
  const [newContent, setNewContent] = useState('');
  const [newTargetDept, setNewTargetDept] = useState('Secretaria Geral');

  const handleCreateProtocol = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAuthor.trim() || !newSummary.trim()) return;

    const todayStr = new Date().toISOString().split('T')[0];
    const timeStr = new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
    const count = protocols.length + 101;
    const protocolNum = `PROT-${new Date().getFullYear()}/${String(count).padStart(5, '0')}`;

    const protocol: DocumentProtocol = {
      id: `prot_${Date.now()}`,
      protocolNumber: protocolNum,
      date: todayStr,
      time: timeStr,
      originType: newOrigin,
      authorName: newAuthor,
      documentType: newDocType,
      documentNumber: newDocNumber || `${newDocType} S/N`,
      summary: newSummary,
      content: newContent,
      targetDepartment: newTargetDept,
      status: 'recebido',
      createdAt: new Date().toISOString()
    };

    onAddProtocol(protocol);
    setIsNewModalOpen(false);

    // Reset Form
    setNewAuthor('');
    setNewDocNumber('');
    setNewSummary('');
    setNewContent('');

    // Open receipt modal automatically for printing
    setSelectedReceipt(protocol);
  };

  const filteredProtocols = protocols.filter(p => {
    const matchesSearch = 
      p.protocolNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.authorName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.summary.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.documentNumber.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus = statusFilter === 'todos' || p.status === statusFilter;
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
          onClick={() => setIsNewModalOpen(true)}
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
              <option value="todos">Todos os Status</option>
              <option value="recebido">Aguardando Autuação (Recebido)</option>
              <option value="autuado">Autuado em Processo</option>
              <option value="encaminhado">Encaminhado</option>
              <option value="arquivado">Arquivado</option>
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
                        Autuado {p.processNumber ? `(${p.processNumber})` : ''}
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

                  {/* Origin & Department Badges */}
                  <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-slate-600">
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
                            Autuado ({p.processNumber})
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
                  <input
                    type="text"
                    required
                    placeholder="Ex: Gabinete do Prefeito, Vereador Beto Ribeiro, ACII"
                    value={newAuthor}
                    onChange={(e) => setNewAuthor(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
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
                    onChange={(e) => setNewDocType(e.target.value as PropositionType)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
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
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  />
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
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg p-3 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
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
                <input
                  type="text"
                  placeholder="Ex: Mesa Diretora, Secretaria Geral, CCJR"
                  value={newTargetDept}
                  onChange={(e) => setNewTargetDept(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                />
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
    </div>
  );
};
