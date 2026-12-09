import React, { useState, useMemo, useEffect } from 'react';
import { 
  Vote, 
  Users, 
  ShieldCheck, 
  AlertTriangle, 
  CheckCircle2, 
  XCircle, 
  Plus, 
  Trash2, 
  Download, 
  FileText, 
  RefreshCw, 
  ArrowRight, 
  ChevronRight, 
  Award, 
  Sparkles,
  Info,
  UserX,
  UserCheck,
  Check,
  Layers,
  HelpCircle,
  Eye,
  AlertCircle
} from 'lucide-react';
import { Councillor, MesaElectionSession, MesaSlate, MesaSlateRole, AttendanceStatus } from '../types';
import { 
  MESA_ROLES, 
  getCurrentMesaRole, 
  checkCouncillorEligibility, 
  sortCouncillorsAlphabetically, 
  computeElectionTally, 
  exportMesaElectionPdf 
} from '../utils/mesaElectionUtils';
import { safeStorage } from '../utils/safeStorage';
import { formatBrazilianDate } from '../utils/votingReportUtils';

interface MesaDiretoraElectionManagerProps {
  councillors: Councillor[];
  chamberName?: string;
  onIntegrateWithAta?: (summaryText: string) => void;
  onNavigateToPlenary?: () => void;
  sessionContextDate?: string;
  initialAttendanceStatus?: { councillorId: string; status: AttendanceStatus | 'ausente' }[];
}

