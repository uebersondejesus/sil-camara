export type SessionType = 'ordinaria' | 'extraordinaria' | 'solene' | 'especial';

export type LegislativeRole = 'Presidente' | 'Vice-Presidente' | '1º Secretário' | '2º Secretário' | 'Vereador';

export type AttendanceStatus = 'presente' | 'ausente_justificado' | 'ausente_injustificado' | 'licenciado';

export type VotingResult = 'aprovado' | 'rejeitado' | 'pedido_vista' | 'retirado' | 'sobrestado' | 'pendente';

export type VotingType = 'unanimidade' | 'maioria_simples' | 'maioria_qualificada' | 'nominal';

export interface Councillor {
  id: string;
  fullName: string; // e.g. "João Carlos da Silva"
  parliamentaryName: string; // e.g. "Vereador João Silva"
  party: string; // e.g. "MDB", "PL", "PT"
  role: LegislativeRole;
  status: AttendanceStatus;
}

export type PropositionType =
  | 'Projeto de Lei'
  | 'Projeto de Lei Complementar'
  | 'Projeto de Decreto Legislativo'
  | 'Projeto de Resolução'
  | 'Proposta de Emenda à Lei Orgânica'
  | 'Requerimento'
  | 'Moção'
  | 'Indicação'
  | 'Ofício'
  | 'Ofício do Executivo'
  | 'Correspondência'
  | 'Relatório'
  | 'Parecer'
  | 'Parecer de Comissão'
  | 'Veto'
  | 'Prestação de Contas'
  | 'Pedido de Informação'
  | 'Substitutivo'
  | 'Outro';

export interface PequenoExpedienteItem {
  id: string;
  type: PropositionType | string;
  number: string; // e.g. "Ofício nº 085/2026"
  author: string; // e.g. "Poder Executivo Municipal"
  summary: string; // Ementa ou assunto
  destination?: string; // e.g. "Lido no Expediente e encaminhado à CCJ"
  notes?: string;
}

export interface AgendaItem {
  id: string;
  type: PropositionType | string;
  number: string; // e.g. "015/2026"
  author: string; // e.g. "Poder Executivo" ou "Vereador João Silva"
  summary: string; // Ementa
  result: VotingResult;
  votingType: VotingType;
  votesInFavor?: string[];
  votesAgainst?: string[];
  abstentions?: string[];
  notes?: string;
}

export interface SpeechItem {
  id: string;
  councillorName: string;
  section: 'Pequeno Expediente' | 'Grande Expediente' | 'Explicações Pessoais' | 'Ordem do Dia';
  summary2to4Lines: string;
  timestamp?: string;
}

export interface SessionInfo {
  chamberName: string; // e.g. "Câmara Municipal de Itapuranga"
  state: string; // e.g. "GO"
  legislature: string; // e.g. "19ª Legislatura (2025-2028)"
  legislativeSession: string; // e.g. "2ª Sessão Legislativa"
  sessionType: SessionType;
  sessionNumber: string; // e.g. "14ª"
  date: string; // e.g. "07/08/2026"
  startTime: string; // e.g. "19:00"
  endTime: string; // e.g. "21:30"
  location: string; // e.g. "Plenário Ulisses Guimarães"
  presidentName: string;
  secretaryName: string;
}

export interface AtaDraft {
  id: string;
  sessionInfo: SessionInfo;
  councillors: Councillor[];
  pequenoExpedienteItems?: PequenoExpedienteItem[];
  pequenoExpedienteNotes?: string;
  agendaItems: AgendaItem[];
  speeches: SpeechItem[];
  fullAtaText: string;
  templateModelUsed: string;
  status: 'rascunho' | 'em_revisao' | 'aprovada' | 'assinada';
  createdAt: string;
  updatedAt: string;
  auditNotes?: string[];
}

