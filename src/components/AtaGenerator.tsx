import React, { useState, useEffect } from 'react';
import mammoth from 'mammoth';
import { 
  Sparkles, 
  Calendar, 
  Clock, 
  MapPin, 
  UserCheck, 
  Plus, 
  Trash2, 
  Check, 
  X, 
  FileText, 
  Volume2, 
  Sliders, 
  AlertCircle,
  Play,
  RotateCcw,
  CheckCircle2,
  FileUp,
  Video,
  Edit3,
  Save,
  ChevronDown,
  ChevronUp,
  Pencil
} from 'lucide-react';
import { SessionInfo, Councillor, AgendaItem, PequenoExpedienteItem, VotingResult, VotingType, LegislativeProcess, DocumentProtocol } from '../types';
import { DEFAULT_SESSION_INFO, DEFAULT_COUNCILLORS, DEFAULT_SAMPLE_AGENDA, DEFAULT_SAMPLE_PEQUENO_EXPEDIENTE, DEFAULT_SAMPLE_TRANSCRIPT, DEFAULT_TEMPLATE_MODEL } from '../data/defaults';
import { AudioRecorder } from './AudioRecorder';

const PROPOSITION_TYPES = [
  'Projeto de Lei',
  'Projeto de Lei Ordinária',
  'Projeto de Lei Complementar',
  'Projeto de Decreto Legislativo',
  'Projeto de Resolução',
  'Proposta de Emenda à Lei Orgânica',
  'Requerimento',
  'Moção',
  'Indicação',
  'Ofício',
  'Ofício do Executivo',
  'Correspondência',
  'Relatório',
  'Parecer',
  'Parecer de Comissão',
  'Veto',
  'Prestação de Contas',
  'Pedido de Informação',
  'Substitutivo',
  'Outro',
];

const formatResultLabel = (res: string) => {
  if (!res) return 'APROVADO';
  const clean = res.toLowerCase();
  if (clean.includes('rejeit')) return 'REJEITADO';
  if (clean.includes('vista')) return 'PEDIDO DE VISTA';
  if (clean.includes('retir')) return 'RETIRADO';
  if (clean.includes('sobrest')) return 'SOBRESTADO';
  return 'APROVADO';
};

const formatVotingTypeLabel = (vt: string) => {
  if (!vt) return 'Unanimidade';
  const clean = vt.toLowerCase();
  if (clean.includes('simples')) return 'Maioria Simples';
  if (clean.includes('qualificad') || clean.includes('2/3')) return 'Maioria Qualificada';
  if (clean.includes('absolut')) return 'Maioria Absoluta';
  if (clean.includes('nominal')) return 'Votação Nominal';
  return 'Unanimidade';
};

interface AtaGeneratorProps {
  councillors: Councillor[];
  onGenerateSuccess: (resultData: any) => void;
  referenceTemplate: string;
  processes?: LegislativeProcess[];
  protocols?: DocumentProtocol[];
}

