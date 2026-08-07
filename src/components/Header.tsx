import React from 'react';
import { 
  LayoutGrid,
  ChevronRight,
  Sparkles
} from 'lucide-react';
import { ItapurangaLogo } from './ItapurangaLogo';

export type TabType = 'dashboard' | 'protocol' | 'process' | 'generator' | 'editor' | 'councillors' | 'template' | 'library' | 'help';

interface HeaderProps {
  activeTab: TabType;
  setActiveTab: (tab: TabType) => void;
  chamberName: string;
  hasDraft: boolean;
}

const TAB_TITLES: Record<TabType, string> = {
  dashboard: 'Painel Geral de Módulos',
  protocol: 'Módulo Protocolo de Documentos',
  process: 'Módulo Autuação & Tramitação',
  generator: 'Módulo Pauta & Gerador de Ata (IA)',
  editor: 'Módulo Sessão Plenária (Editor & Visualizador)',
  councillors: 'Vereadores Cadastrados',
  template: 'Modelo Padrão de Ata',
  library: 'Biblioteca de Atas Salvas',
  help: 'Diretrizes & Guia do Sistema'
};

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  setActiveTab,
  chamberName,
}) => {
  return (
    <header className="bg-[#1e293b] text-white border-b border-slate-700 sticky top-0 z-50 shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex flex-col sm:flex-row items-center justify-between gap-4">
        {/* Brand & Active Module Breadcrumb */}
        <div className="flex items-center gap-3.5 cursor-pointer group" onClick={() => setActiveTab('dashboard')}>
          <div className="p-1 bg-white/10 group-hover:bg-white/15 rounded-xl border border-white/20 shrink-0 transition-all shadow-sm">
            <ItapurangaLogo className="w-10 h-10 sm:w-11 sm:h-11" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-base sm:text-lg font-black tracking-wide uppercase text-white font-sans">
                Câmara Municipal
              </h1>
              <span className="px-2.5 py-0.5 text-xs uppercase font-extrabold bg-blue-500/20 text-blue-300 border border-blue-400/30 rounded tracking-wider">
                Itapuranga - GO
              </span>
            </div>
            <div className="text-xs sm:text-sm text-slate-300 font-medium flex items-center gap-1.5 mt-0.5">
              <span className="text-slate-200 font-semibold">{chamberName}</span>
              {activeTab !== 'dashboard' && (
                <>
                  <ChevronRight className="w-4 h-4 text-blue-400" />
                  <span className="text-blue-300 font-bold">{TAB_TITLES[activeTab]}</span>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="flex items-center gap-3">
          {activeTab !== 'dashboard' && (
            <button
              onClick={() => setActiveTab('dashboard')}
              className="flex items-center gap-2 px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-100 border border-slate-600 font-bold text-xs sm:text-sm rounded-lg transition-all cursor-pointer shadow-sm hover:border-slate-500"
            >
              <LayoutGrid className="w-4 h-4 text-blue-400" />
              PAINEL INICIAL
            </button>
          )}

          <button
            onClick={() => setActiveTab('generator')}
            className={`flex items-center gap-2 px-4.5 py-2.5 text-white font-bold text-xs sm:text-sm rounded-lg transition-all shadow-md cursor-pointer ${
              activeTab === 'generator'
                ? 'bg-blue-700 ring-2 ring-blue-400 shadow-blue-900/40'
                : 'bg-blue-600 hover:bg-blue-700 shadow-blue-900/30'
            }`}
          >
            <Sparkles className="w-4.5 h-4.5 text-amber-300" />
            GERADOR DE ATA (IA)
          </button>
        </div>
      </div>
    </header>
  );
};




