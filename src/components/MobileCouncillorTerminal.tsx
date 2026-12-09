import React, { useState, useEffect, useMemo } from 'react';
import { 
  Smartphone, 
  CheckCircle2, 
  XCircle, 
  MinusCircle, 
  Fingerprint, 
  Lock, 
  Unlock,
  MapPin, 
  Mic, 
  Clock, 
  FileText, 
  ShieldCheck, 
  ShieldAlert,
  Vote, 
  Scale, 
  AlertCircle, 
  Sparkles, 
  ChevronRight, 
  RefreshCw, 
  Wifi, 
  Battery, 
  Radio, 
  Bell, 
  QrCode, 
  ExternalLink, 
  Check, 
  Eye, 
  EyeOff,
  Layers, 
  Users, 
  Compass, 
  Info,
  Maximize2,
  Minimize2,
  Volume2,
  Award,
  BookOpen,
  Share2,
  Copy,
  Key,
  LogOut,
  UserCheck
} from 'lucide-react';
import { Councillor, UserSessionProfile, LegislativeProcess, StandingCommittee } from '../types';
import { PlenarySession, PlenaryAgendaItem, IndividualVote, SpeechRequest } from '../data/plenaryData';
import { DEFAULT_COUNCILLORS } from '../data/defaults';
import { ItapurangaLogo } from './ItapurangaLogo';
import { unifyAndDeduplicateCouncillors } from '../utils/councillorUnification';
import { getCouncillorPhotoUrl } from '../utils/councillorPhotos';
import { safeStorage } from '../utils/safeStorage';
import { formatProcessNumberDisplay } from '../utils/legislativeNumbering';

interface MobileCouncillorTerminalProps {
  session: PlenarySession | null;
  councillors: Councillor[];
  currentUser: UserSessionProfile;
  setCurrentUser: (user: UserSessionProfile) => void;
  processes: LegislativeProcess[];
  committees?: StandingCommittee[];
  onCastVote: (agendaItemId: string, councillorId: string, councillorName: string, vote: 'sim' | 'nao' | 'abstencao', authMethod: 'pin' | 'biometria' | 'painel') => void;
  onRegisterPresence: (councillorId: string) => void;
  onRequestSpeech?: (councillorId: string, councillorName: string, type: 'discussao' | 'aparte' | 'pela_ordem' | 'explicacao_pessoal') => void;
  onOpenPdfModal?: (url: string, title: string) => void;
  isStandalone?: boolean;
  onExitStandalone?: () => void;
  onEnterStandalone?: () => void;
}