export const MesaDiretoraElectionManager: React.FC<MesaDiretoraElectionManagerProps> = ({
  councillors,
  chamberName = 'Câmara Municipal de Itapuranga',
  onIntegrateWithAta,
  onNavigateToPlenary,
  sessionContextDate = '15/02/2026',
  initialAttendanceStatus
}) => {
  // Estado da Eleição da Mesa
  const [election, setElection] = useState<MesaElectionSession>(() => {
    const saved = safeStorage.getItem('itapuranga_mesa_election_session');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed && parsed.slates && Array.isArray(parsed.slates)) {
          return parsed;
        }
      } catch (e) {
        console.warn('Erro ao carregar eleição salva:', e);
      }
    }

    // Inicialização padrão
    const initialAttendance = councillors.map(c => {
      const initMatch = initialAttendanceStatus?.find(a => a.councillorId === c.id);
      return {
        councillorId: c.id,
        status: (initMatch ? initMatch.status : c.status) as AttendanceStatus | 'ausente'
      };
    });

    return {
      id: 'eleicao_mesa_2026',
      sessionDate: sessionContextDate,
      biennio: '2º Biênio',
      legislatura: '19ª Legislatura (2025-2028)',
      status: 'presenca',
      councillorsAttendance: initialAttendance,
      slates: [],
      votes: []
    };
  });

  // Salvar no safeStorage sempre que atualizar
  useEffect(() => {
    safeStorage.setItem('itapuranga_mesa_election_session', JSON.stringify(election));
  }, [election]);

  // Se receber nova lista de presença da sessão plenária e ainda estiver na fase de presença, sincronizar
  useEffect(() => {
    if (initialAttendanceStatus && initialAttendanceStatus.length > 0 && election.status === 'presenca') {
      setElection(prev => ({
        ...prev,
        councillorsAttendance: councillors.map(c => {
          const match = initialAttendanceStatus.find(a => a.councillorId === c.id);
          return {
            councillorId: c.id,
            status: (match ? match.status : c.status) as AttendanceStatus | 'ausente'
          };
        })
      }));
    }
  }, [initialAttendanceStatus, councillors]);

  // Formulário de Nova Chapa
  const [slateNameInput, setSlateNameInput] = useState('');
  const [presidentIdInput, setPresidentIdInput] = useState('');
  const [vicePresidentIdInput, setVicePresidentIdInput] = useState('');
  const [secretaryIdInput, setSecretaryIdInput] = useState('');
  const [substituteSecretaryIdInput, setSubstituteSecretaryIdInput] = useState('');
  const [slateFormError, setSlateFormError] = useState<string | null>(null);

  // Status de presença mapeado para consulta rápida
  const attendanceMap = useMemo(() => {
    const map = new Map<string, AttendanceStatus | 'ausente'>();
    election.councillorsAttendance.forEach(a => map.set(a.councillorId, a.status));
    return map;
  }, [election.councillorsAttendance]);

  // Vereadores Presentes ordenados alfabeticamente para a Votação Nominal Aberta
  const presentCouncillorsSorted = useMemo(() => {
    const presentList = councillors.filter(c => attendanceMap.get(c.id) === 'presente');
    return sortCouncillorsAlphabetically(presentList);
  }, [councillors, attendanceMap]);

  // Vereadores Ausentes
  const absentCouncillors = useMemo(() => {
    return councillors.filter(c => attendanceMap.get(c.id) !== 'presente');
  }, [councillors, attendanceMap]);

  // Apuração e Quórum
  const tally = useMemo(() => {
    return computeElectionTally(election, councillors);
  }, [election, councillors]);

  // Alterar presença do vereador
  const handleToggleAttendance = (councillorId: string, newStatus: 'presente' | 'ausente') => {
    setElection(prev => {
      const updatedAttendance = prev.councillorsAttendance.map(a => 
        a.councillorId === councillorId ? { ...a, status: newStatus } : a
      );
      
      // Se foi marcado como ausente e faz parte de alguma chapa já cadastrada, emitir aviso
      return {
        ...prev,
        councillorsAttendance: updatedAttendance
      };
    });
  };

  // Marcar todos presentes
  const handleMarkAllPresent = () => {
    setElection(prev => ({
      ...prev,
      councillorsAttendance: councillors.map(c => ({ councillorId: c.id, status: 'presente' }))
    }));
  };

  // Adicionar Chapa com Verificação Estrita
  const handleAddSlate = (e: React.FormEvent) => {
    e.preventDefault();
    setSlateFormError(null);

    if (!slateNameInput.trim()) {
      setSlateFormError('Informe o nome da chapa.');
      return;
    }

    if (!presidentIdInput || !vicePresidentIdInput || !secretaryIdInput || !substituteSecretaryIdInput) {
      setSlateFormError('Preencha os 4 cargos obrigatórios da chapa (Presidente, Vice-Presidente, Secretário e Suplente de Secretário).');
      return;
    }

    // Verificar se vereadores estão presentes
    const rolesToCheck: { role: MesaSlateRole; id: string }[] = [
      { role: 'Presidente', id: presidentIdInput },
      { role: 'Vice-Presidente', id: vicePresidentIdInput },
      { role: 'Secretário', id: secretaryIdInput },
      { role: 'Suplente de Secretário', id: substituteSecretaryIdInput }
    ];

    // Verificar se não há repetição de vereador dentro da MESMA chapa
    const idsInSlate = [
      { role: 'Presidente', id: presidentIdInput },
      { role: 'Vice-Presidente', id: vicePresidentIdInput },
      { role: 'Secretário', id: secretaryIdInput },
      { role: 'Suplente de Secretário', id: substituteSecretaryIdInput }
    ];

    const seenIds = new Map<string, string>();
    for (const item of idsInSlate) {
      if (seenIds.has(item.id)) {
        const c = councillors.find(cn => cn.id === item.id);
        const prevRole = seenIds.get(item.id);
        setSlateFormError(
          `Vedação Regimental: O vereador ${c?.parliamentaryName || ''} já está cadastrado nesta chapa como ${prevRole} e não pode ocupar outro cargo (${item.role}).`
        );
        return;
      }
      seenIds.set(item.id, item.role);
    }

    // Verificar inelegibilidade por AUSÊNCIA ou por RECONDUÇÃO AO MESMO CARGO
    for (const item of rolesToCheck) {
      const c = councillors.find(cn => cn.id === item.id);
      if (!c) continue;
      const isPresent = attendanceMap.get(c.id) === 'presente';
      const check = checkCouncillorEligibility(c, item.role, isPresent);

      if (!check.eligible) {
        setSlateFormError(`${c.parliamentaryName}: ${check.reason}`);
        return;
      }
    }

    const nextNumber = election.slates.length + 1;
    const newSlate: MesaSlate = {
      id: `chapa_${Date.now()}_${nextNumber}`,
      number: nextNumber,
      name: slateNameInput.trim(),
      presidentId: presidentIdInput,
      vicePresidentId: vicePresidentIdInput,
      secretaryId: secretaryIdInput,
      substituteSecretaryId: substituteSecretaryIdInput,
      registeredAt: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
    };

    setElection(prev => ({
      ...prev,
      slates: [...prev.slates, newSlate]
    }));

    // Reset formulário
    setSlateNameInput('');
    setPresidentIdInput('');
    setVicePresidentIdInput('');
    setSecretaryIdInput('');
    setSubstituteSecretaryIdInput('');
  };

  // Excluir Chapa
  const handleDeleteSlate = (slateId: string) => {
    setElection(prev => ({
      ...prev,
      slates: prev.slates.filter(s => s.id !== slateId),
      votes: prev.votes.filter(v => v.vote !== slateId)
    }));
  };

  // Registrar Voto Nominal de um Vereador presente
  const handleCastVote = (councillorId: string, councillorName: string, voteValue: string) => {
    setElection(prev => {
      const existingFiltered = prev.votes.filter(v => v.councillorId !== councillorId);
      return {
        ...prev,
        votes: [
          ...existingFiltered,
          {
            councillorId,
            councillorName,
            vote: voteValue,
            timestamp: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit', second: '2-digit' })
          }
        ]
      };
    });
  };

  // Proclamar Chapa Vencedora
  const handleProclaimWinner = (slateId: string) => {
    const winning = election.slates.find(s => s.id === slateId);
    if (!winning) return;

    const pres = councillors.find(c => c.id === winning.presidentId)?.parliamentaryName;
    const vice = councillors.find(c => c.id === winning.vicePresidentId)?.parliamentaryName;
    const sec = councillors.find(c => c.id === winning.secretaryId)?.parliamentaryName;
    const sup = councillors.find(c => c.id === winning.substituteSecretaryId)?.parliamentaryName;

    const proclamation = `O Senhor Presidente proclamou oficialmente ELEITA a CHAPA Nº ${winning.number} — "${winning.name}", ` +
      `composta pelos Vereadores: Presidente: ${pres}; Vice-Presidente: ${vice}; 1º Secretário: ${sec}; e Suplente de Secretário: ${sup}, ` +
      `para cumprir o mandato da Mesa Diretora da Câmara Municipal de Itapuranga durante o ${election.biennio || '2º Biênio'}.`;

    setElection(prev => ({
      ...prev,
      status: 'proclamada',
      winnerSlateId: slateId,
      proclamationText: proclamation,
      concludedAt: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
    }));

    if (onIntegrateWithAta) {
      onIntegrateWithAta(proclamation);
    }
  };

  // Reiniciar Processo Eleitoral
  const handleResetElection = () => {
    if (window.confirm('Deseja realmente reiniciar todo o procedimento de eleição da Mesa Diretora? Os registros de votos atuais serão cancelados.')) {
      setElection(prev => ({
        ...prev,
        status: 'presenca',
        votes: [],
        winnerSlateId: undefined,
        proclamationText: undefined
      }));
    }
  };

  // Obter texto explicativo de inelegibilidade de um vereador para select
  const getEligibilityBadgeForSelect = (councillor: Councillor, role: MesaSlateRole) => {
    // 1. Verificar se já está selecionado em outro cargo desta chapa
    const currentAssignments: { role: MesaSlateRole; id: string }[] = [
      { role: 'Presidente', id: presidentIdInput },
      { role: 'Vice-Presidente', id: vicePresidentIdInput },
      { role: 'Secretário', id: secretaryIdInput },
      { role: 'Suplente de Secretário', id: substituteSecretaryIdInput }
    ];

    const alreadyAssigned = currentAssignments.find(a => a.id === councillor.id && a.role !== role);
    if (alreadyAssigned) {
      return ` [JÁ DEFINIDO COMO ${alreadyAssigned.role.toUpperCase()}]`;
    }

    // 2. Verificar presença e vedação de recondução regimental
    const isPresent = attendanceMap.get(councillor.id) === 'presente';
    const check = checkCouncillorEligibility(councillor, role, isPresent);
    if (!check.eligible) {
      if (check.isAbsent) {
        return ' [AUSENTE NA SESSÃO - INAPTO]';
      }
      if (check.isReconductionForbidden) {
        return ' [RECONDUÇÃO VEDADA - ATUAL TITULAR]';
      }
      return ' [INAPTO]';
    }
    return '';
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* ========================================================= */}
      {/* CABEÇALHO INSTITUCIONAL & STATUS DA ELEIÇÃO               */}
      {/* ========================================================= */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-blue-950 rounded-2xl p-6 sm:p-8 text-white shadow-xl border border-slate-700">
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-3 py-1 bg-amber-500/20 text-amber-300 border border-amber-400/40 rounded-full text-xs font-black uppercase tracking-wider flex items-center gap-1.5">
                <Vote className="w-3.5 h-3.5 text-amber-400" />
                Regimento Interno da Câmara de Itapuranga
              </span>
              <span className="px-3 py-1 bg-blue-500/20 text-blue-300 border border-blue-400/30 rounded-full text-xs font-black uppercase tracking-wider">
                {election.biennio} • {election.legislatura}
              </span>
              <span className="px-3 py-1 bg-slate-700 text-slate-200 rounded-full text-xs font-mono font-bold">
                Sessão de {formatBrazilianDate(election.sessionDate)}
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
              Eleição da Mesa Diretora do Poder Legislativo
            </h1>
            <p className="text-sm sm:text-base text-slate-300 max-w-3xl leading-relaxed">
              Processo solene de renovação da Mesa Diretora com <strong>verificação prévia obrigatória de presença</strong> (vedando composição de chapas por ausentes), <strong>proibição de recondução para o mesmo cargo</strong>, chamada de votação nominal em ordem alfabética dos vereadores presentes e proclamação formal.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            {election.status === 'proclamada' && (
              <button
                type="button"
                onClick={() => exportMesaElectionPdf(election, councillors, chamberName)}
                className="px-5 py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs uppercase rounded-xl transition-all shadow-md flex items-center gap-2 cursor-pointer"
              >
                <Download className="w-4 h-4" />
                <span>Emitir Termo Oficial (PDF)</span>
              </button>
            )}

            <button
              type="button"
              onClick={handleResetElection}
              className="px-3.5 py-3 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-600 text-xs font-black uppercase rounded-xl transition-all flex items-center gap-1.5 cursor-pointer"
              title="Reiniciar procedimento da eleição"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Reiniciar</span>
            </button>
          </div>
        </div>

        {/* STEPPER DE ETAPAS REGIMENTAIS */}
        <div className="mt-8 pt-6 border-t border-slate-700/80 grid grid-cols-2 md:grid-cols-4 gap-3">
          {/* Passo 1 */}
          <button
            type="button"
            onClick={() => setElection(prev => ({ ...prev, status: 'presenca' }))}
            className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
              election.status === 'presenca'
                ? 'bg-blue-600/30 border-blue-400 text-white ring-2 ring-blue-500/40'
                : 'bg-slate-800/60 border-slate-700 text-slate-400 hover:text-slate-200'
            }`}
          >
            <div className="flex items-center justify-between text-xs font-black uppercase">
              <span>1. Presença & Quórum</span>
              <Users className="w-3.5 h-3.5 text-blue-400" />
            </div>
            <p className="text-[11px] mt-1 font-mono text-slate-300">
              {tally.totalPresent} de {tally.totalVoters} presentes ({tally.hasQuorum ? 'Quórum OK' : 'Sem Quórum'})
            </p>
          </button>

          {/* Passo 2 */}
          <button
            type="button"
            onClick={() => {
              if (!tally.hasQuorum) {
                alert(`Quórum insuficiente para a eleição da Mesa Diretora. Necessário no mínimo ${tally.quorumMinimum} vereadores presentes.`);
                return;
              }
              setElection(prev => ({ ...prev, status: 'chapas' }));
            }}
            className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
              election.status === 'chapas'
                ? 'bg-blue-600/30 border-blue-400 text-white ring-2 ring-blue-500/40'
                : 'bg-slate-800/60 border-slate-700 text-slate-400 hover:text-slate-200'
            }`}
          >
            <div className="flex items-center justify-between text-xs font-black uppercase">
              <span>2. Chapas Concorrentes</span>
              <Layers className="w-3.5 h-3.5 text-amber-400" />
            </div>
            <p className="text-[11px] mt-1 font-mono text-slate-300">
              {election.slates.length} {election.slates.length === 1 ? 'chapa registrada' : 'chapas registradas'}
            </p>
          </button>

          {/* Passo 3 */}
          <button
            type="button"
            onClick={() => {
              if (election.slates.length === 0) {
                alert('Cadastre ao menos uma chapa para iniciar a votação nominal.');
                return;
              }
              setElection(prev => ({ ...prev, status: 'votacao' }));
            }}
            className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
              election.status === 'votacao'
                ? 'bg-blue-600/30 border-blue-400 text-white ring-2 ring-blue-500/40'
                : 'bg-slate-800/60 border-slate-700 text-slate-400 hover:text-slate-200'
            }`}
          >
            <div className="flex items-center justify-between text-xs font-black uppercase">
              <span>3. Votação Nominal</span>
              <Vote className="w-3.5 h-3.5 text-purple-400" />
            </div>
            <p className="text-[11px] mt-1 font-mono text-slate-300">
              {election.votes.length} de {tally.totalPresent} votos colhidos
            </p>
          </button>

          {/* Passo 4 */}
          <button
            type="button"
            onClick={() => {
              if (election.votes.length === 0) {
                alert('Colha os votos nominais antes de acessar a proclamação.');
                return;
              }
              setElection(prev => ({ ...prev, status: 'proclamada' }));
            }}
            className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
              election.status === 'proclamada'
                ? 'bg-emerald-600/30 border-emerald-400 text-white ring-2 ring-emerald-500/40'
                : 'bg-slate-800/60 border-slate-700 text-slate-400 hover:text-slate-200'
            }`}
          >
            <div className="flex items-center justify-between text-xs font-black uppercase">
              <span>4. Proclamação & Ata</span>
              <Award className="w-3.5 h-3.5 text-emerald-400" />
            </div>
            <p className="text-[11px] mt-1 font-mono text-slate-300">
              {election.winnerSlateId ? 'Chapa Proclamada' : 'Aguardando apuração'}
            </p>
          </button>
        </div>
      </div>

      {/* ========================================================= */}
      {/* ETAPA 1: VERIFICAÇÃO PRÉVIA DE PRESENÇA E QUÓRUM           */}
      {/* ========================================================= */}
      {election.status === 'presenca' && (
        <section className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-black text-slate-900 uppercase tracking-tight flex items-center gap-2">
                  <Users className="w-5 h-5 text-blue-600" />
                  1. Conferência Prévia de Presença dos Vereadores
                </h2>
                <span className={`px-2.5 py-0.5 rounded text-xs font-black uppercase ${
                  tally.hasQuorum ? 'bg-emerald-100 text-emerald-800 border border-emerald-300' : 'bg-rose-100 text-rose-800 border border-rose-300'
                }`}>
                  {tally.hasQuorum ? 'Quórum de Instalação Atingido' : 'Sem Quórum Mínimo'}
                </span>
              </div>
              <p className="text-xs sm:text-sm text-slate-600 mt-1">
                Regra Regimental Estrita: <strong>Vereadores ausentes não podem compor chapas e não votam</strong>. Marque a presença dos parlamentares antes de homologar as chapas.
              </p>
            </div>

            <button
              type="button"
              onClick={handleMarkAllPresent}
              className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-300 font-bold text-xs uppercase rounded-xl transition-all cursor-pointer shrink-0"
            >
              Marcar Todos Presentes
            </button>
          </div>

          {/* Cards de Quórum */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block">Total de Parlamentares</span>
              <span className="text-2xl font-black text-slate-900 mt-1 block font-mono">{tally.totalVoters} Vereadores</span>
              <span className="text-[11px] text-slate-500 mt-0.5 block">Câmara Municipal de Itapuranga</span>
            </div>

            <div className={`p-4 rounded-xl border ${tally.hasQuorum ? 'bg-emerald-50 border-emerald-200 text-emerald-950' : 'bg-rose-50 border-rose-200 text-rose-950'}`}>
              <span className="text-xs font-bold uppercase tracking-wider block">Presentes Aptos</span>
              <span className="text-2xl font-black mt-1 block font-mono">
                {tally.totalPresent} Vereadores
              </span>
              <span className="text-[11px] mt-0.5 block font-bold">
                Mínimo regimental para eleição: {tally.quorumMinimum} membros (Maioria Absoluta)
              </span>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block">Ausentes Inaptos</span>
              <span className="text-2xl font-black text-rose-600 mt-1 block font-mono">{tally.totalAbsent} Vereadores</span>
              <span className="text-[11px] text-slate-500 mt-0.5 block">Impedidos de integrar chapas e de votar</span>
            </div>
          </div>

          {/* Lista de Vereadores com Toggle de Presença */}
          <div className="border border-slate-200 rounded-xl overflow-hidden shadow-xs">
            <table className="w-full text-left border-collapse text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-700 font-black uppercase tracking-wider">
                <tr>
                  <th className="py-3 px-4">Parlamentar</th>
                  <th className="py-3 px-4">Partido</th>
                  <th className="py-3 px-4">Cargo Atual na Mesa</th>
                  <th className="py-3 px-4">Status de Presença</th>
                  <th className="py-3 px-4 text-right">Ação Regimental</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-800">
                {councillors.map((c) => {
                  const isPresent = attendanceMap.get(c.id) === 'presente';
                  const currentMesaRole = getCurrentMesaRole(c);

                  return (
                    <tr key={c.id} className={isPresent ? 'hover:bg-slate-50/80' : 'bg-rose-50/30 hover:bg-rose-50/60'}>
                      <td className="py-3 px-4 font-extrabold text-slate-900">
                        {c.parliamentaryName}
                        <span className="block text-[11px] font-normal text-slate-500">{c.fullName}</span>
                      </td>
                      <td className="py-3 px-4 font-mono font-bold text-slate-700">{c.party}</td>
                      <td className="py-3 px-4">
                        {currentMesaRole && currentMesaRole !== 'Vereador' ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-amber-100 text-amber-900 border border-amber-300 font-bold text-[11px]">
                            <AlertCircle className="w-3 h-3 text-amber-700" />
                            {currentMesaRole} (Titular Atual)
                          </span>
                        ) : (
                          <span className="text-slate-500 font-medium">Sem cargo na Mesa Atual</span>
                        )}
                      </td>
                      <td className="py-3 px-4">
                        {isPresent ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-300 font-extrabold text-[11px]">
                            <UserCheck className="w-3.5 h-3.5 text-emerald-600" />
                            PRESENTE • Apto a Chapa & Voto
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-rose-100 text-rose-800 border border-rose-300 font-extrabold text-[11px]">
                            <UserX className="w-3.5 h-3.5 text-rose-600" />
                            AUSENTE • Inapto Regimental
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-right">
                        <button
                          type="button"
                          onClick={() => handleToggleAttendance(c.id, isPresent ? 'ausente' : 'presente')}
                          className={`px-3 py-1.5 rounded-lg font-black text-[11px] uppercase transition-all cursor-pointer ${
                            isPresent
                              ? 'bg-rose-100 hover:bg-rose-200 text-rose-800 border border-rose-300'
                              : 'bg-emerald-600 hover:bg-emerald-500 text-white'
                          }`}
                        >
                          {isPresent ? 'Marcar Ausente' : 'Confirmar Presença'}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Botão de Avanço com Verificação de Quórum */}
          <div className="pt-4 flex items-center justify-between border-t border-slate-100">
            <span className="text-xs text-slate-500">
              Passo 1 concluído quando o quórum mínimo de {tally.quorumMinimum} parlamentares presentes for verificado.
            </span>

            <button
              type="button"
              disabled={!tally.hasQuorum}
              onClick={() => setElection(prev => ({ ...prev, status: 'chapas' }))}
              className={`px-6 py-3 font-black text-xs uppercase rounded-xl transition-all shadow-md flex items-center gap-2 cursor-pointer ${
                tally.hasQuorum
                  ? 'bg-blue-600 hover:bg-blue-500 text-white'
                  : 'bg-slate-200 text-slate-400 cursor-not-allowed'
              }`}
            >
              <span>Avançar para Cadastro de Chapas</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </section>
      )}

      {/* ========================================================= */}
      {/* ETAPA 2: CADASTRO E HOMOLOGAÇÃO DE CHAPAS                 */}
      {/* ========================================================= */}
      {election.status === 'chapas' && (
        <section className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-8">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
            <div>
              <h2 className="text-lg font-black text-slate-900 uppercase tracking-tight flex items-center gap-2">
                <Layers className="w-5 h-5 text-amber-600" />
                2. Cadastro e Homologação de Chapas Concorrentes
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 mt-1">
                Conforme o Regimento Interno, a chapa deve conter <strong>Presidente, Vice-Presidente, Secretário e Suplente de Secretário</strong>. É <strong>vedada a recondução para o mesmo cargo</strong> da atual Mesa Diretora e <strong>proibida a inclusão de vereadores ausentes</strong>.
              </p>
            </div>

            <span className="px-3 py-1 bg-amber-50 text-amber-800 border border-amber-300 rounded-lg text-xs font-black uppercase">
              {election.slates.length} {election.slates.length === 1 ? 'Chapa Homologada' : 'Chapas Homologadas'}
            </span>
          </div>

          {/* Banner de Regras Regimentais Ativas */}
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            <div className="flex items-start gap-2.5">
              <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <div>
                <strong className="text-slate-900 block font-bold">Presença Obrigatória:</strong>
                <p className="text-slate-600">
                  Apenas os {tally.totalPresent} vereadores com presença ativa podem compor chapas.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-2.5">
              <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <div>
                <strong className="text-slate-900 block font-bold">Vedação à Recondução:</strong>
                <p className="text-slate-600">
                  Titulares da Mesa Atual não podem concorrer ao mesmo cargo já ocupado.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-2.5">
              <UserX className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
              <div>
                <strong className="text-slate-900 block font-bold">Cargo Único na Chapa:</strong>
                <p className="text-slate-600">
                  O mesmo vereador não pode ser inserido em mais de um cargo dentro da mesma chapa.
                </p>
              </div>
            </div>
          </div>

          {/* Formulário de Registro de Chapa */}
          <form onSubmit={handleAddSlate} className="bg-slate-50/70 border border-slate-200 rounded-2xl p-6 space-y-5">
            <h3 className="text-sm font-black text-slate-900 uppercase tracking-wider flex items-center gap-2">
              <Plus className="w-4 h-4 text-blue-600" />
              Registrar Nova Chapa Concorrente
            </h3>

            {slateFormError && (
              <div className="p-3.5 bg-rose-50 border border-rose-300 rounded-xl text-rose-800 text-xs font-bold flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                <span>{slateFormError}</span>
              </div>
            )}

            <div>
              <label className="block text-xs font-black uppercase text-slate-700 mb-1.5">
                Nome da Chapa (Ex: Chapa 1 — "União por Itapuranga")
              </label>
              <input
                type="text"
                value={slateNameInput}
                onChange={(e) => setSlateNameInput(e.target.value)}
                placeholder="Ex: Chapa 1 - Renovação & Compromisso"
                className="w-full px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-900 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* 1. Presidente */}
              <div>
                <label className="block text-xs font-black uppercase text-slate-700 mb-1">
                  1. Presidente da Chapa
                </label>
                <select
                  value={presidentIdInput}
                  onChange={(e) => setPresidentIdInput(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-900 text-xs font-bold focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Selecione o Presidente...</option>
                  {councillors.map(c => {
                    const isPresent = attendanceMap.get(c.id) === 'presente';
                    const check = checkCouncillorEligibility(c, 'Presidente', isPresent);
                    const isAssignedElse = [vicePresidentIdInput, secretaryIdInput, substituteSecretaryIdInput].includes(c.id);
                    const isDisabled = !check.eligible || isAssignedElse;

                    return (
                      <option 
                        key={c.id} 
                        value={c.id} 
                        disabled={isDisabled}
                        className={isDisabled ? 'text-slate-400 bg-slate-100' : 'text-slate-900 font-bold'}
                      >
                        {c.parliamentaryName} ({c.party}){getEligibilityBadgeForSelect(c, 'Presidente')}
                      </option>
                    );
                  })}
                </select>
              </div>

              {/* 2. Vice-Presidente */}
              <div>
                <label className="block text-xs font-black uppercase text-slate-700 mb-1">
                  2. Vice-Presidente da Chapa
                </label>
                <select
                  value={vicePresidentIdInput}
                  onChange={(e) => setVicePresidentIdInput(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-900 text-xs font-bold focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Selecione o Vice-Presidente...</option>
                  {councillors.map(c => {
                    const isPresent = attendanceMap.get(c.id) === 'presente';
                    const check = checkCouncillorEligibility(c, 'Vice-Presidente', isPresent);
                    const isAssignedElse = [presidentIdInput, secretaryIdInput, substituteSecretaryIdInput].includes(c.id);
                    const isDisabled = !check.eligible || isAssignedElse;

                    return (
                      <option 
                        key={c.id} 
                        value={c.id} 
                        disabled={isDisabled}
                        className={isDisabled ? 'text-slate-400 bg-slate-100' : 'text-slate-900 font-bold'}
                      >
                        {c.parliamentaryName} ({c.party}){getEligibilityBadgeForSelect(c, 'Vice-Presidente')}
                      </option>
                    );
                  })}
                </select>
              </div>

              {/* 3. Secretário */}
              <div>
                <label className="block text-xs font-black uppercase text-slate-700 mb-1">
                  3. Secretário (1º Secretário)
                </label>
                <select
                  value={secretaryIdInput}
                  onChange={(e) => setSecretaryIdInput(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-900 text-xs font-bold focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Selecione o Secretário...</option>
                  {councillors.map(c => {
                    const isPresent = attendanceMap.get(c.id) === 'presente';
                    const check = checkCouncillorEligibility(c, 'Secretário', isPresent);
                    const isAssignedElse = [presidentIdInput, vicePresidentIdInput, substituteSecretaryIdInput].includes(c.id);
                    const isDisabled = !check.eligible || isAssignedElse;

                    return (
                      <option 
                        key={c.id} 
                        value={c.id} 
                        disabled={isDisabled}
                        className={isDisabled ? 'text-slate-400 bg-slate-100' : 'text-slate-900 font-bold'}
                      >
                        {c.parliamentaryName} ({c.party}){getEligibilityBadgeForSelect(c, 'Secretário')}
                      </option>
                    );
                  })}
                </select>
              </div>

              {/* 4. Suplente de Secretário */}
              <div>
                <label className="block text-xs font-black uppercase text-slate-700 mb-1">
                  4. Suplente de Secretário
                </label>
                <select
                  value={substituteSecretaryIdInput}
                  onChange={(e) => setSubstituteSecretaryIdInput(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-900 text-xs font-bold focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Selecione o Suplente de Secretário...</option>
                  {councillors.map(c => {
                    const isPresent = attendanceMap.get(c.id) === 'presente';
                    const check = checkCouncillorEligibility(c, 'Suplente de Secretário', isPresent);
                    const isAssignedElse = [presidentIdInput, vicePresidentIdInput, secretaryIdInput].includes(c.id);
                    const isDisabled = !check.eligible || isAssignedElse;

                    return (
                      <option 
                        key={c.id} 
                        value={c.id} 
                        disabled={isDisabled}
                        className={isDisabled ? 'text-slate-400 bg-slate-100' : 'text-slate-900 font-bold'}
                      >
                        {c.parliamentaryName} ({c.party}){getEligibilityBadgeForSelect(c, 'Suplente de Secretário')}
                      </option>
                    );
                  })}
                </select>
              </div>
            </div>

            <div className="pt-2 flex justify-end">
              <button
                type="submit"
                className="px-6 py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-black text-xs uppercase rounded-xl transition-all shadow-md flex items-center gap-2 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Homologar e Inserir Chapa</span>
              </button>
            </div>
          </form>

          {/* Listagem de Chapas Homologadas */}
          <div className="space-y-4">
            <h3 className="text-sm font-black text-slate-900 uppercase tracking-wider">
              Chapas Homologadas para Votação ({election.slates.length})
            </h3>

            {election.slates.length === 0 ? (
              <div className="p-8 text-center bg-slate-50 rounded-2xl border border-dashed border-slate-300 text-slate-500">
                <Layers className="w-10 h-10 mx-auto text-slate-400 mb-2" />
                <p className="text-sm font-bold">Nenhuma chapa homologada até o momento.</p>
                <p className="text-xs text-slate-400 mt-0.5">Cadastre a primeira chapa acima para prosseguir para a votação nominal.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {election.slates.map((slate) => {
                  const pres = councillors.find(c => c.id === slate.presidentId)?.parliamentaryName;
                  const vice = councillors.find(c => c.id === slate.vicePresidentId)?.parliamentaryName;
                  const sec = councillors.find(c => c.id === slate.secretaryId)?.parliamentaryName;
                  const sup = councillors.find(c => c.id === slate.substituteSecretaryId)?.parliamentaryName;

                  return (
                    <div key={slate.id} className="p-5 rounded-2xl border border-slate-200 bg-white shadow-xs space-y-4">
                      <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                        <div className="flex items-center gap-2.5">
                          <span className="w-8 h-8 rounded-xl bg-blue-600 text-white font-black text-sm flex items-center justify-center">
                            {slate.number}
                          </span>
                          <div>
                            <h4 className="font-black text-sm text-slate-900 uppercase">{slate.name}</h4>
                            <span className="text-[10px] text-slate-500 font-mono">Registrada às {slate.registeredAt}</span>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleDeleteSlate(slate.id)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                          title="Excluir chapa"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                      <div className="grid grid-cols-2 gap-2 text-xs">
                        <div className="p-2.5 bg-slate-50 rounded-xl">
                          <span className="text-[10px] uppercase font-bold text-slate-500 block">Presidente</span>
                          <span className="font-black text-slate-900">{pres}</span>
                        </div>
                        <div className="p-2.5 bg-slate-50 rounded-xl">
                          <span className="text-[10px] uppercase font-bold text-slate-500 block">Vice-Presidente</span>
                          <span className="font-black text-slate-900">{vice}</span>
                        </div>
                        <div className="p-2.5 bg-slate-50 rounded-xl">
                          <span className="text-[10px] uppercase font-bold text-slate-500 block">Secretário</span>
                          <span className="font-black text-slate-900">{sec}</span>
                        </div>
                        <div className="p-2.5 bg-slate-50 rounded-xl">
                          <span className="text-[10px] uppercase font-bold text-slate-500 block">Suplente Secretário</span>
                          <span className="font-black text-slate-900">{sup}</span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Navegação */}
          <div className="pt-4 flex items-center justify-between border-t border-slate-100">
            <button
              type="button"
              onClick={() => setElection(prev => ({ ...prev, status: 'presenca' }))}
              className="px-4 py-2 text-slate-600 hover:text-slate-900 text-xs font-bold cursor-pointer"
            >
              ← Voltar para Presença & Quórum
            </button>

            <button
              type="button"
              disabled={election.slates.length === 0}
              onClick={() => setElection(prev => ({ ...prev, status: 'votacao' }))}
              className={`px-6 py-3 font-black text-xs uppercase rounded-xl transition-all shadow-md flex items-center gap-2 cursor-pointer ${
                election.slates.length > 0
                  ? 'bg-blue-600 hover:bg-blue-500 text-white'
                  : 'bg-slate-200 text-slate-400 cursor-not-allowed'
              }`}
            >
              <span>Iniciar Votação Nominal Aberta</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </section>
      )}

      {/* ========================================================= */}
      {/* ETAPA 3: VOTAÇÃO ABERTA NOMINAL EM ORDEM ALFABÉTICA       */}
      {/* ========================================================= */}
      {election.status === 'votacao' && (
        <section className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-8">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
            <div>
              <h2 className="text-lg font-black text-slate-900 uppercase tracking-tight flex items-center gap-2">
                <Vote className="w-5 h-5 text-purple-600" />
                3. Votação Aberta Nominal (Chamada em Ordem Alfabética por Nome Próprio)
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 mt-1">
                Conforme deliberação regimental de Itapuranga: chamada nominal aberta estritamente em <strong>ordem alfabética (A-Z) pelo nome próprio</strong> de todos os vereadores presentes.
              </p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <span className="px-3 py-1 rounded-full bg-purple-100 text-purple-900 font-black text-xs font-mono">
                {election.votes.length} de {tally.totalPresent} Votos Registrados
              </span>
            </div>
          </div>

          {/* Placar em Tempo Real */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {election.slates.map((s) => {
              const voteItem = tally.slateVotes.find(sv => sv.slateId === s.id);
              const count = voteItem ? voteItem.count : 0;
              const pct = voteItem ? voteItem.percentage : 0;

              return (
                <div key={s.id} className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-center">
                  <span className="text-[11px] font-black uppercase text-slate-600 block truncate">
                    Chapa {s.number} ({s.name})
                  </span>
                  <span className="text-3xl font-black text-blue-700 font-mono block mt-1">{count}</span>
                  <span className="text-[10px] font-bold text-slate-500 font-mono">{pct}% dos votos válidos</span>
                </div>
              );
            })}

            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-center">
              <span className="text-[11px] font-black uppercase text-slate-600 block">Votos em Branco</span>
              <span className="text-3xl font-black text-slate-700 font-mono block mt-1">{tally.blankVotes}</span>
              <span className="text-[10px] font-bold text-slate-500 font-mono">Branco</span>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-center">
              <span className="text-[11px] font-black uppercase text-slate-600 block">Abstenções</span>
              <span className="text-3xl font-black text-amber-600 font-mono block mt-1">{tally.abstentions}</span>
              <span className="text-[10px] font-bold text-slate-500 font-mono">Abstenção</span>
            </div>
          </div>

          {/* Mesa de Chamada Nominal por Ordem Alfabética */}
          <div className="space-y-3">
            <h3 className="text-xs font-black uppercase text-slate-700 tracking-wider">
              Chamada Individual dos Parlamentares Presentes (Ordem Alfabética por Nome Próprio A-Z)
            </h3>

            <div className="space-y-2.5">
              {presentCouncillorsSorted.map((c, index) => {
                const existingVote = election.votes.find(v => v.councillorId === c.id);

                return (
                  <div
                    key={c.id}
                    className={`p-4 rounded-xl border flex flex-col md:flex-row items-start md:items-center justify-between gap-4 transition-all ${
                      existingVote 
                        ? 'bg-slate-50/70 border-slate-200' 
                        : 'bg-white border-blue-300 ring-1 ring-blue-400/20 shadow-xs'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span className="w-7 h-7 rounded-lg bg-slate-200 text-slate-800 font-black text-xs flex items-center justify-center font-mono">
                        {index + 1}º
                      </span>
                      <div>
                        <h4 className="font-black text-sm text-slate-900">{c.fullName || c.parliamentaryName}</h4>
                        <span className="text-[11px] text-slate-500 font-mono font-medium">
                          {c.parliamentaryName} • {c.party} {c.role !== 'Vereador' ? `• ${c.role}` : ''}
                        </span>
                      </div>
                    </div>

                    {/* Botões de Votação Nominal Aberta */}
                    <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
                      {election.slates.map(s => {
                        const isSelected = existingVote?.vote === s.id;
                        return (
                          <button
                            key={s.id}
                            type="button"
                            onClick={() => handleCastVote(c.id, c.parliamentaryName, s.id)}
                            className={`px-3 py-2 rounded-xl text-xs font-black uppercase transition-all cursor-pointer ${
                              isSelected
                                ? 'bg-blue-600 text-white shadow-sm ring-2 ring-blue-400/40'
                                : 'bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-200'
                            }`}
                          >
                            Chapa {s.number}
                          </button>
                        );
                      })}

                      <button
                        type="button"
                        onClick={() => handleCastVote(c.id, c.parliamentaryName, 'branco')}
                        className={`px-3 py-2 rounded-xl text-xs font-black uppercase transition-all cursor-pointer ${
                          existingVote?.vote === 'branco'
                            ? 'bg-slate-700 text-white shadow-sm ring-2 ring-slate-500'
                            : 'bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200'
                        }`}
                      >
                        Branco
                      </button>

                      <button
                        type="button"
                        onClick={() => handleCastVote(c.id, c.parliamentaryName, 'abstencao')}
                        className={`px-3 py-2 rounded-xl text-xs font-black uppercase transition-all cursor-pointer ${
                          existingVote?.vote === 'abstencao'
                            ? 'bg-amber-600 text-white shadow-sm ring-2 ring-amber-400'
                            : 'bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200'
                        }`}
                      >
                        Abstenção
                      </button>

                      {existingVote && (
                        <span className="text-[10px] text-emerald-700 font-black flex items-center gap-1 ml-1">
                          <Check className="w-3 h-3 text-emerald-600" />
                          Registrado ({existingVote.timestamp})
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Parlamentares Ausentes (Apenas informativo) */}
          {absentCouncillors.length > 0 && (
            <div className="p-4 rounded-xl bg-rose-50/50 border border-rose-200 space-y-2">
              <span className="text-xs font-black text-rose-900 uppercase flex items-center gap-1.5">
                <UserX className="w-4 h-4 text-rose-600" />
                Parlamentares Ausentes na Sessão ({absentCouncillors.length}) — Impedidos de Votar
              </span>
              <p className="text-xs text-rose-800">
                {absentCouncillors.map(a => `${a.parliamentaryName} (${a.party})`).join(' • ')}
              </p>
            </div>
          )}

          {/* Conclusão e Apuração */}
          <div className="pt-4 flex items-center justify-between border-t border-slate-100">
            <button
              type="button"
              onClick={() => setElection(prev => ({ ...prev, status: 'chapas' }))}
              className="px-4 py-2 text-slate-600 hover:text-slate-900 text-xs font-bold cursor-pointer"
            >
              ← Voltar para Chapas
            </button>

            <button
              type="button"
              onClick={() => setElection(prev => ({ ...prev, status: 'proclamada' }))}
              className="px-6 py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs uppercase rounded-xl transition-all shadow-md flex items-center gap-2 cursor-pointer"
            >
              <span>Apurar Votação e Proclamar Resultado</span>
              <Award className="w-4 h-4" />
            </button>
          </div>
        </section>
      )}

      {/* ========================================================= */}
      {/* ETAPA 4: PROCLAMAÇÃO DO RESULTADO, TERMO PDF E ATA         */}
      {/* ========================================================= */}
      {election.status === 'proclamada' && (
        <section className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-8">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
            <div>
              <h2 className="text-lg font-black text-slate-900 uppercase tracking-tight flex items-center gap-2">
                <Award className="w-5 h-5 text-emerald-600" />
                4. Apuração Oficial e Proclamação da Mesa Diretora Eleita
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 mt-1">
                Resultado apurado nos termos regimentais da Câmara Municipal de Itapuranga com emissão do Termo Oficial e integração com a Ata.
              </p>
            </div>

            <button
              type="button"
              onClick={() => exportMesaElectionPdf(election, councillors, chamberName)}
              className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs uppercase rounded-xl transition-all shadow-md flex items-center gap-2 cursor-pointer shrink-0"
            >
              <Download className="w-4 h-4" />
              <span>Exportar PDF Oficial</span>
            </button>
          </div>

          {/* Banner de Proclamação da Chapa Vencedora */}
          {(() => {
            const winner = election.slates.find(s => s.id === (election.winnerSlateId || tally.leadingSlateId));

            if (!winner) {
              return (
                <div className="p-6 rounded-2xl bg-amber-50 border border-amber-300 text-amber-900 space-y-2">
                  <h3 className="font-black text-base uppercase flex items-center gap-2">
                    <AlertTriangle className="w-5 h-5 text-amber-600" />
                    Votação Inconclusiva ou Empate
                  </h3>
                  <p className="text-xs leading-relaxed">
                    Nenhuma chapa obteve maioria isolada ou os votos ainda não foram registrados. Registre os votos nominais ou selecione manualmente a chapa a proclamar.
                  </p>
                  <div className="flex flex-wrap gap-2 pt-2">
                    {election.slates.map(s => (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => handleProclaimWinner(s.id)}
                        className="px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs rounded-lg cursor-pointer"
                      >
                        Proclamar Chapa {s.number}
                      </button>
                    ))}
                  </div>
                </div>
              );
            }

            const pres = councillors.find(c => c.id === winner.presidentId)?.parliamentaryName;
            const vice = councillors.find(c => c.id === winner.vicePresidentId)?.parliamentaryName;
            const sec = councillors.find(c => c.id === winner.secretaryId)?.parliamentaryName;
            const sup = councillors.find(c => c.id === winner.substituteSecretaryId)?.parliamentaryName;

            return (
              <div className="p-6 sm:p-8 rounded-2xl bg-gradient-to-br from-emerald-50 via-teal-50 to-white border border-emerald-300 shadow-md space-y-6">
                <div className="flex items-center justify-between">
                  <span className="px-3 py-1 bg-emerald-600 text-white text-xs font-black uppercase rounded-full tracking-wider flex items-center gap-1.5 shadow-xs">
                    <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                    CHAPA ELEITA E PROCLAMADA
                  </span>
                  <span className="text-xs font-mono font-bold text-emerald-800">
                    Mandato do {election.biennio || '2º Biênio'}
                  </span>
                </div>

                <div>
                  <h3 className="text-2xl font-black text-emerald-950 uppercase">
                    CHAPA Nº {winner.number} — "{winner.name}"
                  </h3>
                  <p className="text-sm text-emerald-800 mt-1 font-medium">
                    Proclamada pelo Presidente do Plenário com base na votação nominal aberta dos vereadores presentes.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="p-4 bg-white/90 rounded-xl border border-emerald-200 shadow-xs">
                    <span className="text-[10px] font-black uppercase text-emerald-700 block">Presidente</span>
                    <span className="text-base font-black text-slate-900 mt-1 block">{pres}</span>
                  </div>

                  <div className="p-4 bg-white/90 rounded-xl border border-emerald-200 shadow-xs">
                    <span className="text-[10px] font-black uppercase text-emerald-700 block">Vice-Presidente</span>
                    <span className="text-base font-black text-slate-900 mt-1 block">{vice}</span>
                  </div>

                  <div className="p-4 bg-white/90 rounded-xl border border-emerald-200 shadow-xs">
                    <span className="text-[10px] font-black uppercase text-emerald-700 block">1º Secretário</span>
                    <span className="text-base font-black text-slate-900 mt-1 block">{sec}</span>
                  </div>

                  <div className="p-4 bg-white/90 rounded-xl border border-emerald-200 shadow-xs">
                    <span className="text-[10px] font-black uppercase text-emerald-700 block">Suplente de Secretário</span>
                    <span className="text-base font-black text-slate-900 mt-1 block">{sup}</span>
                  </div>
                </div>

                <div className="p-4 bg-white rounded-xl border border-emerald-200 text-xs text-slate-700 leading-relaxed font-serif italic">
                  "{election.proclamationText || `Proclama-se eleita a Chapa ${winner.number} para condução dos trabalhos legislativos no respectivo biênio.`}"
                </div>
              </div>
            );
          })()}

          {/* Resumo da Votação Nominal */}
          <div className="space-y-4">
            <h3 className="text-sm font-black text-slate-900 uppercase tracking-wider">
              Quadro de Votação Nominal Aberta
            </h3>

            <div className="border border-slate-200 rounded-xl overflow-hidden">
              <table className="w-full text-left text-xs border-collapse">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-700 font-black uppercase">
                  <tr>
                    <th className="py-2.5 px-4">Vereador</th>
                    <th className="py-2.5 px-4">Partido</th>
                    <th className="py-2.5 px-4">Voto Nominal</th>
                    <th className="py-2.5 px-4 text-right">Horário</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-800">
                  {presentCouncillorsSorted.map((c) => {
                    const v = election.votes.find(vt => vt.councillorId === c.id);
                    let voteLabel = 'Pendente';
                    if (v?.vote === 'branco') voteLabel = 'Voto em Branco';
                    else if (v?.vote === 'abstencao') voteLabel = 'Abstenção';
                    else if (v?.vote) {
                      const st = election.slates.find(s => s.id === v.vote);
                      voteLabel = st ? `Chapa ${st.number} (${st.name})` : 'Chapa';
                    }

                    return (
                      <tr key={c.id}>
                        <td className="py-2.5 px-4 font-extrabold text-slate-900">
                          {c.fullName || c.parliamentaryName}
                          <span className="block text-[11px] font-normal text-slate-500 font-mono">
                            {c.parliamentaryName}
                          </span>
                        </td>
                        <td className="py-2.5 px-4 font-mono">{c.party}</td>
                        <td className="py-2.5 px-4 font-black text-blue-700">{voteLabel}</td>
                        <td className="py-2.5 px-4 text-right font-mono text-slate-500">{v?.timestamp || '—'}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Ações Finais */}
          <div className="pt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setElection(prev => ({ ...prev, status: 'votacao' }))}
              className="px-4 py-2 text-slate-600 hover:text-slate-900 text-xs font-bold cursor-pointer"
            >
              ← Revisar Votação
            </button>

            <div className="flex flex-wrap items-center gap-3">
              {onNavigateToPlenary && (
                <button
                  type="button"
                  onClick={onNavigateToPlenary}
                  className="px-5 py-2.5 bg-blue-700 hover:bg-blue-600 text-white font-black text-xs uppercase rounded-xl transition-all cursor-pointer shadow-sm"
                >
                  Voltar à Sessão Plenária
                </button>
              )}

              <button
                type="button"
                onClick={() => exportMesaElectionPdf(election, councillors, chamberName)}
                className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs uppercase rounded-xl transition-all shadow-md flex items-center gap-2 cursor-pointer"
              >
                <Download className="w-4 h-4" />
                <span>Baixar Termo em PDF</span>
              </button>
            </div>
          </div>
        </section>
      )}
    </div>
  );
};
