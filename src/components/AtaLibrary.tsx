import React, { useState } from 'react';
import { 
  FolderArchive, 
  Search, 
  FileText, 
  Calendar, 
  Download, 
  Eye, 
  Trash2, 
  CheckCircle2, 
  Tv, 
  ExternalLink,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import { AtaDraft } from '../types';

interface AtaLibraryProps {
  library: AtaDraft[];
  onSelectAta: (ata: AtaDraft) => void;
  onDeleteAta: (id: string) => void;
}

export const AtaLibrary: React.FC<AtaLibraryProps> = ({
  library,
  onSelectAta,
  onDeleteAta,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedYear, setSelectedYear] = useState<string>('todos');
  const [currentPage, setCurrentPage] = useState(1);
  const ATAS_PER_PAGE = 12;

  const availableYears = ['todos', '2026', '2025', '2024', '2023', '2022', '2021'];

  const filtered = library.filter((item) => {
    if (selectedYear !== 'todos') {
      if (!item.sessionInfo.date.startsWith(selectedYear)) return false;
    }

    if (searchTerm.trim()) {
      const term = searchTerm.toLowerCase();
      const matchNum = item.sessionInfo.sessionNumber.toLowerCase().includes(term);
      const matchChamber = item.sessionInfo.chamberName.toLowerCase().includes(term);
      const matchDate = item.sessionInfo.date.toLowerCase().includes(term);
      const matchType = item.sessionInfo.sessionType.toLowerCase().includes(term);
      const matchText = item.fullAtaText.toLowerCase().includes(term);
      const matchYt = item.youtubeTitle ? item.youtubeTitle.toLowerCase().includes(term) : false;
      return matchNum || matchChamber || matchDate || matchType || matchText || matchYt;
    }
    return true;
  });

  const totalPages = Math.max(1, Math.ceil(filtered.length / ATAS_PER_PAGE));
  const safeCurrentPage = Math.min(currentPage, totalPages);
  const startIndex = (safeCurrentPage - 1) * ATAS_PER_PAGE;
  const pagedAtas = filtered.slice(startIndex, startIndex + ATAS_PER_PAGE);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      {/* Header Banner */}
      <div className="bg-[#1e293b] border border-slate-700 rounded-xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 text-white shadow-md">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-lg bg-white/10 flex items-center justify-center text-blue-400 border border-white/20 shrink-0">
            <FolderArchive className="w-6 h-6 text-blue-400" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 bg-blue-500/20 text-blue-300 text-xs font-black rounded-md border border-blue-400/30">
                {library.length} Atas Oficiais Geradas
              </span>
              <span className="text-xs text-slate-400 font-bold">
                Câmara Municipal de Itapuranga (2021-2026)
              </span>
            </div>
            <h2 className="text-sm sm:text-base font-extrabold uppercase tracking-wider text-white font-sans mt-0.5">
              Biblioteca e Histórico de Atas Oficiais
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 mt-0.5">
              Todas as 260 Atas oficiais elaboradas com pauta completa, presença, deliberações regimentais e link oficial da transmissão no YouTube.
            </p>
          </div>
        </div>

        {/* Search Input */}
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setCurrentPage(1);
            }}
            placeholder="Buscar por nº da sessão, data ou assunto..."
            className="w-full bg-slate-800 border border-slate-600 rounded-lg pl-10 pr-3.5 py-2 text-xs sm:text-sm text-white placeholder-slate-400 outline-none focus:border-blue-500 font-medium"
          />
        </div>
      </div>

      {/* Year Filter Toolbar */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 flex flex-wrap items-center justify-between gap-3 shadow-xs">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-xs font-extrabold text-slate-500 uppercase mr-1">Filtrar por Ano:</span>
          {availableYears.map((year) => {
            const countYear = year === 'todos'
              ? library.length
              : library.filter(a => a.sessionInfo.date.startsWith(year)).length;
            const isActive = selectedYear === year;

            return (
              <button
                key={year}
                onClick={() => {
                  setSelectedYear(year);
                  setCurrentPage(1);
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-extrabold transition-all cursor-pointer ${
                  isActive
                    ? 'bg-blue-700 text-white shadow-xs'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200 border border-slate-200'
                }`}
              >
                {year === 'todos' ? 'Todos os Anos' : year} ({countYear})
              </button>
            );
          })}
        </div>

        <span className="text-xs font-bold text-slate-500">
          Exibindo {filtered.length} Atas ({filtered.length > 0 ? startIndex + 1 : 0} a {Math.min(startIndex + ATAS_PER_PAGE, filtered.length)})
        </span>
      </div>

      {filtered.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-12 text-center space-y-3 shadow-sm">
          <FileText className="w-12 h-12 text-slate-400 mx-auto" />
          <h3 className="text-sm sm:text-base font-bold text-slate-800 uppercase tracking-wide">Nenhuma Ata Encontrada</h3>
          <p className="text-xs sm:text-sm text-slate-500">
            {searchTerm ? 'Nenhuma ata atende ao filtro de busca.' : 'Gere e aprove uma nova Ata no Gerador para ela aparecer no arquivo oficial.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {pagedAtas.map((item) => (
            <div
              key={item.id}
              className="bg-white border border-slate-200/90 rounded-xl p-5 space-y-3 flex flex-col justify-between hover:border-slate-300 transition-all shadow-sm"
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="px-2.5 py-1 text-xs font-bold uppercase bg-emerald-100 text-emerald-800 border border-emerald-300 rounded-md flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> {item.status}
                  </span>
                  <span className="text-xs text-slate-500 font-mono flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5" /> {item.sessionInfo.date}
                  </span>
                </div>

                <h3 className="text-xs sm:text-sm font-extrabold text-slate-900 uppercase tracking-wide">
                  Ata da {item.sessionInfo.sessionNumber} Sessão {item.sessionInfo.sessionType}
                </h3>

                {/* Counter badges */}
                <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold">
                  {item.pequenoExpedienteItems && item.pequenoExpedienteItems.length > 0 && (
                    <span className="px-2 py-0.5 bg-amber-50 text-amber-800 border border-amber-200 rounded">
                      {item.pequenoExpedienteItems.length} no Expediente
                    </span>
                  )}
                  {item.agendaItems && item.agendaItems.length > 0 && (
                    <span className="px-2 py-0.5 bg-emerald-50 text-emerald-800 border border-emerald-200 rounded">
                      {item.agendaItems.length} na Ordem do Dia
                    </span>
                  )}
                  {item.councillors && (
                    <span className="px-2 py-0.5 bg-slate-100 text-slate-700 rounded">
                      {item.councillors.filter(c => c.status === 'presente').length} presentes
                    </span>
                  )}
                </div>

                {/* YouTube Link Badge if available */}
                {item.youtubeUrl && (
                  <div className="pt-1">
                    <a
                      href={item.youtubeUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 rounded-lg text-xs font-bold transition-colors"
                      title={item.youtubeTitle || 'Assistir Transmissão ao Vivo no YouTube'}
                    >
                      <Tv className="w-3.5 h-3.5 text-red-600 shrink-0" />
                      <span className="truncate max-w-[200px]">Transmissão ao Vivo</span>
                      <ExternalLink className="w-3 h-3 text-red-500 shrink-0" />
                    </a>
                  </div>
                )}

                <p className="text-xs sm:text-sm text-slate-600 line-clamp-3 leading-relaxed">
                  {item.fullAtaText.slice(0, 180)}...
                </p>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                <button
                  onClick={() => onSelectAta(item)}
                  className="flex items-center gap-1.5 px-3.5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs sm:text-sm font-bold transition-all shadow-sm cursor-pointer"
                >
                  <Eye className="w-4 h-4" /> Visualizar & Editar
                </button>

                <button
                  onClick={() => onDeleteAta(item.id)}
                  className="p-1 text-slate-400 hover:text-red-600 rounded transition-colors cursor-pointer"
                  title="Excluir ata arquivada"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Pagination Controls */}
      {totalPages > 1 && (
        <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-200">
          <div className="text-xs font-bold text-slate-500">
            Página {safeCurrentPage} de {totalPages} ({filtered.length} atas no filtro)
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
              disabled={safeCurrentPage === 1}
              className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-bold text-slate-700 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1 cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>Anterior</span>
            </button>

            <span className="text-xs font-bold text-slate-700 px-2">
              {safeCurrentPage} / {totalPages}
            </span>

            <button
              onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
              disabled={safeCurrentPage === totalPages}
              className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-bold text-slate-700 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1 cursor-pointer"
            >
              <span>Próxima</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