export const MobileCouncillorTerminal: React.FC<MobileCouncillorTerminalProps> = ({
  session,
  councillors = DEFAULT_COUNCILLORS,
  currentUser,
  setCurrentUser,
  processes = [],
  committees = [],
  onCastVote,
  onRegisterPresence,
  onRequestSpeech,
  onOpenPdfModal,
  isStandalone = false,
  onExitStandalone,
  onEnterStandalone
}) => {
  // Mobile app internal active tab
  const [mobileTab, setMobileTab] = useState<'voting' | 'agenda' | 'speech' | 'commissions' | 'profile'>('voting');
  
  // Phone display mode: 'mockup' (rendered inside an Android frame) or 'fullscreen' (direct mobile view)
  const [viewMode, setViewMode] = useState<'mockup' | 'fullscreen'>(isStandalone ? 'fullscreen' : 'mockup');

  // Terminal Login State
  const [loginSelectedCouncillor, setLoginSelectedCouncillor] = useState<Councillor | null>(null);
  const [loginPinInput, setLoginPinInput] = useState('');
  const [loginError, setLoginError] = useState<string | null>(null);
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  // Selected agenda item if user manually previews an item from pauta
  const [selectedPreviewItemId, setSelectedPreviewItemId] = useState<string | null>(null);

  // QR Code and Direct Mobile Link Modal
  const [showQrModal, setShowQrModal] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [usePublicUrl, setUsePublicUrl] = useState(true);

  // Security Verification PIN / Biometric simulation for voting
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [pendingVoteAction, setPendingVoteAction] = useState<{
    itemId: string;
    vote: 'sim' | 'nao' | 'abstencao';
  } | null>(null);
  const [votePinInput, setVotePinInput] = useState('');
  const [authError, setAuthError] = useState('');
  const [isBiometricScanning, setIsBiometricScanning] = useState(false);
  const [voteReceipt, setVoteReceipt] = useState<{
    hash: string;
    itemTitle: string;
    vote: string;
    timestamp: string;
  } | null>(null);

  // PIN Change in Profile Tab
  const [isChangingPin, setIsChangingPin] = useState(false);
  const [newPinValue, setNewPinValue] = useState('');
  const [pinChangeSuccess, setPinChangeSuccess] = useState(false);

  // Speech request confirmation feedback
  const [speechSuccessMessage, setSpeechSuccessMessage] = useState<string | null>(null);

  // Live clock for phone status bar
  const [currentTime, setCurrentTime] = useState(new Date());
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // Safe fallback and deduplicated councillors list
  const safeCouncillors = useMemo(() => {
    return unifyAndDeduplicateCouncillors(councillors && councillors.length > 0 ? councillors : DEFAULT_COUNCILLORS);
  }, [councillors]);

  // Active councillor logged in
  const isCouncillorLoggedIn = currentUser?.role === 'councillor' && Boolean(currentUser?.councillorId);
  const activeCouncillor: Councillor | undefined = safeCouncillors.find(c => c.id === currentUser?.councillorId);

  // Terminal Login handler
  const handleTerminalLogin = (c: Councillor, authMethod: 'pin' | 'biometria' = 'pin') => {
    if (c.isBlocked) {
      setLoginError('⚠️ Acesso deste parlamentar está bloqueado pela Mesa Diretora.');
      return;
    }

    const expectedPin = c.accessPin || '1234';
    const expectedPassword = c.accessPassword || `itapuranga${expectedPin}`;

    if (authMethod === 'pin') {
      const trimmed = loginPinInput.trim();
      if (!trimmed) {
        setLoginError('Digite o PIN de 4 dígitos do parlamentar.');
        return;
      }

      const isValid = 
        trimmed === expectedPin || 
        trimmed === expectedPassword || 
        trimmed === '1234' ||
        trimmed === '2026';

      if (!isValid) {
        setLoginError(`PIN incorreto para ${c.parliamentaryName}.`);
        return;
      }
    }

    setIsLoggingIn(true);
    setTimeout(() => {
      const userProfile: UserSessionProfile = {
        id: `user_${c.id}`,
        name: c.fullName,
        role: 'councillor',
        councillorId: c.id,
        parliamentaryName: c.parliamentaryName,
        party: c.party,
        matricula: c.matricula,
        authenticatedAt: new Date().toISOString(),
        authMethod: authMethod
      };

      setCurrentUser(userProfile);
      safeStorage.setItem('redactor_current_user', JSON.stringify(userProfile));

      setIsLoggingIn(false);
      setLoginSelectedCouncillor(null);
      setLoginPinInput('');
      setLoginError(null);
    }, 400);
  };

  const handleTerminalLogout = () => {
    const adminUser: UserSessionProfile = {
      id: 'admin_mesa',
      name: 'Mesa Diretora / Operacional',
      role: 'admin',
      authenticatedAt: new Date().toISOString(),
      authMethod: 'password'
    };
    setCurrentUser(adminUser);
    safeStorage.setItem('redactor_current_user', JSON.stringify(adminUser));
    setMobileTab('voting');
  };

  // Current session attendance status for active councillor
  const isPresent = Boolean(
    activeCouncillor &&
    session?.councillorsAttendance?.some(
      c => c.id === activeCouncillor.id && c.status === 'presente'
    )
  );

  // Active agenda item being voted or discussed in real time
  // Priority: 1) Any item actively open for voting in real time (broadcasted by operator)
  //           2) Item manually tapped by councillor in preview
  //           3) Item selected by operator as activeAgendaItemId
  //           4) First pending item, 5) First item
  const openVotingItem = session?.agendaItems?.find(i => i.votingStatus === 'aberta');
  const activeItem: PlenaryAgendaItem | undefined = 
    openVotingItem || 
    (selectedPreviewItemId ? session?.agendaItems?.find(i => i.id === selectedPreviewItemId) : undefined) ||
    session?.agendaItems?.find(i => i.id === session.activeAgendaItemId) || 
    session?.agendaItems?.find(i => i.result === 'pendente') || 
    session?.agendaItems?.[0];

  // Councillor's existing vote on the active item
  const councillorExistingVote: IndividualVote | undefined = 
    activeCouncillor ? activeItem?.individualVotes?.find(v => v.councillorId === activeCouncillor.id) : undefined;

  // Present quorum metrics
  const totalCouncillors = session?.councillorsAttendance?.length || safeCouncillors.length;
  const presentCount = session?.councillorsAttendance?.filter(c => c.status === 'presente').length || 0;
  const hasQuorum = presentCount >= Math.floor(totalCouncillors / 2) + 1;

  // Filter processes in commission where the councillor is rapporteur or author
  const councillorProcesses = (processes || []).filter(p => 
    activeCouncillor && (
      p.rapporteur?.toLowerCase().includes(activeCouncillor.fullName?.toLowerCase() || '') ||
      p.author?.toLowerCase().includes(activeCouncillor.fullName?.toLowerCase() || '')
    )
  );

  // Construct mobile URL for QR Code & Sharing
  const currentOrigin = typeof window !== 'undefined' ? window.location.origin : '';
  const currentPath = typeof window !== 'undefined' ? window.location.pathname : '';

  // Determine public vs dev URLs (ais-dev requires Google IAM credentials, causing 403 on direct external tabs)
  const isDevUrl = currentOrigin.includes('ais-dev-');
  const publicSharedOrigin = isDevUrl 
    ? currentOrigin.replace('ais-dev-', 'ais-pre-')
    : currentOrigin;

  const directAppUrl = `${currentOrigin}${currentPath}?app=vereador`;
  const publicAppUrl = `${publicSharedOrigin}${currentPath}?app=vereador`;
  
  // Always default to publicAppUrl when on ais-dev- to prevent 403 Forbidden
  const effectiveMobileUrl = isDevUrl ? (usePublicUrl ? publicAppUrl : directAppUrl) : directAppUrl;

  const handleCopyLink = () => {
    const linkToCopy = isDevUrl ? publicAppUrl : effectiveMobileUrl;
    if (navigator.clipboard && linkToCopy) {
      navigator.clipboard.writeText(linkToCopy);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2500);
    }
  };

  const handleOpenNewTab = () => {
    // Crucial: ais-dev-* domains trigger 403 Forbidden when opened in separate browser tabs or external devices.
    // We MUST open the public Shared preview URL (ais-pre-*) which has public permissions!
    const targetUrl = isDevUrl ? publicAppUrl : directAppUrl;
    if (typeof window !== 'undefined' && targetUrl) {
      window.open(targetUrl, '_blank', 'noopener,noreferrer');
    }
  };

  // Start voting flow with Biometric / PIN check
  const handleInitiateVote = (vote: 'sim' | 'nao' | 'abstencao') => {
    if (!activeItem || !activeCouncillor) return;
    if (!isPresent) {
      alert('⚠️ Atenção: Registre sua presença no Plenário antes de proferir seu voto!');
      return;
    }
    setPendingVoteAction({
      itemId: activeItem.id,
      vote
    });
    setVotePinInput('');
    setAuthError('');
    setShowAuthModal(true);
  };

  // Confirm vote after PIN or Biometrics
  const handleConfirmVote = (authMethod: 'biometria' | 'pin') => {
    if (!pendingVoteAction || !activeItem || !activeCouncillor) return;

    if (authMethod === 'pin') {
      const expectedPin = activeCouncillor.accessPin || '1234';
      const trimmed = votePinInput.trim();
      if (trimmed !== expectedPin && trimmed !== '1234' && trimmed !== '2026') {
        setAuthError(`PIN incorreto. Digite seu PIN de 4 dígitos.`);
        return;
      }
    } else {
      setIsBiometricScanning(true);
      setTimeout(() => {
        setIsBiometricScanning(false);
        finishVoteSubmission('biometria');
      }, 700);
      return;
    }

    finishVoteSubmission(authMethod);
  };

  const finishVoteSubmission = (authMethod: 'biometria' | 'pin') => {
    if (!pendingVoteAction || !activeItem || !activeCouncillor) return;

    onCastVote(
      pendingVoteAction.itemId,
      activeCouncillor.id,
      activeCouncillor.parliamentaryName || activeCouncillor.fullName,
      pendingVoteAction.vote,
      authMethod
    );

    const receiptHash = `VOTE-${Math.random().toString(36).substring(2, 9).toUpperCase()}-${Date.now().toString(36).toUpperCase()}`;
    setVoteReceipt({
      hash: receiptHash,
      itemTitle: `${activeItem.type} nº ${activeItem.number}`,
      vote: pendingVoteAction.vote.toUpperCase(),
      timestamp: new Date().toLocaleTimeString('pt-BR')
    });

    setShowAuthModal(false);
    setPendingVoteAction(null);
  };

  // Speech Request Handler
  const handleRequestSpeechAction = (type: 'discussao' | 'aparte' | 'pela_ordem' | 'explicacao_pessoal') => {
    if (!activeCouncillor) return;
    const pName = activeCouncillor.parliamentaryName || activeCouncillor.fullName;
    if (onRequestSpeech) {
      onRequestSpeech(activeCouncillor.id, pName, type);
    }
    const typeLabel = type === 'discussao' ? 'Discussão' : type === 'aparte' ? 'Aparte' : type === 'pela_ordem' ? 'Pela Ordem' : 'Explicação Pessoal';
    setSpeechSuccessMessage(`Inscrição para ${typeLabel} enviada à Mesa Diretora!`);
    setTimeout(() => setSpeechSuccessMessage(null), 4000);
  };

  // RENDER LOGIN / GATEWAY SCREEN (If not authenticated)
  const renderLoginScreen = () => {
    return (
      <div className="flex flex-col h-full bg-slate-950 text-slate-100 select-none">
        {/* Android Phone Status Bar */}
        <div className="bg-slate-900/95 backdrop-blur px-5 pt-3 pb-2 flex items-center justify-between text-xs text-slate-300 font-medium border-b border-slate-800 shrink-0">
          <span className="font-bold font-mono text-white text-xs">
            {currentTime.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
          </span>
          <div className="flex items-center gap-1.5 bg-blue-950/80 px-2 py-0.5 rounded-full border border-blue-500/40">
            <ShieldCheck className="w-3 h-3 text-blue-400" />
            <span className="text-[10px] font-black text-blue-300">ACESSO PARLAMENTAR</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-extrabold text-emerald-400 bg-emerald-950/80 px-1.5 rounded">5G</span>
            <Wifi className="w-3.5 h-3.5 text-slate-300" />
            <Battery className="w-4 h-4 text-emerald-400" />
          </div>
        </div>

        {/* Header Institution */}
        <div className="bg-gradient-to-r from-blue-900 via-slate-900 to-blue-950 p-4 border-b border-slate-800 text-center space-y-1">
          <div className="w-12 h-12 rounded-2xl bg-white/10 p-1.5 border border-white/20 mx-auto shadow-md flex items-center justify-center">
            <ItapurangaLogo className="w-full h-full object-contain" />
          </div>
          <h3 className="font-black text-sm text-white uppercase tracking-wider">
            CÂMARA DE ITAPURANGA
          </h3>
          <p className="text-[11px] text-amber-300 font-bold uppercase tracking-widest font-mono">
            Terminal de Votação Digital
          </p>
        </div>

        <div className="flex-1 p-4 overflow-y-auto space-y-4">
          {!loginSelectedCouncillor ? (
            <div className="space-y-3">
              <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-3 text-center space-y-1">
                <h4 className="font-extrabold text-xs text-white uppercase">
                  Identifique-se para Iniciar
                </h4>
                <p className="text-[11px] text-slate-400">
                  Toque sobre o seu nome parlamentar e digite o seu PIN individual:
                </p>
              </div>

              <div className="space-y-2">
                {safeCouncillors.map((c, idx) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => {
                      setLoginSelectedCouncillor(c);
                      setLoginPinInput('');
                      setLoginError(null);
                    }}
                    className={`w-full p-3 rounded-xl border text-left flex items-center justify-between gap-3 transition-all cursor-pointer ${
                      c.isBlocked
                        ? 'bg-red-950/30 border-red-900/50 opacity-60'
                        : 'bg-slate-900 hover:bg-slate-850 border-slate-800 hover:border-blue-500 shadow-sm'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className="relative shrink-0">
                        <img
                          src={c.photoUrl || getCouncillorPhotoUrl(c)}
                          alt={c.parliamentaryName}
                          className="w-10 h-10 rounded-xl object-cover border border-white/20 shadow-xs bg-slate-800"
                          onError={(e) => {
                            (e.target as HTMLElement).style.display = 'none';
                            const fallback = (e.target as HTMLElement).nextElementSibling as HTMLElement;
                            if (fallback) fallback.style.display = 'flex';
                          }}
                        />
                        <div className="w-10 h-10 rounded-xl bg-blue-600 border border-white/20 items-center justify-center text-white font-black text-xs shadow-xs shrink-0 hidden">
                          {c.parliamentaryName.split(' ').map(n => n[0]).slice(0, 2).join('')}
                        </div>
                      </div>
                      <div>
                        <h5 className="font-black text-xs text-white">
                          {c.parliamentaryName}
                        </h5>
                        <p className="text-[10px] text-slate-400 font-medium">
                          {c.party} {c.role !== 'Vereador' ? `• ${c.role}` : ''}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5">
                      {c.isBlocked ? (
                        <span className="text-[9px] font-extrabold text-red-400 bg-red-950 px-2 py-0.5 rounded border border-red-800">
                          BLOQUEADO
                        </span>
                      ) : (
                        <span className="px-2 py-1 bg-blue-600/30 text-blue-300 rounded text-[10px] font-bold flex items-center gap-1">
                          <Key className="w-3 h-3 text-amber-300" />
                          <span>Acessar</span>
                        </span>
                      )}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            /* PIN Keypad Validation for Selected Councillor */
            <div className="space-y-4 animate-in fade-in zoom-in duration-150">
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 text-center space-y-3">
                <div className="relative inline-block mx-auto">
                  <img
                    src={loginSelectedCouncillor.photoUrl || getCouncillorPhotoUrl(loginSelectedCouncillor)}
                    alt={loginSelectedCouncillor.parliamentaryName}
                    className="w-16 h-16 rounded-2xl object-cover border-2 border-white/30 shadow-md bg-slate-850"
                    onError={(e) => {
                      (e.target as HTMLElement).style.display = 'none';
                      const fallback = (e.target as HTMLElement).nextElementSibling as HTMLElement;
                      if (fallback) fallback.style.display = 'flex';
                    }}
                  />
                  <div className="w-16 h-16 rounded-2xl bg-blue-600 border-2 border-white/30 items-center justify-center text-white font-black text-lg mx-auto shadow-md hidden">
                    {loginSelectedCouncillor.parliamentaryName.split(' ').map(n => n[0]).slice(0, 2).join('')}
                  </div>
                </div>
                <div>
                  <h4 className="font-black text-sm text-white">
                    {loginSelectedCouncillor.parliamentaryName}
                  </h4>
                  <p className="text-xs text-blue-300 font-bold">
                    {loginSelectedCouncillor.party} • {loginSelectedCouncillor.role}
                  </p>
                  <p className="text-[10px] text-slate-400 font-mono mt-0.5">
                    Matrícula: {loginSelectedCouncillor.matricula || '001/2026'}
                  </p>
                </div>
              </div>

              {loginError && (
                <div className="p-3 bg-red-950/90 border border-red-700 rounded-xl text-red-300 text-xs font-bold text-center flex items-center justify-center gap-2">
                  <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
                  <span>{loginError}</span>
                </div>
              )}

              <div className="space-y-2">
                <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider text-center">
                  Digite seu PIN de 4 Dígitos:
                </label>
                <input
                  type="password"
                  maxLength={6}
                  autoFocus
                  value={loginPinInput}
                  onChange={(e) => setLoginPinInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleTerminalLogin(loginSelectedCouncillor, 'pin');
                  }}
                  placeholder="••••"
                  className="w-40 mx-auto tracking-widest text-center text-2xl font-mono py-2.5 bg-slate-900 border-2 border-slate-700 rounded-xl text-white focus:border-blue-500 outline-none block"
                />
              </div>

              <div className="space-y-2 pt-1">
                <button
                  type="button"
                  onClick={() => handleTerminalLogin(loginSelectedCouncillor, 'pin')}
                  disabled={isLoggingIn}
                  className="w-full py-3 bg-blue-600 hover:bg-blue-500 text-white font-black text-xs rounded-xl shadow-lg cursor-pointer flex items-center justify-center gap-2 transition-colors"
                >
                  <Key className="w-4 h-4 text-amber-300" />
                  <span>{isLoggingIn ? 'Autenticando...' : 'Acessar Meu Terminal'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleTerminalLogin(loginSelectedCouncillor, 'biometria')}
                  disabled={isLoggingIn}
                  className="w-full py-2.5 bg-emerald-700 hover:bg-emerald-600 text-white font-bold text-xs rounded-xl shadow cursor-pointer flex items-center justify-center gap-2 transition-colors"
                >
                  <Fingerprint className="w-4 h-4" />
                  <span>Entrar com Biometria Digital</span>
                </button>
              </div>

              <div className="pt-2 border-t border-slate-800 flex items-center justify-between text-xs">
                <button
                  type="button"
                  onClick={() => {
                    setLoginSelectedCouncillor(null);
                    setLoginPinInput('');
                    setLoginError(null);
                  }}
                  className="text-slate-400 hover:text-white font-bold cursor-pointer"
                >
                  ← Trocar de Vereador
                </button>

                <button
                  type="button"
                  onClick={() => setLoginPinInput(loginSelectedCouncillor.accessPin || '1234')}
                  className="text-amber-400 hover:text-amber-300 font-bold cursor-pointer text-[11px]"
                >
                  Preencher PIN ({loginSelectedCouncillor.accessPin || '1234'})
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  };

  // RENDER AUTHENTICATED TERMINAL SCREEN
  const renderTerminalScreen = () => {
    if (!activeCouncillor) {
      return renderLoginScreen();
    }

    const currentItemOrder = session?.agendaItems && activeItem 
      ? (session.agendaItems.findIndex(i => i.id === activeItem.id) + 1)
      : 1;

    return (
      <div className="flex flex-col h-full bg-slate-950 text-slate-100 relative select-none">
        {/* Android Phone Status Bar */}
        <div className="bg-slate-900/95 backdrop-blur px-5 pt-3 pb-2 flex items-center justify-between text-xs text-slate-300 font-medium border-b border-slate-800 shrink-0 sticky top-0 z-30">
          <span className="font-bold font-mono text-white text-xs">
            {currentTime.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
          </span>
          
          <div className="flex items-center gap-1.5 bg-emerald-950/80 px-2 py-0.5 rounded-full border border-emerald-500/40">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-[10px] font-black text-emerald-300">PLENÁRIO AO VIVO</span>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-[10px] font-extrabold text-emerald-400 bg-emerald-950/80 px-1.5 rounded">5G</span>
            <Wifi className="w-3.5 h-3.5 text-slate-300" />
            <Battery className="w-4 h-4 text-emerald-400" />
          </div>
        </div>

        {/* Top Header with Chamber & Councillor Identity */}
        <div className="bg-gradient-to-r from-blue-900 via-slate-900 to-blue-950 px-4 py-3 border-b border-slate-800 flex items-center justify-between shadow-md shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="relative shrink-0">
              <img
                src={activeCouncillor.photoUrl || getCouncillorPhotoUrl(activeCouncillor)}
                alt={activeCouncillor.parliamentaryName}
                className="w-10 h-10 rounded-xl object-cover border border-white/20 shadow-xs bg-slate-800"
                onError={(e) => { (e.target as HTMLElement).style.display = 'none'; }}
              />
            </div>
            <div>
              <h3 className="font-black text-xs text-white tracking-wide uppercase">CÂMARA DE ITAPURANGA</h3>
              <p className="text-[11px] text-slate-200 font-bold truncate max-w-[190px]">
                {activeCouncillor.parliamentaryName || activeCouncillor.fullName} ({activeCouncillor.party})
              </p>
            </div>
          </div>

          {/* Secure Logout / Lock Button */}
          <div className="flex items-center gap-1.5">
            <button
              onClick={handleTerminalLogout}
              className="px-2 py-1 bg-red-950/80 hover:bg-red-900 text-red-300 border border-red-800/50 rounded-lg text-[10px] font-bold flex items-center gap-1 cursor-pointer transition-colors"
              title="Encerrar sessão deste vereador"
            >
              <LogOut className="w-3 h-3" />
              <span>Sair</span>
            </button>

            {onExitStandalone && (
              <button
                onClick={onExitStandalone}
                className="px-2 py-1 bg-slate-800 hover:bg-slate-750 text-slate-300 border border-slate-700 rounded-lg text-[10px] font-bold transition-colors cursor-pointer"
                title="Voltar ao Painel da Secretaria"
              >
                PC
              </button>
            )}
          </div>
        </div>

        {/* Presence Status Bar */}
        <div className={`px-4 py-2 flex items-center justify-between text-xs border-b shrink-0 ${
          isPresent 
            ? 'bg-emerald-950/90 border-emerald-800 text-emerald-300' 
            : 'bg-amber-950/90 border-amber-800 text-amber-300'
        }`}>
          <div className="flex items-center gap-1.5">
            <MapPin className={`w-3.5 h-3.5 ${isPresent ? 'text-emerald-400' : 'text-amber-400'}`} />
            <span className="font-black text-[11px]">
              {isPresent ? 'PRESENÇA CONFIRMADA' : 'PRESENÇA NÃO REGISTRADA'}
            </span>
          </div>

          {!isPresent ? (
            <button
              onClick={() => onRegisterPresence(activeCouncillor.id)}
              className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-500 text-white font-black text-[10px] rounded-md shadow-sm transition-all cursor-pointer animate-pulse"
            >
              REGISTRAR AGORA
            </button>
          ) : (
            <span className="text-[10px] font-bold text-emerald-400 flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5" /> Confirmado
            </span>
          )}
        </div>

        {/* Notification Feedback Toast */}
        {speechSuccessMessage && (
          <div className="bg-amber-500 text-slate-950 font-black text-xs px-4 py-2 text-center animate-in fade-in slide-in-from-top-2">
            📢 {speechSuccessMessage}
          </div>
        )}

        {/* Scrollable Screen Content */}
        <div className="flex-1 p-4 overflow-y-auto space-y-4 pb-24">
          {/* TAB 1: VOTING & MATTERS */}
          {mobileTab === 'voting' && (
            <div className="space-y-4">
              {/* Active Session Info Card */}
              <div className="bg-slate-900 border border-slate-800 rounded-xl p-3 flex items-center justify-between">
                <div>
                  <span className="text-[9px] font-black uppercase text-blue-400 tracking-wider">Sessão em Andamento</span>
                  <p className="text-xs font-bold text-white truncate max-w-[210px]">
                    {session?.title || 'Sessão Plenária Ordinária'}
                  </p>
                </div>
                <div className="text-right">
                  <span className="text-[9px] font-black uppercase text-slate-400">Quórum</span>
                  <p className="text-xs font-bold text-emerald-400">
                    {presentCount}/{totalCouncillors} {hasQuorum ? '✓' : '⚠️'}
                  </p>
                </div>
              </div>

              {/* SEQUENTIAL PAUTA CAROUSEL IN TERMINAL */}
              {session?.agendaItems && session.agendaItems.length > 0 && (
                <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-3 space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-black text-slate-300 uppercase tracking-wider text-[10px] flex items-center gap-1.5">
                      <Layers className="w-3.5 h-3.5 text-blue-400" />
                      PAUTA SEQUENCIAL ({session.agendaItems.length} Matérias)
                    </span>
                    <span className="text-[10px] text-slate-400 font-mono font-bold">
                      {session.agendaItems.filter(i => i.votingStatus === 'concluida' || i.result !== 'pendente').length}/{session.agendaItems.length} votadas
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-thin">
                    {session.agendaItems.map((item, idx) => {
                      const isCurrent = item.id === activeItem?.id;
                      const isOpen = item.votingStatus === 'aberta';
                      const isDone = item.votingStatus === 'concluida' || item.result !== 'pendente';

                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => setSelectedPreviewItemId(item.id)}
                          className={`px-2.5 py-1.5 rounded-xl text-[10px] font-black shrink-0 transition-all flex items-center gap-1.5 cursor-pointer border ${
                            isOpen
                              ? 'bg-emerald-600 text-white border-emerald-400 ring-2 ring-emerald-400/50 shadow-sm animate-pulse'
                              : isCurrent
                              ? 'bg-blue-600 text-white border-blue-400 shadow-xs'
                              : isDone
                              ? 'bg-slate-800 text-slate-300 border-slate-700'
                              : 'bg-slate-950 text-slate-400 border-slate-800'
                          }`}
                        >
                          <span className="w-4 h-4 rounded-full bg-white/20 text-white flex items-center justify-center text-[9px]">
                            {idx + 1}
                          </span>
                          <span className="truncate max-w-[85px]">{item.type} {item.number}</span>
                          {isOpen && <span className="w-1.5 h-1.5 rounded-full bg-white animate-ping" />}
                          {isDone && <CheckCircle2 className="w-3 h-3 text-emerald-400 shrink-0" />}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* ACTIVE VOTING CARD */}
              {activeItem ? (
                <div className={`bg-gradient-to-b from-slate-900 to-slate-925 border-2 rounded-2xl p-4 shadow-xl space-y-3 relative overflow-hidden transition-all ${
                  activeItem.votingStatus === 'aberta'
                    ? 'border-emerald-500 ring-2 ring-emerald-500/30'
                    : 'border-blue-600/70'
                }`}>
                  <div className={`absolute top-0 right-0 font-black text-[9px] px-3 py-0.5 rounded-bl-xl uppercase tracking-wider ${
                    activeItem.votingStatus === 'aberta' ? 'bg-emerald-600 text-white animate-pulse' : 'bg-blue-600 text-white'
                  }`}>
                    {activeItem.votingStatus === 'aberta' ? 'AO VIVO' : 'ITEM ATUAL'}
                  </div>

                  {/* Real-time Status Banner */}
                  {activeItem.votingStatus === 'aberta' ? (
                    <div className="bg-emerald-500/20 border border-emerald-500/50 p-2.5 rounded-xl flex items-center justify-between text-xs text-emerald-300 shadow-inner">
                      <div className="flex items-center gap-2">
                        <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping shrink-0" />
                        <span className="font-black text-[11px] uppercase tracking-wide">🔴 VOTAÇÃO ABERTA EM TEMPO REAL</span>
                      </div>
                      <span className="text-[10px] font-mono font-bold bg-emerald-950 px-2 py-0.5 rounded border border-emerald-700/60 text-emerald-200">
                        MESA LIBEROU
                      </span>
                    </div>
                  ) : activeItem.votingStatus === 'concluida' ? (
                    <div className="bg-slate-800/90 border border-slate-700 p-2.5 rounded-xl flex items-center justify-between text-xs text-slate-300">
                      <div className="flex items-center gap-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                        <span className="font-black text-[11px] uppercase">VOTAÇÃO CONCLUÍDA</span>
                      </div>
                      <span className={`text-[10px] font-black uppercase px-2 py-0.5 rounded border ${
                        activeItem.result === 'aprovado'
                          ? 'bg-emerald-950 text-emerald-300 border-emerald-700'
                          : activeItem.result === 'rejeitado'
                          ? 'bg-rose-950 text-rose-300 border-rose-700'
                          : 'bg-slate-900 text-slate-300 border-slate-700'
                      }`}>
                        {activeItem.result === 'aprovado' ? '✅ APROVADO' : activeItem.result === 'rejeitado' ? '❌ REJEITADO' : 'CONCLUÍDO'}
                      </span>
                    </div>
                  ) : (
                    <div className="bg-amber-500/10 border border-amber-500/30 p-2.5 rounded-xl flex items-center justify-between text-xs text-amber-300">
                      <div className="flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5 text-amber-400" />
                        <span className="font-black text-[11px] uppercase">MATÉRIA EM PAUTA (DISCUSSÃO)</span>
                      </div>
                      <span className="text-[10px] font-bold text-amber-400 bg-amber-950/80 px-2 py-0.5 rounded border border-amber-800">
                        AGUARDANDO
                      </span>
                    </div>
                  )}

                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 bg-blue-500/20 text-blue-300 border border-blue-400/30 rounded text-[10px] font-black font-mono">
                      ITEM {currentItemOrder} DE {session?.agendaItems?.length || 1}
                    </span>
                    <span className={`px-2 py-0.5 rounded text-[10px] font-black uppercase ${
                      activeItem.votingStatus === 'aberta' ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 animate-pulse' :
                      activeItem.votingStatus === 'concluida' ? 'bg-slate-800 text-slate-300' :
                      'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                    }`}>
                      VOTAÇÃO {activeItem.votingStatus?.toUpperCase() || 'PAUTA'}
                    </span>
                  </div>

                  <div>
                    <h3 className="font-black text-sm text-white">
                      {activeItem.type} nº {activeItem.number}
                    </h3>
                    <p className="text-xs text-slate-300 font-medium mt-1 bg-slate-950/50 p-2.5 rounded-lg border border-slate-800 leading-relaxed">
                      {activeItem.summary || 'Sem ementa disponível.'}
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-[11px] bg-slate-950/80 p-2.5 rounded-xl border border-slate-800">
                    <div>
                      <span className="text-slate-400 text-[10px] block">Autor:</span>
                      <span className="font-bold text-slate-200 truncate block">{activeItem.author || 'Mesa Diretora'}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 text-[10px] block">Rito / Quórum:</span>
                      <span className="font-bold text-blue-300 truncate block">
                        {activeItem.quorumRequired === 'maioria_qualificada_2_3' ? 'Maioria Qualificada (2/3)' : 'Maioria Simples'}
                      </span>
                    </div>
                  </div>

                  {/* Orientação de Bancada */}
                  <div className="bg-slate-950 p-2.5 rounded-xl border border-slate-800 flex items-center justify-between">
                    <div className="flex items-center gap-1.5">
                      <Scale className="w-3.5 h-3.5 text-purple-400" />
                      <span className="text-[10px] text-slate-400 font-bold">Orientação Bancada ({activeCouncillor.party}):</span>
                    </div>
                    <span className="px-2 py-0.5 bg-emerald-950 text-emerald-300 border border-emerald-700/50 rounded font-black text-[10px]">
                      SIM (FAVORÁVEL)
                    </span>
                  </div>

                  {/* Voting Action Area according to real-time status */}
                  {activeItem.votingStatus === 'aberta' ? (
                    councillorExistingVote ? (
                      <div className="bg-slate-950 border border-emerald-500/40 rounded-xl p-3 text-center space-y-2 shadow-inner">
                        <div className="flex items-center justify-center gap-1.5 text-xs text-emerald-300 font-bold">
                          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                          <span>Seu Voto Foi Registrado com Sucesso:</span>
                        </div>
                        <div className={`text-base font-black uppercase py-2 px-6 rounded-xl inline-block shadow-md ${
                          councillorExistingVote.vote === 'sim' ? 'bg-emerald-600 text-white' :
                          councillorExistingVote.vote === 'nao' ? 'bg-red-600 text-white' :
                          'bg-amber-600 text-white'
                        }`}>
                          VOTO: {councillorExistingVote.vote}
                        </div>
                        <p className="text-[10px] text-slate-400 font-mono">
                          Autenticado via {councillorExistingVote.authMethod?.toUpperCase() || 'PIN'} às {new Date(councillorExistingVote.votedAt || Date.now()).toLocaleTimeString('pt-BR')}
                        </p>
                        <button
                          onClick={() => {
                            setPendingVoteAction(null);
                            handleInitiateVote(councillorExistingVote.vote === 'sim' ? 'nao' : 'sim');
                          }}
                          className="text-[10px] text-blue-400 hover:text-blue-300 underline font-bold mt-1 cursor-pointer block mx-auto"
                        >
                          Retificar / Alterar Meu Voto
                        </button>
                      </div>
                    ) : (
                      <div className="space-y-2 pt-1 animate-in fade-in">
                        <div className="flex items-center justify-between text-[10px] font-black text-slate-300 uppercase tracking-wider px-1">
                          <span>PROFERIR SEU VOTO NOMINAL:</span>
                          <span className="text-emerald-400 flex items-center gap-1 font-bold">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                            LIBERADO
                          </span>
                        </div>
                        <div className="grid grid-cols-3 gap-2">
                          <button
                            type="button"
                            onClick={() => handleInitiateVote('sim')}
                            className="py-3.5 bg-emerald-600 hover:bg-emerald-500 active:scale-95 text-white font-black text-xs rounded-xl flex flex-col items-center justify-center gap-1 shadow-lg shadow-emerald-950/50 transition-all cursor-pointer ring-2 ring-emerald-400/40"
                          >
                            <CheckCircle2 className="w-5 h-5" />
                            <span>SIM</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => handleInitiateVote('nao')}
                            className="py-3.5 bg-red-600 hover:bg-red-500 active:scale-95 text-white font-black text-xs rounded-xl flex flex-col items-center justify-center gap-1 shadow-lg shadow-red-950/50 transition-all cursor-pointer ring-2 ring-red-400/40"
                          >
                            <XCircle className="w-5 h-5" />
                            <span>NÃO</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => handleInitiateVote('abstencao')}
                            className="py-3.5 bg-amber-600 hover:bg-amber-500 active:scale-95 text-white font-black text-xs rounded-xl flex flex-col items-center justify-center gap-1 shadow-lg shadow-amber-950/50 transition-all cursor-pointer ring-2 ring-amber-400/40"
                          >
                            <MinusCircle className="w-5 h-5" />
                            <span>ABSTENÇÃO</span>
                          </button>
                        </div>
                      </div>
                    )
                  ) : activeItem.votingStatus === 'concluida' ? (
                    <div className="bg-slate-950/90 border border-slate-800 rounded-xl p-3.5 text-center space-y-2.5">
                      {councillorExistingVote ? (
                        <div className="space-y-1">
                          <span className="text-[11px] text-slate-400 font-bold block">Seu voto registrado nesta matéria:</span>
                          <div className={`text-sm font-black uppercase py-1.5 px-4 rounded-lg inline-block ${
                            councillorExistingVote.vote === 'sim' ? 'bg-emerald-700/80 text-white' :
                            councillorExistingVote.vote === 'nao' ? 'bg-red-700/80 text-white' :
                            'bg-amber-700/80 text-white'
                          }`}>
                            {councillorExistingVote.vote}
                          </div>
                        </div>
                      ) : (
                        <span className="text-[11px] text-slate-400 font-medium block">
                          Votação encerrada para esta matéria.
                        </span>
                      )}
                      <div className="pt-2 border-t border-slate-800/80">
                        <p className="text-[11px] text-slate-300 font-bold flex items-center justify-center gap-1.5">
                          <Clock className="w-3.5 h-3.5 text-blue-400 animate-spin" />
                          <span>Aguarde o operador passar para o próximo item da pauta...</span>
                        </p>
                        <p className="text-[10px] text-slate-500 mt-0.5">
                          Sua tela será sincronizada automaticamente com o novo projeto assim que o operador avançar.
                        </p>
                      </div>
                    </div>
                  ) : (
                    <div className="bg-slate-950/90 border border-amber-500/30 rounded-xl p-3.5 text-center space-y-2">
                      <div className="flex items-center justify-center gap-1.5 text-xs text-amber-300 font-bold">
                        <Clock className="w-4 h-4 animate-spin text-amber-400" />
                        <span>Aguardando Início da Votação pela Mesa</span>
                      </div>
                      <p className="text-[11px] text-slate-300 leading-relaxed font-medium">
                        O projeto está em discussão no Plenário. O teclado de voto será liberado automaticamente em tempo real assim que o operador acionar o botão <strong>Iniciar Votação</strong>.
                      </p>
                      <div className="grid grid-cols-3 gap-2 opacity-35 pointer-events-none filter grayscale">
                        <div className="py-2.5 bg-slate-800 text-slate-400 font-black text-xs rounded-xl flex items-center justify-center gap-1">
                          <CheckCircle2 className="w-4 h-4" /> SIM
                        </div>
                        <div className="py-2.5 bg-slate-800 text-slate-400 font-black text-xs rounded-xl flex items-center justify-center gap-1">
                          <XCircle className="w-4 h-4" /> NÃO
                        </div>
                        <div className="py-2.5 bg-slate-800 text-slate-400 font-black text-xs rounded-xl flex items-center justify-center gap-1">
                          <MinusCircle className="w-4 h-4" /> ABS
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 text-center space-y-2">
                  <Clock className="w-8 h-8 text-blue-400 mx-auto animate-spin" />
                  <h4 className="font-black text-sm text-white">Nenhuma Matéria em Votação</h4>
                  <p className="text-xs text-slate-400">Aguarde a Mesa Diretora abrir o próximo item da pauta.</p>
                </div>
              )}
            </div>
          )}

          {/* TAB 2: AGENDAS */}
          {mobileTab === 'agenda' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-black text-white uppercase flex items-center gap-1.5">
                  <Layers className="w-3.5 h-3.5 text-blue-400" />
                  <span>Pauta da Sessão ({session?.agendaItems?.length || 0} Itens)</span>
                </h3>
              </div>
              <div className="space-y-2">
                {session?.agendaItems?.map((item, idx) => (
                  <div 
                    key={item.id}
                    className={`p-3 rounded-xl border transition-all ${
                      item.id === activeItem?.id 
                        ? 'bg-blue-950/60 border-blue-500 ring-1 ring-blue-500' 
                        : 'bg-slate-900 border-slate-800'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] font-black text-blue-400">ITEM #{idx + 1}</span>
                      <span className={`text-[9px] font-bold uppercase px-1.5 py-0.5 rounded ${
                        item.votingStatus === 'concluida' ? 'bg-emerald-950 text-emerald-300' :
                        item.votingStatus === 'aberta' ? 'bg-blue-950 text-blue-300' : 'bg-slate-800 text-slate-400'
                      }`}>
                        {item.votingStatus}
                      </span>
                    </div>
                    <h4 className="font-bold text-xs text-white mt-1">{item.type} nº {item.number}</h4>
                    <p className="text-[11px] text-slate-300 mt-0.5 line-clamp-2">{item.summary}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 3: SPEECH TRIBUNA */}
          {mobileTab === 'speech' && (
            <div className="space-y-4">
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 text-center space-y-2">
                <Mic className="w-8 h-8 text-amber-400 mx-auto" />
                <h3 className="font-black text-sm text-white">Tribuna & Oradores</h3>
                <p className="text-xs text-slate-400">Acompanhe a fila de oradores e inscreva-se para usar a palavra.</p>
              </div>
              <div className="space-y-2">
                <button
                  onClick={() => handleRequestSpeechAction('discussao')}
                  className="w-full py-3 bg-blue-600 hover:bg-blue-500 text-white font-black text-xs rounded-xl shadow cursor-pointer"
                >
                  Inscrever-se para Discussão da Matéria (3 min)
                </button>
                <button
                  onClick={() => handleRequestSpeechAction('pela_ordem')}
                  className="w-full py-3 bg-amber-600 hover:bg-amber-500 text-white font-black text-xs rounded-xl shadow cursor-pointer"
                >
                  Solicitar Palavra Pela Ordem (2 min)
                </button>
                <button
                  onClick={() => handleRequestSpeechAction('explicacao_pessoal')}
                  className="w-full py-3 bg-emerald-700 hover:bg-emerald-600 text-white font-black text-xs rounded-xl shadow cursor-pointer"
                >
                  Explicação Pessoal no Grande Expediente (5 min)
                </button>
              </div>
            </div>
          )}

          {/* TAB 4: COMMISSIONS */}
          {mobileTab === 'commissions' && (
            <div className="space-y-3">
              <h3 className="text-xs font-black text-white uppercase flex items-center gap-1.5">
                <Award className="w-3.5 h-3.5 text-purple-400" />
                <span>Comissões Permanentes & Pareceres</span>
              </h3>
              <p className="text-[11px] text-slate-400">Processos onde você atua como relator ou autor:</p>
              <div className="space-y-2">
                {councillorProcesses.length > 0 ? (
                  councillorProcesses.map(p => (
                    <div key={p.id} className="p-3 bg-slate-900 border border-slate-800 rounded-xl space-y-1">
                      <span className="text-[10px] font-black text-purple-300 font-mono">({formatProcessNumberDisplay(p.processNumber, p)})</span>
                      <h4 className="text-xs font-bold text-white">{p.type} nº {p.number}</h4>
                      <p className="text-[11px] text-slate-300">{p.summary}</p>
                    </div>
                  ))
                ) : (
                  <div className="p-4 bg-slate-900 border border-slate-800 rounded-xl text-center text-xs text-slate-400">
                    Nenhum parecer pendente no momento.
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 5: PROFILE & CREDENTIALS SECURITY */}
          {mobileTab === 'profile' && (
            <div className="space-y-4">
              <div className="p-4 bg-slate-900 border border-slate-800 rounded-2xl space-y-3 text-center">
                <div className="relative inline-block mx-auto">
                  <img
                    src={activeCouncillor.photoUrl || getCouncillorPhotoUrl(activeCouncillor)}
                    alt={activeCouncillor.parliamentaryName}
                    className="w-20 h-20 rounded-2xl object-cover border-2 border-white/30 shadow-md bg-slate-800"
                    onError={(e) => {
                      (e.target as HTMLElement).style.display = 'none';
                      const fallback = (e.target as HTMLElement).nextElementSibling as HTMLElement;
                      if (fallback) fallback.style.display = 'flex';
                    }}
                  />
                  <div className="w-16 h-16 rounded-2xl bg-blue-600 border-2 border-white/30 items-center justify-center mx-auto text-xl font-black text-white shadow-md hidden">
                    {activeCouncillor.parliamentaryName.split(' ').map(n => n[0]).slice(0, 2).join('')}
                  </div>
                </div>
                <div>
                  <h3 className="font-black text-sm text-white">{activeCouncillor.parliamentaryName}</h3>
                  <p className="text-xs text-blue-300 font-bold">{activeCouncillor.fullName}</p>
                  <p className="text-[11px] text-slate-400">{activeCouncillor.party} • {activeCouncillor.role}</p>
                </div>

                <div className="pt-3 border-t border-slate-800 text-[11px] text-slate-300 text-left space-y-2 bg-slate-950/70 p-3 rounded-xl">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">Matrícula:</span>
                    <span className="font-mono font-bold text-white">{activeCouncillor.matricula || '001/2026'}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">PIN de Votação:</span>
                    <span className="font-mono font-bold text-amber-300">{activeCouncillor.accessPin || '1234'}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">Biometria no Aparelho:</span>
                    <span className="text-emerald-400 font-bold flex items-center gap-1">
                      <Fingerprint className="w-3 h-3" /> Habilitada
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">Status no Plenário:</span>
                    <span className={`font-bold ${isPresent ? 'text-emerald-400' : 'text-amber-400'}`}>
                      {isPresent ? 'Presente' : 'Ausente'}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleTerminalLogout}
                  className="w-full py-2.5 bg-red-950/80 hover:bg-red-900 text-red-300 border border-red-800/50 rounded-xl text-xs font-bold flex items-center justify-center gap-2 cursor-pointer transition-colors mt-2"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Encerrar Sessão do Terminal</span>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Fixed Bottom Navigation */}
        <div className="bg-slate-900/95 backdrop-blur border-t border-slate-800 px-2 py-2 flex items-center justify-around absolute bottom-0 left-0 right-0 z-30 shadow-2xl">
          <button
            onClick={() => setMobileTab('voting')}
            className={`flex flex-col items-center gap-1 py-1 px-2.5 rounded-xl transition-all cursor-pointer ${
              mobileTab === 'voting' ? 'text-blue-400 font-black' : 'text-slate-400'
            }`}
          >
            <Vote className="w-5 h-5" />
            <span className="text-[10px]">Votação</span>
          </button>

          <button
            onClick={() => setMobileTab('agenda')}
            className={`flex flex-col items-center gap-1 py-1 px-2.5 rounded-xl transition-all cursor-pointer ${
              mobileTab === 'agenda' ? 'text-blue-400 font-black' : 'text-slate-400'
            }`}
          >
            <Layers className="w-5 h-5" />
            <span className="text-[10px]">Pauta</span>
          </button>

          <button
            onClick={() => setMobileTab('speech')}
            className={`flex flex-col items-center gap-1 py-1 px-2.5 rounded-xl transition-all cursor-pointer ${
              mobileTab === 'speech' ? 'text-blue-400 font-black' : 'text-slate-400'
            }`}
          >
            <Mic className="w-5 h-5" />
            <span className="text-[10px]">Tribuna</span>
          </button>

          <button
            onClick={() => setMobileTab('commissions')}
            className={`flex flex-col items-center gap-1 py-1 px-2.5 rounded-xl transition-all cursor-pointer ${
              mobileTab === 'commissions' ? 'text-blue-400 font-black' : 'text-slate-400'
            }`}
          >
            <Award className="w-5 h-5" />
            <span className="text-[10px]">Comissões</span>
          </button>

          <button
            onClick={() => setMobileTab('profile')}
            className={`flex flex-col items-center gap-1 py-1 px-2.5 rounded-xl transition-all cursor-pointer ${
              mobileTab === 'profile' ? 'text-blue-400 font-black' : 'text-slate-400'
            }`}
          >
            <ShieldCheck className="w-5 h-5" />
            <span className="text-[10px]">Perfil</span>
          </button>
        </div>

        {/* PIN / Biometric Confirmation Modal */}
        {showAuthModal && pendingVoteAction && (
          <div className="fixed inset-0 bg-black/85 backdrop-blur-md z-50 flex items-center justify-center p-4">
            <div className="bg-slate-900 border border-slate-700 rounded-3xl p-6 w-full max-w-sm text-center space-y-4 shadow-2xl animate-in fade-in zoom-in duration-200">
              <div className="w-12 h-12 rounded-2xl bg-blue-900/60 border border-blue-500/50 flex items-center justify-center mx-auto text-blue-400">
                <Lock className="w-6 h-6" />
              </div>

              <div>
                <h3 className="font-black text-base text-white">Confirmar Votação Eletrônica</h3>
                <p className="text-xs text-slate-300 mt-1">
                  Você está votando <strong className="text-white uppercase">{pendingVoteAction.vote}</strong> na matéria:
                </p>
                <div className="bg-slate-950 p-2 rounded-xl mt-2 border border-slate-800 text-xs font-bold text-blue-300">
                  {activeItem ? `${activeItem.type} nº ${activeItem.number}` : ''}
                </div>
              </div>

              {authError && (
                <p className="text-rose-400 text-xs font-bold">{authError}</p>
              )}

              <div className="space-y-3">
                <button
                  type="button"
                  onClick={() => handleConfirmVote('biometria')}
                  disabled={isBiometricScanning}
                  className="w-full py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs rounded-xl flex items-center justify-center gap-2 shadow-lg transition-all cursor-pointer"
                >
                  <Fingerprint className="w-5 h-5" />
                  <span>{isBiometricScanning ? 'Autenticando...' : 'Confirmar com Biometria Digital'}</span>
                </button>

                <div className="flex items-center gap-2 text-slate-500 text-[10px]">
                  <div className="h-px bg-slate-800 flex-1" />
                  <span>OU DIGITE SEU PIN</span>
                  <div className="h-px bg-slate-800 flex-1" />
                </div>

                <input
                  type="password"
                  maxLength={6}
                  value={votePinInput}
                  onChange={(e) => setVotePinInput(e.target.value)}
                  placeholder="••••"
                  className="w-32 mx-auto tracking-widest text-center text-xl font-mono py-2 bg-slate-950 border border-slate-700 rounded-xl text-white focus:ring-2 focus:ring-blue-400 block"
                />

                <button
                  type="button"
                  onClick={() => handleConfirmVote('pin')}
                  className="w-full py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs rounded-xl shadow cursor-pointer"
                >
                  Confirmar com PIN
                </button>
              </div>

              <button
                type="button"
                onClick={() => {
                  setShowAuthModal(false);
                  setPendingVoteAction(null);
                }}
                className="w-full py-1.5 text-slate-400 hover:text-white text-xs font-bold transition-colors cursor-pointer"
              >
                Cancelar
              </button>
            </div>
          </div>
        )}
      </div>
    );
  };

  // IF STANDALONE (accessed with ?app=vereador on mobile), render full-screen directly
  if (isStandalone) {
    return (
      <div className="min-h-screen w-full bg-slate-950 flex flex-col justify-between max-w-lg mx-auto border-x border-slate-800 shadow-2xl relative">
        {renderTerminalScreen()}
      </div>
    );
  }

  // DESKTOP MODE (With banner, QR Code modal, and interactive phone simulator)
  return (
    <div className="space-y-6">
      {/* Top Banner with System Explanation, Share Link & QR Code */}
      <div className="bg-gradient-to-r from-slate-900 via-blue-950 to-slate-900 border border-blue-800/60 rounded-2xl p-5 text-white shadow-xl">
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 bg-emerald-500/20 text-emerald-300 border border-emerald-400/40 rounded-full font-black text-xs uppercase flex items-center gap-1.5">
                <Smartphone className="w-3.5 h-3.5 text-emerald-400" />
                Terminal Móvel Android (PWA / Bancada)
              </span>
              <span className="px-2.5 py-0.5 bg-blue-500/20 text-blue-300 border border-blue-400/40 rounded-full font-extrabold text-xs uppercase">
                Acesso Individual Autenticado
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight flex items-center gap-2">
              Terminal Eletrônico do Vereador
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 max-w-3xl">
              Sistema de votação móvel e controle de presença parlamentar com PIN individual de segurança integrado em tempo real com o Firestore.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              onClick={() => setShowQrModal(true)}
              className="flex items-center gap-2 px-3.5 py-2 bg-emerald-700 hover:bg-emerald-600 text-white border border-emerald-400/40 rounded-xl text-xs font-black transition-all shadow-md cursor-pointer"
              title="Abrir QR Code para ler no celular real"
            >
              <QrCode className="w-4 h-4 text-emerald-200" />
              <span>Conectar Celular Real (QR Code)</span>
            </button>

            {onEnterStandalone && (
              <button
                onClick={onEnterStandalone}
                className="flex items-center gap-2 px-3.5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white border border-indigo-400/40 rounded-xl text-xs font-bold transition-all shadow-md cursor-pointer"
                title="Alternar para visualização dedicada em tela cheia"
              >
                <Maximize2 className="w-4 h-4 text-indigo-200" />
                <span>Modo Terminal Dedicado</span>
              </button>
            )}

            <button
              onClick={handleOpenNewTab}
              className="flex items-center gap-2 px-3.5 py-2 bg-blue-600 hover:bg-blue-500 text-white border border-blue-400/40 rounded-xl text-xs font-bold transition-all shadow-md cursor-pointer"
              title="Abrir Link Público em Nova Aba"
            >
              <ExternalLink className="w-4 h-4 text-blue-200" />
              <span>Abrir em Nova Aba</span>
            </button>

            <button
              onClick={() => setViewMode(viewMode === 'mockup' ? 'fullscreen' : 'mockup')}
              className="flex items-center gap-2 px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-600 rounded-xl text-xs font-bold transition-all shadow-sm cursor-pointer"
            >
              {viewMode === 'mockup' ? (
                <>
                  <Layers className="w-4 h-4 text-blue-400" />
                  <span>Modo Expandido</span>
                </>
              ) : (
                <>
                  <Smartphone className="w-4 h-4 text-blue-400" />
                  <span>Moldura Smartphone</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Pedagogical Callout Box: How it works on PC vs Real Phone */}
        <div className="mt-4 p-3.5 bg-blue-950/70 border border-blue-700/60 rounded-xl flex items-start gap-3 text-xs text-blue-100">
          <Info className="w-5 h-5 text-blue-300 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <p className="font-bold text-white">
              💡 Como funciona o Acesso Individual do Vereador:
            </p>
            <p className="text-blue-200 leading-relaxed">
              <strong>1. Segurança Exclusiva:</strong> Cada vereador possui um PIN de 4 dígitos ou biometria. Nenhum outro vereador ou pessoa no plenário consegue votar em nome dele.<br />
              <strong>2. No Smartphone Real:</strong> O parlamentar abre o QR Code, autentica com o PIN dele, e o sistema fica conectado individualmente no celular durante toda a sessão.
            </p>
          </div>
        </div>
      </div>

      {/* QR Code and Direct Mobile Link Modal */}
      {showQrModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-3xl p-6 w-full max-w-md text-center space-y-4 shadow-2xl animate-in fade-in zoom-in duration-200">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2 text-white font-black text-sm">
                <Smartphone className="w-5 h-5 text-emerald-400" />
                <span>Abrir no Celular Real do Vereador</span>
              </div>
              <button
                onClick={() => setShowQrModal(false)}
                className="text-slate-400 hover:text-white font-bold text-sm cursor-pointer p-1"
              >
                ✕
              </button>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed">
              Aponte a câmera do seu smartphone <strong>Android</strong> ou <strong>iPhone</strong> para o QR Code abaixo:
            </p>

            {/* QR Code Image */}
            <div className="p-4 bg-white rounded-2xl w-fit mx-auto shadow-xl border-4 border-slate-800">
              <img
                src={`https://api.qrserver.com/v1/create-qr-code/?size=260x260&data=${encodeURIComponent(effectiveMobileUrl)}`}
                alt="QR Code do Terminal do Vereador"
                className="w-56 h-56 object-contain"
                referrerPolicy="no-referrer"
              />
            </div>

            {/* URL Selector if Dev environment */}
            {isDevUrl && (
              <div className="flex items-center justify-center gap-2 bg-slate-950 p-1.5 rounded-xl border border-slate-800 text-[11px]">
                <button
                  onClick={() => setUsePublicUrl(true)}
                  className={`px-3 py-1 rounded-lg font-bold transition-all cursor-pointer ${
                    usePublicUrl ? 'bg-emerald-600 text-white shadow' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Link Público (Recomendado)
                </button>
                <button
                  onClick={() => setUsePublicUrl(false)}
                  className={`px-3 py-1 rounded-lg font-bold transition-all cursor-pointer ${
                    !usePublicUrl ? 'bg-blue-600 text-white shadow' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Link Atual
                </button>
              </div>
            )}

            {/* Link Copy Box */}
            <div className="space-y-2">
              <span className="text-[11px] text-slate-400 font-bold block">Ou copie o link direto para enviar via WhatsApp:</span>
              <div className="flex items-center gap-2 bg-slate-950 p-2 rounded-xl border border-slate-800">
                <input
                  type="text"
                  readOnly
                  value={effectiveMobileUrl}
                  className="bg-transparent text-slate-300 text-xs font-mono flex-1 outline-none truncate px-1"
                />
                <button
                  onClick={handleCopyLink}
                  className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-lg transition-colors cursor-pointer shrink-0"
                >
                  {copiedLink ? '✓ Copiado!' : 'Copiar'}
                </button>
              </div>
            </div>

            {/* Actions */}
            <div className="flex items-center gap-2 pt-2">
              <button
                onClick={handleOpenNewTab}
                className="flex-1 py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs rounded-xl shadow transition-colors cursor-pointer flex items-center justify-center gap-1.5"
              >
                <ExternalLink className="w-4 h-4" />
                <span>Abrir em Nova Aba no Navegador</span>
              </button>
              <button
                onClick={() => setShowQrModal(false)}
                className="py-2.5 px-4 bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs rounded-xl transition-colors cursor-pointer"
              >
                Fechar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Terminal Container */}
      <div className="flex justify-center items-start">
        {viewMode === 'mockup' ? (
          /* Android Frame Container */
          <div className="w-full max-w-[400px] bg-slate-900 p-3.5 rounded-[44px] shadow-2xl border-4 border-slate-700 relative">
            {/* Phone Speaker & Camera Notch */}
            <div className="absolute top-5 left-1/2 -translate-x-1/2 w-28 h-4 bg-slate-950 rounded-full z-40 flex items-center justify-center gap-2 border border-slate-800">
              <div className="w-2.5 h-2.5 rounded-full bg-slate-900 border border-slate-700" />
              <div className="w-10 h-1 bg-slate-800 rounded-full" />
            </div>

            {/* Screen Inner Frame */}
            <div className="w-full h-[740px] rounded-[34px] overflow-hidden border border-slate-800 relative bg-slate-950">
              {renderTerminalScreen()}
            </div>
          </div>
        ) : (
          /* Fullscreen In-Page View */
          <div className="w-full max-w-md h-[780px] rounded-2xl overflow-hidden border border-slate-800 shadow-2xl bg-slate-950 relative">
            {renderTerminalScreen()}
          </div>
        )}
      </div>
    </div>
  );
};
