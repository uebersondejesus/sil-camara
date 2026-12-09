import React, { useState, useEffect } from 'react';
import { 
  Tv, 
  X, 
  Clock, 
  CheckCircle2, 
  XCircle, 
  MinusCircle, 
  Users, 
  Vote, 
  Scale, 
  Mic, 
  FileText, 
  Volume2, 
  Sparkles, 
  Maximize2, 
  Minimize2,
  Play,
  Pause,
  RotateCcw,
  AlertTriangle,
  Crown
} from 'lucide-react';
import { Councillor } from '../types';
import { PlenarySession, PlenaryAgendaItem } from '../data/plenaryData';
import { ItapurangaLogo } from './ItapurangaLogo';
import { unifyAndDeduplicateCouncillors } from '../utils/councillorUnification';
import { getCouncillorPhotoUrl } from '../utils/councillorPhotos';
import { getPresidingPresidentName, isPresidingOfficer } from '../utils/votingReportUtils';
import { formatAbbreviatedName, formatAbbreviatedRole } from '../utils/councillorFormatters';

interface PlenaryDigitalPanelProps {
  session: PlenarySession;
  councillors: Councillor[];
  activeAgendaItemId?: string;
  activeSpeaker?: {
    name: string;
    party?: string;
    section: string;
    secondsRemaining: number;
    totalSeconds: number;
    isRunning: boolean;
  };
  speakerQueue?: string[];
  onClose: () => void;
  onCastVote?: (agendaItemId: string, councillorId: string, councillorName: string, vote: 'sim' | 'nao' | 'abstencao' | 'nao_vota') => void;
  onResetVote?: (agendaItemId: string) => void;
}

