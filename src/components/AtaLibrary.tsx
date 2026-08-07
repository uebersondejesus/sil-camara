import React, { useState } from 'react';
import { FolderArchive, Search, FileText, Calendar, Download, Eye, Trash2, CheckCircle2 } from 'lucide-react';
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

  const filtered = library.filter((item) => {
    const term = searchTerm.toLowerCase();
    return (
      item.sessionInfo.sessionNumber.toLowerCase().includes(term) ||
      item.sessionInfo.chamberName.toLowerCase().includes(term) ||
      item.sessionInfo.date.toLowerCase().includes(term) ||
      item.fullAtaText.toLowerCase().includes(term)
    );
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      {/* Header Banner */}
      <div className="bg-[#1e293b] border border-slate-700 rounded-xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 text-white shadow-md">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-lg bg-white/10 flex items-center justify-center text-blue-400 border border-white/20 shrink-0">
            <FolderArchive className="w-6 h-6 text-blue-400" />
          </div>
          <div>
            <h2 className="text-sm sm:text-base font-extrabold uppercase tracking-wider text-white font-sans">
              Biblioteca e Histórico de Atas Oficiais ({library.length})
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 mt-0.5">
              Atas lavradas, revisadas e arquivadas para consulta rápida, re-edição e impressão.
            </p>
          </div>
        </div>

        {/* Search Input */}
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Buscar por número, data ou assunto..."
            className="w-full bg-slate-800 border border-slate-600 rounded-lg pl-10 pr-3.5 py-2 text-xs sm:text-sm text-white placeholder-slate-400 outline-none focus:border-blue-500 font-medium"
          />
        </div>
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
          {filtered.map((item) => (
            <div
              key={item.id}
              className="bg-white border border-slate-200/90 rounded-xl p-5 space-y-3 flex flex-col justify-between hover:border-slate-300 transition-all shadow-sm"
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="px-2.5 py-1 text-xs font-bold uppercase bg-green-100 text-green-800 border border-green-300 rounded-md flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" /> {item.status}
                  </span>
                  <span className="text-xs text-slate-500 font-mono flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5" /> {item.sessionInfo.date}
                  </span>
                </div>

                <h3 className="text-xs sm:text-sm font-extrabold text-slate-900 uppercase tracking-wide">
                  Ata da {item.sessionInfo.sessionNumber} Sessão {item.sessionInfo.sessionType}
                </h3>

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
    </div>
  );
};