export const AtaGenerator: React.FC<AtaGeneratorProps> = ({
  councillors: initialCouncillors,
  onGenerateSuccess,
  referenceTemplate,
  processes = [],
  protocols = []
}) => {
  const [sessionInfo, setSessionInfo] = useState<SessionInfo>(DEFAULT_SESSION_INFO);
  const [councillors, setCouncillors] = useState<Councillor[]>(
    initialCouncillors.length > 0 ? initialCouncillors : DEFAULT_COUNCILLORS
  );
  const [agendaItems, setAgendaItems] = useState<AgendaItem[]>(DEFAULT_SAMPLE_AGENDA);
  const [transcriptNotes, setTranscriptNotes] = useState<string>(DEFAULT_SAMPLE_TRANSCRIPT);
  
  // Audio & Video state
  const [audioBase64, setAudioBase64] = useState<string | null>(null);
  const [audioMimeType, setAudioMimeType] = useState<string | null>(null);
  const [audioFileName, setAudioFileName] = useState<string | undefined>(undefined);
  const [youtubeUrl, setYoutubeUrl] = useState<string>('');

  // Word Document state
  const [wordDocName, setWordDocName] = useState<string | null>(null);
  const [isReadingDocx, setIsReadingDocx] = useState<boolean>(false);

  // Pequeno Expediente State
  const [pequenoExpedienteItems, setPequenoExpedienteItems] = useState<PequenoExpedienteItem[]>(
    DEFAULT_SAMPLE_PEQUENO_EXPEDIENTE
  );
  const [pequenoExpedienteNotes, setPequenoExpedienteNotes] = useState<string>(
    'Leitura das correspondências e ofícios recebidos do Poder Executivo Municipal; Apresentação dos Projetos de Lei e Requerimentos protocolados para leitura no Expediente e posterior encaminhamento às Comissões Permanentes da Casa.'
  );

  // Manual forms open/close state (hidden by default)
  const [showPeqManualForm, setShowPeqManualForm] = useState<boolean>(false);
  const [showAgendaManualForm, setShowAgendaManualForm] = useState<boolean>(false);

  // Edit states for Pequeno Expediente items
  const [editingPeqItemId, setEditingPeqItemId] = useState<string | null>(null);
  const [editingPeqItemData, setEditingPeqItemData] = useState<PequenoExpedienteItem | null>(null);

  const handleStartEditPeqItem = (item: PequenoExpedienteItem) => {
    setEditingPeqItemId(item.id);
    setEditingPeqItemData({ ...item });
  };

  const handleSaveEditPeqItem = () => {
    if (!editingPeqItemData) return;
    setPequenoExpedienteItems((prev) =>
      prev.map((item) => (item.id === editingPeqItemData.id ? editingPeqItemData : item))
    );
    setEditingPeqItemId(null);
    setEditingPeqItemData(null);
  };

  const handleCancelEditPeqItem = () => {
    setEditingPeqItemId(null);
    setEditingPeqItemData(null);
  };

  const handleImportFromAutuacao = () => {
    if (!processes || processes.length === 0) return;

    const newAgendaFromProcesses: AgendaItem[] = processes
      .filter(p => p.category === 'processo_legislativo')
      .map((p) => ({
        id: `imported_proc_${p.id}_${Date.now()}`,
        type: p.propositionType,
        number: p.propositionNumber || p.processNumber,
        author: p.author,
        summary: p.summary,
        votingType: 'maioria_simples' as VotingType,
        notes: `Processo Autuado nº ${p.processNumber}. Comissão: ${p.commission || 'Mesa Diretora'}. Relator: ${p.rapporteur || 'N/A'}.`,
        result: 'aprovado' as VotingResult
      }));

    if (newAgendaFromProcesses.length > 0) {
      setAgendaItems(prev => {
        const existingNumbers = new Set(prev.map(i => i.number));
        const filtered = newAgendaFromProcesses.filter(i => !existingNumbers.has(i.number));
        return [...prev, ...filtered];
      });
    }
  };

  // Edit states for Ordem do Dia (Agenda) items
  const [editingAgendaItemId, setEditingAgendaItemId] = useState<string | null>(null);
  const [editingAgendaItemData, setEditingAgendaItemData] = useState<AgendaItem | null>(null);

  const handleStartEditAgendaItem = (item: AgendaItem) => {
    setEditingAgendaItemId(item.id);
    setEditingAgendaItemData({ ...item });
  };

  const handleSaveEditAgendaItem = () => {
    if (!editingAgendaItemData) return;
    setAgendaItems((prev) =>
      prev.map((item) => (item.id === editingAgendaItemData.id ? editingAgendaItemData : item))
    );
    setEditingAgendaItemId(null);
    setEditingAgendaItemData(null);
  };

  const handleCancelEditAgendaItem = () => {
    setEditingAgendaItemId(null);
    setEditingAgendaItemData(null);
  };

  // New Pequeno Expediente item form state
  const [newPeqItem, setNewPeqItem] = useState<{
    type: PequenoExpedienteItem['type'];
    number: string;
    author: string;
    summary: string;
    destination: string;
  }>({
    type: 'Ofício',
    number: '',
    author: '',
    summary: '',
    destination: 'Lido no Expediente e encaminhado às Comissões Permanentes',
  });

  const handleAddPeqItem = () => {
    if (!newPeqItem.number || !newPeqItem.summary) return;
    const itemToAdd: PequenoExpedienteItem = {
      id: `peq_${Date.now()}`,
      ...newPeqItem,
    };
    setPequenoExpedienteItems((prev) => [...prev, itemToAdd]);
    setNewPeqItem({
      type: 'Ofício',
      number: '',
      author: '',
      summary: '',
      destination: 'Lido no Expediente e encaminhado às Comissões Permanentes',
    });
  };

  const handleRemovePeqItem = (id: string) => {
    setPequenoExpedienteItems((prev) => prev.filter((item) => item.id !== id));
  };

  // Sync councillors & Mesa Diretora (Presidente & 1º Secretário)
  useEffect(() => {
    if (initialCouncillors && initialCouncillors.length > 0) {
      setCouncillors(initialCouncillors);
      const presidente = initialCouncillors.find((c) => c.role === 'Presidente');
      const secretario = initialCouncillors.find((c) => c.role === '1º Secretário');
      setSessionInfo((prev) => ({
        ...prev,
        presidentName: presidente ? presidente.fullName : prev.presidentName,
        secretaryName: secretario ? secretario.fullName : prev.secretaryName,
      }));
    }
  }, [initialCouncillors]);

  // Directives
  const [directives, setDirectives] = useState({
    formalLanguage: true,
    speechSummaryLines: '2 a 4 linhas',
    includeVotesDetail: true,
    writeNumbersInWords: true,
  });

  // Loading & error
  const [isLoading, setIsLoading] = useState(false);
  const [loadingStep, setLoadingStep] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // New agenda item form
  const [newItem, setNewItem] = useState<{
    type: AgendaItem['type'];
    number: string;
    author: string;
    summary: string;
    result: VotingResult;
    votingType: VotingType;
  }>({
    type: 'Projeto de Lei',
    number: '',
    author: '',
    summary: '',
    result: 'aprovado',
    votingType: 'unanimidade',
  });

  // Automatic extraction of agenda items and Pequeno Expediente from text/pauta
  const handleExtractPautaFromText = async (textToExtract: string) => {
    if (!textToExtract || !textToExtract.trim()) return;
    setIsReadingDocx(true);
    try {
      const res = await fetch('/api/parse-pauta', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pautaText: textToExtract }),
      });
      const data = await res.json();
      if (data.success) {
        if (data.pequenoExpedienteItems && data.pequenoExpedienteItems.length > 0) {
          setPequenoExpedienteItems(data.pequenoExpedienteItems);
        }
        if (data.pequenoExpedienteSummary && data.pequenoExpedienteSummary.trim()) {
          setPequenoExpedienteNotes(data.pequenoExpedienteSummary);
        }
        if (data.items && data.items.length > 0) {
          setAgendaItems(data.items);
        }
      }
    } catch (err) {
      console.error('Erro ao extrair matérias da pauta:', err);
    } finally {
      setIsReadingDocx(false);
    }
  };

  // Handle Word (.docx) Upload
  const handleDocxUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsReadingDocx(true);
    setErrorMsg(null);

    try {
      const arrayBuffer = await file.arrayBuffer();
      const result = await mammoth.extractRawText({ arrayBuffer });
      const text = result.value || '';

      setWordDocName(file.name);

      if (text.trim()) {
        setTranscriptNotes((prev) =>
          prev
            ? `${prev}\n\n--- CONTEÚDO EXTRAÍDO DA PAUTA DO ARQUIVO WORD (${file.name}) ---\n${text}`
            : text
        );

        // Auto-extract agenda items from the Word text into the form!
        await handleExtractPautaFromText(text);
      }
    } catch (err: any) {
      console.error('Erro ao ler arquivo Word (.docx):', err);
      setErrorMsg('Não foi possível ler o arquivo Word selecionado. Certifique-se de que é um documento .docx válido.');
    } finally {
      setIsReadingDocx(false);
    }
  };

  // Toggle councillor attendance
  const toggleAttendance = (id: string) => {
    setCouncillors((prev) =>
      prev.map((c) => {
        if (c.id === id) {
          const nextStatus = c.status === 'presente' ? 'ausente_justificado' : 'presente';
          return { ...c, status: nextStatus };
        }
        return c;
      })
    );
  };

  const presentCount = councillors.filter((c) => c.status === 'presente').length;
  const hasQuorum = presentCount >= Math.ceil(councillors.length / 2);

  // Add Agenda Item
  const handleAddAgendaItem = () => {
    if (!newItem.number || !newItem.summary) return;
    const item: AgendaItem = {
      id: `item_${Date.now()}`,
      type: newItem.type,
      number: newItem.number,
      author: newItem.author || 'Poder Executivo',
      summary: newItem.summary,
      result: newItem.result,
      votingType: newItem.votingType,
      votesInFavor: [],
      votesAgainst: [],
      abstentions: [],
    };
    setAgendaItems([...agendaItems, item]);
    setNewItem({
      type: 'Projeto de Lei',
      number: '',
      author: '',
      summary: '',
      result: 'aprovado',
      votingType: 'unanimidade',
    });
  };

  const removeItem = (id: string) => {
    setAgendaItems(agendaItems.filter((item) => item.id !== id));
  };

  // Load sample test data
  const loadSampleData = () => {
    setSessionInfo(DEFAULT_SESSION_INFO);
    setCouncillors(DEFAULT_COUNCILLORS);
    setPequenoExpedienteItems(DEFAULT_SAMPLE_PEQUENO_EXPEDIENTE);
    setAgendaItems(DEFAULT_SAMPLE_AGENDA);
    setTranscriptNotes(DEFAULT_SAMPLE_TRANSCRIPT);
    setErrorMsg(null);
  };

  // Generate Ata with Gemini
  const handleGenerate = async () => {
    setIsLoading(true);
    setErrorMsg(null);
    setLoadingStep('Iniciando análise regimental da sessão...');

    try {
      setTimeout(() => setLoadingStep('Cruzando lista de vereadores com quórum inicial...'), 800);
      setTimeout(() => setLoadingStep('Analisando matérias do Pequeno Expediente e votos da Ordem do Dia...'), 1800);
      setTimeout(() => setLoadingStep('Sintetizando pronunciamentos do Grande Expediente (2 a 4 linhas por vereador)...'), 2800);
      setTimeout(() => setLoadingStep('Redigindo Ata Oficial em tom formal e jurídico com IA Gemini...'), 3800);

      const combinedNotes = youtubeUrl
        ? `${transcriptNotes}\n\nTRANSMISSÃO DA SESSÃO NO YOUTUBE: ${youtubeUrl}`
        : transcriptNotes;

      const res = await fetch('/api/generate-ata', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sessionInfo,
          councillors,
          pequenoExpedienteItems,
          pequenoExpedienteNotes,
          agendaItems,
          audioNotesOrTranscript: combinedNotes,
          audioBase64,
          audioMimeType,
          referenceTemplate: referenceTemplate || DEFAULT_TEMPLATE_MODEL,
          directives,
        }),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Falha ao processar a solicitação de geração da Ata.');
      }

      onGenerateSuccess({
        sessionInfo,
        councillors,
        agendaItems: data.processedAgendaItems || agendaItems,
        speeches: data.processedSpeeches || [],
        fullAtaText: data.fullAtaText,
        templateModelUsed: referenceTemplate || DEFAULT_TEMPLATE_MODEL,
        auditNotes: data.auditNotes || [],
      });
    } catch (err: any) {
      console.error('Erro na geração da Ata:', err);
      setErrorMsg(err.message || 'Erro ao conectar ao servidor de redação legislativa.');
    } finally {
      setIsLoading(false);
      setLoadingStep('');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      {/* Top Banner */}
      <div className="bg-[#1e293b] border border-slate-700 rounded-lg p-5 text-white shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded bg-white/10 flex items-center justify-center text-blue-400 border border-white/20">
              <Sparkles className="w-4 h-4 text-blue-400" />
            </div>
            <h2 className="text-sm font-bold uppercase tracking-wider text-white font-sans">
              Assistente de Redação de Ata Plenária
            </h2>
          </div>
          <p className="text-xs text-slate-300 max-w-2xl">
            Preencha os dados da Sessão, marque as presenças dos vereadores e anexe a pauta e o áudio. 
            A IA Gemini compõe a Ata Oficial respeitando 100% o Regimento Interno e o Modelo Padrão da Câmara.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={loadSampleData}
            className="flex items-center gap-2 px-3 py-2 bg-blue-600/20 hover:bg-blue-600/30 text-blue-300 border border-blue-500/30 rounded text-xs font-bold transition-all cursor-pointer shadow-sm"
            title="Carregar Pauta e Áudio Exemplo para testar"
          >
            <RotateCcw className="w-3.5 h-3.5 text-blue-400" />
            Carregar Exemplo Pleno
          </button>
        </div>
      </div>

      {errorMsg && (
        <div className="p-3 bg-red-50 border border-red-200 rounded text-red-700 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
          <div className="flex-1 font-medium">{errorMsg}</div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Session Info & Quorum */}
        <div className="lg:col-span-1 space-y-6">
          {/* Step 1: Session Info */}
          <div className="bg-white rounded-lg border border-slate-200 p-4 shadow-sm space-y-4">
            <div className="p-3 -m-4 mb-2 bg-slate-50 border-b border-slate-100 rounded-t-lg flex items-center gap-2">
              <Calendar className="w-4 h-4 text-blue-600" />
              <h3 className="text-xs font-bold text-slate-600 uppercase tracking-wide">
                1. Dados da Sessão Plenária
              </h3>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 uppercase tracking-wider mb-1">
                  Nome da Câmara Municipal
                </label>
                <input
                  type="text"
                  value={sessionInfo.chamberName}
                  onChange={(e) => setSessionInfo({ ...sessionInfo, chamberName: e.target.value })}
                  className="w-full bg-white border border-slate-300 rounded px-2.5 py-1.5 text-slate-900 focus:border-blue-600 focus:ring-1 focus:ring-blue-600 outline-none"
                  placeholder="Ex: Câmara Municipal de Itapuranga"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 uppercase tracking-wider mb-1">
                    Tipo de Sessão
                  </label>
                  <select
                    value={sessionInfo.sessionType}
                    onChange={(e) => setSessionInfo({ ...sessionInfo, sessionType: e.target.value as any })}
                    className="w-full bg-white border border-slate-300 rounded px-2 py-1.5 text-slate-900 focus:border-blue-600 outline-none"
                  >
                    <option value="ordinaria">Sessão Ordinária</option>
                    <option value="extraordinaria">Sessão Extraordinária</option>
                    <option value="solene">Sessão Solene</option>
                    <option value="especial">Sessão Especial</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 uppercase tracking-wider mb-1">
                    Número da Sessão
                  </label>
                  <input
                    type="text"
                    value={sessionInfo.sessionNumber}
                    onChange={(e) => setSessionInfo({ ...sessionInfo, sessionNumber: e.target.value })}
                    className="w-full bg-white border border-slate-300 rounded px-2.5 py-1.5 text-slate-900 focus:border-blue-600 outline-none"
                    placeholder="Ex: 14ª"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 uppercase tracking-wider mb-1">
                    Legislatura
                  </label>
                  <input
                    type="text"
                    value={sessionInfo.legislature}
                    onChange={(e) => setSessionInfo({ ...sessionInfo, legislature: e.target.value })}
                    className="w-full bg-white border border-slate-300 rounded px-2.5 py-1.5 text-slate-900 focus:border-blue-600 outline-none"
                    placeholder="Ex: 19ª Legislatura"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 uppercase tracking-wider mb-1">
                    Data
                  </label>
                  <input
                    type="text"
                    value={sessionInfo.date}
                    onChange={(e) => setSessionInfo({ ...sessionInfo, date: e.target.value })}
                    className="w-full bg-white border border-slate-300 rounded px-2.5 py-1.5 text-slate-900 focus:border-blue-600 outline-none"
                    placeholder="DD/MM/AAAA"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 uppercase tracking-wider mb-1">
                    Início
                  </label>
                  <input
                    type="text"
                    value={sessionInfo.startTime}
                    onChange={(e) => setSessionInfo({ ...sessionInfo, startTime: e.target.value })}
                    className="w-full bg-white border border-slate-300 rounded px-2.5 py-1.5 text-slate-900 focus:border-blue-600 outline-none"
                    placeholder="19:00"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 uppercase tracking-wider mb-1">
                    Término
                  </label>
                  <input
                    type="text"
                    value={sessionInfo.endTime}
                    onChange={(e) => setSessionInfo({ ...sessionInfo, endTime: e.target.value })}
                    className="w-full bg-white border border-slate-300 rounded px-2.5 py-1.5 text-slate-900 focus:border-blue-600 outline-none"
                    placeholder="21:15"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-600 uppercase tracking-wider mb-1">
                  Local
                </label>
                <input
                  type="text"
                  value={sessionInfo.location}
                  onChange={(e) => setSessionInfo({ ...sessionInfo, location: e.target.value })}
                  className="w-full bg-white border border-slate-300 rounded px-2.5 py-1.5 text-slate-900 focus:border-blue-600 outline-none"
                  placeholder="Ex: Plenário Ulisses Guimarães"
                />
              </div>

              <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-100">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 uppercase tracking-wider mb-1">
                    Presidente
                  </label>
                  <input
                    type="text"
                    value={sessionInfo.presidentName}
                    onChange={(e) => setSessionInfo({ ...sessionInfo, presidentName: e.target.value })}
                    className="w-full bg-white border border-slate-300 rounded px-2.5 py-1.5 text-slate-900 focus:border-blue-600 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 uppercase tracking-wider mb-1">
                    1º Secretário
                  </label>
                  <input
                    type="text"
                    value={sessionInfo.secretaryName}
                    onChange={(e) => setSessionInfo({ ...sessionInfo, secretaryName: e.target.value })}
                    className="w-full bg-white border border-slate-300 rounded px-2.5 py-1.5 text-slate-900 focus:border-blue-600 outline-none"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Step 2: Attendance / Quorum */}
          <div className="bg-white rounded-lg border border-slate-200 p-4 shadow-sm space-y-3">
            <div className="p-3 -m-4 mb-2 bg-slate-50 border-b border-slate-100 rounded-t-lg flex items-center justify-between">
              <div className="flex items-center gap-2">
                <UserCheck className="w-4 h-4 text-green-600" />
                <h3 className="text-xs font-bold text-slate-600 uppercase tracking-wide">
                  2. Presença dos Vereadores
                </h3>
              </div>
              <span
                className={`px-2 py-0.5 text-[10px] font-bold rounded-full ${
                  hasQuorum
                    ? 'bg-green-100 text-green-800 border border-green-300'
                    : 'bg-red-100 text-red-800 border border-red-300'
                }`}
              >
                {presentCount} / {councillors.length} PRESENTES
              </span>
            </div>

            <div className="space-y-1.5 max-h-72 overflow-y-auto pr-1 text-xs">
              {councillors.map((c) => {
                const isPresent = c.status === 'presente';
                return (
                  <div
                    key={c.id}
                    onClick={() => toggleAttendance(c.id)}
                    className={`flex items-center justify-between p-2 rounded transition-all cursor-pointer ${
                      isPresent
                        ? 'bg-green-50 border border-green-100 text-slate-900'
                        : 'bg-slate-50 border border-slate-200 text-slate-400 opacity-60'
                    }`}
                  >
                    <div>
                      <p className="text-[11px] font-semibold">{c.parliamentaryName}</p>
                      <p className="text-[9px] text-slate-500">
                        {c.party} {c.role !== 'Vereador' ? `• ${c.role}` : ''}
                      </p>
                    </div>

                    <div className="flex items-center gap-1">
                      <span className={`w-2 h-2 rounded-full ${isPresent ? 'bg-green-500' : 'bg-slate-300'}`} />
                      <span className={`text-[9px] font-bold uppercase ${isPresent ? 'text-green-700' : 'text-slate-400'}`}>
                        {isPresent ? 'Presente' : 'Ausente'}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Columns: Pequeno Expediente, Ordem do Dia, Audio & Generation */}
        <div className="lg:col-span-2 space-y-6">

          {/* Unified Card: Importação do Arquivo Único da Pauta da Sessão */}
          <div className="bg-gradient-to-r from-blue-900 via-slate-900 to-blue-950 rounded-lg p-4 text-white shadow-md space-y-3 border border-blue-800/80">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-blue-600/30 rounded-lg border border-blue-400/30 shrink-0">
                  <FileUp className="w-5 h-5 text-blue-300" />
                </div>
                <div>
                  <h3 className="text-xs font-bold text-white uppercase tracking-wide flex items-center gap-2">
                    Importação de Arquivo Único da Pauta / Expediente
                    <span className="bg-blue-500/30 text-blue-200 text-[10px] font-medium px-2 py-0.5 rounded-full border border-blue-400/30">
                      Preenchimento Automático
                    </span>
                  </h3>
                  <p className="text-[11px] text-blue-200 mt-0.5">
                    Envie o arquivo completo da Pauta (.docx ou .txt). A IA extrairá e preencherá automaticamente as Matérias do <strong>Pequeno Expediente (Etapa 3)</strong> e os Projetos da <strong>Ordem do Dia (Etapa 4)</strong> em um único passo!
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0 flex-wrap sm:flex-nowrap">
                <div className="relative">
                  <input
                    type="file"
                    accept=".docx,.doc,.txt"
                    onChange={handleDocxUpload}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                    title="Selecionar Pauta em Word (.docx)"
                  />
                  <button
                    type="button"
                    disabled={isReadingDocx}
                    className="flex items-center gap-2 px-3.5 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-md text-xs font-bold transition-all cursor-pointer shadow-sm border border-blue-400/40"
                  >
                    <FileUp className="w-4 h-4" />
                    {isReadingDocx ? 'Lendo e Extraindo...' : 'Carregar Arquivo da Pauta (.docx)'}
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => handleExtractPautaFromText(transcriptNotes)}
                  disabled={isReadingDocx || !transcriptNotes}
                  className="flex items-center gap-1.5 px-3 py-2 bg-amber-500/20 hover:bg-amber-500/30 text-amber-200 border border-amber-400/30 rounded-md text-xs font-bold transition-all cursor-pointer"
                  title="Extrai automaticamente o Pequeno Expediente e a Ordem do Dia do texto colado"
                >
                  <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                  {isReadingDocx ? 'Extraindo...' : 'Auto-extrair das Notas'}
                </button>
              </div>
            </div>

            {wordDocName && (
              <div className="p-2.5 bg-blue-950/90 border border-blue-500/40 rounded-md text-xs text-blue-100 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-green-400 shrink-0" />
                  <span>
                    Pauta Importada: <strong>{wordDocName}</strong>
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="bg-blue-800 text-blue-100 text-[10px] font-bold px-2 py-0.5 rounded border border-blue-700">
                    ✓ {pequenoExpedienteItems.length} itens no Pequeno Expediente
                  </span>
                  <span className="bg-emerald-800 text-emerald-100 text-[10px] font-bold px-2 py-0.5 rounded border border-emerald-700">
                    ✓ {agendaItems.length} matérias na Ordem do Dia
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Step 3: Pequeno Expediente (Apresentação e Leitura de Matérias) */}
          <div className="bg-white rounded-lg border border-slate-200 p-4 shadow-sm space-y-4">
            <div className="p-3 -m-4 mb-2 bg-slate-50 border-b border-slate-100 rounded-t-lg flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <FileText className="w-4 h-4 text-blue-600" />
                <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wide">
                  3. Pequeno Expediente / Leitura de Matérias ({pequenoExpedienteItems.length})
                </h3>
              </div>
              <span className="text-[10px] text-slate-500 font-mono hidden sm:inline">
                Leitura de ofícios, correspondências e apresentação sem votação
              </span>
            </div>

            <p className="text-[11px] text-slate-600">
              Matérias e correspondências lidas e apresentadas na Sessão para futuro encaminhamento regimental às Comissões Permanentes:
            </p>

            {/* List of Pequeno Expediente Items */}
            <div className="space-y-2.5">
              {pequenoExpedienteItems.length === 0 ? (
                <div className="p-3 bg-slate-50 border border-dashed border-slate-200 rounded text-center text-xs text-slate-500">
                  Nenhuma matéria registrada no Pequeno Expediente. Importe a pauta em Word acima ou clique em "+ Adicionar Matéria Manualmente".
                </div>
              ) : (
                pequenoExpedienteItems.map((item, idx) => {
                  const isEditing = editingPeqItemId === item.id;

                  if (isEditing && editingPeqItemData) {
                    return (
                      <div key={item.id} className="bg-blue-50/70 border-2 border-blue-500 rounded-lg p-3 space-y-2.5">
                        <div className="flex items-center justify-between border-b border-blue-200 pb-1.5">
                          <span className="text-xs font-bold text-blue-900 flex items-center gap-1">
                            <Pencil className="w-3.5 h-3.5 text-blue-600" /> Alterar Matéria do Pequeno Expediente (#{idx + 1})
                          </span>
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={handleSaveEditPeqItem}
                              className="px-2.5 py-1 bg-green-600 hover:bg-green-700 text-white rounded text-[11px] font-bold flex items-center gap-1 transition-all cursor-pointer shadow-xs"
                            >
                              <Check className="w-3.5 h-3.5" /> Salvar
                            </button>
                            <button
                              type="button"
                              onClick={handleCancelEditPeqItem}
                              className="px-2 py-1 bg-slate-200 hover:bg-slate-300 text-slate-700 rounded text-[11px] font-bold flex items-center gap-1 transition-all cursor-pointer"
                            >
                              <X className="w-3.5 h-3.5" /> Cancelar
                            </button>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
                          <div>
                            <label className="block text-[10px] font-bold text-slate-600 uppercase mb-0.5">Tipo</label>
                            <select
                              value={editingPeqItemData.type}
                              onChange={(e) => setEditingPeqItemData({ ...editingPeqItemData, type: e.target.value as any })}
                              className="w-full bg-white border border-slate-300 rounded px-2 py-1 text-slate-900 text-xs"
                            >
                              {PROPOSITION_TYPES.map((t) => (
                                <option key={t} value={t}>{t}</option>
                              ))}
                            </select>
                          </div>
                          <div>
                            <label className="block text-[10px] font-bold text-slate-600 uppercase mb-0.5">Número/Identificação</label>
                            <input
                              type="text"
                              value={editingPeqItemData.number}
                              onChange={(e) => setEditingPeqItemData({ ...editingPeqItemData, number: e.target.value })}
                              className="w-full bg-white border border-slate-300 rounded px-2 py-1 text-slate-900 text-xs"
                            />
                          </div>
                          <div>
                            <label className="block text-[10px] font-bold text-slate-600 uppercase mb-0.5">Autor/Origem</label>
                            <input
                              type="text"
                              value={editingPeqItemData.author}
                              onChange={(e) => setEditingPeqItemData({ ...editingPeqItemData, author: e.target.value })}
                              className="w-full bg-white border border-slate-300 rounded px-2 py-1 text-slate-900 text-xs"
                            />
                          </div>
                        </div>

                        <div>
                          <label className="block text-[10px] font-bold text-slate-600 uppercase mb-0.5">Ementa / Assunto</label>
                          <textarea
                            value={editingPeqItemData.summary}
                            onChange={(e) => setEditingPeqItemData({ ...editingPeqItemData, summary: e.target.value })}
                            rows={2}
                            className="w-full bg-white border border-slate-300 rounded p-2 text-xs text-slate-900 font-sans"
                          />
                        </div>

                        <div>
                          <label className="block text-[10px] font-bold text-slate-600 uppercase mb-0.5">Encaminhamento / Destino Regimental</label>
                          <input
                            type="text"
                            value={editingPeqItemData.destination || ''}
                            onChange={(e) => setEditingPeqItemData({ ...editingPeqItemData, destination: e.target.value })}
                            className="w-full bg-white border border-slate-300 rounded px-2 py-1 text-slate-900 text-xs"
                          />
                        </div>
                      </div>
                    );
                  }

                  return (
                    <div
                      key={item.id}
                      className="bg-slate-50 border border-slate-200 rounded p-3 space-y-1.5 relative hover:border-slate-300 transition-all"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="w-5 h-5 rounded bg-blue-100 text-blue-800 font-bold text-[10px] flex items-center justify-center shrink-0">
                            {idx + 1}
                          </span>
                          <span className="font-bold text-xs text-blue-900 bg-blue-50 px-2 py-0.5 rounded border border-blue-200">
                            {item.type} • {item.number}
                          </span>
                          <span className="text-[10px] text-slate-600 font-medium">
                            Autoria/Origem: {item.author}
                          </span>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => handleStartEditPeqItem(item)}
                            className="flex items-center gap-1 text-blue-700 hover:text-blue-900 hover:bg-blue-100/70 px-2 py-1 rounded text-[11px] font-bold transition-all cursor-pointer"
                            title="Alterar/Editar informações desta matéria"
                          >
                            <Pencil className="w-3 h-3 text-blue-600" /> Alterar
                          </button>
                          <button
                            type="button"
                            onClick={() => handleRemovePeqItem(item.id)}
                            className="text-slate-400 hover:text-red-600 p-1 cursor-pointer shrink-0"
                            title="Remover matéria do Pequeno Expediente"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      <p className="text-xs text-slate-800 font-sans pl-7">
                        {item.summary}
                      </p>

                      {item.destination && (
                        <div className="pl-7 flex items-center gap-1.5 text-[10px] text-slate-600">
                          <span className="font-bold text-slate-700">Encaminhamento/Destino:</span>
                          <span className="bg-slate-200/70 text-slate-700 px-2 py-0.5 rounded font-mono text-[9px]">
                            {item.destination}
                          </span>
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>

            {/* Manual Form Collapsed Toggle Button */}
            <div className="pt-1">
              <button
                type="button"
                onClick={() => setShowPeqManualForm(!showPeqManualForm)}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-300 rounded text-xs font-bold transition-all cursor-pointer"
              >
                {showPeqManualForm ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                {showPeqManualForm ? 'Ocultar Formulário Manual' : '+ Adicionar Matéria Manualmente ao Pequeno Expediente'}
              </button>
            </div>

            {/* Collapsible Form to Add New Pequeno Expediente Item */}
            {showPeqManualForm && (
              <div className="bg-slate-50 border border-slate-200 rounded p-3 space-y-3 mt-2 animate-fadeIn">
                <span className="text-xs font-bold text-slate-700 uppercase tracking-wide block">
                  Inclusão Manual no Pequeno Expediente
                </span>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Tipo</label>
                    <select
                      value={newPeqItem.type}
                      onChange={(e) => setNewPeqItem({ ...newPeqItem, type: e.target.value as any })}
                      className="w-full bg-white border border-slate-300 rounded px-2 py-1.5 text-slate-900 outline-none focus:border-blue-600"
                    >
                      {PROPOSITION_TYPES.map((t) => (
                        <option key={t} value={t}>{t}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Número / Identificação</label>
                    <input
                      type="text"
                      value={newPeqItem.number}
                      onChange={(e) => setNewPeqItem({ ...newPeqItem, number: e.target.value })}
                      placeholder="Ex: Ofício nº 086/2026"
                      className="w-full bg-white border border-slate-300 rounded px-2 py-1.5 text-slate-900 outline-none focus:border-blue-600"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Autor / Origem</label>
                    <input
                      type="text"
                      value={newPeqItem.author}
                      onChange={(e) => setNewPeqItem({ ...newPeqItem, author: e.target.value })}
                      placeholder="Ex: Gabinete do Prefeito"
                      className="w-full bg-white border border-slate-300 rounded px-2 py-1.5 text-slate-900 outline-none focus:border-blue-600"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Ementa / Assunto Resumido</label>
                  <textarea
                    value={newPeqItem.summary}
                    onChange={(e) => setNewPeqItem({ ...newPeqItem, summary: e.target.value })}
                    rows={2}
                    placeholder="Ex: Encaminha relatório financeiro mensal para análise da Casa..."
                    className="w-full bg-white border border-slate-300 rounded p-2 text-xs text-slate-900 outline-none focus:border-blue-600 font-sans"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Encaminhamento / Destino Regimental</label>
                  <input
                    type="text"
                    value={newPeqItem.destination}
                    onChange={(e) => setNewPeqItem({ ...newPeqItem, destination: e.target.value })}
                    placeholder="Ex: Lido no Expediente e encaminhado à Comissão de Constituição e Justiça"
                    className="w-full bg-white border border-slate-300 rounded px-2 py-1.5 text-xs text-slate-900 outline-none focus:border-blue-600"
                  />
                </div>

                <button
                  type="button"
                  onClick={() => {
                    handleAddPeqItem();
                    setShowPeqManualForm(false);
                  }}
                  disabled={!newPeqItem.number || !newPeqItem.summary}
                  className="w-full py-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white rounded text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 shadow-xs"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Incluir Item no Pequeno Expediente
                </button>
              </div>
            )}

            {/* General notes box */}
            <div className="pt-2 border-t border-slate-100">
              <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Observações Gerais do Pequeno Expediente</label>
              <textarea
                value={pequenoExpedienteNotes}
                onChange={(e) => setPequenoExpedienteNotes(e.target.value)}
                rows={2}
                placeholder="Observações complementares..."
                className="w-full bg-slate-50 border border-slate-200 rounded p-2 text-xs text-slate-800 placeholder-slate-400 outline-none focus:border-blue-500 font-sans"
              />
            </div>
          </div>

          {/* Step 4: Agenda / Ordem do Dia (Deliberação e Votação) */}
          <div className="bg-white rounded-lg border border-slate-200 p-4 shadow-sm space-y-4">
            <div className="p-3 -m-4 mb-2 bg-slate-50 border-b border-slate-100 rounded-t-lg flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <FileText className="w-4 h-4 text-blue-600" />
                <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wide">
                  4. Ordem do Dia / Pauta de Votação ({agendaItems.length})
                </h3>
              </div>

              <div className="flex items-center gap-2">
                {processes && processes.length > 0 && (
                  <button
                    type="button"
                    onClick={handleImportFromAutuacao}
                    className="flex items-center gap-1.5 px-3 py-1 bg-amber-500 hover:bg-amber-600 text-white font-bold text-[11px] rounded transition-colors shadow-xs cursor-pointer"
                    title="Importar matérias autuadas no Módulo de Autuação diretamente para a Pauta da Sessão"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Carregar Processos Autuados ({processes.length})
                  </button>
                )}
                <span className="text-[10px] text-slate-500 font-mono hidden sm:inline">
                  Matérias em discussão e votação
                </span>
              </div>
            </div>

            {/* List of Current Agenda Items */}
            <div className="space-y-2.5">
              {agendaItems.length === 0 ? (
                <div className="p-3 bg-slate-50 border border-dashed border-slate-200 rounded text-center text-xs text-slate-500">
                  Nenhuma matéria registrada na Ordem do Dia. Importe a pauta em Word acima ou clique em "+ Incluir Nova Matéria Manualmente".
                </div>
              ) : (
                agendaItems.map((item, idx) => {
                  const isEditing = editingAgendaItemId === item.id;

                  if (isEditing && editingAgendaItemData) {
                    return (
                      <div key={item.id} className="bg-blue-50/70 border-2 border-blue-500 rounded-lg p-3 space-y-2.5">
                        <div className="flex items-center justify-between border-b border-blue-200 pb-1.5">
                          <span className="text-xs font-bold text-blue-900 flex items-center gap-1">
                            <Pencil className="w-3.5 h-3.5 text-blue-600" /> Alterar Matéria da Ordem do Dia (#{idx + 1})
                          </span>
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={handleSaveEditAgendaItem}
                              className="px-2.5 py-1 bg-green-600 hover:bg-green-700 text-white rounded text-[11px] font-bold flex items-center gap-1 transition-all cursor-pointer shadow-xs"
                            >
                              <Check className="w-3.5 h-3.5" /> Salvar
                            </button>
                            <button
                              type="button"
                              onClick={handleCancelEditAgendaItem}
                              className="px-2 py-1 bg-slate-200 hover:bg-slate-300 text-slate-700 rounded text-[11px] font-bold flex items-center gap-1 transition-all cursor-pointer"
                            >
                              <X className="w-3.5 h-3.5" /> Cancelar
                            </button>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
                          <div>
                            <label className="block text-[10px] font-bold text-slate-600 uppercase mb-0.5">Tipo</label>
                            <select
                              value={editingAgendaItemData.type}
                              onChange={(e) => setEditingAgendaItemData({ ...editingAgendaItemData, type: e.target.value as any })}
                              className="w-full bg-white border border-slate-300 rounded px-2 py-1 text-slate-900 text-xs"
                            >
                              {PROPOSITION_TYPES.map((t) => (
                                <option key={t} value={t}>{t}</option>
                              ))}
                            </select>
                          </div>

                          <div>
                            <label className="block text-[10px] font-bold text-slate-600 uppercase mb-0.5">Número/Ano</label>
                            <input
                              type="text"
                              value={editingAgendaItemData.number}
                              onChange={(e) => setEditingAgendaItemData({ ...editingAgendaItemData, number: e.target.value })}
                              className="w-full bg-white border border-slate-300 rounded px-2 py-1 text-slate-900 text-xs"
                            />
                          </div>

                          <div>
                            <label className="block text-[10px] font-bold text-slate-600 uppercase mb-0.5">Autor</label>
                            <input
                              type="text"
                              value={editingAgendaItemData.author}
                              onChange={(e) => setEditingAgendaItemData({ ...editingAgendaItemData, author: e.target.value })}
                              className="w-full bg-white border border-slate-300 rounded px-2 py-1 text-slate-900 text-xs"
                            />
                          </div>
                        </div>

                        <div>
                          <label className="block text-[10px] font-bold text-slate-600 uppercase mb-0.5">Ementa / Síntese</label>
                          <textarea
                            value={editingAgendaItemData.summary}
                            onChange={(e) => setEditingAgendaItemData({ ...editingAgendaItemData, summary: e.target.value })}
                            rows={2}
                            className="w-full bg-white border border-slate-300 rounded p-2 text-xs text-slate-900 font-sans"
                          />
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                          <div>
                            <label className="block text-[10px] font-bold text-slate-600 uppercase mb-0.5">Resultado da Votação</label>
                            <select
                              value={editingAgendaItemData.result}
                              onChange={(e) => setEditingAgendaItemData({ ...editingAgendaItemData, result: e.target.value as any })}
                              className="w-full bg-white border border-slate-300 rounded px-2 py-1 text-slate-900 text-xs"
                            >
                              <option value="aprovado">Aprovado</option>
                              <option value="rejeitado">Rejeitado</option>
                              <option value="pedido_vista">Pedido de Vista</option>
                              <option value="retirado">Retirado</option>
                            </select>
                          </div>

                          <div>
                            <label className="block text-[10px] font-bold text-slate-600 uppercase mb-0.5">Tipo de Votação</label>
                            <select
                              value={editingAgendaItemData.votingType}
                              onChange={(e) => setEditingAgendaItemData({ ...editingAgendaItemData, votingType: e.target.value as any })}
                              className="w-full bg-white border border-slate-300 rounded px-2 py-1 text-slate-900 text-xs"
                            >
                              <option value="unanimidade">Unanimidade</option>
                              <option value="maioria_simples">Maioria Simples</option>
                              <option value="maioria_qualificada">Maioria Qualificada (2/3)</option>
                              <option value="maioria_absoluta">Maioria Absoluta</option>
                            </select>
                          </div>
                        </div>

                        <div>
                          <label className="block text-[10px] font-bold text-slate-600 uppercase mb-0.5">Observações / Votos Contrários</label>
                          <input
                            type="text"
                            value={editingAgendaItemData.notes || ''}
                            onChange={(e) => setEditingAgendaItemData({ ...editingAgendaItemData, notes: e.target.value })}
                            placeholder="Ex: Voto contrário do Ver. Carlos Andrade"
                            className="w-full bg-white border border-slate-300 rounded px-2 py-1 text-slate-900 text-xs"
                          />
                        </div>
                      </div>
                    );
                  }

                  return (
                    <div
                      key={item.id}
                      className="bg-slate-50 border border-slate-200 rounded p-3 space-y-1.5 relative hover:border-slate-300 transition-all"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="w-5 h-5 rounded bg-slate-200 text-slate-700 font-bold text-[10px] flex items-center justify-center shrink-0">
                            {idx + 1}
                          </span>
                          <span className="font-bold text-xs text-blue-700">
                            {item.type} Nº {item.number}
                          </span>
                          <span className="text-[10px] text-slate-500">
                            Autoria: {item.author}
                          </span>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          <span className={`px-2 py-0.5 text-[10px] font-bold rounded uppercase border ${
                            formatResultLabel(item.result) === 'APROVADO'
                              ? 'bg-emerald-100 text-emerald-800 border-emerald-200'
                              : formatResultLabel(item.result) === 'REJEITADO'
                              ? 'bg-rose-100 text-rose-800 border-rose-200'
                              : 'bg-amber-100 text-amber-800 border-amber-200'
                          }`}>
                            {formatResultLabel(item.result)} ({formatVotingTypeLabel(item.votingType)})
                          </span>
                          <button
                            type="button"
                            onClick={() => handleStartEditAgendaItem(item)}
                            className="flex items-center gap-1 text-blue-700 hover:text-blue-900 hover:bg-blue-100/70 px-2 py-1 rounded text-[11px] font-bold transition-all cursor-pointer"
                            title="Alterar/Editar informações desta matéria"
                          >
                            <Pencil className="w-3 h-3 text-blue-600" /> Alterar
                          </button>
                          <button
                            type="button"
                            onClick={() => removeItem(item.id)}
                            className="text-slate-400 hover:text-red-600 p-1 cursor-pointer"
                            title="Remover matéria"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      <p className="text-xs text-slate-700 line-clamp-2 pl-7 font-sans">
                        {item.summary}
                      </p>

                      {item.notes && (
                        <p className="text-[10px] text-slate-500 italic pl-7 border-l-2 border-blue-500">
                          Obs: {item.notes}
                        </p>
                      )}
                    </div>
                  );
                })
              )}
            </div>

            {/* Manual Form Collapsed Toggle Button */}
            <div className="pt-1">
              <button
                type="button"
                onClick={() => setShowAgendaManualForm(!showAgendaManualForm)}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-300 rounded text-xs font-bold transition-all cursor-pointer"
              >
                {showAgendaManualForm ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                {showAgendaManualForm ? 'Ocultar Formulário Manual' : '+ Incluir Nova Matéria Manualmente na Ordem do Dia'}
              </button>
            </div>

            {/* Collapsible Add New Agenda Item Form */}
            {showAgendaManualForm && (
              <div className="bg-slate-50 border border-slate-200 rounded p-3 space-y-3 mt-2 animate-fadeIn">
                <span className="text-xs font-bold text-slate-700 uppercase tracking-wide block">
                  Inclusão Manual na Ordem do Dia
                </span>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Tipo</label>
                    <select
                      value={newItem.type}
                      onChange={(e) => setNewItem({ ...newItem, type: e.target.value as any })}
                      className="w-full bg-white border border-slate-300 rounded px-2 py-1.5 text-slate-900 outline-none focus:border-blue-600"
                    >
                      {PROPOSITION_TYPES.map((t) => (
                        <option key={t} value={t}>{t}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Número/Ano</label>
                    <input
                      type="text"
                      value={newItem.number}
                      onChange={(e) => setNewItem({ ...newItem, number: e.target.value })}
                      placeholder="Ex: 020/2026"
                      className="w-full bg-white border border-slate-300 rounded px-2 py-1.5 text-slate-900 outline-none focus:border-blue-600"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Autor</label>
                    <input
                      type="text"
                      value={newItem.author}
                      onChange={(e) => setNewItem({ ...newItem, author: e.target.value })}
                      placeholder="Ex: Vereador Beto Ribeiro"
                      className="w-full bg-white border border-slate-300 rounded px-2 py-1.5 text-slate-900 outline-none focus:border-blue-600"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Ementa / Resumo</label>
                  <textarea
                    value={newItem.summary}
                    onChange={(e) => setNewItem({ ...newItem, summary: e.target.value })}
                    rows={2}
                    placeholder="Descrição da matéria apreciada..."
                    className="w-full bg-white border border-slate-300 rounded p-2 text-xs text-slate-900 outline-none resize-none focus:border-blue-600"
                  />
                </div>

                <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2 pt-1">
                  <div className="flex items-center gap-3 text-xs">
                    <label className="flex items-center gap-1.5 text-slate-700 font-semibold">
                      <span>Resultado:</span>
                      <select
                        value={newItem.result}
                        onChange={(e) => setNewItem({ ...newItem, result: e.target.value as any })}
                        className="bg-white border border-slate-300 rounded px-2 py-1 text-slate-900"
                      >
                        <option value="aprovado">Aprovado</option>
                        <option value="rejeitado">Rejeitado</option>
                        <option value="pedido_vista">Pedido de Vista</option>
                        <option value="retirado">Retirado</option>
                      </select>
                    </label>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      handleAddAgendaItem();
                      setShowAgendaManualForm(false);
                    }}
                    className="flex items-center justify-center gap-1.5 px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded transition-all cursor-pointer shadow-sm"
                  >
                    <Plus className="w-3.5 h-3.5" /> Adicionar Matéria
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Step 5: Audio / Video or YouTube Link */}
          <AudioRecorder
            audioFileName={audioFileName}
            youtubeUrl={youtubeUrl}
            onYoutubeUrlChange={(url) => setYoutubeUrl(url)}
            onTranscriptGenerated={(notes) => setTranscriptNotes(notes)}
            councillors={councillors}
            sessionInfo={sessionInfo}
            onAudioReady={(base64, mime, name) => {
              setAudioBase64(base64);
              setAudioMimeType(mime);
              setAudioFileName(name);
            }}
          />

          <div className="bg-white rounded-xl border border-slate-200/90 p-5 shadow-sm space-y-3">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <label className="block text-xs sm:text-sm font-extrabold text-slate-700 uppercase tracking-wide">
                Notas do Grande Expediente, Pronunciamentos & Transcrição do Vídeo
              </label>
              {transcriptNotes && (
                <span className="text-xs font-extrabold text-emerald-800 bg-emerald-50 px-2.5 py-1 rounded-md border border-emerald-200">
                  {transcriptNotes.length} caracteres em notas/transcrição
                </span>
              )}
            </div>
            <textarea
              value={transcriptNotes}
              onChange={(e) => setTranscriptNotes(e.target.value)}
              rows={7}
              placeholder="Cole aqui as notas da sessão ou clique em 'Transcrever Áudio do Vídeo do YouTube (IA)' acima para gerar a transcrição automática do áudio da transmissão..."
              className="w-full bg-slate-50 border border-slate-200 rounded-lg p-3.5 text-xs sm:text-sm text-slate-900 outline-none focus:border-blue-600 font-mono leading-relaxed"
            />
            <p className="text-xs text-slate-500">
              A IA Gemini sintetizará a descrição de todas as falas, votações e o pronunciamento de cada vereador na redação regimental da Ata.
            </p>
          </div>

          {/* Step 6: Directives & Generate Action */}
          <div className="bg-[#1e293b] rounded-xl border border-slate-700 p-6 text-white shadow-md space-y-5">
            <div className="flex items-center gap-2.5 border-b border-slate-700 pb-3.5">
              <Sliders className="w-5 h-5 text-blue-400" />
              <h3 className="text-xs sm:text-sm font-extrabold text-blue-400 uppercase tracking-wider">
                Diretrizes de Redação Regimental
              </h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-xs sm:text-sm text-slate-200">
              <label className="flex items-center gap-2.5 bg-slate-900 p-3 rounded-lg border border-slate-700 cursor-pointer hover:border-slate-600">
                <input
                  type="checkbox"
                  checked={directives.formalLanguage}
                  onChange={(e) => setDirectives({ ...directives, formalLanguage: e.target.checked })}
                  className="w-4 h-4 accent-blue-600 rounded"
                />
                <span className="font-semibold">Tom formal e jurídico legislativo</span>
              </label>

              <label className="flex items-center gap-2.5 bg-slate-900 p-3 rounded-lg border border-slate-700 cursor-pointer hover:border-slate-600">
                <input
                  type="checkbox"
                  checked={directives.includeVotesDetail}
                  onChange={(e) => setDirectives({ ...directives, includeVotesDetail: e.target.checked })}
                  className="w-4 h-4 accent-blue-600 rounded"
                />
                <span className="font-semibold">Registro nominal de votos e abstenções</span>
              </label>

              <label className="flex items-center gap-2.5 bg-slate-900 p-3 rounded-lg border border-slate-700 cursor-pointer hover:border-slate-600">
                <input
                  type="checkbox"
                  checked={directives.writeNumbersInWords}
                  onChange={(e) => setDirectives({ ...directives, writeNumbersInWords: e.target.checked })}
                  className="w-4 h-4 accent-blue-600 rounded"
                />
                <span className="font-semibold">Numerais e horas por extenso</span>
              </label>

              <div className="bg-slate-900 p-3 rounded-lg border border-slate-700 flex items-center justify-between">
                <span className="font-semibold text-slate-300">Resumo das falas:</span>
                <span className="font-extrabold text-blue-400">2 a 4 linhas por vereador</span>
              </div>
            </div>

            {/* Action Button */}
            <div className="pt-2">
              <button
                disabled={isLoading}
                onClick={handleGenerate}
                className="w-full py-4 bg-blue-600 hover:bg-blue-700 text-white font-black text-xs sm:text-sm uppercase tracking-widest rounded-lg transition-all shadow-xl shadow-blue-900/30 flex items-center justify-center gap-2.5 cursor-pointer disabled:opacity-50"
              >
                {isLoading ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>{loadingStep || 'Redigindo Ata com IA Gemini...'}</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-5 h-5 text-amber-300" />
                    <span>REDIGIR ATA OFICIAL COMPLETA COM IA GEMINI</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
