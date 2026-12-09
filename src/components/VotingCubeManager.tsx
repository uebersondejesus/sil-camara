import React, { useState, useMemo } from 'react';
import { 
  Search, 
  Filter, 
  Download, 
  FileText, 
  Printer, 
  CheckCircle2, 
  XCircle, 
  ChevronDown, 
  ChevronUp, 
  Layers, 
  Vote, 
  Users, 
  Calendar, 
  ArrowRight, 
  RefreshCw, 
  BarChart3, 
  AlertCircle, 
  FileSpreadsheet,
  Building2,
  Check,
  X,
  LayoutGrid,
  List
} from 'lucide-react';
import { PlenarySession, PlenaryAgendaItem } from '../data/plenaryData';
import { Councillor } from '../types';
import { 
  CrossSessionVotedItem,
  getCrossSessionVotedItems,
  exportIndividualVotingBoardPdf,
  exportMultiSessionVotingBoardPdf,
  exportMultiSessionVotingMatrixPdf,
  formatBrazilianDate
} from '../utils/votingReportUtils';
import { formatAbbreviatedName, formatAbbreviatedRole } from '../utils/councillorFormatters';
import { VotingReportModal } from './VotingReportModal';

interface VotingCubeManagerProps {
  sessions: PlenarySession[];
  councillors: Councillor[];
  chamberName?: string;
  onOpenSessionPlenary?: (sessionId: string) => void;
}

const formatCleanSessionLabel = (sessionNumber: string, sessionType: string) => {
  const numClean = String(sessionNumber || '').replace(/[^0-9]/g, '').trim();
  const typeLower = String(sessionType || '').toLowerCase();
  const typeClean = typeLower.includes('extra') ? 'Extraordinária' :
                    typeLower.includes('sole') ? 'Solene' : 'Ordinária';
  return numClean ? `${numClean}ª Sessão ${typeClean}` : (sessionType || 'Sessão Plenária');
};

