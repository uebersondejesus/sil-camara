import React, { useState } from 'react';
import { 
  Scale, 
  Users, 
  FileText, 
  CheckCircle2, 
  Clock, 
  AlertTriangle, 
  Plus, 
  Edit, 
  UserCheck, 
  Send, 
  Printer, 
  ChevronRight, 
  Building2, 
  Search, 
  Filter, 
  Sparkles, 
  FileCode, 
  X, 
  BookOpen, 
  ArrowRight,
  Vote,
  Calendar,
  Layers,
  ShieldCheck,
  Check
} from 'lucide-react';
import { Councillor, LegislativeProcess, StandingCommittee, CommitteeMember, CommissionOpinion, ProcessTramitacao } from '../types';
import { ItapurangaLogo } from './ItapurangaLogo';
import { formatProcessNumberDisplay } from '../utils/legislativeNumbering';

interface StandingCommissionsManagerProps {
  councillors: Councillor[];
  processes: LegislativeProcess[];
  chamberName: string;
  onUpdateProcess: (processId: string, updatedFields: Partial<LegislativeProcess>) => void;
  onNavigate: (tab: any) => void;
}

// Initial Standing Committees of Câmara Municipal de Itapuranga - GO
const DEFAULT_COMMITTEES: StandingCommittee[] = [
  {
    id: 'ccjr',
    name: 'Comissão de Constituição, Justiça e Redação',
    acronym: 'CCJR',
    description: 'Análise dos aspectos constitucional, legal, jurídico, regimental e de técnica legislativa de todas as proposições.',
    meetingSchedule: 'Segundas-feiras, 14:00h - Sala das Comissões',
    members: [
      { councillorId: 'c5', councillorName: 'Vereador Caio Andrade', role: 'presidente', party: 'SOLIDARIEDADE' },
      { councillorId: 'c8', councillorName: 'Vereador Rafael Torinha', role: 'relator', party: 'MDB' },
      { councillorId: 'c7', councillorName: 'Vereador Cesinha', role: 'membro', party: 'PT' },
      { councillorId: 'c6', councillorName: 'Vereador Carlos Badeco', role: 'suplente', party: 'SOLIDARIEDADE' }
    ]
  },
  {
    id: 'cfof',
    name: 'Comissão de Finanças, Orçamento e Fiscalização Financeira',
    acronym: 'CFOF',
    description: 'Exame da matéria orçamentária (PPA, LDO, LOA), prestação de contas, aspectos financeiros e patrimônio público.',
    meetingSchedule: 'Terças-feiras, 09:00h - Sala das Comissões',
    members: [
      { councillorId: 'c1', councillorName: 'Vereador Rezende', role: 'presidente', party: 'PL' },
      { councillorId: 'c10', councillorName: 'Vereador Airton Pires da Saúde', role: 'relator', party: 'PP' },
      { councillorId: 'c11', councillorName: 'Vereadora Juliana Moreira', role: 'membro', party: 'MDB' },
      { councillorId: 'c6', councillorName: 'Vereador Carlos Badeco', role: 'suplente', party: 'SOLIDARIEDADE' }
    ]
  },
  {
    id: 'cosp',
    name: 'Comissão de Obras, Serviços Públicos e Atividades Privadas',
    acronym: 'COSP',
    description: 'Acompanhamento e emissão de pareceres sobre plano diretor, obras públicas, transporte, uso do solo e serviços.',
    meetingSchedule: 'Terças-feiras, 14:00h - Sala das Comissões',
    members: [
      { councillorId: 'c6', councillorName: 'Vereador Carlos Badeco', role: 'presidente', party: 'SOLIDARIEDADE' },
      { councillorId: 'c5', councillorName: 'Vereador Caio Andrade', role: 'relator', party: 'SOLIDARIEDADE' },
      { councillorId: 'c7', councillorName: 'Vereador Cesinha', role: 'membro', party: 'PT' }
    ]
  },
  {
    id: 'cecd',
    name: 'Comissão de Educação, Cultura, Desporto, Saúde e Assistência Social',
    acronym: 'CECD',
    description: 'Pareceres sobre sistema municipal de ensino, patrimônio cultural, saúde pública, esportes e assistência social.',
    meetingSchedule: 'Quartas-feiras, 10:00h - Sala das Comissões',
    members: [
      { councillorId: 'c11', councillorName: 'Vereadora Juliana Moreira', role: 'presidente', party: 'MDB' },
      { councillorId: 'c10', councillorName: 'Vereador Airton Pires da Saúde', role: 'relator', party: 'PP' },
      { councillorId: 'c8', councillorName: 'Vereador Rafael Torinha', role: 'membro', party: 'MDB' }
    ]
  },
  {
    id: 'cma',
    name: 'Comissão de Meio Ambiente e Proteção ao Consumidor',
    acronym: 'CMA',
    description: 'Exame de matérias ligadas à preservação ambiental, sustentabilidade, saneamento básico e defesa do consumidor.',
    meetingSchedule: 'Quartas-feiras, 15:00h - Sala das Comissões',
    members: [
      { councillorId: 'c7', councillorName: 'Vereador Cesinha', role: 'presidente', party: 'PT' },
      { councillorId: 'c8', councillorName: 'Vereador Rafael Torinha', role: 'relator', party: 'MDB' },
      { councillorId: 'c1', councillorName: 'Vereador Rezende', role: 'membro', party: 'PL' }
    ]
  }
];