export interface GenerateAtaRequest {
  sessionInfo: SessionInfo;
  councillors: Councillor[];
  pequenoExpedienteItems?: PequenoExpedienteItem[];
  pequenoExpedienteNotes?: string;
  agendaItems: AgendaItem[];
  audioNotesOrTranscript?: string;
  audioBase64?: string;
  audioMimeType?: string;
  referenceTemplate: string;
  directives?: {
    formalLanguage: boolean;
    speechSummaryLines: string; // "2 a 4 linhas"
    includeVotesDetail: boolean;
    writeNumbersInWords: boolean;
  };
}

export interface GenerateAtaResponse {
  success: boolean;
  fullAtaText: string;
  processedAgendaItems: AgendaItem[];
  processedSpeeches: SpeechItem[];
  quorumStatus: {
    total: number;
    present: number;
    absent: number;
    hasQuorum: boolean;
  };
  auditNotes: string[];
  error?: string;
}

// ==========================================
// MÓDULO DE PROTOCOLO DE DOCUMENTOS
// ==========================================
export type ProtocolOrigin = 'Poder Executivo' | 'Poder Legislativo' | 'Cidadão / Eleitor' | 'Entidade / Associação' | 'Outro Organismo';

export interface DocumentProtocol {
  id: string;
  protocolNumber: string; // e.g. "PROT-2026/00104"
  date: string; // ISO date e.g. "2026-08-07"
  time: string; // e.g. "09:30"
  originType: ProtocolOrigin;
  authorName: string; // e.g. "Prefeito Municipal", "Vereador Beto Ribeiro", "Associação Comercial"
  documentType: PropositionType | string;
  documentNumber: string; // e.g. "Ofício nº 088/2026" ou "PL nº 020/2026"
  summary: string; // Ementa ou assunto principal do documento
  content?: string; // Texto integral ou anexo do documento
  targetDepartment?: string; // e.g. "Mesa Diretora", "Secretaria Geral", "Procuradoria"
  status: 'recebido' | 'autuado' | 'encaminhado' | 'arquivado';
  processId?: string; // ID do processo autuado (se houver)
  processNumber?: string; // Número do processo autuado (e.g. "PL-020/2026")
  createdAt: string;
}

// ==========================================
// MÓDULO DE AUTUAÇÃO E TRAMITAÇÃO
// ==========================================
export type ProcessCategory = 'processo_legislativo' | 'processo_administrativo';

export type ProcessUrgency = 'normal' | 'urgencia' | 'urgencia_especial';

export type ProcessStatus = 
  | 'autuado'
  | 'em_comissao'
  | 'pronto_para_pauta'
  | 'em_discussao_plenario'
  | 'aprovado'
  | 'rejeitado'
  | 'sancionado'
  | 'promulgado'
  | 'arquivado';

export interface ProcessTramitacao {
  id: string;
  date: string; // e.g. "2026-08-07"
  time: string; // e.g. "10:15"
  origin: string; // e.g. "Protocolo Geral", "CCJR", "Mesa Diretora"
  destination: string; // e.g. "Comissão de Finanças", "Plenário"
  action: string; // e.g. "Envio para emissão de parecer", "Lido no Pequeno Expediente", "Parecer Favorável"
  despacho?: string; // Despacho / Despacho assinado
  responsible: string; // e.g. "Presidente da Câmara", "Relator"
  attachmentName?: string;
}

export interface LegislativeProcess {
  id: string;
  processNumber: string; // e.g. "PL-020/2026" ou "PA-005/2026"
  category: ProcessCategory;
  protocolId?: string;
  protocolNumber?: string;
  propositionType: PropositionType | string;
  propositionNumber: string; // e.g. "020/2026"
  year: number;
  author: string;
  summary: string;
  urgency: ProcessUrgency;
  commission?: string; // e.g. "Comissão de Constituição, Justiça e Redação"
  rapporteur?: string; // Relator designado e.g. "Vereador Alexandre Neto"
  status: ProcessStatus;
  createdAt: string;
  updatedAt: string;
  tramitacoes: ProcessTramitacao[];
  coverSheetNotes?: string;
  finalDecision?: string;
}