export const PlenaryDigitalPanel: React.FC<PlenaryDigitalPanelProps> = ({
  session,
  councillors,
  activeAgendaItemId,
  activeSpeaker,
  speakerQueue = [],
  onClose,
  onCastVote,
  onResetVote
}) => {
  const safeCouncillors = React.useMemo(() => {
    const raw = session.councillorsAttendance && session.councillorsAttendance.length > 0
      ? session.councillorsAttendance
      : councillors;
    return unifyAndDeduplicateCouncillors(raw);
  }, [session.councillorsAttendance, councillors]);
  // Live clock
  const [currentTime, setCurrentTime] = useState(new Date());
  useEffect(() => {
    const interval = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(interval);
  }, []);

  // Panel View Mode
  const [panelTab, setPanelTab] = useState<'voting' | 'speaker' | 'agenda'>('voting');

  // Currently selected item in panel (prioritizes live open voting, then active session item)
  const selectedItem = 
    session.agendaItems.find(i => i.votingStatus === 'aberta') ||
    session.agendaItems.find(i => i.id === activeAgendaItemId) || 
    session.agendaItems.find(i => i.id === session.activeAgendaItemId) || 
    session.agendaItems[0];

  // Present councillors (unified & deduplicated)
  const attendance = safeCouncillors;
  const presentCount = attendance.filter(c => c.status === 'presente').length;
  const totalCount = attendance.length;

  // Votes for selected item
  const currentVotes = selectedItem?.individualVotes || [];
  const simCount = currentVotes.filter(v => v.vote === 'sim').length;
  const naoCount = currentVotes.filter(v => v.vote === 'nao').length;
  const abstentionCount = currentVotes.filter(v => v.vote === 'abstencao').length;
  const isVotingOpen = selectedItem?.votingStatus === 'aberta';
  const isVotingConcluded = selectedItem?.votingStatus === 'concluida' || (selectedItem && selectedItem.result !== 'pendente');

  // Format seconds to MM:SS
  const formatTime = (secs: number) => {
    const m = Math.floor(Math.max(0, secs) / 60);
    const s = Math.max(0, secs) % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950 text-white flex flex-col overflow-hidden font-sans select-none">
      {/* Top Header TV Broadcast Bar */}
      <header className="bg-slate-900/90 border-b border-slate-800 px-6 py-3 flex items-center justify-between shrink-0 shadow-2xl">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-600/30 border border-blue-400/40 p-1 flex items-center justify-center shrink-0">
              <ItapurangaLogo className="w-full h-full object-contain" />
            </div>
            <div>
              <h1 className="text-base font-black tracking-tight text-white uppercase flex items-center gap-2">
                <span>{session.sessionInfo?.chamberName || 'Câmara Municipal de Itapuranga'}</span>
                <span className="text-xs px-2 py-0.5 bg-rose-600 text-white font-extrabold rounded-md uppercase tracking-wider animate-pulse flex items-center gap-1">
                  <Tv className="w-3 h-3" /> AO VIVO
                </span>
              </h1>
              <p className="text-xs text-blue-300/80 font-semibold flex items-center gap-1.5 flex-wrap">
                <span>{session.sessionInfo?.sessionNumber ?? 1}ª Sessão {(session.sessionInfo?.sessionType || 'Ordinária').toUpperCase()} • {session.sessionInfo?.location || 'Plenário Vereador Hugo Coelho'}</span>
                <span className="text-slate-400">•</span>
                <span className="text-amber-300">
                  Presidência: {session.sessionInfo?.substitutedPresidentName ? `${session.sessionInfo.substitutedPresidentName} (em exercício)` : (session.sessionInfo?.presidentName || 'Mesa Diretora')}
                </span>
                {session.sessionInfo?.substitutedVicePresidentName && (
                  <>
                    <span className="text-slate-400">•</span>
                    <span className="text-purple-300">
                      Vice-Presidência: {session.sessionInfo.substitutedVicePresidentName} (subst.)
                    </span>
                  </>
                )}
                <span className="text-slate-400">•</span>
                <span className="text-emerald-300">
                  Secretaria: {session.sessionInfo?.substitutedSecretaryName ? `${session.sessionInfo.substitutedSecretaryName} (ad hoc)` : (session.sessionInfo?.secretaryName || session.sessionInfo?.firstSecretaryName || 'Secretaria')}
                </span>
              </p>
            </div>
          </div>
        </div>

        {/* View Switcher Tabs */}
        <div className="flex items-center gap-1.5 bg-slate-800/80 p-1 rounded-xl border border-slate-700/60">
          <button
            onClick={() => setPanelTab('voting')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-black transition-all cursor-pointer flex items-center gap-2 ${
              panelTab === 'voting' ? 'bg-blue-600 text-white shadow-md' : 'text-slate-400 hover:text-white'
            }`}
          >
            <Vote className="w-4 h-4 text-emerald-400" />
            <span>PAINEL DE VOTAÇÃO</span>
          </button>

          <button
            onClick={() => setPanelTab('speaker')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-black transition-all cursor-pointer flex items-center gap-2 ${
              panelTab === 'speaker' ? 'bg-amber-600 text-white shadow-md' : 'text-slate-400 hover:text-white'
            }`}
          >
            <Mic className="w-4 h-4 text-amber-300" />
            <span>ORADOR / TEMPO DE FALA</span>
            {activeSpeaker?.isRunning && (
              <span className="w-2 h-2 rounded-full bg-amber-400 animate-ping" />
            )}
          </button>

          <button
            onClick={() => setPanelTab('agenda')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-black transition-all cursor-pointer flex items-center gap-2 ${
              panelTab === 'agenda' ? 'bg-slate-700 text-white shadow-md' : 'text-slate-400 hover:text-white'
            }`}
          >
            <FileText className="w-4 h-4 text-blue-400" />
            <span>PAUTA DA SESSÃO</span>
          </button>
        </div>

        {/* Live Clock & Close Button */}
        <div className="flex items-center gap-6">
          <div className="text-right">
            <div className="text-lg font-black font-mono tracking-wider text-amber-400">
              {currentTime.toLocaleTimeString('pt-BR')}
            </div>
            <div className="text-[11px] font-bold text-slate-400 uppercase">
              {currentTime.toLocaleDateString('pt-BR', { weekday: 'short', day: '2-digit', month: '2-digit', year: 'numeric' })}
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 bg-slate-800 hover:bg-rose-600/80 text-slate-400 hover:text-white rounded-xl transition-all cursor-pointer border border-slate-700"
            title="Sair do Painel Digital"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </header>

      {/* Main Panel Content Area */}
      <main className="flex-1 p-6 overflow-y-auto space-y-6">
        {/* TAB 1: PAINEL ELETRÔNICO DE VOTAÇÃO */}
        {panelTab === 'voting' && (
          <div className="space-y-6 max-w-7xl mx-auto">
            {/* Active Item Card Banner */}
            {selectedItem ? (
              <div className="bg-gradient-to-r from-slate-900 via-blue-950/60 to-slate-900 border-2 border-blue-500/50 rounded-2xl p-6 shadow-2xl space-y-4 relative overflow-hidden">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-blue-500/30 pb-3">
                  <div className="flex items-center gap-3">
                    <span className="px-3.5 py-1 bg-blue-600 text-white font-black text-xs rounded-lg uppercase tracking-wider shadow-sm">
                      {selectedItem.type}
                    </span>
                    <h2 className="text-xl font-black text-white tracking-tight">
                      {selectedItem.number}
                    </h2>
                    <span className="text-xs font-extrabold text-blue-300/90 bg-blue-900/60 px-3 py-1 rounded-lg border border-blue-700/50">
                      Autor: {selectedItem.author}
                    </span>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="text-xs font-black uppercase tracking-wider text-amber-300 bg-amber-950/60 px-3 py-1 rounded-lg border border-amber-500/40">
                      Quórum: {selectedItem.quorumRequired.replace(/_/g, ' ').toUpperCase()}
                    </span>
                    <span className="text-xs font-black uppercase tracking-wider text-emerald-300 bg-emerald-950/60 px-3 py-1 rounded-lg border border-emerald-500/40">
                      Estágio: {selectedItem.stage.replace(/_/g, ' ').toUpperCase()}
                    </span>
                  </div>
                </div>

                <p className="text-sm font-medium text-slate-200 leading-relaxed">
                  {selectedItem.summary}
                </p>

                {/* Score Tally Summary Bar */}
                <div className="pt-2 flex flex-wrap items-center justify-between gap-4">
                  {isVotingOpen ? (
                    <div className="flex items-center gap-4 sm:gap-6 flex-wrap">
                      <div className="flex items-center gap-2 bg-blue-950/80 border border-blue-500/60 px-4 py-2 rounded-xl">
                        <Vote className="w-5 h-5 text-blue-400 animate-pulse" />
                        <span className="text-xs font-bold text-slate-300 uppercase">VOTAÇÃO EM ANDAMENTO:</span>
                        <span className="text-xl font-black text-blue-300 font-mono">
                          {currentVotes.filter(v => v.vote !== 'nao_vota').length} / {presentCount} VOTARAM
                        </span>
                      </div>

                      <div className="flex items-center gap-2 bg-slate-900 border border-slate-700/80 px-4 py-2 rounded-xl">
                        <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping" />
                        <span className="text-xs font-black text-emerald-300 uppercase tracking-wider">
                          Votos Computados nos Terminais Móveis
                        </span>
                      </div>

                      <div className="flex items-center gap-2 bg-slate-900 border border-slate-800 px-4 py-2 rounded-xl">
                        <Users className="w-5 h-5 text-emerald-400" />
                        <span className="text-xs font-bold text-slate-300 uppercase">QUÓRUM PRESENTE:</span>
                        <span className="text-xl font-black text-emerald-400 font-mono">{presentCount} / {totalCount}</span>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center gap-4 sm:gap-6 flex-wrap">
                      <div className="flex items-center gap-2 bg-emerald-950/80 border border-emerald-500/60 px-4 py-2 rounded-xl">
                        <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                        <span className="text-xs font-bold text-slate-300 uppercase">SIM:</span>
                        <span className="text-xl font-black text-emerald-400 font-mono">{simCount}</span>
                      </div>

                      <div className="flex items-center gap-2 bg-rose-950/80 border border-rose-500/60 px-4 py-2 rounded-xl">
                        <XCircle className="w-5 h-5 text-rose-400" />
                        <span className="text-xs font-bold text-slate-300 uppercase">NÃO:</span>
                        <span className="text-xl font-black text-rose-400 font-mono">{naoCount}</span>
                      </div>

                      <div className="flex items-center gap-2 bg-amber-950/80 border border-amber-500/60 px-4 py-2 rounded-xl">
                        <MinusCircle className="w-5 h-5 text-amber-400" />
                        <span className="text-xs font-bold text-slate-300 uppercase">ABSTENÇÃO:</span>
                        <span className="text-xl font-black text-amber-400 font-mono">{abstentionCount}</span>
                      </div>

                      <div className="flex items-center gap-2 bg-blue-950/80 border border-blue-500/60 px-4 py-2 rounded-xl">
                        <Users className="w-5 h-5 text-blue-400" />
                        <span className="text-xs font-bold text-slate-300 uppercase">QUÓRUM PRESENTE:</span>
                        <span className="text-xl font-black text-blue-300 font-mono">{presentCount} / {totalCount}</span>
                      </div>
                    </div>
                  )}

                  {/* Result Status Badge & Reset Vote Button */}
                  <div className="flex items-center gap-3">
                    {onResetVote && (simCount > 0 || naoCount > 0 || abstentionCount > 0 || selectedItem.result !== 'pendente') && (
                      <button
                        type="button"
                        onClick={() => onResetVote(selectedItem.id)}
                        className="px-3.5 py-2 rounded-xl text-xs font-black uppercase tracking-wider bg-rose-950/90 hover:bg-rose-900 text-rose-300 border border-rose-500/50 flex items-center gap-2 cursor-pointer transition-all shadow-md"
                        title="Limpar todos os votos e reiniciar a votação desta matéria no painel"
                      >
                        <RotateCcw className="w-4 h-4 text-rose-400" />
                        <span>Desfazer Votação</span>
                      </button>
                    )}

                    {selectedItem.result !== 'pendente' && (
                      <div className={`px-5 py-2 rounded-xl font-black text-sm uppercase tracking-wider shadow-lg flex items-center gap-2 border ${
                        selectedItem.result === 'aprovado'
                          ? 'bg-emerald-600 text-white border-emerald-400'
                          : 'bg-rose-600 text-white border-rose-400'
                      }`}>
                        <Sparkles className="w-4 h-4" />
                        <span>{selectedItem.result === 'aprovado' ? 'MATÉRIA APROVADA' : 'MATÉRIA REJEITADA'}</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ) : (
              <div className="text-center py-12 bg-slate-900 border border-slate-800 rounded-2xl p-6 text-slate-400 font-bold text-sm">
                Nenhuma matéria selecionada na Ordem do Dia.
              </div>
            )}

            {/* Councillor Voting Cards Grid */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-black uppercase tracking-wider text-slate-300 flex items-center gap-2">
                  <Vote className="w-4 h-4 text-blue-400" />
                  <span>Painel Eletrônico de Votação dos Parlamentares</span>
                </h3>
                <span className="text-xs font-bold text-slate-400">
                  Clique no card do vereador para registar ou alterar o voto ao vivo
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {attendance.map((councillor) => {
                  const presidingPresidentName = getPresidingPresidentName(session.sessionInfo);
                  const isPres = isPresidingOfficer(councillor, presidingPresidentName);
                  const requires23 = selectedItem?.quorumRequired === 'maioria_qualificada_2_3';

                  const voteEntry = currentVotes.find(v => v.councillorId === councillor.id);
                  const currentVote = voteEntry?.vote;

                  let cardStyle = 'bg-slate-900 border-slate-800 text-slate-300';
                  let statusBadge = (
                    <span className="px-2.5 py-1 bg-slate-800 text-slate-400 text-xs font-bold rounded-md uppercase">
                      Aguardando
                    </span>
                  );

                  if (councillor.status !== 'presente') {
                    cardStyle = 'bg-slate-950/60 border-slate-900/60 opacity-50';
                    statusBadge = (
                      <span className="px-2.5 py-1 bg-slate-800/80 text-slate-500 text-xs font-bold rounded-md uppercase">
                        Ausente
                      </span>
                    );
                  } else if (isPres && !requires23 && (!currentVote || currentVote === 'nao_vota')) {
                    cardStyle = 'bg-amber-950/30 border-amber-500/40 text-amber-200';
                    statusBadge = (
                      <span className="px-2.5 py-1 bg-amber-900/60 border border-amber-500/50 text-amber-300 text-[11px] font-black rounded-md uppercase tracking-wider flex items-center gap-1">
                        <Crown className="w-3.5 h-3.5 text-amber-400" /> NÃO VOTA (PRES.)
                      </span>
                    );
                  } else if (isVotingOpen) {
                    // Durante a votação aberta: SIGILO REGIMENTAL - exibe apenas que já votou
                    if (currentVote && currentVote !== 'nao_vota') {
                      cardStyle = 'bg-blue-950/70 border-blue-400 text-white shadow-md ring-2 ring-blue-500/30';
                      statusBadge = (
                        <span className="px-2.5 py-1 bg-blue-600 text-white text-xs font-black rounded-md uppercase tracking-wider shadow-sm flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5 text-blue-200" /> JÁ VOTOU ✓
                        </span>
                      );
                    } else {
                      cardStyle = 'bg-slate-900 border-slate-800 text-slate-400';
                      statusBadge = (
                        <span className="px-2.5 py-1 bg-slate-800 text-slate-400 text-xs font-bold rounded-md uppercase animate-pulse">
                          Aguardando...
                        </span>
                      );
                    }
                  } else if (currentVote === 'sim') {
                    cardStyle = 'bg-emerald-950/60 border-emerald-500 text-white shadow-emerald-950/50 shadow-md';
                    statusBadge = (
                      <span className="px-3 py-1 bg-emerald-600 text-white text-xs font-black rounded-md uppercase tracking-wider shadow-sm flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5" /> SIM {isPres ? '(PRES.)' : ''}
                      </span>
                    );
                  } else if (currentVote === 'nao') {
                    cardStyle = 'bg-rose-950/60 border-rose-500 text-white shadow-rose-950/50 shadow-md';
                    statusBadge = (
                      <span className="px-3 py-1 bg-rose-600 text-white text-xs font-black rounded-md uppercase tracking-wider shadow-sm flex items-center gap-1">
                        <XCircle className="w-3.5 h-3.5" /> NÃO {isPres ? '(PRES.)' : ''}
                      </span>
                    );
                  } else if (currentVote === 'abstencao') {
                    cardStyle = 'bg-amber-950/60 border-amber-500 text-white shadow-amber-950/50 shadow-md';
                    statusBadge = (
                      <span className="px-3 py-1 bg-amber-600 text-white text-xs font-black rounded-md uppercase tracking-wider shadow-sm flex items-center gap-1">
                        <MinusCircle className="w-3.5 h-3.5" /> ABSTENÇÃO
                      </span>
                    );
                  } else if (currentVote === 'nao_vota') {
                    cardStyle = 'bg-slate-900 border-slate-700 text-slate-400';
                    statusBadge = (
                      <span className="px-2.5 py-1 bg-slate-800 border border-slate-600 text-slate-300 text-[11px] font-black rounded-md uppercase tracking-wider flex items-center gap-1">
                        <Crown className="w-3.5 h-3.5 text-amber-400" /> NÃO VOTA
                      </span>
                    );
                  }

                  const abbreviatedName = formatAbbreviatedName(councillor.parliamentaryName || councillor.fullName);
                  const abbreviatedRole = isPres ? 'Presidência da Sessão' : formatAbbreviatedRole(councillor.role, councillor.parliamentaryName || councillor.fullName);

                  return (
                    <div
                      key={councillor.id}
                      className={`p-4 rounded-2xl border transition-all space-y-3 relative ${cardStyle}`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-3 min-w-0">
                          <img
                            src={councillor.photoUrl || getCouncillorPhotoUrl(councillor)}
                            alt={abbreviatedName}
                            className="w-11 h-11 rounded-full object-cover border-2 border-slate-700 shrink-0 bg-slate-800 shadow-sm"
                            onError={(e) => { (e.target as HTMLElement).style.display = 'none'; }}
                          />
                          <div className="min-w-0">
                            <h4 className="font-black text-sm text-white tracking-tight leading-snug truncate">
                              {abbreviatedName}
                            </h4>
                            <span className="text-[11px] font-bold text-slate-400 block truncate">
                              {councillor.party} • {abbreviatedRole}
                            </span>
                          </div>
                        </div>
                        {statusBadge}
                      </div>

                      {/* Interactive Voting Buttons if callback provided */}
                      {onCastVote && selectedItem && councillor.status === 'presente' && (
                        <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between gap-1.5">
                          {isPres && !requires23 ? (
                            <>
                              <button
                                onClick={() => onCastVote(selectedItem.id, councillor.id, councillor.parliamentaryName || councillor.fullName, 'nao_vota')}
                                className={`flex-1 py-1.5 rounded-lg text-[11px] font-black transition-all cursor-pointer flex items-center justify-center gap-1 ${
                                  !currentVote || currentVote === 'nao_vota' ? 'bg-amber-500 text-slate-950 shadow-sm' : 'bg-slate-800 hover:bg-amber-900 text-amber-300'
                                }`}
                                title="Presidente não vota em deliberações ordinárias"
                              >
                                <Crown className="w-3 h-3" /> NÃO VOTA
                              </button>
                              <button
                                onClick={() => onCastVote(selectedItem.id, councillor.id, councillor.parliamentaryName || councillor.fullName, 'sim')}
                                className={`px-2.5 py-1.5 rounded-lg text-[10px] font-black transition-all cursor-pointer ${
                                  currentVote === 'sim' ? 'bg-emerald-500 text-slate-950 shadow-sm' : 'bg-slate-800 hover:bg-emerald-700 text-emerald-300'
                                }`}
                                title="Voto de Minerva (Desempate)"
                              >
                                SIM
                              </button>
                              <button
                                onClick={() => onCastVote(selectedItem.id, councillor.id, councillor.parliamentaryName || councillor.fullName, 'nao')}
                                className={`px-2.5 py-1.5 rounded-lg text-[10px] font-black transition-all cursor-pointer ${
                                  currentVote === 'nao' ? 'bg-rose-500 text-slate-950 shadow-sm' : 'bg-slate-800 hover:bg-rose-700 text-rose-300'
                                }`}
                                title="Voto de Minerva (Desempate)"
                              >
                                NÃO
                              </button>
                            </>
                          ) : (
                            <>
                              <button
                                onClick={() => onCastVote(selectedItem.id, councillor.id, councillor.parliamentaryName || councillor.fullName, 'sim')}
                                className={`flex-1 py-1.5 rounded-lg text-xs font-black transition-all cursor-pointer ${
                                  currentVote === 'sim' ? 'bg-emerald-500 text-slate-950 shadow-sm' : 'bg-slate-800 hover:bg-emerald-700 text-emerald-300'
                                }`}
                              >
                                SIM
                              </button>
                              <button
                                onClick={() => onCastVote(selectedItem.id, councillor.id, councillor.parliamentaryName || councillor.fullName, 'nao')}
                                className={`flex-1 py-1.5 rounded-lg text-xs font-black transition-all cursor-pointer ${
                                  currentVote === 'nao' ? 'bg-rose-500 text-slate-950 shadow-sm' : 'bg-slate-800 hover:bg-rose-700 text-rose-300'
                                }`}
                              >
                                NÃO
                              </button>
                              <button
                                onClick={() => onCastVote(selectedItem.id, councillor.id, councillor.parliamentaryName || councillor.fullName, 'abstencao')}
                                className={`flex-1 py-1.5 rounded-lg text-xs font-black transition-all cursor-pointer ${
                                  currentVote === 'abstencao' ? 'bg-amber-500 text-slate-950 shadow-sm' : 'bg-slate-800 hover:bg-amber-700 text-amber-300'
                                }`}
                              >
                                ABST
                              </button>
                            </>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: CRONÔMETRO DE FALA DO ORADOR NO TRIBUNA */}
        {panelTab === 'speaker' && (
          <div className="max-w-5xl mx-auto space-y-8 py-4">
            {activeSpeaker ? (
              <div className="bg-slate-900 border-2 border-amber-500/60 rounded-3xl p-8 sm:p-12 shadow-2xl text-center space-y-8 relative overflow-hidden">
                <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-amber-500/20 text-amber-300 border border-amber-500/40 rounded-full text-xs font-black uppercase tracking-wider">
                  <Mic className="w-4 h-4 text-amber-400" />
                  <span>USO DA PALAVRA NA TRIBUNA • {activeSpeaker.section.toUpperCase()}</span>
                </div>

                <div className="flex flex-col items-center justify-center gap-4">
                  <img
                    src={getCouncillorPhotoUrl(activeSpeaker.name)}
                    alt={activeSpeaker.name}
                    className="w-28 h-28 sm:w-32 sm:h-32 rounded-full object-cover border-4 border-amber-400 shadow-2xl bg-slate-800 ring-4 ring-amber-400/20"
                    onError={(e) => { (e.target as HTMLElement).style.display = 'none'; }}
                  />
                  <div className="space-y-1">
                    <h2 className="text-3xl sm:text-5xl font-black text-white tracking-tight uppercase">
                      {activeSpeaker.name}
                    </h2>
                    <p className="text-base font-bold text-amber-400">
                      {activeSpeaker.party ? `Partido: ${activeSpeaker.party}` : 'Parlamentar em Discurso'}
                    </p>
                  </div>
                </div>

                {/* Digital Timer Countdown Display */}
                <div className="py-6">
                  <div className={`text-6xl sm:text-8xl font-black font-mono tracking-widest transition-colors ${
                    activeSpeaker.secondsRemaining <= 60 && activeSpeaker.secondsRemaining > 0
                      ? 'text-rose-400 animate-pulse'
                      : activeSpeaker.secondsRemaining <= 0
                      ? 'text-red-500 animate-bounce'
                      : 'text-amber-300'
                  }`}>
                    {formatTime(activeSpeaker.secondsRemaining)}
                  </div>

                  {activeSpeaker.secondsRemaining <= 0 && (
                    <div className="mt-4 inline-flex items-center gap-2 bg-red-600 text-white font-black text-sm px-6 py-2 rounded-xl shadow-lg animate-pulse uppercase tracking-wider">
                      <AlertTriangle className="w-5 h-5" />
                      <span>TEMPO ESGOTADO! FAVOR CONCLUIR O DISCURSO</span>
                    </div>
                  )}

                  {/* Progress Bar */}
                  <div className="w-full bg-slate-800 h-4 rounded-full overflow-hidden mt-6 max-w-2xl mx-auto border border-slate-700">
                    <div 
                      className={`h-full transition-all duration-1000 ${
                        activeSpeaker.secondsRemaining <= 60 ? 'bg-rose-500' : 'bg-amber-500'
                      }`}
                      style={{ 
                        width: `${Math.min(100, Math.max(0, (activeSpeaker.secondsRemaining / activeSpeaker.totalSeconds) * 100))}%` 
                      }}
                    />
                  </div>
                </div>
              </div>
            ) : (
              <div className="text-center py-16 bg-slate-900 border border-slate-800 rounded-3xl p-8 space-y-4">
                <Mic className="w-12 h-12 text-slate-500 mx-auto" />
                <h2 className="text-xl font-black text-white">Nenhum orador ocupando a tribuna no momento.</h2>
                <p className="text-xs text-slate-400 max-w-md mx-auto">
                  Utilize a aba "Grande Expediente & Discursos" no painel principal da sessão para selecionar o vereador sorteado e iniciar o cronômetro.
                </p>
              </div>
            )}

            {/* Speaker Queue / Sorteio Display */}
            {speakerQueue.length > 0 && (
              <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 space-y-4">
                <h3 className="text-xs font-black uppercase tracking-wider text-slate-300 flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-amber-400" />
                  <span>Ordem dos Oradores SorteadOS (Grande Expediente)</span>
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                  {speakerQueue.map((speakerName, idx) => (
                    <div
                      key={idx}
                      className={`p-3 rounded-xl border flex items-center gap-3 ${
                        activeSpeaker?.name === speakerName
                          ? 'bg-amber-950/80 border-amber-500 text-amber-200'
                          : 'bg-slate-950 border-slate-800 text-slate-300'
                      }`}
                    >
                      <span className="w-6 h-6 rounded-full bg-slate-800 text-slate-300 text-xs font-black flex items-center justify-center shrink-0">
                        {idx + 1}º
                      </span>
                      <img
                        src={getCouncillorPhotoUrl(speakerName)}
                        alt={speakerName}
                        className="w-7 h-7 rounded-full object-cover border border-slate-700 shrink-0 bg-slate-800"
                        onError={(e) => { (e.target as HTMLElement).style.display = 'none'; }}
                      />
                      <span className="text-xs font-bold truncate">{speakerName}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 3: PAUTA COMPLETA DA SESSÃO */}
        {panelTab === 'agenda' && (
          <div className="max-w-6xl mx-auto space-y-6">
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-6">
              <h2 className="text-lg font-black text-white uppercase tracking-tight flex items-center gap-2">
                <FileText className="w-5 h-5 text-blue-400" />
                <span>Pauta Oficial da Sessão Plenária</span>
              </h2>

              {/* Expediente Section */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-black uppercase tracking-wider text-amber-400">
                    Pequeno Expediente ({session.pequenoExpedienteItems.length} Matérias)
                  </h3>
                  <div className="flex items-center gap-2 text-[10px] font-bold">
                    <span className="text-emerald-400">
                      {session.pequenoExpedienteItems.filter(i => i.status === 'lida').length} lidas
                    </span>
                    {session.pequenoExpedienteItems.some(i => i.status === 'retirada') && (
                      <span className="text-rose-400">
                        • {session.pequenoExpedienteItems.filter(i => i.status === 'retirada').length} retiradas
                      </span>
                    )}
                  </div>
                </div>

                <div className="space-y-2">
                  {session.pequenoExpedienteItems.map((item, idx) => (
                    <div
                      key={item.id}
                      className={`border p-3 rounded-xl flex items-start justify-between gap-3 transition-colors ${
                        item.status === 'lida'
                          ? 'bg-emerald-950/20 border-emerald-500/30'
                          : item.status === 'retirada'
                          ? 'bg-rose-950/20 border-rose-500/30 opacity-75'
                          : 'bg-slate-950 border-slate-800'
                      }`}
                    >
                      <div className="flex items-start gap-3 flex-1 min-w-0">
                        <span className="text-xs font-mono font-black text-amber-400 shrink-0">{idx + 1}.</span>
                        <div className="space-y-1 text-xs min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-bold text-white uppercase">{item.type} {item.number}</span>
                            {item.author && <span className="text-slate-400">• {item.author}</span>}
                          </div>
                          <p className="text-slate-300 leading-relaxed">{item.summary}</p>
                          {item.status === 'retirada' && item.withdrawalReason && (
                            <p className="text-[11px] text-rose-400 font-semibold italic">
                              Motivo da Retirada: {item.withdrawalReason}
                            </p>
                          )}
                        </div>
                      </div>

                      <span
                        className={`px-2.5 py-1 rounded-lg text-[10px] font-black uppercase shrink-0 border ${
                          item.status === 'lida'
                            ? 'bg-emerald-950 text-emerald-300 border-emerald-500/50'
                            : item.status === 'retirada'
                            ? 'bg-rose-950 text-rose-300 border-rose-500/50'
                            : 'bg-amber-950/80 text-amber-300 border-amber-500/40'
                        }`}
                      >
                        {item.status === 'lida' ? '✓ LIDA' : item.status === 'retirada' ? '✕ RETIRADA' : 'AGUARDANDO'}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Ordem do Dia Section */}
              <div className="space-y-3 pt-4 border-t border-slate-800">
                <h3 className="text-xs font-black uppercase tracking-wider text-emerald-400">
                  Ordem do Dia ({session.agendaItems.length} Proposições em Votação)
                </h3>
                <div className="space-y-2">
                  {session.agendaItems.map((item, idx) => (
                    <div key={item.id} className="bg-slate-950 border border-slate-800 p-3.5 rounded-xl flex items-center justify-between gap-4">
                      <div className="space-y-1 text-xs">
                        <span className="font-bold text-white uppercase">{item.type} {item.number} • Autor: {item.author}</span>
                        <p className="text-slate-300">{item.summary}</p>
                      </div>
                      <span className={`px-3 py-1 rounded-lg text-xs font-black uppercase shrink-0 ${
                        item.result === 'aprovado' ? 'bg-emerald-950 text-emerald-400 border border-emerald-500/40' :
                        item.result === 'rejeitado' ? 'bg-rose-950 text-rose-400 border border-rose-500/40' :
                        'bg-slate-800 text-slate-400'
                      }`}>
                        {item.result.toUpperCase()}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};
