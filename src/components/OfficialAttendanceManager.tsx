import React, { useState, useMemo } from 'react';
import { 
  Users, 
  Calendar, 
  CheckCircle2, 
  XCircle, 
  FileText, 
  ExternalLink, 
  Download, 
  Search, 
  Filter, 
  Award, 
  TrendingUp, 
  FileCheck, 
  ShieldCheck, 
  Sparkles, 
  ArrowUpDown, 
  Eye, 
  Building2, 
  Layers, 
  Clock,
  Printer,
  ChevronRight,
  Database
} from 'lucide-react';
import { 
  ITAPURANGA_ATTENDANCE_RECORDS, 
  AttendanceRecord, 
  getAttendanceStats, 
  AttendanceGlobalStats 
} from '../data/itapurangaAttendanceData';
import { TabType } from './Header';
import { Councillor } from '../types';
import { getCouncillorPhotoUrl } from '../utils/councillorPhotos';

interface OfficialAttendanceManagerProps {
  onNavigateToPlenary?: (sessionId?: string) => void;
  onNavigateToGenerator?: (sessionId?: string) => void;
}

export const OfficialAttendanceManager: React.FC<OfficialAttendanceManagerProps> = ({
  onNavigateToPlenary,
  onNavigateToGenerator,
}) => {
  const [selectedYear, setSelectedYear] = useState<'all' | '2026' | '2025'>('all');
  const [activeSubTab, setActiveSubTab] = useState<'sessions' | 'ranking' | 'audit'>('sessions');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedRecord, setSelectedRecord] = useState<AttendanceRecord | null>(null);

  // Statistics calculation
  const stats: AttendanceGlobalStats = useMemo(() => {
    return getAttendanceStats(selectedYear);
  }, [selectedYear]);

  // Filtered records
  const filteredRecords = useMemo(() => {
    return ITAPURANGA_ATTENDANCE_RECORDS.filter(record => {
      // Year filter
      if (selectedYear !== 'all' && record.year !== selectedYear) {
        return false;
      }
      // Search term filter
      if (searchTerm.trim()) {
        const term = searchTerm.toLowerCase().trim();
        const matchesDate = record.date.toLowerCase().includes(term) || record.dateIso.includes(term);
        const matchesType = record.sessionType.toLowerCase().includes(term);
        const matchesPresent = record.presentCouncillors.some(name => name.toLowerCase().includes(term));
        const matchesAbsent = record.absentCouncillors.some(name => name.toLowerCase().includes(term));
        const matchesPdf = record.pdfTitle?.toLowerCase().includes(term);
        return matchesDate || matchesType || matchesPresent || matchesAbsent || matchesPdf;
      }
      return true;
    });
  }, [selectedYear, searchTerm]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-in fade-in duration-200">
      {/* Top Banner & Context */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-blue-950 rounded-2xl shadow-xl p-6 sm:p-8 text-white border border-slate-700 relative overflow-hidden">
        <div className="absolute right-0 top-0 bottom-0 w-1/3 bg-[radial-gradient(circle_at_top_right,rgba(16,185,129,0.15),transparent)] pointer-events-none" />
        
        <div className="relative z-10 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-3 py-1 bg-emerald-500/20 text-emerald-300 border border-emerald-400/40 rounded-full text-xs font-black uppercase tracking-wider flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                Portal da Transparência
              </span>
              <span className="px-3 py-1 bg-blue-500/20 text-blue-200 border border-blue-400/30 rounded-full text-xs font-bold uppercase tracking-wider flex items-center gap-1.5">
                <Database className="w-3.5 h-3.5 text-blue-400" />
                Atos Administrativos (MP 29)
              </span>
              <span className="px-2.5 py-1 bg-slate-800 text-slate-300 rounded-full text-xs font-mono">
                Anos 2025 & 2026
              </span>
            </div>

            <a
              href="https://acessoainformacao.camaraitapuranga.go.gov.br/cidadao/atos_adm/mp/id=29"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 px-3.5 py-1.5 bg-white/10 hover:bg-white/20 text-slate-200 border border-white/20 rounded-xl text-xs font-bold transition-all"
            >
              <span>Ver no Portal Oficial</span>
              <ExternalLink className="w-3.5 h-3.5 text-slate-400" />
            </a>
          </div>

          <div className="max-w-3xl">
            <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight leading-snug">
              Listas Oficiais de Presença dos Vereadores
            </h1>
            <p className="text-slate-300 text-sm sm:text-base mt-2 leading-relaxed">
              Registros e certidões nominais de presença dos vereadores da Câmara Municipal de Itapuranga (19ª Legislatura). Todos os 83 registros dos anos de 2025 e 2026 com os arquivos PDF originais assinados disponíveis para download e conferência.
            </p>
          </div>
        </div>
      </div>

      {/* KPI Bento Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 text-xs font-extrabold uppercase tracking-wider">
            <span>Sessões com Presença</span>
            <div className="p-2 bg-blue-50 text-blue-600 rounded-xl">
              <Calendar className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl sm:text-3xl font-black text-slate-900">
              {ITAPURANGA_ATTENDANCE_RECORDS.length}
            </div>
            <p className="text-xs text-slate-500 mt-1 font-medium">
              48 em 2025 • 35 em 2026
            </p>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 text-xs font-extrabold uppercase tracking-wider">
            <span>Assiduidade Média</span>
            <div className="p-2 bg-emerald-50 text-emerald-600 rounded-xl">
              <TrendingUp className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl sm:text-3xl font-black text-emerald-600">
              {stats.overallAttendanceRate}%
            </div>
            <p className="text-xs text-slate-500 mt-1 font-medium">
              Quórum médio em plenário
            </p>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 text-xs font-extrabold uppercase tracking-wider">
            <span>PDFs Oficiais no S3</span>
            <div className="p-2 bg-purple-50 text-purple-600 rounded-xl">
              <FileCheck className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl sm:text-3xl font-black text-purple-600">
              {ITAPURANGA_ATTENDANCE_RECORDS.length}
            </div>
            <p className="text-xs text-slate-500 mt-1 font-medium">
              100% com lista assinada
            </p>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 text-xs font-extrabold uppercase tracking-wider">
            <span>Parlamentares</span>
            <div className="p-2 bg-amber-50 text-amber-600 rounded-xl">
              <Users className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl sm:text-3xl font-black text-slate-900">
              {stats.councillors.length}
            </div>
            <p className="text-xs text-slate-500 mt-1 font-medium">
              11 titulares + 1 suplente convocado
            </p>
          </div>
        </div>
      </div>

      {/* Main Navigation & Filter Bar */}
      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xs p-4 sm:p-5 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
        {/* Sub-tabs */}
        <div className="flex items-center bg-slate-100 p-1 rounded-xl">
          <button
            onClick={() => setActiveSubTab('sessions')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs sm:text-sm font-black transition-all cursor-pointer ${
              activeSubTab === 'sessions'
                ? 'bg-white text-blue-700 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Calendar className="w-4 h-4" />
            <span>Sessões ({filteredRecords.length})</span>
          </button>

          <button
            onClick={() => setActiveSubTab('ranking')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs sm:text-sm font-black transition-all cursor-pointer ${
              activeSubTab === 'ranking'
                ? 'bg-white text-blue-700 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Award className="w-4 h-4 text-amber-500" />
            <span>Ranking de Assiduidade</span>
          </button>

          <button
            onClick={() => setActiveSubTab('audit')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs sm:text-sm font-black transition-all cursor-pointer ${
              activeSubTab === 'audit'
                ? 'bg-white text-blue-700 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <FileText className="w-4 h-4 text-purple-600" />
            <span>Auditoria dos PDFs</span>
          </button>
        </div>

        {/* Year Filter Pill */}
        <div className="flex items-center gap-2">
          <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Ano:</span>
          <div className="inline-flex bg-slate-100 p-1 rounded-xl">
            <button
              onClick={() => setSelectedYear('all')}
              className={`px-3 py-1.5 text-xs font-extrabold rounded-lg transition-all cursor-pointer ${
                selectedYear === 'all'
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Todos (83)
            </button>
            <button
              onClick={() => setSelectedYear('2026')}
              className={`px-3 py-1.5 text-xs font-extrabold rounded-lg transition-all cursor-pointer ${
                selectedYear === '2026'
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              2026 (35)
            </button>
            <button
              onClick={() => setSelectedYear('2025')}
              className={`px-3 py-1.5 text-xs font-extrabold rounded-lg transition-all cursor-pointer ${
                selectedYear === '2025'
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              2025 (48)
            </button>
          </div>
        </div>
      </div>

      {/* SUB-TAB 1: SESSÕES & LISTAS NOMINAIS */}
      {activeSubTab === 'sessions' && (
        <div className="space-y-6">
          {/* Search box */}
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Buscar por data (ex: 16/09/2026), nome do vereador presente ou ausente, ou nome do arquivo PDF..."
              className="w-full pl-11 pr-4 py-3 bg-white border border-slate-200 rounded-xl text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 shadow-xs"
            />
            {searchTerm && (
              <button
                onClick={() => setSearchTerm('')}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400 hover:text-slate-600 bg-slate-100 px-2 py-0.5 rounded"
              >
                Limpar
              </button>
            )}
          </div>

          {/* List of Sessions */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredRecords.map((record) => {
              const quorumBadgeColor = 
                record.attendanceRate === 100 
                  ? 'bg-emerald-100 text-emerald-800 border-emerald-300' 
                  : record.attendanceRate >= 80 
                  ? 'bg-blue-100 text-blue-800 border-blue-300' 
                  : 'bg-amber-100 text-amber-800 border-amber-300';

              return (
                <div
                  key={record.id}
                  className="bg-white rounded-2xl border border-slate-200/90 shadow-xs hover:shadow-md transition-all p-5 flex flex-col justify-between group"
                >
                  <div className="space-y-3.5">
                    {/* Header Row */}
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="px-2.5 py-1 bg-slate-900 text-white rounded-lg font-mono font-bold text-xs">
                          {record.date}
                        </span>
                        <span className="px-2 py-0.5 bg-slate-100 text-slate-700 rounded text-[11px] font-extrabold uppercase">
                          {record.year}
                        </span>
                      </div>

                      <span className={`px-2.5 py-0.5 rounded-full text-xs font-black border ${quorumBadgeColor}`}>
                        {record.presentCount}/{record.totalCouncillors} ({record.attendanceRate}%)
                      </span>
                    </div>

                    {/* Session Type & Linked Plenary Session */}
                    <div>
                      <h3 className="font-extrabold text-slate-900 text-base">
                        {record.sessionType}
                      </h3>
                      {record.sessionTitle && (
                        <div className="flex items-center gap-1.5 mt-1 text-xs font-bold text-blue-900 bg-blue-50/90 px-2.5 py-1 rounded-md border border-blue-200/80">
                          <Building2 className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                          <span className="truncate">Sessão Vinculada: {record.sessionTitle}</span>
                        </div>
                      )}
                      <p className="text-xs text-slate-500 font-medium mt-1">
                        {record.presentCount} presentes • {record.absentCount} ausência{record.absentCount !== 1 ? 's' : ''}
                      </p>
                    </div>

                    {/* Present Councillors Chips */}
                    <div className="space-y-1.5 pt-2 border-t border-slate-100">
                      <div className="text-[11px] font-extrabold text-slate-500 uppercase tracking-wider flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                        <span>Presentes ({record.presentCount}):</span>
                      </div>
                      <div className="flex flex-wrap gap-1 max-h-20 overflow-y-auto pr-1">
                        {record.presentCouncillors.map((name, idx) => (
                          <span
                            key={idx}
                            className="px-2 py-0.5 bg-emerald-50 text-emerald-800 border border-emerald-200 rounded text-[10px] font-semibold"
                            title={name}
                          >
                            {name.split(' ')[0]} {name.split(' ').slice(-1)[0]}
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* Absent Councillors Chips if any */}
                    {record.absentCount > 0 && (
                      <div className="space-y-1 pt-1">
                        <div className="text-[11px] font-extrabold text-slate-500 uppercase tracking-wider flex items-center gap-1">
                          <XCircle className="w-3 h-3 text-amber-600" />
                          <span>Ausentes ({record.absentCount}):</span>
                        </div>
                        <div className="flex flex-wrap gap-1">
                          {record.absentCouncillors.map((name, idx) => (
                            <span
                              key={idx}
                              className="px-2 py-0.5 bg-amber-50 text-amber-900 border border-amber-200 rounded text-[10px] font-semibold"
                            >
                              {name.split(' ')[0]} {name.split(' ').slice(-1)[0]}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Actions Footer */}
                  <div className="mt-5 pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5">
                      <a
                        href={record.pdfUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 rounded-lg text-xs font-bold transition-colors cursor-pointer"
                        title="Abrir ou Baixar PDF Original Assinado"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>PDF</span>
                      </a>

                      {onNavigateToPlenary && record.sessionId && (
                        <button
                          type="button"
                          onClick={() => onNavigateToPlenary(record.sessionId)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-slate-900 hover:bg-blue-700 text-white rounded-lg text-xs font-bold transition-colors cursor-pointer"
                          title="Abrir esta Sessão correspondente no Módulo Plenário"
                        >
                          <Building2 className="w-3.5 h-3.5 text-blue-300" />
                          <span>Plenário</span>
                        </button>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => setSelectedRecord(record)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-lg text-xs font-bold transition-colors cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5 text-slate-600" />
                      <span>Ver Detalhes</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {filteredRecords.length === 0 && (
            <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center space-y-3">
              <Calendar className="w-12 h-12 text-slate-300 mx-auto" />
              <h3 className="text-base font-bold text-slate-700">Nenhum registro encontrado</h3>
              <p className="text-xs text-slate-500">Tente ajustar o termo de pesquisa ou o filtro por ano.</p>
            </div>
          )}
        </div>
      )}

      {/* SUB-TAB 2: RANKING DE ASSIDUIDADE */}
      {activeSubTab === 'ranking' && (
        <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xs overflow-hidden">
            <div className="p-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h3 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
                  <Award className="w-5 h-5 text-amber-500" />
                  Ranking Oficial de Frequência Parlamentar
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Calculado com base em {stats.totalSessions} sessões ordinárias {selectedYear !== 'all' ? `do ano de ${selectedYear}` : 'dos anos de 2025 e 2026'}.
                </p>
              </div>

              <div className="text-xs font-bold text-slate-500 bg-slate-100 px-3 py-1.5 rounded-lg">
                Média Geral de Presença: <span className="text-emerald-700 font-extrabold">{stats.overallAttendanceRate}%</span>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-slate-600 text-xs font-extrabold uppercase tracking-wider border-b border-slate-200">
                  <tr>
                    <th className="px-6 py-3.5 w-16 text-center">Posição</th>
                    <th className="px-6 py-3.5">Vereador / Nome Parlamentar</th>
                    <th className="px-6 py-3.5">Partido</th>
                    <th className="px-6 py-3.5 text-center">Comparecimentos</th>
                    <th className="px-6 py-3.5 text-center">Ausências</th>
                    <th className="px-6 py-3.5 text-center">Total de Sessões</th>
                    <th className="px-6 py-3.5 w-60">Assiduidade</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {stats.councillors.map((c) => {
                    const isTop3 = c.rank <= 3;
                    const badgeClass = 
                      c.rank === 1 ? 'bg-amber-400 text-slate-950 shadow-xs' :
                      c.rank === 2 ? 'bg-slate-300 text-slate-900 shadow-xs' :
                      c.rank === 3 ? 'bg-amber-700 text-white shadow-xs' :
                      'bg-slate-100 text-slate-600';

                    return (
                      <tr key={c.fullName} className="hover:bg-slate-50/80 transition-colors">
                        <td className="px-6 py-4 text-center">
                          <span className={`inline-flex items-center justify-center w-7 h-7 rounded-full text-xs font-black ${badgeClass}`}>
                            {c.rank}º
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <img
                              src={getCouncillorPhotoUrl(c.fullName || c.parliamentaryName)}
                              alt={c.parliamentaryName}
                              className="w-10 h-10 rounded-full object-cover border border-slate-300 shrink-0 bg-slate-100 shadow-2xs"
                              onError={(e) => { (e.target as HTMLElement).style.display = 'none'; }}
                            />
                            <div>
                              <div className="font-extrabold text-slate-900">{c.parliamentaryName}</div>
                              <div className="text-xs text-slate-500">{c.fullName}</div>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <span className="px-2.5 py-1 bg-slate-100 text-slate-800 rounded-md font-mono font-bold text-xs">
                            {c.party}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-center font-extrabold text-emerald-700">
                          {c.presences}
                        </td>
                        <td className="px-6 py-4 text-center font-extrabold text-amber-700">
                          {c.absences}
                        </td>
                        <td className="px-6 py-4 text-center font-semibold text-slate-600">
                          {c.totalSessions}
                        </td>
                        <td className="px-6 py-4">
                          <div className="space-y-1.5">
                            <div className="flex items-center justify-between text-xs font-bold">
                              <span className="text-slate-900 font-extrabold">{c.attendanceRate}%</span>
                              <span className="text-slate-500 text-[11px] font-medium">
                                {c.presences} de {c.totalSessions}
                              </span>
                            </div>
                            <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                              <div
                                className={`h-2 rounded-full ${
                                  c.attendanceRate >= 90
                                    ? 'bg-emerald-500'
                                    : c.attendanceRate >= 80
                                    ? 'bg-blue-500'
                                    : 'bg-amber-500'
                                }`}
                                style={{ width: `${c.attendanceRate}%` }}
                              />
                            </div>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* SUB-TAB 3: AUDITORIA DOS ARQUIVOS PDF */}
      {activeSubTab === 'audit' && (
        <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xs overflow-hidden">
            <div className="p-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h3 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
                  <FileCheck className="w-5 h-5 text-purple-600" />
                  Auditoria de Anexos Digitais (Amazon S3 Oficial)
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Lista de todos os 83 arquivos PDF de listas de presença assinadas e anexadas ao Portal da Transparência da Câmara Municipal de Itapuranga.
                </p>
              </div>

              <span className="px-3 py-1 bg-purple-50 text-purple-800 border border-purple-200 rounded-lg text-xs font-bold">
                83 Arquivos Auditados
              </span>
            </div>

            <div className="overflow-x-auto max-h-[600px]">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-slate-600 text-xs font-extrabold uppercase tracking-wider border-b border-slate-200 sticky top-0 z-10">
                  <tr>
                    <th className="px-6 py-3.5">Data da Sessão</th>
                    <th className="px-6 py-3.5">Nome do Arquivo PDF</th>
                    <th className="px-6 py-3.5 text-center">ID no Portal</th>
                    <th className="px-6 py-3.5 text-center">Quórum</th>
                    <th className="px-6 py-3.5 text-right">Ações</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredRecords.map((r) => (
                    <tr key={r.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="px-6 py-3.5 font-bold text-slate-900">
                        {r.date}
                      </td>
                      <td className="px-6 py-3.5">
                        <div className="font-medium text-slate-800 text-xs truncate max-w-md font-mono">
                          {r.pdfTitle}
                        </div>
                      </td>
                      <td className="px-6 py-3.5 text-center font-mono text-xs text-slate-500">
                        #{r.portalRowId}
                      </td>
                      <td className="px-6 py-3.5 text-center">
                        <span className="px-2 py-0.5 bg-slate-100 text-slate-700 rounded text-xs font-bold">
                          {r.presentCount}/{r.totalCouncillors} ({r.attendanceRate}%)
                        </span>
                      </td>
                      <td className="px-6 py-3.5 text-right">
                        <a
                          href={r.pdfUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 px-3 py-1 bg-purple-50 hover:bg-purple-100 text-purple-700 border border-purple-200 rounded-lg text-xs font-bold transition-colors"
                        >
                          <Download className="w-3 h-3" />
                          <span>Baixar</span>
                        </a>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* DETAIL MODAL */}
      {selectedRecord && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full p-6 sm:p-7 space-y-5 shadow-2xl border border-slate-200 animate-in fade-in zoom-in duration-150">
            {/* Modal Header */}
            <div className="flex items-start justify-between border-b border-slate-100 pb-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-1 bg-slate-900 text-white rounded-lg font-mono font-bold text-xs">
                    {selectedRecord.date}
                  </span>
                  <span className="px-2.5 py-1 bg-blue-100 text-blue-800 rounded-lg font-bold text-xs">
                    {selectedRecord.sessionType}
                  </span>
                </div>
                <h3 className="text-lg font-black text-slate-900 mt-2">
                  Certidão Nominal de Presença - Sessão de {selectedRecord.date}
                </h3>
              </div>

              <button
                type="button"
                onClick={() => setSelectedRecord(null)}
                className="text-slate-400 hover:text-slate-600 font-bold p-1 rounded-lg hover:bg-slate-100 text-base cursor-pointer"
              >
                ✕
              </button>
            </div>

            {/* Quorum Overview */}
            <div className="grid grid-cols-3 gap-3 p-4 bg-slate-50 rounded-xl border border-slate-200">
              <div className="text-center">
                <div className="text-xs text-slate-500 font-bold">Presentes</div>
                <div className="text-xl font-black text-emerald-600 mt-0.5">{selectedRecord.presentCount}</div>
              </div>
              <div className="text-center border-x border-slate-200">
                <div className="text-xs text-slate-500 font-bold">Ausentes</div>
                <div className="text-xl font-black text-amber-600 mt-0.5">{selectedRecord.absentCount}</div>
              </div>
              <div className="text-center">
                <div className="text-xs text-slate-500 font-bold">Taxa de Presença</div>
                <div className="text-xl font-black text-blue-600 mt-0.5">{selectedRecord.attendanceRate}%</div>
              </div>
            </div>

            {/* Councillors Roster */}
            <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
              <div className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                Relação Nominal dos Vereadores:
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {selectedRecord.councillorsAttendance.map((c) => {
                  const isPresent = c.status === 'presente';
                  return (
                    <div
                      key={c.id}
                      className={`p-2.5 rounded-xl border flex items-center justify-between gap-2 ${
                        isPresent
                          ? 'bg-emerald-50/50 border-emerald-200 text-emerald-950'
                          : 'bg-amber-50/50 border-amber-200 text-amber-950'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <img
                          src={getCouncillorPhotoUrl(c.fullName || c.parliamentaryName)}
                          alt={c.parliamentaryName}
                          className="w-8 h-8 rounded-full object-cover border border-slate-300 shrink-0 bg-slate-100 shadow-2xs"
                          onError={(e) => { (e.target as HTMLElement).style.display = 'none'; }}
                        />
                        <div className="min-w-0">
                          <div className="font-extrabold text-xs text-slate-900 truncate">{c.parliamentaryName}</div>
                          <div className="text-[10px] text-slate-500 truncate">{c.fullName} • {c.party}</div>
                        </div>
                      </div>
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-black uppercase ${
                          isPresent
                            ? 'bg-emerald-600 text-white'
                            : 'bg-amber-600 text-white'
                        }`}
                      >
                        {isPresent ? 'Presente' : 'Ausente'}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* PDF Attachment Info */}
            <div className="p-3.5 bg-purple-50 rounded-xl border border-purple-200 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 overflow-hidden">
                <FileCheck className="w-5 h-5 text-purple-600 shrink-0" />
                <div className="truncate">
                  <div className="text-xs font-bold text-purple-950 truncate">
                    {selectedRecord.pdfTitle}
                  </div>
                  <div className="text-[10px] text-purple-700 font-mono">
                    ID Transparência: #{selectedRecord.portalRowId}
                  </div>
                </div>
              </div>

              <a
                href={selectedRecord.pdfUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-purple-600 hover:bg-purple-700 text-white rounded-lg text-xs font-bold shrink-0 transition-colors shadow-xs"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Baixar PDF</span>
              </a>
            </div>

            {/* Actions */}
            <div className="flex items-center justify-between pt-2 border-t border-slate-100">
              <a
                href={selectedRecord.portalUrl}
                target="_blank"
                rel="noreferrer"
                className="text-xs text-blue-600 hover:text-blue-700 font-bold flex items-center gap-1"
              >
                <span>Ver no Portal da Transparência</span>
                <ExternalLink className="w-3 h-3" />
              </a>

              <div className="flex items-center gap-2">
                {onNavigateToPlenary && (
                  <button
                    type="button"
                    onClick={() => {
                      const sid = selectedRecord.sessionId;
                      setSelectedRecord(null);
                      onNavigateToPlenary(sid);
                    }}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-extrabold transition-colors cursor-pointer shadow-xs"
                  >
                    <Building2 className="w-4 h-4" />
                    <span>Abrir Sessão no Módulo Plenário</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => setSelectedRecord(null)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition-colors cursor-pointer"
                >
                  Fechar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
