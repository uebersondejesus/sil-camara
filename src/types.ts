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
  matricula?: string; // e.g. "001/2026"
  cpf?: string; // e.g. "123.456.789-00"
  accessPin?: string; // PIN numérico de 4 a 6 dígitos (ex: 1234)
  accessPassword?: string; // Senha alfanumérica pessoal
  email?: string;
  phone?: string;
  biometryRegistered?: boolean;
  isBlocked?: boolean;
  lastLoginAt?: string;
  photoUrl?: string;
  justifiedReason?: string;
  arrivalTime?: string;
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

export type PequenoExpedienteStatus = 'pendente' | 'lida' | 'retirada';

export interface PequenoExpedienteItem {
  id: string;
  type: PropositionType | string;
  number: string; // e.g. "Ofício nº 085/2026"
  author: string; // e.g. "Poder Executivo Municipal"
  summary: string; // Ementa ou assunto
  destination?: string; // e.g. "Lido no Expediente e encaminhado à CCJ"
  notes?: string;
  status?: PequenoExpedienteStatus;
  readAt?: string;
  withdrawalReason?: string;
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
  processNumber?: string;
  protocolNumber?: string;
  projectNumber?: string;
  year?: string | number;
}

export interface SpeechItem {
  id: string;
  councillorName: string;
  section: 'Pequeno Expediente' | 'Grande Expediente' | 'Explicações Pessoais' | 'Ordem do Dia';
  summary2to4Lines: string;
  timestamp?: string;
}

export interface BoardSubstitution {
  role: 'Presidente' | 'Vice-Presidente' | '1º Secretário' | '2º Secretário' | string;
  originalMemberId?: string;
  originalMemberName: string;
  substituteCouncillorId: string;
  substituteCouncillorName: string;
  reason?: string;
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
  location: string; // Padrão: "Plenário Vereador Hugo Coelho"
  presidentName: string;
  secretaryName: string;
  firstSecretaryName?: string;
  vicePresidentName?: string;
  secondSecretaryName?: string;
  boardSubstitutions?: BoardSubstitution[];
  substitutedPresidentName?: string;
  substitutedSecretaryName?: string;
  substitutedVicePresidentName?: string;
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
  youtubeUrl?: string;
  youtubeVideoId?: string;
  youtubeTitle?: string;
  youtubeMetadata?: string;
  youtubeThumbnail?: string;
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
  author?: string;
  documentType: PropositionType | string;
  acronym?: string; // e.g. "PL", "PLC", "PDL", "PELO", "REQ"
  documentNumber: string; // e.g. "Ofício nº 088/2026" ou "PL nº 020/2026"
  projectNumber?: string; // e.g. "2880" ou "2.880"
  autuacaoNumber?: string; // e.g. "2180" ou "2.180"
  protocolDate?: string; // e.g. "15/05/2020" ou "2020-05-15"
  autuacaoDate?: string; // e.g. "18/05/2020" ou "2020-05-18"
  propositionDate?: string; // e.g. "15/05/2020" ou "2020-05-15"
  summary: string; // Ementa ou assunto principal do documento
  content?: string; // Texto integral ou anexo do documento
  targetDepartment?: string; // e.g. "Mesa Diretora", "Secretaria Geral", "Procuradoria"
  status: 'recebido' | 'autuado' | 'encaminhado' | 'arquivado';
  processId?: string; // ID do processo autuado (se houver)
  processNumber?: string; // Número oficial do processo autuado no padrão (n.processo/n.projeto/ano) ex: "2.180/2.880/2020"
  pdfUrl?: string; // Link direto do PDF do Portal de Transparência
  pdfTitle?: string; // Título do arquivo PDF
  attachments?: { id: string; title: string; url: string; midia?: string }[];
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
  | 'em_analise_juridica'
  | 'pronto_para_pauta'
  | 'em_discussao_plenario'
  | 'aprovado'
  | 'rejeitado'
  | 'sancionado'
  | 'promulgado'
  | 'arquivado';

export interface CommitteeMember {
  councillorId: string;
  councillorName: string;
  role: 'presidente' | 'relator' | 'membro' | 'suplente';
  party?: string;
}

export interface CommissionOpinion {
  id: string;
  commissionId: string;
  commissionName: string;
  processId: string;
  processNumber: string;
  propositionTitle: string;
  rapporteurName: string;
  opinionType: 'favoravel' | 'favoravel_com_emendas' | 'contrario' | 'pela_inconstitucionalidade';
  summary: string;
  justification: string;
  conclusionText: string;
  votes: {
    councillorName: string;
    vote: 'favoravel' | 'contrario' | 'abstencao';
  }[];
  date: string;
  status: 'rascunho' | 'aprovado' | 'encaminhado_ao_plenario';
}

export interface StandingCommittee {
  id: string;
  name: string;
  acronym: string;
  description: string;
  members: CommitteeMember[];
  meetingSchedule?: string;
}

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
  processNumber: string; // Número oficial no padrão (n.processo/n.projeto/ano) e.g. "2.180/2.880/2020" ou "13.059/3.303/2026"
  category: ProcessCategory;
  protocolId?: string;
  protocolNumber?: string;
  propositionType: PropositionType | string;
  type?: string;
  acronym?: string; // e.g. "PL", "PLC", "PDL", "PELO", "REQ"
  propositionNumber: string; // e.g. "2880" ou "020/2026"
  number?: string;
  projectNumber?: string; // e.g. "2880" ou "2.880"
  autuacaoNumber?: string; // e.g. "2180" ou "2.180"
  year: number;
  author: string;
  summary: string;
  urgency: ProcessUrgency;
  currentLocation?: string; // e.g. "Gabinete do Presidente", "Secretaria da Câmara", "Assessoria Jurídica", "CCJR"
  commission?: string; // e.g. "Comissão de Constituição, Justiça e Redação"
  rapporteur?: string; // Relator designado e.g. "Vereador Alexandre Neto"
  status: ProcessStatus;
  votingResult?: string;
  protocolDate?: string; // e.g. "15/05/2020"
  autuacaoDate?: string; // e.g. "18/05/2020"
  propositionDate?: string; // e.g. "15/05/2020"
  createdAt: string;
  updatedAt: string;
  tramitacoes: ProcessTramitacao[];
  coverSheetNotes?: string;
  finalDecision?: string;
  presentationDate?: string; // Data da apresentação em Plenário (Pequeno Expediente)
  presentationSessionId?: string; // ID da Sessão em que foi apresentado
  presentationSessionDate?: string; // Data formatada da Sessão
  presentationSessionType?: string; // Tipo da Sessão (ordinaria, extraordinaria)
  votingDate?: string; // Data em que foi discutido/votado na Ordem do Dia
  votingDates?: string[]; // Todas as datas de votação
  votingSessionId?: string; // ID da Sessão onde ocorreu a votação
  votingSessions?: { sessionId: string; date: string; stage?: string; commissions?: string; result?: string }[];
  votingStage?: string; // Estágio de votação (ex: "Discussão e Votação Única", "1ª Discussão e Votação")
  pdfUrl?: string; // Link direto do PDF do Portal de Transparência de Itapuranga
  pdfTitle?: string; // Título do arquivo PDF
  attachments?: { id: string; title: string; url: string; midia?: string }[];
}

