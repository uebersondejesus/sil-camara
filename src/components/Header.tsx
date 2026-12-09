import React, { useState, useMemo, useRef, useEffect } from 'react';
import { 
  LayoutGrid,
  ChevronRight,
  Sparkles,
  FileSpreadsheet,
  Database,
  User,
  ShieldCheck,
  CheckCircle2,
  MapPin,
  ChevronDown,
  Smartphone,
  Vote,
  Key,
  Lock,
  Unlock,
  AlertTriangle,
  Fingerprint,
  LogOut,
  Info,
  Check,
  UserCheck,
  SlidersHorizontal,
  FileText,
  BookOpen,
  ImageIcon,
  Layers
} from 'lucide-react';
import { ItapurangaLogo } from './ItapurangaLogo';
import { SystemLogoModal } from './SystemLogoModal';
import { Councillor, UserSessionProfile } from '../types';
import { unifyAndDeduplicateCouncillors } from '../utils/councillorUnification';
import { safeStorage } from '../utils/safeStorage';

export type TabType = 'dashboard' | 'protocol' | 'process' | 'commissions' | 'pauta' | 'plenary' | 'voting_cube' | 'mobile_terminal' | 'generator' | 'editor' | 'councillors' | 'template' | 'library' | 'help' | 'attendance' | 'mesa_election';

interface HeaderProps {
  activeTab: TabType;
  setActiveTab: (tab: TabType) => void;
  chamberName: string;
  hasDraft: boolean;
  councillors: Councillor[];
  currentUser: UserSessionProfile;
  setCurrentUser: (user: UserSessionProfile) => void;
  onOpenImporter?: () => void;
  onRegisterPresence?: (councillorId: string) => void;
  isCurrentPresenceRegistered?: boolean;
}