export const StandingCommissionsManager: React.FC<StandingCommissionsManagerProps> = ({
  councillors,
  processes,
  chamberName,
  onUpdateProcess,
  onNavigate
}) => {
  // Main state
  const [committees, setCommittees] = useState<StandingCommittee[]>(DEFAULT_COMMITTEES);
  const [selectedCommitteeId, setSelectedCommitteeId] = useState<string>('ccjr');
  const [activeTab, setActiveTab] = useState<'committees' | 'processes' | 'opinions' | 'meetings'>('processes');

  // Search & filter for processes under analysis
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'todos' | 'em_comissao' | 'pronto_para_pauta'>('em_comissao');

  // Selected Process for Opinion Emission
  const [opinionProcessId, setOpinionProcessId] = useState<string | null>(null);
  const [opinionType, setOpinionType] = useState<'favoravel' | 'favoravel_com_emendas' | 'contrario' | 'pela_inconstitucionalidade'>('favoravel');
  const [opinionRapporteur, setOpinionRapporteur] = useState('');
  const [opinionSummary, setOpinionSummary] = useState('');
  const [opinionJustification, setOpinionJustification] = useState('');
  const [opinionConclusion, setOpinionConclusion] = useState('');

  // Committee Voting state
  const [memberVotes, setMemberVotes] = useState<Record<string, 'favoravel' | 'contrario' | 'abstencao'>>({});

  // Modal State for Viewing Official Document
  const [viewingOpinion, setViewingOpinion] = useState<CommissionOpinion | null>(null);
  const [isEditMembersModalOpen, setIsEditMembersModalOpen] = useState(false);
  const [editingCommittee, setEditingCommittee] = useState<StandingCommittee | null>(null);

  // Selected Committee Object
  const currentCommittee = committees.find(c => c.id === selectedCommitteeId) || committees[0];

  // Processes in committee
  const committeeProcesses = processes.filter(p => {
    const matchesCommittee = !selectedCommitteeId || p.commission?.toLowerCase().includes(currentCommittee.acronym.toLowerCase()) || p.commission?.toLowerCase().includes(currentCommittee.name.toLowerCase()) || p.status === 'em_comissao';
    const matchesSearch = p.processNumber.toLowerCase().includes(searchTerm.toLowerCase()) || p.summary.toLowerCase().includes(searchTerm.toLowerCase()) || p.author.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'todos' ? true : p.status === statusFilter;
    return matchesCommittee && matchesSearch && matchesStatus;
  });

  // Saved opinions list mock state
  const [opinions, setOpinions] = useState<CommissionOpinion[]>([
    {
      id: 'op-1',
      commissionId: 'ccjr',
      commissionName: 'Comissão de Constituição, Justiça e Redação',
      processId: 'p-1',
      processNumber: 'PL-020/2026',
      propositionTitle: 'Projeto de Lei nº 020/2026',
      rapporteurName: 'Vereador Givanildo de Souza',
      opinionType: 'favoravel',
      summary: 'Análise de Constitucionalidade e Legalidade sobre o Programa de Incentivo à Inovação e Tecnologia Municipal.',
      justification: 'A matéria atende aos preceitos da Lei Orgânica Municipal e à Constituição Federal, não padecendo de vícios de iniciativa nem de inconstitucionalidade material ou formal.',
      conclusionText: 'Ante o exposto, esta Comissão exara PARECER FAVORÁVEL à aprovação do Projeto de Lei nº 020/2026.',
      votes: [
        { councillorName: 'Alexandre Neto', vote: 'favoravel' },
        { councillorName: 'Givanildo de Souza', vote: 'favoravel' },
        { councillorName: 'Lúcio do Som', vote: 'favoravel' }
      ],
      date: '2026-08-05',
      status: 'aprovado'
    }
  ]);

  // Handle Rapporter assignment
  const handleAssignRapporteur = (processId: string, rapporteurName: string) => {
    onUpdateProcess(processId, {
      rapporteur: rapporteurName,
      tramitacoes: [
        ...(processes.find(p => p.id === processId)?.tramitacoes || []),
        {
          id: `t-${Date.now()}`,
          date: new Date().toLocaleDateString('pt-BR'),
          time: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
          origin: currentCommittee.acronym,
          destination: 'Relatoria',
          action: `Designação do Relator: ${rapporteurName}`,
          responsible: currentCommittee.members.find(m => m.role === 'presidente')?.councillorName || 'Presidente da Comissão'
        }
      ]
    });
  };

  // Open Opinion Creator
  const handleStartOpinion = (proc: LegislativeProcess) => {
    setOpinionProcessId(proc.id);
    setOpinionRapporteur(proc.rapporteur || currentCommittee.members.find(m => m.role === 'relator')?.councillorName || '');
    setOpinionSummary(`Parecer da ${currentCommittee.name} sobre o ${proc.processNumber} (${proc.summary})`);
    setOpinionJustification(`Analisados os autos do ${proc.processNumber}, de autoria de ${proc.author}, verifica-se que a proposição preenche os requisitos regimentais e legais exigidos...`);
    setOpinionConclusion(`Pelas razões expostas, o voto do Relator é PARECER FAVORÁVEL à aprovação da matéria.`);

    // Initialize votes for committee members
    const initialVotes: Record<string, 'favoravel' | 'contrario' | 'abstencao'> = {};
    currentCommittee.members.forEach(m => {
      initialVotes[m.councillorName] = 'favoravel';
    });
    setMemberVotes(initialVotes);
  };

  // Save and Finalize Committee Opinion
  const handleFinalizeOpinion = () => {
    if (!opinionProcessId) return;

    const proc = processes.find(p => p.id === opinionProcessId);
    if (!proc) return;

    const votesList = Object.entries(memberVotes).map(([councillorName, vote]) => ({
      councillorName,
      vote: vote as 'favoravel' | 'contrario' | 'abstencao'
    }));

    const newOpinion: CommissionOpinion = {
      id: `op-${Date.now()}`,
      commissionId: currentCommittee.id,
      commissionName: currentCommittee.name,
      processId: proc.id,
      processNumber: proc.processNumber,
      propositionTitle: proc.processNumber,
      rapporteurName: opinionRapporteur,
      opinionType,
      summary: opinionSummary,
      justification: opinionJustification,
      conclusionText: opinionConclusion,
      votes: votesList,
      date: new Date().toLocaleDateString('pt-BR'),
      status: 'aprovado'
    };

    setOpinions(prev => [newOpinion, ...prev]);

    // Update Process Status in global state to 'pronto_para_pauta'
    const newTramitacao: ProcessTramitacao = {
      id: `t-${Date.now()}`,
      date: new Date().toLocaleDateString('pt-BR'),
      time: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
      origin: currentCommittee.acronym,
      destination: 'Mesa Diretora / Pauta do Plenário',
      action: `Emissão de Parecer ${opinionType.replace(/_/g, ' ').toUpperCase()} (${currentCommittee.acronym})`,
      despacho: `Processo analisado pela ${currentCommittee.acronym} com Parecer ${opinionType.replace(/_/g, ' ').toUpperCase()}. Encaminhado para inclusão na Ordem do Dia.`,
      responsible: opinionRapporteur || 'Relator da Comissão'
    };

    onUpdateProcess(proc.id, {
      status: 'pronto_para_pauta',
      tramitacoes: [...proc.tramitacoes, newTramitacao]
    });

    setOpinionProcessId(null);
    setViewingOpinion(newOpinion);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 font-sans">
      {/* Top Banner & Committee Header */}
      <div className="bg-gradient-to-r from-slate-900 via-purple-950 to-slate-900 rounded-3xl p-6 sm:p-8 text-white shadow-2xl border border-purple-500/30 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 relative overflow-hidden">
        <div className="space-y-3 z-10 max-w-3xl">
          <div className="flex flex-wrap items-center gap-3">
            <span className="px-3 py-1 bg-purple-500/20 text-purple-200 border border-purple-400/30 rounded-full text-xs font-black uppercase tracking-wider flex items-center gap-2">
              <Scale className="w-4 h-4 text-purple-400" />
              ÓRGÃOS TÉCNICOS REGIMENTAIS
            </span>
            <span className="px-3 py-1 bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 rounded-full text-xs font-bold uppercase tracking-wider">
              {chamberName}
            </span>
          </div>

          <h1 className="text-2xl sm:text-4xl font-black text-white tracking-tight uppercase">
            Comissões Permanentes
          </h1>
          <p className="text-xs sm:text-sm text-purple-200/90 leading-relaxed font-medium">
            Gerenciamento de pareceres técnicos, distribuição de matérias legislativas para relatoria, votação interna e envio de processos prontos para a Ordem do Dia do Plenário.
          </p>
        </div>

        <div className="flex items-center gap-3 z-10 shrink-0">
          <button
            onClick={() => onNavigate('process')}
            className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 font-extrabold text-xs rounded-xl border border-slate-700 transition-all cursor-pointer flex items-center gap-2"
          >
            <BookOpen className="w-4 h-4 text-amber-400" />
            <span>MÓDULO AUTUAÇÃO</span>
          </button>

          <button
            onClick={() => onNavigate('pauta')}
            className="px-4 py-2.5 bg-purple-600 hover:bg-purple-500 text-white font-black text-xs rounded-xl transition-all cursor-pointer shadow-lg flex items-center gap-2 uppercase border border-purple-400/40"
          >
            <Send className="w-4 h-4" />
            <span>VER PAUTA DA SESSÃO</span>
          </button>
        </div>
      </div>

      {/* Committee Selector Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
        {committees.map((comm) => {
          const isSelected = comm.id === selectedCommitteeId;
          const pendingCount = processes.filter(p => p.status === 'em_comissao' && (p.commission?.toLowerCase().includes(comm.acronym.toLowerCase()) || p.commission?.toLowerCase().includes(comm.name.toLowerCase()))).length;

          return (
            <button
              key={comm.id}
              onClick={() => setSelectedCommitteeId(comm.id)}
              className={`p-4 rounded-2xl border text-left transition-all cursor-pointer flex flex-col justify-between space-y-3 relative ${
                isSelected
                  ? 'bg-purple-900/90 border-purple-400 text-white shadow-xl ring-2 ring-purple-500/50'
                  : 'bg-white border-slate-200 hover:border-purple-300 text-slate-800 shadow-sm hover:shadow-md'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <span className={`px-2.5 py-0.5 rounded text-[11px] font-black uppercase ${
                    isSelected ? 'bg-purple-700 text-purple-100' : 'bg-slate-100 text-slate-700'
                  }`}>
                    {comm.acronym}
                  </span>
                  {pendingCount > 0 && (
                    <span className="px-2 py-0.5 bg-amber-500 text-slate-950 font-black text-[10px] rounded-full animate-pulse">
                      {pendingCount} Pendente{pendingCount > 1 ? 's' : ''}
                    </span>
                  )}
                </div>
                <h3 className={`font-black text-xs leading-snug line-clamp-2 ${isSelected ? 'text-white' : 'text-slate-900'}`}>
                  {comm.name}
                </h3>
              </div>

              <div className="text-[10px] font-semibold opacity-80 flex items-center gap-1 border-t pt-2 border-purple-500/20">
                <Users className="w-3 h-3 text-purple-400" />
                <span>{comm.members.length} Membros Titulares</span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Main Tabs Navigation */}
      <div className="bg-white rounded-2xl border border-slate-200 p-1.5 flex flex-wrap items-center gap-1.5 shadow-sm">
        <button
          onClick={() => setActiveTab('processes')}
          className={`px-4 py-2.5 rounded-xl font-black text-xs transition-all cursor-pointer flex items-center gap-2 ${
            activeTab === 'processes' ? 'bg-purple-600 text-white shadow-md' : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Scale className="w-4 h-4 text-amber-300" />
          <span>MATÉRIAS EM ANÁLISE NA COMISSÃO ({committeeProcesses.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('committees')}
          className={`px-4 py-2.5 rounded-xl font-black text-xs transition-all cursor-pointer flex items-center gap-2 ${
            activeTab === 'committees' ? 'bg-purple-600 text-white shadow-md' : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Users className="w-4 h-4 text-blue-400" />
          <span>COMPOSIÇÃO & QUADRO DE MEMBROS</span>
        </button>

        <button
          onClick={() => setActiveTab('opinions')}
          className={`px-4 py-2.5 rounded-xl font-black text-xs transition-all cursor-pointer flex items-center gap-2 ${
            activeTab === 'opinions' ? 'bg-purple-600 text-white shadow-md' : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <FileText className="w-4 h-4 text-emerald-400" />
          <span>PARECERES EMITIDOS DA COMISSÃO ({opinions.filter(o => o.commissionId === currentCommittee.id).length})</span>
        </button>
      </div>

      {/* ========================================================= */}
      {/* TAB 1: MATÉRIAS EM ANÁLISE NA COMISSÃO                   */}
      {/* ========================================================= */}
      {activeTab === 'processes' && (
        <div className="space-y-6">
          {/* Active Committee Banner */}
          <div className="bg-slate-900 text-white rounded-2xl p-6 border border-slate-800 shadow-lg space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <span className="text-xs font-black text-amber-400 uppercase tracking-wider">
                  COMISSÃO SELECIONADA: {currentCommittee.acronym}
                </span>
                <h2 className="text-xl font-black text-white">{currentCommittee.name}</h2>
                <p className="text-xs text-slate-300 mt-1 max-w-3xl">{currentCommittee.description}</p>
              </div>

              <div className="text-right shrink-0 bg-slate-800 p-3 rounded-xl border border-slate-700">
                <span className="text-[10px] font-black text-slate-400 uppercase block">REUNIÃO REGIMENTAL</span>
                <span className="text-xs font-bold text-amber-300">{currentCommittee.meetingSchedule}</span>
              </div>
            </div>
          </div>

          {/* Filters Bar */}
          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="relative flex-1 w-full">
              <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Buscar por número do processo, ementa ou autor..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-purple-500"
              />
            </div>

            <div className="flex items-center gap-2 w-full md:w-auto">
              <span className="text-xs font-bold text-slate-500 flex items-center gap-1">
                <Filter className="w-3.5 h-3.5" /> Status:
              </span>
              <select
                value={statusFilter}
                onChange={(e: any) => setStatusFilter(e.target.value)}
                className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-700 focus:outline-none"
              >
                <option value="todos">Todos os Processos</option>
                <option value="em_comissao">Em Comissão (Pendente de Parecer)</option>
                <option value="pronto_para_pauta">Pronto para Pauta (Parecer Emitido)</option>
              </select>
            </div>
          </div>

          {/* Processes List */}
          {committeeProcesses.length > 0 ? (
            <div className="space-y-4">
              {committeeProcesses.map((proc) => {
                const currentRelator = proc.rapporteur || currentCommittee.members.find(m => m.role === 'relator')?.councillorName;

                return (
                  <div
                    key={proc.id}
                    className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm hover:shadow-md transition-all space-y-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
                      <div className="flex items-center gap-3">
                        <span className="px-3 py-1 bg-purple-100 text-purple-900 text-xs font-black rounded-lg font-mono">
                          ({formatProcessNumberDisplay(proc.processNumber, proc)})
                        </span>
                        <span className="text-xs font-bold text-slate-500">
                          Autor: <strong className="text-slate-800">{proc.author}</strong>
                        </span>
                        <span className="text-xs font-bold text-slate-400">
                          Ano: {proc.year}
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        <span className={`px-3 py-1 rounded-lg text-xs font-black uppercase ${
                          proc.status === 'em_comissao'
                            ? 'bg-amber-100 text-amber-800 border border-amber-200'
                            : 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                        }`}>
                          {proc.status === 'em_comissao' ? 'EM EMISSÃO DE PARECER' : 'PARECER CONCLUÍDO'}
                        </span>
                      </div>
                    </div>

                    <div>
                      <h3 className="text-sm font-bold text-slate-900 leading-snug">
                        {proc.summary}
                      </h3>
                    </div>

                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2 bg-slate-50 p-4 rounded-xl border border-slate-200/80">
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-purple-100 text-purple-700 rounded-lg">
                          <UserCheck className="w-4 h-4" />
                        </div>
                        <div>
                          <span className="text-[10px] font-black text-slate-400 uppercase block">Relator Designado:</span>
                          <span className="text-xs font-bold text-slate-800">
                            {currentRelator ? currentRelator : 'Pendente de Designação'}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        {/* Designate Relator Selector */}
                        <select
                          value={proc.rapporteur || ''}
                          onChange={(e) => handleAssignRapporteur(proc.id, e.target.value)}
                          className="px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs font-bold text-slate-700 focus:outline-none cursor-pointer"
                        >
                          <option value="">-- Designar Relator --</option>
                          {currentCommittee.members.map(m => (
                            <option key={m.councillorId} value={m.councillorName}>
                              {m.councillorName} ({m.role.toUpperCase()})
                            </option>
                          ))}
                        </select>

                        {/* Action to Emit Opinion */}
                        <button
                          onClick={() => handleStartOpinion(proc)}
                          className="px-4 py-2 bg-purple-600 hover:bg-purple-500 text-white font-black text-xs rounded-xl transition-all cursor-pointer shadow-sm flex items-center gap-1.5 uppercase"
                        >
                          <FileText className="w-4 h-4" />
                          <span>EMITIR PARECER DA COMISSÃO</span>
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-12 bg-white border border-slate-200 rounded-2xl p-8 space-y-3">
              <Scale className="w-10 h-10 text-slate-300 mx-auto" />
              <h3 className="text-base font-bold text-slate-800">Nenhum processo em trâmite nesta comissão no momento</h3>
              <p className="text-xs text-slate-500 max-w-md mx-auto">
                Novos processos encaminhados pela Mesa Diretora no Módulo de Autuação aparecerão automaticamente aqui para emissão do parecer.
              </p>
            </div>
          )}
        </div>
      )}

      {/* ========================================================= */}
      {/* FORM: EMISSÃO DE PARECER DA COMISSÃO (MODAL/CONTAINER)    */}
      {/* ========================================================= */}
      {opinionProcessId && (
        <div className="fixed inset-0 z-50 bg-slate-900/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white w-full max-w-4xl rounded-3xl shadow-2xl border border-slate-200 p-6 sm:p-8 space-y-6 my-8 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-200 pb-4">
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-purple-100 text-purple-700 rounded-xl">
                  <Scale className="w-6 h-6" />
                </div>
                <div>
                  <h2 className="text-lg font-black text-slate-900 uppercase">
                    Emissão de Parecer Técnico - {currentCommittee.acronym}
                  </h2>
                  <p className="text-xs font-semibold text-slate-500">
                    {currentCommittee.name}
                  </p>
                </div>
              </div>

              <button
                onClick={() => setOpinionProcessId(null)}
                className="p-2 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Opinion Form Fields */}
            <div className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-extrabold text-slate-700 uppercase mb-1">
                    Relator Designado:
                  </label>
                  <select
                    value={opinionRapporteur}
                    onChange={(e) => setOpinionRapporteur(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs font-bold text-slate-800"
                  >
                    {currentCommittee.members.map(m => (
                      <option key={m.councillorId} value={m.councillorName}>
                        {m.councillorName} ({m.role.toUpperCase()})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-extrabold text-slate-700 uppercase mb-1">
                    Conclusão do Parecer:
                  </label>
                  <select
                    value={opinionType}
                    onChange={(e: any) => setOpinionType(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs font-black text-slate-900"
                  >
                    <option value="favoravel">PARECER FAVORÁVEL</option>
                    <option value="favoravel_com_emendas">PARECER FAVORÁVEL COM EMENDAS</option>
                    <option value="contrario">PARECER CONTRÁRIO</option>
                    <option value="pela_inconstitucionalidade">PARECER PELA INCONSTITUCIONALIDADE</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-extrabold text-slate-700 uppercase mb-1">
                  Ementa do Parecer:
                </label>
                <input
                  type="text"
                  value={opinionSummary}
                  onChange={(e) => setOpinionSummary(e.target.value)}
                  className="w-full px-3.5 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs font-medium"
                />
              </div>

              <div>
                <label className="block text-xs font-extrabold text-slate-700 uppercase mb-1">
                  Fundamentação Jurídica & Voto do Relator:
                </label>
                <textarea
                  rows={4}
                  value={opinionJustification}
                  onChange={(e) => setOpinionJustification(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs font-mono leading-relaxed"
                />
              </div>

              <div>
                <label className="block text-xs font-extrabold text-slate-700 uppercase mb-1">
                  Texto Conclusivo do Parecer:
                </label>
                <textarea
                  rows={2}
                  value={opinionConclusion}
                  onChange={(e) => setOpinionConclusion(e.target.value)}
                  className="w-full px-3.5 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs font-mono font-bold"
                />
              </div>

              {/* Internal Committee Voting Registration */}
              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-3">
                <h4 className="text-xs font-black text-slate-800 uppercase flex items-center gap-1.5">
                  <Vote className="w-4 h-4 text-purple-600" />
                  Votação do Parecer entre os Membros da Comissão
                </h4>

                <div className="space-y-2">
                  {currentCommittee.members.map((m) => (
                    <div key={m.councillorId} className="flex items-center justify-between gap-4 bg-white p-3 rounded-xl border border-slate-200">
                      <div>
                        <span className="text-xs font-bold text-slate-900 block">{m.councillorName}</span>
                        <span className="text-[10px] text-slate-500 uppercase">{m.role} • {m.party}</span>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setMemberVotes(prev => ({ ...prev, [m.councillorName]: 'favoravel' }))}
                          className={`px-3 py-1 rounded-lg text-xs font-extrabold transition-all cursor-pointer ${
                            memberVotes[m.councillorName] === 'favoravel' ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-600'
                          }`}
                        >
                          FAVORÁVEL
                        </button>
                        <button
                          type="button"
                          onClick={() => setMemberVotes(prev => ({ ...prev, [m.councillorName]: 'contrario' }))}
                          className={`px-3 py-1 rounded-lg text-xs font-extrabold transition-all cursor-pointer ${
                            memberVotes[m.councillorName] === 'contrario' ? 'bg-rose-600 text-white' : 'bg-slate-100 text-slate-600'
                          }`}
                        >
                          CONTRÁRIO
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Modal Actions */}
            <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-200">
              <button
                type="button"
                onClick={() => setOpinionProcessId(null)}
                className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl cursor-pointer"
              >
                Cancelar
              </button>

              <button
                type="button"
                onClick={handleFinalizeOpinion}
                className="px-6 py-2.5 bg-purple-600 hover:bg-purple-500 text-white font-black text-xs rounded-xl transition-all cursor-pointer shadow-lg flex items-center gap-2 uppercase"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>APROVAR & ASSINAR PARECER OFICIAL</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* TAB 2: COMPOSIÇÃO DA COMISSÃO                             */}
      {/* ========================================================= */}
      {activeTab === 'committees' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 space-y-6 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-4">
            <div>
              <span className="text-xs font-black text-purple-600 uppercase tracking-wider">
                Quadro de Vereadores Integrantes
              </span>
              <h2 className="text-xl font-black text-slate-900">{currentCommittee.name} ({currentCommittee.acronym})</h2>
            </div>

            <button
              onClick={() => {
                setEditingCommittee(currentCommittee);
                setIsEditMembersModalOpen(true);
              }}
              className="px-4 py-2 bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs rounded-xl transition-all cursor-pointer flex items-center gap-1.5 uppercase"
            >
              <Edit className="w-4 h-4" />
              <span>EDITAR COMPOSIÇÃO</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {currentCommittee.members.map((m) => (
              <div key={m.councillorId} className="bg-slate-50 border border-slate-200 p-4 rounded-2xl space-y-2">
                <span className={`px-2.5 py-0.5 rounded text-[10px] font-black uppercase inline-block ${
                  m.role === 'presidente' ? 'bg-amber-100 text-amber-900 border border-amber-300' :
                  m.role === 'relator' ? 'bg-blue-100 text-blue-900 border border-blue-300' :
                  'bg-slate-200 text-slate-700'
                }`}>
                  {m.role}
                </span>
                <h3 className="font-black text-sm text-slate-900">{m.councillorName}</h3>
                <p className="text-xs text-slate-500 font-semibold">{m.party ? `Partido: ${m.party}` : 'Câmara Municipal'}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* TAB 3: PARECERES EMITIDOS                                 */}
      {/* ========================================================= */}
      {activeTab === 'opinions' && (
        <div className="space-y-4">
          {opinions.filter(o => o.commissionId === currentCommittee.id).length > 0 ? (
            opinions.filter(o => o.commissionId === currentCommittee.id).map((op) => (
              <div key={op.id} className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm hover:shadow-md transition-all space-y-3">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <div className="flex items-center gap-3">
                    <span className="px-3 py-1 bg-purple-100 text-purple-900 text-xs font-black rounded-lg">
                      {op.processNumber}
                    </span>
                    <span className="text-xs font-bold text-slate-500">
                      Data: {op.date}
                    </span>
                  </div>

                  <span className="px-3 py-1 bg-emerald-100 text-emerald-800 text-xs font-black rounded-lg uppercase">
                    {op.opinionType.replace(/_/g, ' ')}
                  </span>
                </div>

                <p className="text-xs font-bold text-slate-800">{op.summary}</p>
                <p className="text-xs text-slate-600 font-mono bg-slate-50 p-3 rounded-xl border border-slate-200">{op.conclusionText}</p>

                <div className="pt-2 flex justify-end">
                  <button
                    onClick={() => setViewingOpinion(op)}
                    className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-xl cursor-pointer flex items-center gap-1.5"
                  >
                    <Printer className="w-4 h-4 text-amber-400" />
                    <span>VISUALIZAR / IMPRIMIR PARECER OFICIAL</span>
                  </button>
                </div>
              </div>
            ))
          ) : (
            <div className="text-center py-12 bg-white border border-slate-200 rounded-2xl p-8 space-y-2">
              <FileText className="w-10 h-10 text-slate-300 mx-auto" />
              <h3 className="text-base font-bold text-slate-800">Nenhum parecer emitido registrado nesta comissão</h3>
            </div>
          )}
        </div>
      )}

      {/* ========================================================= */}
      {/* MODAL: DOCUMENTO IMPRESSO DO PARECER OFICIAL              */}
      {/* ========================================================= */}
      {viewingOpinion && (
        <div className="fixed inset-0 z-50 bg-slate-900/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white w-full max-w-3xl rounded-3xl shadow-2xl border border-slate-200 p-8 sm:p-12 space-y-8 my-8 text-slate-900 font-serif">
            {/* Header Timbre */}
            <div className="text-center space-y-2 border-b-2 border-slate-800 pb-6">
              <div className="w-16 h-16 mx-auto mb-2">
                <ItapurangaLogo className="w-full h-full object-contain" />
              </div>
              <h2 className="text-lg font-black uppercase tracking-wider">CÂMARA MUNICIPAL DE ITAPURANGA</h2>
              <p className="text-xs font-bold text-slate-600 uppercase">{chamberName}</p>
              <span className="text-[11px] font-black text-purple-900 bg-purple-50 px-3 py-1 rounded-full border border-purple-200 uppercase inline-block font-sans mt-1">
                PARECER OFICIAL DA {viewingOpinion.commissionName.toUpperCase()}
              </span>
            </div>

            {/* Opinion Content */}
            <div className="space-y-6 text-xs sm:text-sm leading-relaxed text-justify">
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-1 font-sans">
                <p><strong>PROCESSO LEGISLATIVO:</strong> <span className="font-mono font-bold text-emerald-800">({formatProcessNumberDisplay(viewingOpinion.processNumber)})</span></p>
                <p><strong>RELATOR:</strong> {viewingOpinion.rapporteurName}</p>
                <p><strong>CONCLUSÃO DO PARECER:</strong> <span className="uppercase text-purple-900 font-extrabold">{viewingOpinion.opinionType.replace(/_/g, ' ')}</span></p>
              </div>

              <div>
                <h3 className="font-bold uppercase text-slate-900 font-sans mb-1">I - RELATÓRIO & EMENTA</h3>
                <p>{viewingOpinion.summary}</p>
              </div>

              <div>
                <h3 className="font-bold uppercase text-slate-900 font-sans mb-1">II - FUNDAMENTAÇÃO & VOTO DO RELATOR</h3>
                <p>{viewingOpinion.justification}</p>
              </div>

              <div>
                <h3 className="font-bold uppercase text-slate-900 font-sans mb-1">III - CONCLUSÃO</h3>
                <p className="font-bold">{viewingOpinion.conclusionText}</p>
              </div>

              {/* Signatures Block */}
              <div className="pt-12 space-y-12 text-center font-sans">
                <p className="text-xs text-slate-500">Itapuranga - GO, {viewingOpinion.date}.</p>

                <div className="grid grid-cols-2 gap-8 pt-6">
                  {viewingOpinion.votes.map((v, i) => (
                    <div key={i} className="border-t border-slate-800 pt-2 text-center">
                      <span className="font-bold text-xs block">{v.councillorName}</span>
                      <span className="text-[10px] text-slate-500 uppercase block">Membro da Comissão</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Document Modal Actions */}
            <div className="flex items-center justify-between pt-6 border-t border-slate-200 font-sans">
              <button
                onClick={() => setViewingOpinion(null)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl cursor-pointer"
              >
                Fechar
              </button>

              <button
                onClick={() => window.print()}
                className="px-6 py-2 bg-slate-900 hover:bg-slate-800 text-white font-black text-xs rounded-xl cursor-pointer flex items-center gap-2 uppercase"
              >
                <Printer className="w-4 h-4 text-amber-400" />
                <span>IMPRIMIR PARECER (PDF)</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