// ==========================================
// USUÁRIO LOGADO & PERFIL DO PARLAMENTAR
// ==========================================
export interface UserSessionProfile {
  id: string;
  name: string;
  role: 'councillor' | 'admin' | 'mesa';
  councillorId?: string;
  parliamentaryName?: string;
  party?: string;
  email?: string;
  matricula?: string;
  authenticatedAt?: string;
  authMethod?: 'senha' | 'password' | 'pin' | 'biometria' | 'admin' | 'painel';
}

// ==========================================
// ELEIÇÃO DA MESA DIRETORA (REGIMENTO ITAPURANGA)
// ==========================================
export type MesaSlateRole = 'Presidente' | 'Vice-Presidente' | 'Secretário' | 'Suplente de Secretário';

export interface MesaSlateCandidate {
  councillorId: string;
  role: MesaSlateRole;
}

export interface MesaSlate {
  id: string;
  number: number; // e.g. 1, 2
  name: string; // e.g. "Chapa 1 - Renovação & Trabalho"
  presidentId: string;
  vicePresidentId: string;
  secretaryId: string;
  substituteSecretaryId: string;
  registeredAt: string;
  notes?: string;
}

export interface MesaElectionVote {
  councillorId: string;
  councillorName: string;
  vote: string; // slate id, or 'branco', 'abstencao', 'ausente'
  timestamp: string;
}

export interface MesaElectionSession {
  id: string;
  sessionId?: string; // vínculo opcional com a Sessão Plenária
  sessionNumber?: string;
  sessionDate: string;
  biennio: '1º Biênio' | '2º Biênio';
  legislatura?: string;
  status: 'presenca' | 'chapas' | 'votacao' | 'proclamada';
  councillorsAttendance: { councillorId: string; status: AttendanceStatus | 'ausente' }[];
  slates: MesaSlate[];
  votes: MesaElectionVote[];
  winnerSlateId?: string;
  proclamationText?: string;
  concludedAt?: string;
}