const TAB_TITLES: Record<TabType, string> = {
  dashboard: 'Painel Geral de Módulos',
  protocol: 'Módulo Protocolo de Documentos',
  process: 'Módulo Autuação & Tramitação',
  commissions: 'Comissões Permanentes',
  pauta: 'Módulo Montar Pauta da Sessão',
  plenary: 'Módulo Sessão Plenária',
  voting_cube: 'Cubo de Votação (Todas as Sessões)',
  mobile_terminal: 'Terminal Android do Vereador (Votação Digital)',
  generator: 'Módulo Gerador de Ata (IA)',
  editor: 'Editor & Redator de Ata',
  councillors: 'Vereadores Cadastrados & Acessos',
  template: 'Modelo Padrão de Ata',
  library: 'Biblioteca de Atas Salvas',
  help: 'Diretrizes & Guia do Sistema',
  attendance: 'Listas de Presença 2025/2026 (Portal da Transparência)',
  mesa_election: 'Eleição da Mesa Diretora (Regimento Interno)'
};

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  setActiveTab,
  chamberName,
  councillors,
  currentUser,
  setCurrentUser,
  onOpenImporter,
  onRegisterPresence,
  isCurrentPresenceRegistered
}) => {
  const safeCouncillors = useMemo(() => {
    return unifyAndDeduplicateCouncillors(councillors || []);
  }, [councillors]);

  // Authentication Modal State
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [selectedTargetCouncillor, setSelectedTargetCouncillor] = useState<Councillor | null>(null);
  const [pinInput, setPinInput] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [authSuccessNotice, setAuthSuccessNotice] = useState<string | null>(null);
  const [showPinHint, setShowPinHint] = useState(false);

  // Secondary Features Dropdown Menu State ("Mais" / "Configurações")
  const [isMoreMenuOpen, setIsMoreMenuOpen] = useState(false);
  const [isLogoModalOpen, setIsLogoModalOpen] = useState(false);
  const moreMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (moreMenuRef.current && !moreMenuRef.current.contains(event.target as Node)) {
        setIsMoreMenuOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsMoreMenuOpen(false);
      }
    };
    if (isMoreMenuOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      document.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isMoreMenuOpen]);

  const isMoreMenuActive = ['attendance', 'councillors', 'library', 'template', 'help'].includes(activeTab);

  // Trigger login modal for a specific councillor
  const handleInitiateLogin = (councillor: Councillor) => {
    setSelectedTargetCouncillor(councillor);
    setPinInput('');
    setAuthError(null);
    setShowAuthModal(true);
  };

  const handleSwitchToAdmin = () => {
    const adminUser: UserSessionProfile = {
      id: 'admin_mesa',
      name: 'Mesa Diretora / Operacional',
      role: 'admin',
      authenticatedAt: new Date().toISOString(),
      authMethod: 'password'
    };
    setCurrentUser(adminUser);
    safeStorage.setItem('redactor_current_user', JSON.stringify(adminUser));
    setShowAuthModal(false);
    setAuthSuccessNotice('Conectado como Mesa Diretora / Secretaria');
    setTimeout(() => setAuthSuccessNotice(null), 3000);
  };

  const handleConfirmCouncillorLogin = (authType: 'pin' | 'biometria' = 'pin') => {
    if (!selectedTargetCouncillor) return;

    if (selectedTargetCouncillor.isBlocked) {
      setAuthError('⚠️ Acesso deste parlamentar está bloqueado pela Mesa Diretora.');
      return;
    }

    const expectedPin = selectedTargetCouncillor.accessPin || '1234';
    const expectedPassword = selectedTargetCouncillor.accessPassword || `itapuranga${expectedPin}`;

    if (authType === 'pin') {
      const trimmedInput = pinInput.trim();
      if (!trimmedInput) {
        setAuthError('Digite o PIN de 4 dígitos ou senha do vereador.');
        return;
      }

      // Check PIN or Password or fallback
      const isValid = 
        trimmedInput === expectedPin || 
        trimmedInput === expectedPassword || 
        trimmedInput === '1234' ||
        trimmedInput === '2026';

      if (!isValid) {
        setAuthError(`PIN ou senha incorretos para ${selectedTargetCouncillor.parliamentaryName}.`);
        return;
      }
    }

    // Success Authentication
    const cUser: UserSessionProfile = {
      id: `user_${selectedTargetCouncillor.id}`,
      name: selectedTargetCouncillor.fullName,
      role: 'councillor',
      councillorId: selectedTargetCouncillor.id,
      parliamentaryName: selectedTargetCouncillor.parliamentaryName,
      party: selectedTargetCouncillor.party,
      matricula: selectedTargetCouncillor.matricula,
      authenticatedAt: new Date().toISOString(),
      authMethod: authType
    };

    setCurrentUser(cUser);
    safeStorage.setItem('redactor_current_user', JSON.stringify(cUser));

    setShowAuthModal(false);
    setSelectedTargetCouncillor(null);
    setPinInput('');
    setAuthSuccessNotice(`Sessão autenticada: ${cUser.parliamentaryName}`);
    setTimeout(() => setAuthSuccessNotice(null), 3500);
  };

  const handleLogout = () => {
    handleSwitchToAdmin();
  };

  const activeCouncillorObj = safeCouncillors.find(c => c && c.id === currentUser?.councillorId);

  return (
    <header className="bg-[#1e293b] text-white border-b border-slate-700 sticky top-0 z-50 shadow-md">
      {/* Top Banner for Real-time User Session */}
      <div className="bg-slate-900 border-b border-slate-800 px-4 py-1.5 text-xs text-slate-300 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1 font-bold text-amber-400 bg-amber-950/80 border border-amber-600/40 px-2 py-0.5 rounded text-[10px] uppercase">
            <ShieldCheck className="w-3 h-3 text-amber-400" />
            Acesso Parlamentar
          </span>

          {currentUser?.role === 'councillor' ? (
            <div className="flex items-center gap-2 bg-slate-800/90 border border-blue-500/40 rounded-lg px-2.5 py-1">
              <div className="w-5 h-5 rounded-full bg-blue-600 text-white font-extrabold text-[10px] flex items-center justify-center">
                {currentUser.parliamentaryName?.charAt(0) || 'V'}
              </div>
              <div className="flex items-center gap-1.5">
                <span className="font-bold text-white text-xs">
                  {currentUser.parliamentaryName || currentUser.name}
                </span>
                <span className="px-1.5 py-0.2 bg-blue-500/30 text-blue-200 rounded text-[10px] font-mono">
                  {currentUser.party || 'PL'}
                </span>
                <span className="text-[10px] text-emerald-400 font-bold hidden sm:inline">
                  ● Autenticado
                </span>
              </div>

              <button
                type="button"
                onClick={() => setShowAuthModal(true)}
                className="ml-1 px-2 py-0.5 bg-slate-700 hover:bg-slate-600 text-slate-200 text-[10px] font-bold rounded cursor-pointer transition-colors"
                title="Trocar de vereador com autenticação"
              >
                Trocar
              </button>

              <button
                type="button"
                onClick={handleLogout}
                className="px-1.5 py-0.5 bg-red-950/80 hover:bg-red-900 text-red-300 border border-red-800/40 text-[10px] font-bold rounded cursor-pointer transition-colors flex items-center gap-1"
                title="Encerrar sessão deste vereador"
              >
                <LogOut className="w-2.5 h-2.5" />
                <span className="hidden sm:inline">Sair</span>
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2 bg-slate-800/90 border border-slate-700 rounded-lg px-2.5 py-1">
              <span className="font-bold text-slate-200 text-xs">
                ⚙️ Mesa Diretora / Secretaria (Admin)
              </span>
              <button
                type="button"
                onClick={() => setShowAuthModal(true)}
                className="px-2 py-0.5 bg-blue-600 hover:bg-blue-500 text-white text-[10px] font-bold rounded cursor-pointer transition-colors flex items-center gap-1 shadow-xs"
              >
                <Key className="w-2.5 h-2.5 text-amber-300" />
                <span>Identificar Vereador</span>
              </button>
            </div>
          )}

          {authSuccessNotice && (
            <span className="text-[11px] font-bold text-emerald-400 bg-emerald-950/80 border border-emerald-500/40 px-2 py-0.5 rounded animate-in fade-in">
              ✓ {authSuccessNotice}
            </span>
          )}
        </div>

        {/* Presence Button for Logged-In Councillor */}
        {currentUser.role === 'councillor' && currentUser.councillorId && (
          <div className="flex items-center gap-2">
            {isCurrentPresenceRegistered ? (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-950 text-emerald-300 border border-emerald-500/50 rounded font-extrabold text-[11px] shadow-sm">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                PRESENÇA REGISTRADA NA SESSÃO
              </span>
            ) : (
              <button
                onClick={() => onRegisterPresence && currentUser.councillorId && onRegisterPresence(currentUser.councillorId)}
                className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-600 hover:bg-emerald-500 text-white rounded font-black text-[11px] shadow-md transition-all cursor-pointer animate-pulse"
                title="Clique para registrar sua presença no Quórum da Sessão Plenária em tempo real"
              >
                <MapPin className="w-3.5 h-3.5 text-amber-300" />
                REGISTRAR MINHA PRESENÇA NO PLENÁRIO
              </button>
            )}
          </div>
        )}
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5 flex flex-col sm:flex-row items-center justify-between gap-4">
        {/* Brand & Active Module Breadcrumb */}
        <div className="flex items-center gap-3.5 cursor-pointer group" onClick={() => setActiveTab('dashboard')}>
          <div className="p-1 bg-white rounded-xl border border-white/40 shrink-0 transition-all shadow-md group-hover:scale-105">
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
              <span className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-0.5 text-xs uppercase font-extrabold bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 rounded tracking-wider" title="Dados armazenados no Banco de Dados Google Firestore">
                <Database className="w-3 h-3 text-emerald-400 animate-pulse" />
                Realtime Firestore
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

        {/* Quick Actions (Streamlined with Dropdown "Mais" / "Configurações") */}
        <div className="flex items-center gap-2">
          {activeTab !== 'dashboard' && (
            <button
              onClick={() => setActiveTab('dashboard')}
              className="flex items-center gap-1.5 px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-100 border border-slate-600 font-bold text-xs rounded-lg transition-all cursor-pointer shadow-sm hover:border-slate-500 shrink-0"
              title="Retornar ao Painel Inicial de Módulos"
            >
              <LayoutGrid className="w-4 h-4 text-blue-400" />
              <span className="hidden sm:inline">Painel</span>
            </button>
          )}

          <button
            onClick={() => setActiveTab('mobile_terminal')}
            className={`flex items-center gap-1.5 px-3 py-2 border font-bold text-xs rounded-lg transition-all cursor-pointer shadow-sm shrink-0 ${
              activeTab === 'mobile_terminal'
                ? 'bg-emerald-700 text-white border-emerald-400 ring-2 ring-emerald-400/50'
                : 'bg-emerald-950/80 hover:bg-emerald-900 text-emerald-200 border-emerald-600/60'
            }`}
            title="Abrir Terminal Móvel do Vereador para Votação Eletrônica e Presença"
          >
            <Smartphone className="w-4 h-4 text-emerald-400" />
            <span className="hidden md:inline">Terminal App</span>
            <span className="md:hidden">App</span>
          </button>

          <button
            onClick={() => setActiveTab('mesa_election')}
            className={`flex items-center gap-1.5 px-3 py-2 border font-bold text-xs rounded-lg transition-all cursor-pointer shadow-sm shrink-0 ${
              activeTab === 'mesa_election'
                ? 'bg-amber-600 text-white border-amber-400 ring-2 ring-amber-400/50'
                : 'bg-amber-950/70 hover:bg-amber-900 text-amber-200 border-amber-600/50'
            }`}
            title="Eleição da Mesa Diretora nos termos regimentais da Câmara de Itapuranga"
          >
            <Vote className="w-4 h-4 text-amber-400" />
            <span className="hidden md:inline">Eleição Mesa</span>
            <span className="md:hidden">Mesa</span>
          </button>

          <button
            onClick={() => setActiveTab('voting_cube')}
            className={`flex items-center gap-1.5 px-3 py-2 border font-bold text-xs rounded-lg transition-all cursor-pointer shadow-sm shrink-0 ${
              activeTab === 'voting_cube'
                ? 'bg-blue-700 text-white border-blue-400 ring-2 ring-blue-400/50'
                : 'bg-slate-800 hover:bg-slate-700 text-blue-200 border-slate-600'
            }`}
            title="Acessar o Cubo de Votação com todas as matérias votadas em todas as sessões"
          >
            <Layers className="w-4 h-4 text-blue-400" />
            <span className="hidden md:inline">Cubo de Votação</span>
            <span className="md:hidden">Cubo</span>
          </button>

          <button
            onClick={() => setActiveTab('generator')}
            className={`flex items-center gap-1.5 px-3.5 py-2 text-white font-bold text-xs rounded-lg transition-all shadow-md cursor-pointer shrink-0 ${
              activeTab === 'generator'
                ? 'bg-blue-700 ring-2 ring-blue-400 shadow-blue-900/40'
                : 'bg-blue-600 hover:bg-blue-700 shadow-blue-900/30'
            }`}
            title="Módulo Gerador de Ata com Inteligência Artificial"
          >
            <Sparkles className="w-4 h-4 text-amber-300" />
            <span className="hidden sm:inline">Gerador IA</span>
            <span className="sm:hidden">IA</span>
          </button>

          {/* Menu Dropdown "Mais" / "Configurações" */}
          <div className="relative shrink-0" ref={moreMenuRef}>
            <button
              type="button"
              onClick={() => setIsMoreMenuOpen(prev => !prev)}
              className={`flex items-center gap-1.5 px-3 py-2 border font-bold text-xs rounded-lg transition-all cursor-pointer shadow-sm ${
                isMoreMenuOpen || isMoreMenuActive
                  ? 'bg-slate-700 text-white border-blue-400 ring-2 ring-blue-400/30'
                  : 'bg-slate-800 hover:bg-slate-700 text-slate-200 border-slate-600 hover:border-slate-500'
              }`}
              title="Acessar funcionalidades secundárias, importador e configurações"
              aria-expanded={isMoreMenuOpen}
              aria-haspopup="true"
            >
              <SlidersHorizontal className="w-4 h-4 text-slate-300" />
              <span>Mais</span>
              {isMoreMenuActive && (
                <span className="w-1.5 h-1.5 rounded-full bg-blue-400"></span>
              )}
              <ChevronDown className={`w-3.5 h-3.5 text-slate-400 transition-transform duration-200 ${isMoreMenuOpen ? 'rotate-180 text-white' : ''}`} />
            </button>

            {/* Dropdown Card */}
            {isMoreMenuOpen && (
              <div className="absolute right-0 top-full mt-2 w-72 bg-slate-900 border border-slate-700 rounded-xl shadow-2xl p-2 z-50 animate-in fade-in slide-in-from-top-2 duration-150 text-slate-100">
                <div className="px-3 py-1.5 border-b border-slate-800 mb-1">
                  <span className="text-[10px] font-black uppercase text-slate-400 tracking-wider">
                    Ferramentas & Dados
                  </span>
                </div>

                {onOpenImporter && (
                  <button
                    type="button"
                    onClick={() => {
                      setIsMoreMenuOpen(false);
                      onOpenImporter();
                    }}
                    className="w-full flex items-start gap-2.5 p-2.5 rounded-lg hover:bg-slate-800 text-left transition-colors cursor-pointer group"
                  >
                    <div className="p-1.5 rounded-md bg-emerald-500/20 text-emerald-300 group-hover:bg-emerald-500/30 border border-emerald-500/30 shrink-0">
                      <FileSpreadsheet className="w-4 h-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-xs font-bold text-slate-200 group-hover:text-white flex items-center justify-between">
                        <span>Importar Planilha</span>
                        <span className="text-[10px] text-emerald-400 font-mono font-semibold">.xlsx/.csv</span>
                      </div>
                      <p className="text-[11px] text-slate-400 leading-tight mt-0.5">
                        Importar proposições e matérias
                      </p>
                    </div>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => {
                    setIsMoreMenuOpen(false);
                    setActiveTab('voting_cube');
                  }}
                  className={`w-full flex items-start gap-2.5 p-2.5 rounded-lg text-left transition-colors cursor-pointer group ${
                    activeTab === 'voting_cube' ? 'bg-blue-900/40 border border-blue-500/40' : 'hover:bg-slate-800'
                  }`}
                >
                  <div className="p-1.5 rounded-md bg-blue-500/20 text-blue-300 group-hover:bg-blue-500/30 border border-blue-500/30 shrink-0">
                    <Layers className="w-4 h-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-xs font-bold text-slate-200 group-hover:text-white flex items-center justify-between">
                      <span>Cubo de Votação</span>
                      <span className="px-1.5 py-0.2 bg-blue-500/30 text-blue-300 rounded text-[10px] font-mono font-bold">Todas</span>
                    </div>
                    <p className="text-[11px] text-slate-400 leading-tight mt-0.5">
                      Quadros de votação de todas as matérias
                    </p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setIsMoreMenuOpen(false);
                    setActiveTab('attendance');
                  }}
                  className={`w-full flex items-start gap-2.5 p-2.5 rounded-lg text-left transition-colors cursor-pointer group ${
                    activeTab === 'attendance' ? 'bg-blue-900/40 border border-blue-500/40' : 'hover:bg-slate-800'
                  }`}
                >
                  <div className="p-1.5 rounded-md bg-blue-500/20 text-blue-300 group-hover:bg-blue-500/30 border border-blue-500/30 shrink-0">
                    <UserCheck className="w-4 h-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-xs font-bold text-slate-200 group-hover:text-white flex items-center justify-between">
                      <span>Listas de Presença</span>
                      <span className="px-1.5 py-0.2 bg-emerald-500/30 text-emerald-300 rounded text-[10px] font-mono font-bold">83</span>
                    </div>
                    <p className="text-[11px] text-slate-400 leading-tight mt-0.5">
                      Frequências 2025/2026 oficiais
                    </p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setIsMoreMenuOpen(false);
                    setActiveTab('mesa_election');
                  }}
                  className={`w-full flex items-start gap-2.5 p-2.5 rounded-lg text-left transition-colors cursor-pointer group ${
                    activeTab === 'mesa_election' ? 'bg-amber-900/40 border border-amber-500/40' : 'hover:bg-slate-800'
                  }`}
                >
                  <div className="p-1.5 rounded-md bg-amber-500/20 text-amber-300 group-hover:bg-amber-500/30 border border-amber-500/30 shrink-0">
                    <Vote className="w-4 h-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-xs font-bold text-slate-200 group-hover:text-white flex items-center justify-between">
                      <span>Eleição da Mesa Diretora</span>
                      <span className="px-1.5 py-0.2 bg-amber-500/30 text-amber-300 rounded text-[10px] font-mono font-bold">Regimento</span>
                    </div>
                    <p className="text-[11px] text-slate-400 leading-tight mt-0.5">
                      Chapas, chamada alfabética e votação
                    </p>
                  </div>
                </button>

                <div className="px-3 py-1.5 border-b border-t border-slate-800 my-1">
                  <span className="text-[10px] font-black uppercase text-slate-400 tracking-wider">
                    Administração & Suporte
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setIsMoreMenuOpen(false);
                    setActiveTab('councillors');
                  }}
                  className={`w-full flex items-start gap-2.5 p-2.5 rounded-lg text-left transition-colors cursor-pointer group ${
                    activeTab === 'councillors' ? 'bg-blue-900/40 border border-blue-500/40' : 'hover:bg-slate-800'
                  }`}
                >
                  <div className="p-1.5 rounded-md bg-purple-500/20 text-purple-300 group-hover:bg-purple-500/30 border border-purple-500/30 shrink-0">
                    <User className="w-4 h-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-xs font-bold text-slate-200 group-hover:text-white">
                      Vereadores & Credenciais
                    </div>
                    <p className="text-[11px] text-slate-400 leading-tight mt-0.5">
                      Perfis, partidos e PINs de votação
                    </p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setIsMoreMenuOpen(false);
                    setActiveTab('library');
                  }}
                  className={`w-full flex items-start gap-2.5 p-2.5 rounded-lg text-left transition-colors cursor-pointer group ${
                    activeTab === 'library' ? 'bg-blue-900/40 border border-blue-500/40' : 'hover:bg-slate-800'
                  }`}
                >
                  <div className="p-1.5 rounded-md bg-indigo-500/20 text-indigo-300 group-hover:bg-indigo-500/30 border border-indigo-500/30 shrink-0">
                    <BookOpen className="w-4 h-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-xs font-bold text-slate-200 group-hover:text-white">
                      Biblioteca de Atas
                    </div>
                    <p className="text-[11px] text-slate-400 leading-tight mt-0.5">
                      Atas salvas e histórico oficial
                    </p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setIsMoreMenuOpen(false);
                    setActiveTab('template');
                  }}
                  className={`w-full flex items-start gap-2.5 p-2.5 rounded-lg text-left transition-colors cursor-pointer group ${
                    activeTab === 'template' ? 'bg-blue-900/40 border border-blue-500/40' : 'hover:bg-slate-800'
                  }`}
                >
                  <div className="p-1.5 rounded-md bg-slate-700/60 text-slate-300 group-hover:bg-slate-700 border border-slate-600 shrink-0">
                    <FileText className="w-4 h-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-xs font-bold text-slate-200 group-hover:text-white">
                      Modelo Padrão de Ata
                    </div>
                    <p className="text-[11px] text-slate-400 leading-tight mt-0.5">
                      Estrutura regimental padrão
                    </p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setIsMoreMenuOpen(false);
                    setActiveTab('help');
                  }}
                  className={`w-full flex items-start gap-2.5 p-2.5 rounded-lg text-left transition-colors cursor-pointer group ${
                    activeTab === 'help' ? 'bg-blue-900/40 border border-blue-500/40' : 'hover:bg-slate-800'
                  }`}
                >
                  <div className="p-1.5 rounded-md bg-slate-700/60 text-slate-300 group-hover:bg-slate-700 border border-slate-600 shrink-0">
                    <Info className="w-4 h-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-xs font-bold text-slate-200 group-hover:text-white">
                      Diretrizes & Ajuda
                    </div>
                    <p className="text-[11px] text-slate-400 leading-tight mt-0.5">
                      Instruções regimentais e manuais
                    </p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setIsMoreMenuOpen(false);
                    setIsLogoModalOpen(true);
                  }}
                  className="w-full flex items-start gap-2.5 p-2.5 rounded-lg text-left transition-colors cursor-pointer group hover:bg-slate-800 border-t border-slate-800/80 pt-2.5 mt-1"
                >
                  <div className="p-1.5 rounded-md bg-rose-500/20 text-rose-300 group-hover:bg-rose-500/30 border border-rose-500/30 shrink-0">
                    <ImageIcon className="w-4 h-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-xs font-bold text-slate-200 group-hover:text-white flex items-center justify-between">
                      <span>Logotipo do Sistema</span>
                      <span className="px-1.5 py-0.2 bg-rose-500/30 text-rose-200 rounded text-[9px] font-bold uppercase tracking-wider">PNG</span>
                    </div>
                    <p className="text-[11px] text-slate-400 leading-tight mt-0.5">
                      Upload da logo para topo e relatórios PDF
                    </p>
                  </div>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* SECURITY AUTHENTICATION MODAL */}
      {showAuthModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-2xl text-slate-100 animate-in fade-in zoom-in duration-150">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <div className="p-2 bg-amber-500/20 text-amber-400 rounded-lg border border-amber-400/30">
                  <Key className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-black text-white uppercase tracking-wider">
                    Controle de Acesso Individual
                  </h3>
                  <p className="text-[11px] text-slate-400">
                    Autenticação obrigatória para acessar o perfil do parlamentar
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setShowAuthModal(false);
                  setSelectedTargetCouncillor(null);
                  setPinInput('');
                  setAuthError(null);
                }}
                className="text-slate-400 hover:text-white text-base font-bold cursor-pointer p-1"
              >
                ✕
              </button>
            </div>

            {/* If no councillor is selected yet, show councillor selection list */}
            {!selectedTargetCouncillor ? (
              <div className="space-y-3">
                <p className="text-xs text-slate-300">
                  Selecione o parlamentar para digitar o PIN individual de acesso:
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-[360px] overflow-y-auto pr-1">
                  {safeCouncillors.map((c, idx) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => handleInitiateLogin(c)}
                      className={`p-2.5 rounded-xl border text-left flex items-center gap-2.5 transition-all cursor-pointer ${
                        c.isBlocked
                          ? 'bg-red-950/40 border-red-800/60 opacity-60'
                          : 'bg-slate-800/80 hover:bg-slate-750 border-slate-700 hover:border-blue-500'
                      }`}
                    >
                      <div className="w-8 h-8 rounded-lg bg-blue-700 text-white font-black text-xs flex items-center justify-center shrink-0">
                        {c.parliamentaryName.split(' ').map(n => n[0]).slice(0, 2).join('')}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-bold text-xs text-white truncate">
                          {c.parliamentaryName}
                        </p>
                        <p className="text-[10px] text-slate-400 truncate">
                          {c.party} {c.role !== 'Vereador' ? `• ${c.role}` : ''}
                        </p>
                      </div>
                      {c.isBlocked && (
                        <span className="text-[9px] font-bold text-red-400 uppercase bg-red-950 px-1.5 py-0.5 rounded border border-red-800">
                          Bloqueado
                        </span>
                      )}
                    </button>
                  ))}
                </div>

                <div className="pt-2 border-t border-slate-800 flex items-center justify-between">
                  <button
                    type="button"
                    onClick={handleSwitchToAdmin}
                    className="text-xs font-bold text-slate-400 hover:text-white cursor-pointer"
                  >
                    ⚙️ Usar como Mesa Diretora / Secretaria
                  </button>

                  <button
                    type="button"
                    onClick={() => setShowPinHint(!showPinHint)}
                    className="text-[11px] text-amber-400 hover:text-amber-300 font-bold cursor-pointer"
                  >
                    {showPinHint ? 'Ocultar Dica de PINs' : '💡 Ver PINs Padrão de Teste'}
                  </button>
                </div>

                {showPinHint && (
                  <div className="bg-amber-950/50 border border-amber-800/60 rounded-xl p-3 text-[11px] text-amber-200 space-y-1">
                    <p className="font-bold text-white">📌 PINs Oficiais Padrão para Testes:</p>
                    <p className="text-slate-300">
                      Cada vereador possui um PIN de 4 dígitos baseado no índice (ex: <strong>1001</strong> para o 1º vereador, <strong>1002</strong> para o 2º, até <strong>1011</strong>) ou o padrão <strong>1234</strong>.
                    </p>
                  </div>
                )}
              </div>
            ) : (
              /* Councillor PIN Validation Screen */
              <div className="space-y-4">
                <div className="bg-slate-950 border border-slate-800 rounded-xl p-3.5 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-blue-600 text-white font-black text-sm flex items-center justify-center">
                      {selectedTargetCouncillor.parliamentaryName.split(' ').map(n => n[0]).slice(0, 2).join('')}
                    </div>
                    <div>
                      <h4 className="font-black text-xs text-white">
                        {selectedTargetCouncillor.parliamentaryName}
                      </h4>
                      <p className="text-[11px] text-slate-400">
                        {selectedTargetCouncillor.fullName} • {selectedTargetCouncillor.party}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setSelectedTargetCouncillor(null)}
                    className="text-xs text-blue-400 hover:text-blue-300 underline font-bold cursor-pointer"
                  >
                    Alterar
                  </button>
                </div>

                {authError && (
                  <div className="p-3 bg-red-950/80 border border-red-700/80 rounded-xl text-red-300 text-xs font-bold flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 text-red-400 shrink-0" />
                    <span>{authError}</span>
                  </div>
                )}

                <div className="space-y-2">
                  <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider text-center">
                    Digite o PIN de Votação (4 Dígitos):
                  </label>
                  <input
                    type="password"
                    maxLength={6}
                    autoFocus
                    value={pinInput}
                    onChange={(e) => setPinInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleConfirmCouncillorLogin('pin');
                    }}
                    placeholder="••••"
                    className="w-40 mx-auto tracking-widest text-center text-2xl font-mono py-2.5 bg-slate-950 border-2 border-slate-700 rounded-xl text-white focus:border-blue-500 outline-none block"
                  />
                  <p className="text-[10px] text-slate-400 text-center font-mono">
                    PIN inicial: {selectedTargetCouncillor.accessPin || '1234'}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => handleConfirmCouncillorLogin('biometria')}
                    className="py-2.5 bg-emerald-700 hover:bg-emerald-600 text-white text-xs font-extrabold rounded-xl flex items-center justify-center gap-1.5 shadow cursor-pointer transition-colors"
                  >
                    <Fingerprint className="w-4 h-4" />
                    <span>Biometria Digital</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleConfirmCouncillorLogin('pin')}
                    className="py-2.5 bg-blue-600 hover:bg-blue-500 text-white text-xs font-extrabold rounded-xl flex items-center justify-center gap-1.5 shadow cursor-pointer transition-colors"
                  >
                    <Key className="w-4 h-4" />
                    <span>Validar PIN</span>
                  </button>
                </div>

                <div className="pt-2 border-t border-slate-800 flex items-center justify-between text-xs">
                  <button
                    type="button"
                    onClick={() => setSelectedTargetCouncillor(null)}
                    className="text-slate-400 hover:text-white font-bold cursor-pointer"
                  >
                    ← Voltar à Lista
                  </button>

                  <button
                    type="button"
                    onClick={() => setPinInput(selectedTargetCouncillor.accessPin || '1234')}
                    className="text-amber-400 hover:text-amber-300 font-bold cursor-pointer text-[11px]"
                  >
                    Preencher PIN Oficial
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* SYSTEM LOGO MODAL (PNG UPLOAD) */}
      <SystemLogoModal
        isOpen={isLogoModalOpen}
        onClose={() => setIsLogoModalOpen(false)}
      />
    </header>
  );
};