export const VotingCubeManager: React.FC<VotingCubeManagerProps> = ({
  sessions,
  councillors,
  chamberName = 'Câmara Municipal de Itapuranga',
  onOpenSessionPlenary
}) => {
  // Extract all voted items across all sessions
  const allCrossItems = useMemo(() => {
    return getCrossSessionVotedItems(sessions, councillors);
  }, [sessions, councillors]);

  // Filter States
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedSessionId, setSelectedSessionId] = useState<string>('all');
  const [selectedType, setSelectedType] = useState<string>('all');
  const [selectedResult, setSelectedResult] = useState<'all' | 'aprovado' | 'rejeitado'>('all');
  const [selectedCouncillorId, setSelectedCouncillorId] = useState<string>('all');
  const [selectedVoteType, setSelectedVoteType] = useState<'all' | 'sim' | 'nao' | 'abstencao' | 'ausente'>('all');

  // UI state
  const [isStatsExpanded, setIsStatsExpanded] = useState(true);
  const [viewLayout, setViewLayout] = useState<'table' | 'cards'>('table');
  const [toastMessage, setToastMessage] = useState<{ type: 'success' | 'warning' | 'info'; text: string } | null>(null);

  // Modal inspection state
  const [inspectingItem, setInspectingItem] = useState<CrossSessionVotedItem | null>(null);

  const showToast = (type: 'success' | 'warning' | 'info', text: string) => {
    setToastMessage({ type, text });
    setTimeout(() => {
      setToastMessage(prev => prev?.text === text ? null : prev);
    }, 4000);
  };

  // Distinct matter types available
  const availableTypes = useMemo(() => {
    const typesSet = new Set<string>();
    allCrossItems.forEach(i => {
      if (i.item.type) typesSet.add(i.item.type);
    });
    return Array.from(typesSet).sort();
  }, [allCrossItems]);

  // Filtered Items Calculation
  const filteredItems = useMemo(() => {
    return allCrossItems.filter(entry => {
      // 1. Session filter
      if (selectedSessionId !== 'all' && entry.sessionId !== selectedSessionId) {
        return false;
      }

      // 2. Type filter
      if (selectedType !== 'all' && entry.item.type !== selectedType) {
        return false;
      }

      // 3. Result filter
      if (selectedResult !== 'all') {
        const itemRes = entry.item.result || 'aprovado';
        if (itemRes !== selectedResult) return false;
      }

      // 4. Councillor & Vote filter
      if (selectedCouncillorId !== 'all') {
        const cVote = entry.summary.votes.find(v => v.councillorId === selectedCouncillorId);
        if (!cVote) return false;

        if (selectedVoteType !== 'all') {
          if (cVote.vote !== selectedVoteType) return false;
        }
      }

      // 5. Search text filter
      if (searchTerm.trim()) {
        const term = searchTerm.toLowerCase().trim();
        const numMatch = entry.item.number?.toLowerCase().includes(term);
        const typeMatch = entry.item.type?.toLowerCase().includes(term);
        const authMatch = entry.item.author?.toLowerCase().includes(term);
        const ementaMatch = entry.item.summary?.toLowerCase().includes(term);
        const procMatch = entry.item.processNumber?.toLowerCase().includes(term);
        const sessMatch = entry.sessionNumber?.toLowerCase().includes(term);

        if (!numMatch && !typeMatch && !authMatch && !ementaMatch && !procMatch && !sessMatch) {
          return false;
        }
      }

      return true;
    });
  }, [allCrossItems, selectedSessionId, selectedType, selectedResult, selectedCouncillorId, selectedVoteType, searchTerm]);

  // Top Metrics Calculation
  const metrics = useMemo(() => {
    const totalVoted = allCrossItems.length;
    const approvedCount = allCrossItems.filter(i => i.item.result === 'aprovado').length;
    const rejectedCount = allCrossItems.filter(i => i.item.result === 'rejeitado').length;
    const sessionsWithVotes = new Set(allCrossItems.map(i => i.sessionId)).size;
    const approvalRate = totalVoted > 0 ? Math.round((approvedCount / totalVoted) * 100) : 0;

    let totalSim = 0;
    let totalNao = 0;
    let totalAbs = 0;
    allCrossItems.forEach(i => {
      totalSim += i.summary.simCount;
      totalNao += i.summary.naoCount;
      totalAbs += i.summary.absCount;
    });

    return {
      totalVoted,
      approvedCount,
      rejectedCount,
      sessionsWithVotes,
      approvalRate,
      totalSim,
      totalNao,
      totalAbs,
      totalVotesCast: totalSim + totalNao + totalAbs
    };
  }, [allCrossItems]);

  // Councillor Cross-Session Statistics
  const councillorStats = useMemo(() => {
    return councillors.map(c => {
      let sim = 0;
      let nao = 0;
      let abst = 0;
      let naoVota = 0;
      let ausente = 0;
      let totalVotacoes = 0;

      allCrossItems.forEach(entry => {
        const v = entry.summary.votes.find(vote => vote.councillorId === c.id);
        if (v) {
          totalVotacoes++;
          if (v.vote === 'sim') sim++;
          else if (v.vote === 'nao') nao++;
          else if (v.vote === 'abstencao') abst++;
          else if (v.vote === 'nao_vota') naoVota++;
          else ausente++;
        }
      });

      const presenceRate = totalVotacoes > 0 ? Math.round(((totalVotacoes - ausente) / totalVotacoes) * 100) : 0;

      return {
        councillor: c,
        sim,
        nao,
        abst,
        naoVota,
        ausente,
        totalVotacoes,
        presenceRate
      };
    });
  }, [councillors, allCrossItems]);

  // Handlers for Exports
  const handleExportSingleItemPdf = (entry: CrossSessionVotedItem) => {
    try {
      exportIndividualVotingBoardPdf(
        entry.session,
        entry.item,
        entry.councillorsAttendance,
        chamberName
      );
      showToast('success', `PDF do Quadro de Votação do ${entry.item.type} nº ${entry.item.number} baixado com sucesso!`);
    } catch (e: any) {
      console.error('Erro ao exportar PDF individual:', e);
      showToast('warning', e?.message || 'Erro ao gerar o PDF individual da matéria.');
    }
  };

  const handleExportAllFilteredBookletPdf = () => {
    if (filteredItems.length === 0) {
      showToast('warning', 'Nenhuma matéria atende aos filtros atuais para exportação.');
      return;
    }
    try {
      const res = exportMultiSessionVotingBoardPdf(filteredItems, { chamberName });
      showToast('success', `Caderno Oficial com ${res.count} Quadros de Votação baixado com sucesso!`);
    } catch (e: any) {
      console.error('Erro ao exportar caderno de todas as matérias:', e);
      showToast('warning', e?.message || 'Erro ao exportar o caderno completo.');
    }
  };

  const handleExportFilteredMatrixPdf = () => {
    if (filteredItems.length === 0) {
      showToast('warning', 'Nenhuma matéria para gerar o mapa matriz de votação.');
      return;
    }
    try {
      const res = exportMultiSessionVotingMatrixPdf(filteredItems, councillors, { chamberName });
      showToast('success', `Mapa Geral Consolidado (${res.count} matérias em matriz) baixado com sucesso!`);
    } catch (e: any) {
      console.error('Erro ao exportar matriz consolidada:', e);
      showToast('warning', e?.message || 'Erro ao exportar o mapa matriz.');
    }
  };

  const handleClearFilters = () => {
    setSearchTerm('');
    setSelectedSessionId('all');
    setSelectedType('all');
    setSelectedResult('all');
    setSelectedCouncillorId('all');
    setSelectedVoteType('all');
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* Toast Notification */}
      {toastMessage && (
        <div className={`fixed top-4 right-4 z-50 px-4 py-3 rounded-xl shadow-xl border text-sm font-bold flex items-center gap-2 transition-all animate-bounce ${
          toastMessage.type === 'success' 
            ? 'bg-emerald-900 border-emerald-600 text-emerald-100' 
            : 'bg-amber-900 border-amber-600 text-amber-100'
        }`}>
          {toastMessage.type === 'success' ? <CheckCircle2 className="w-5 h-5 text-emerald-400" /> : <AlertCircle className="w-5 h-5 text-amber-400" />}
          <span>{toastMessage.text}</span>
        </div>
      )}

      {/* Main Top Header Banner */}
      <div className="bg-slate-900 text-white p-6 sm:p-7 rounded-3xl border border-slate-800 shadow-xl relative overflow-hidden">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 relative z-10">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold text-blue-400 uppercase tracking-widest mb-1.5">
              <Layers className="w-4 h-4" />
              <span>Painel Multidimensional Legislativo</span>
              <span>•</span>
              <span>Câmara Municipal de Itapuranga</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight flex items-center gap-3">
              <span>Cubo de Quadro de Votação</span>
              <span className="text-xs px-3 py-1 rounded-full bg-blue-500/20 text-blue-300 border border-blue-400/30 font-mono">
                TODAS AS SESSÕES
              </span>
            </h1>
            <p className="text-slate-300 text-xs sm:text-sm max-w-2xl mt-1">
              Consulte, filtre e extraia o <strong>Quadro Oficial de Votação Nominal</strong> de cada matéria discutida e votada em qualquer sessão legislativa da Casa, com exportação individual ou em lote.
            </p>
          </div>

          {/* Global Actions */}
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handleExportAllFilteredBookletPdf}
              disabled={filteredItems.length === 0}
              className="px-4 py-3 bg-emerald-700 hover:bg-emerald-600 active:scale-95 disabled:bg-slate-800 disabled:text-slate-500 text-white font-black text-xs sm:text-sm rounded-xl transition-all cursor-pointer flex items-center gap-2 border border-emerald-500 shadow-md"
              title="Exportar Caderno Completo em PDF com o Quadro Oficial de Votação de cada matéria filtrada"
            >
              <Download className="w-4 h-4 text-emerald-200" />
              <span>Caderno Geral ({filteredItems.length} Matérias)</span>
            </button>

            <button
              type="button"
              onClick={handleExportFilteredMatrixPdf}
              disabled={filteredItems.length === 0}
              className="px-4 py-3 bg-indigo-700 hover:bg-indigo-600 active:scale-95 disabled:bg-slate-800 disabled:text-slate-500 text-white font-black text-xs sm:text-sm rounded-xl transition-all cursor-pointer flex items-center gap-2 border border-indigo-500 shadow-md"
              title="Exportar Mapa Geral Consolidado em formato matriz comparativa (Paisagem A4)"
            >
              <FileSpreadsheet className="w-4 h-4 text-indigo-200" />
              <span>Mapa Geral (Matriz PDF)</span>
            </button>
          </div>
        </div>

        {/* Decorative background glow */}
        <div className="absolute right-0 top-0 w-96 h-96 bg-blue-600/10 rounded-full blur-3xl pointer-events-none" />
      </div>

      {/* Analytics Metric Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-500 text-xs font-bold uppercase tracking-wider">
            <span>Matérias Votadas</span>
            <Vote className="w-4 h-4 text-blue-600" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-black text-slate-900 font-mono">
              {metrics.totalVoted}
            </span>
            <span className="text-xs text-slate-500">projetos</span>
          </div>
          <div className="text-[11px] text-slate-500 mt-1">
            {metrics.approvedCount} aprovados · {metrics.rejectedCount} rejeitados
          </div>
        </div>

        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-500 text-xs font-bold uppercase tracking-wider">
            <span>Sessões Registradas</span>
            <Calendar className="w-4 h-4 text-purple-600" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-black text-slate-900 font-mono">
              {metrics.sessionsWithVotes}
            </span>
            <span className="text-xs text-slate-500">com deliberações</span>
          </div>
          <div className="text-[11px] text-slate-500 mt-1">
            Ordinárias e Extraordinárias
          </div>
        </div>

        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-500 text-xs font-bold uppercase tracking-wider">
            <span>Taxa de Aprovação</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-black text-emerald-700 font-mono">
              {metrics.approvalRate}%
            </span>
            <span className="text-xs text-emerald-800 font-bold">plenário</span>
          </div>
          <div className="text-[11px] text-slate-500 mt-1">
            Maioria Simples e 2/3
          </div>
        </div>

        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-500 text-xs font-bold uppercase tracking-wider">
            <span>Votos Computados</span>
            <Users className="w-4 h-4 text-amber-600" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-black text-slate-900 font-mono">
              {metrics.totalVotesCast}
            </span>
            <span className="text-xs text-slate-500">votos nominais</span>
          </div>
          <div className="text-[11px] text-slate-500 mt-1">
            {metrics.totalSim} SIM · {metrics.totalNao} NÃO · {metrics.totalAbs} ABST
          </div>
        </div>
      </div>

      {/* Councillor Parliamentary Statistics Panel */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <button
          type="button"
          onClick={() => setIsStatsExpanded(!isStatsExpanded)}
          className="w-full px-5 py-3.5 bg-slate-50 hover:bg-slate-100/80 transition-colors flex items-center justify-between border-b border-slate-200 text-left cursor-pointer"
        >
          <div className="flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-blue-700" />
            <span className="text-xs sm:text-sm font-extrabold text-slate-800 uppercase tracking-wide">
              Estatísticas Parlamentares das Votações (11 Vereadores)
            </span>
            <span className="text-xs text-slate-500 font-normal">
              · Clique em um parlamentar para filtrar os projetos
            </span>
          </div>
          <div className="text-slate-500">
            {isStatsExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </div>
        </button>

        {isStatsExpanded && (
          <div className="p-4 sm:p-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
              {councillorStats.map(({ councillor, sim, nao, abst, ausente, totalVotacoes, presenceRate }) => {
                const isSelected = selectedCouncillorId === councillor.id;
                const abbrev = formatAbbreviatedName(councillor.parliamentaryName || councillor.fullName);

                return (
                  <div
                    key={councillor.id}
                    onClick={() => {
                      if (isSelected) {
                        setSelectedCouncillorId('all');
                        setSelectedVoteType('all');
                      } else {
                        setSelectedCouncillorId(councillor.id);
                      }
                    }}
                    className={`p-3.5 rounded-xl border transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-blue-50/80 border-blue-500 ring-2 ring-blue-500/30'
                        : 'bg-white hover:bg-slate-50 border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1 mb-1.5">
                      <div className="font-extrabold text-xs text-slate-900 truncate" title={councillor.fullName}>
                        {abbrev}
                      </div>
                      <span className="text-[10px] font-black font-mono text-slate-500 px-1.5 py-0.5 bg-slate-100 rounded">
                        {councillor.party || 'SEM PARTIDO'}
                      </span>
                    </div>

                    <div className="grid grid-cols-4 gap-1 text-center my-2 text-[10px] font-mono">
                      <div className="bg-emerald-50 text-emerald-800 rounded p-1">
                        <span className="block font-black text-xs">{sim}</span>
                        <span className="text-[9px] text-emerald-600 uppercase">SIM</span>
                      </div>
                      <div className="bg-rose-50 text-rose-800 rounded p-1">
                        <span className="block font-black text-xs">{nao}</span>
                        <span className="text-[9px] text-rose-600 uppercase">NÃO</span>
                      </div>
                      <div className="bg-amber-50 text-amber-800 rounded p-1">
                        <span className="block font-black text-xs">{abst}</span>
                        <span className="text-[9px] text-amber-600 uppercase">ABST</span>
                      </div>
                      <div className="bg-slate-100 text-slate-600 rounded p-1">
                        <span className="block font-black text-xs">{ausente}</span>
                        <span className="text-[9px] text-slate-500 uppercase">AUS</span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between text-[11px] text-slate-500 pt-1 border-t border-slate-100">
                      <span>Assiduidade:</span>
                      <span className="font-black font-mono text-slate-800">{presenceRate}%</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Multidimensional Filters Bar */}
      <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-blue-700" />
            <h2 className="text-xs sm:text-sm font-black text-slate-800 uppercase tracking-wide">
              Filtros Multidimensionais do Cubo
            </h2>
            <span className="text-xs text-slate-500 font-mono">
              ({filteredItems.length} de {allCrossItems.length} matérias)
            </span>
          </div>

          {(searchTerm || selectedSessionId !== 'all' || selectedType !== 'all' || selectedResult !== 'all' || selectedCouncillorId !== 'all' || selectedVoteType !== 'all') && (
            <button
              type="button"
              onClick={handleClearFilters}
              className="text-xs font-bold text-rose-600 hover:text-rose-700 flex items-center gap-1 cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Limpar Filtros</span>
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {/* Search Term */}
          <div className="lg:col-span-2 relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Buscar por nº, processo, autor ou ementa..."
              className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Session Selector */}
          <div>
            <select
              value={selectedSessionId}
              onChange={(e) => setSelectedSessionId(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
            >
              <option value="all">Todas as Sessões ({sessions.length})</option>
              {sessions.map(s => (
                <option key={s.id} value={s.id}>
                  {s.sessionInfo.sessionNumber}ª {s.sessionInfo.sessionType} ({formatBrazilianDate(s.sessionInfo.date)})
                </option>
              ))}
            </select>
          </div>

          {/* Proposition Type Selector */}
          <div>
            <select
              value={selectedType}
              onChange={(e) => setSelectedType(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
            >
              <option value="all">Todos os Tipos ({availableTypes.length})</option>
              {availableTypes.map(t => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
          </div>

          {/* Result Outcome Selector */}
          <div>
            <select
              value={selectedResult}
              onChange={(e) => setSelectedResult(e.target.value as any)}
              className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
            >
              <option value="all">Todos os Resultados</option>
              <option value="aprovado">Apenas Aprovados</option>
              <option value="rejeitado">Apenas Rejeitados</option>
            </select>
          </div>
        </div>

        {/* Councillor Filter Subrow */}
        <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-slate-100 text-xs">
          <span className="font-bold text-slate-600">Filtrar por Vereador:</span>
          <select
            value={selectedCouncillorId}
            onChange={(e) => setSelectedCouncillorId(e.target.value)}
            className="px-3 py-1.5 text-xs rounded-xl border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 min-w-[200px]"
          >
            <option value="all">Todos os 11 Vereadores</option>
            {councillors.map(c => (
              <option key={c.id} value={c.id}>
                {c.parliamentaryName || c.fullName} ({c.party || '-'})
              </option>
            ))}
          </select>

          {selectedCouncillorId !== 'all' && (
            <div className="flex items-center gap-2">
              <span className="text-slate-500">Posição do Voto:</span>
              <select
                value={selectedVoteType}
                onChange={(e) => setSelectedVoteType(e.target.value as any)}
                className="px-3 py-1.5 text-xs rounded-xl border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="all">Qualquer Voto</option>
                <option value="sim">Votou SIM</option>
                <option value="nao">Votou NÃO</option>
                <option value="abstencao">Abstenção</option>
                <option value="ausente">Ausente</option>
              </select>
            </div>
          )}
        </div>
      </div>

      {/* Main High-Density Table of Voted Matters */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-50">
          <div>
            <h3 className="text-sm font-black text-slate-900 uppercase tracking-wide">
              Matérias Deliberadas em Plenário ({filteredItems.length})
            </h3>
            <p className="text-xs text-slate-500">
              Cada matéria possui seu <strong>Quadro de Votação Nominal Oficial</strong> individual disponível para download imediato em PDF.
            </p>
          </div>

          <div className="flex items-center gap-2">
            {/* View Mode Toggle: Tabela vs Cartões */}
            <div className="flex items-center bg-white border border-slate-300 rounded-xl p-1 shadow-2xs">
              <button
                type="button"
                onClick={() => setViewLayout('table')}
                className={`px-3 py-1.5 text-xs font-extrabold rounded-lg transition-all flex items-center gap-1.5 cursor-pointer ${
                  viewLayout === 'table'
                    ? 'bg-slate-900 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
                title="Visualizar em formato de Tabela Completa"
              >
                <List className="w-3.5 h-3.5" />
                <span>Tabela</span>
              </button>

              <button
                type="button"
                onClick={() => setViewLayout('cards')}
                className={`px-3 py-1.5 text-xs font-extrabold rounded-lg transition-all flex items-center gap-1.5 cursor-pointer ${
                  viewLayout === 'cards'
                    ? 'bg-slate-900 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
                title="Visualizar em formato de Cartões Detalhados (100% responsivo)"
              >
                <LayoutGrid className="w-3.5 h-3.5" />
                <span>Cartões</span>
              </button>
            </div>

            <div className="text-xs font-mono text-slate-500 hidden md:block">
              Itapuranga • GO
            </div>
          </div>
        </div>

        {filteredItems.length === 0 ? (
          <div className="p-12 text-center text-slate-500 space-y-3">
            <AlertCircle className="w-8 h-8 text-slate-400 mx-auto" />
            <p className="text-sm font-bold">Nenhuma matéria encontrada com os filtros selecionados.</p>
            <button
              type="button"
              onClick={handleClearFilters}
              className="px-4 py-2 bg-slate-800 text-white rounded-xl text-xs font-bold hover:bg-slate-700 cursor-pointer"
            >
              Limpar Filtros e Ver Todas
            </button>
          </div>
        ) : viewLayout === 'cards' ? (
          /* ========================================================= */
          /* MODO CARTÕES RESPONSIVOS (PERFEITO PARA TELAS MENORES)    */
          /* ========================================================= */
          <div className="p-4 sm:p-6 bg-slate-50/50 grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredItems.map((entry) => {
              const isApproved = entry.item.result === 'aprovado';
              const formattedDate = formatBrazilianDate(entry.sessionDate);
              const cleanSessionTitle = formatCleanSessionLabel(entry.sessionNumber, entry.sessionType);

              return (
                <div
                  key={entry.id}
                  className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs flex flex-col justify-between space-y-4 hover:border-slate-300 transition-all"
                >
                  {/* Top: Sessão & Resultado */}
                  <div className="flex items-start justify-between gap-2 border-b border-slate-100 pb-3">
                    <div>
                      <div className="font-mono font-black text-xs text-slate-900">
                        {cleanSessionTitle}
                      </div>
                      <div className="text-[11px] text-slate-500">
                        Data: {formattedDate}
                      </div>
                    </div>

                    <span className={`px-2.5 py-1 rounded-xl text-xs font-black uppercase inline-flex items-center gap-1 ${
                      isApproved 
                        ? 'bg-emerald-100 text-emerald-950 border border-emerald-300' 
                        : 'bg-rose-100 text-rose-950 border border-rose-300'
                    }`}>
                      {isApproved ? <Check className="w-3.5 h-3.5 text-emerald-700" /> : <X className="w-3.5 h-3.5 text-rose-700" />}
                      <span>{entry.item.result?.toUpperCase() || 'APROVADO'}</span>
                    </span>
                  </div>

                  {/* Identificação da Matéria */}
                  <div>
                    <div className="flex items-center gap-2 flex-wrap mb-1">
                      <h4 className="font-black text-slate-900 text-sm sm:text-base">
                        {entry.item.type} nº {entry.item.number}
                      </h4>
                      {entry.item.processNumber && (
                        <span className="text-[10px] font-mono px-2 py-0.5 bg-slate-100 text-slate-700 rounded border border-slate-200 font-bold">
                          Proc. {entry.item.processNumber}
                        </span>
                      )}
                    </div>
                    <div className="text-xs text-slate-600 font-medium">
                      <strong>Autor:</strong> {entry.item.author || 'Poder Executivo'}
                    </div>

                    {/* EMENTA INTEIRA VISÍVEL */}
                    <div className="mt-2.5 p-3 bg-slate-50 rounded-xl border border-slate-200 text-slate-700 text-xs leading-relaxed font-normal whitespace-pre-line break-words">
                      <span className="text-[10px] font-black text-slate-500 uppercase tracking-wider block mb-1">
                        Ementa Completa:
                      </span>
                      {entry.item.summary || 'Sem ementa cadastrada.'}
                    </div>
                  </div>

                  {/* Bottom: Placar & Ações */}
                  <div className="pt-3 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-center gap-1.5 font-mono text-[11px] font-bold">
                      <span className="text-emerald-700 bg-emerald-50 px-2 py-1 rounded border border-emerald-200">
                        {entry.summary.simCount} SIM
                      </span>
                      <span className="text-rose-700 bg-rose-50 px-2 py-1 rounded border border-rose-200">
                        {entry.summary.naoCount} NÃO
                      </span>
                      <span className="text-amber-700 bg-amber-50 px-2 py-1 rounded border border-amber-200">
                        {entry.summary.absCount} ABST
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleExportSingleItemPdf(entry)}
                        className="flex-1 sm:flex-none px-3 py-2 bg-blue-700 hover:bg-blue-600 active:scale-95 text-white font-extrabold text-xs rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1.5 border border-blue-500 shadow-2xs"
                        title="Baixar Quadro Oficial em PDF"
                      >
                        <Download className="w-3.5 h-3.5 text-blue-200" />
                        <span>Quadro PDF</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setInspectingItem(entry)}
                        className="flex-1 sm:flex-none px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 font-extrabold text-xs rounded-xl transition-colors cursor-pointer flex items-center justify-center gap-1.5 border border-slate-700"
                        title="Ver Quadro e Imprimir"
                      >
                        <Printer className="w-3.5 h-3.5 text-slate-300" />
                        <span>Ver Quadro</span>
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          /* ========================================================= */
          /* MODO TABELA COMPLETA COM EMENTA TOTALMENTE VISÍVEL        */
          /* ========================================================= */
          <div className="w-full overflow-x-auto">
            <table className="w-full text-left text-xs min-w-[840px] border-collapse">
              <thead className="bg-slate-900 text-white uppercase text-[11px] font-black">
                <tr>
                  <th className="w-36 min-w-[130px] px-4 py-3.5 whitespace-nowrap">Sessão & Data</th>
                  <th className="min-w-[320px] px-4 py-3.5">Matéria / Ementa Integral</th>
                  <th className="w-44 min-w-[140px] px-4 py-3.5">Autor</th>
                  <th className="w-32 min-w-[110px] px-4 py-3.5 text-center">Placar</th>
                  <th className="w-28 min-w-[100px] px-4 py-3.5 text-center">Resultado</th>
                  <th className="w-36 min-w-[130px] px-4 py-3.5 text-right">Ações Oficiais</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {filteredItems.map((entry, idx) => {
                  const isApproved = entry.item.result === 'aprovado';
                  const formattedDate = formatBrazilianDate(entry.sessionDate);
                  const cleanSessionTitle = formatCleanSessionLabel(entry.sessionNumber, entry.sessionType);

                  return (
                    <tr
                      key={entry.id}
                      className={idx % 2 === 0 ? 'bg-white hover:bg-slate-50/80' : 'bg-slate-50/40 hover:bg-slate-100/70'}
                    >
                      {/* Sessão e Data */}
                      <td className="w-36 min-w-[130px] px-4 py-4 align-top">
                        <div className="font-mono font-black text-slate-900 text-xs leading-snug">
                          {cleanSessionTitle}
                        </div>
                        <div className="text-[11px] text-slate-500 mt-1">
                          {formattedDate}
                        </div>
                        {onOpenSessionPlenary && (
                          <button
                            type="button"
                            onClick={() => onOpenSessionPlenary(entry.sessionId)}
                            className="mt-2 text-[10px] font-bold text-blue-600 hover:text-blue-800 flex items-center gap-1 cursor-pointer"
                            title="Ir para a sessão no Plenário"
                          >
                            <span>Abrir Sessão</span>
                            <ArrowRight className="w-3 h-3" />
                          </button>
                        )}
                      </td>

                      {/* Matéria e Ementa Inteira */}
                      <td className="min-w-[320px] px-4 py-4 align-top">
                        <div className="flex items-center gap-2 flex-wrap mb-1.5">
                          <span className="font-black text-slate-900 text-xs sm:text-sm">
                            {entry.item.type} nº {entry.item.number}
                          </span>
                          {entry.item.processNumber && (
                            <span className="text-[10px] font-mono px-2 py-0.5 bg-slate-200/90 text-slate-800 rounded font-bold">
                              Proc. {entry.item.processNumber}
                            </span>
                          )}
                          {entry.item.quorumRequired === 'maioria_qualificada_2_3' && (
                            <span className="text-[10px] uppercase px-1.5 py-0.5 bg-purple-100 text-purple-900 rounded font-bold">
                              Quórum 2/3
                            </span>
                          )}
                        </div>

                        {/* EMENTA INTEIRA VISÍVEL (SEM TRUNCAMENTO) */}
                        <div className="p-3 bg-slate-50/90 rounded-xl border border-slate-200 text-slate-700 text-xs leading-relaxed font-normal whitespace-pre-line break-words">
                          <span className="text-[10px] font-black text-slate-500 uppercase tracking-wider block mb-1">
                            Ementa Oficial:
                          </span>
                          {entry.item.summary || 'Sem ementa cadastrada.'}
                        </div>
                      </td>

                      {/* Autor */}
                      <td className="w-44 min-w-[140px] px-4 py-4 align-top text-slate-800 font-bold text-xs break-words">
                        {entry.item.author || 'Poder Executivo'}
                      </td>

                      {/* Placar */}
                      <td className="w-32 min-w-[110px] px-4 py-4 align-top text-center">
                        <div className="inline-flex flex-col gap-1 font-mono text-[11px] font-bold w-full max-w-[100px]">
                          <span className="text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200 text-center">
                            {entry.summary.simCount} SIM
                          </span>
                          <span className="text-rose-700 bg-rose-50 px-2 py-0.5 rounded border border-rose-200 text-center">
                            {entry.summary.naoCount} NÃO
                          </span>
                          <span className="text-amber-700 bg-amber-50 px-2 py-0.5 rounded border border-amber-200 text-center">
                            {entry.summary.absCount} ABST
                          </span>
                        </div>
                      </td>

                      {/* Resultado Proclamado */}
                      <td className="w-28 min-w-[100px] px-4 py-4 align-top text-center whitespace-nowrap">
                        <span className={`px-2.5 py-1.5 rounded-xl text-xs font-black uppercase inline-flex items-center gap-1 shadow-2xs ${
                          isApproved 
                            ? 'bg-emerald-100 text-emerald-950 border border-emerald-300' 
                            : 'bg-rose-100 text-rose-950 border border-rose-300'
                        }`}>
                          {isApproved ? <Check className="w-3.5 h-3.5 text-emerald-700" /> : <X className="w-3.5 h-3.5 text-rose-700" />}
                          <span>{entry.item.result?.toUpperCase() || 'APROVADO'}</span>
                        </span>
                      </td>

                      {/* Ações: PDF Individual Direto + Ver Quadro */}
                      <td className="w-36 min-w-[130px] px-4 py-4 align-top text-right">
                        <div className="flex flex-col gap-1.5 items-stretch">
                          {/* BOTÃO DIRETO: PDF INDIVIDUAL DE CADA MATÉRIA */}
                          <button
                            type="button"
                            onClick={() => handleExportSingleItemPdf(entry)}
                            className="px-2.5 py-1.5 bg-blue-700 hover:bg-blue-600 active:scale-95 text-white font-extrabold text-[11px] rounded-lg transition-all cursor-pointer flex items-center justify-center gap-1 border border-blue-500 shadow-2xs"
                            title={`Baixar Quadro Oficial em PDF do ${entry.item.type} nº ${entry.item.number} da ${cleanSessionTitle}`}
                          >
                            <Download className="w-3 h-3 text-blue-200" />
                            <span>Quadro PDF</span>
                          </button>

                          {/* BOTÃO: VER / IMPRIMIR QUADRO */}
                          <button
                            type="button"
                            onClick={() => setInspectingItem(entry)}
                            className="px-2.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 font-extrabold text-[11px] rounded-lg transition-colors cursor-pointer flex items-center justify-center gap-1 border border-slate-700"
                            title="Visualizar o relatório de votação nominal e imprimir"
                          >
                            <Printer className="w-3 h-3 text-slate-300" />
                            <span>Ver Quadro</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal de Inspeção e Impressão de Quadro */}
      {inspectingItem && (
        <VotingReportModal
          isOpen={true}
          onClose={() => setInspectingItem(null)}
          session={inspectingItem.session}
          councillors={councillors}
          initialSelectedItemId={inspectingItem.item.id}
          chamberName={chamberName}
        />
      )}
    </div>
  );
};
