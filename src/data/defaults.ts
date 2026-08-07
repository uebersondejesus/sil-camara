import { Councillor, SessionInfo, AgendaItem, SpeechItem, PequenoExpedienteItem } from '../types';

export const DEFAULT_CHAMBER_NAME = "Câmara Municipal de Itapuranga";
export const DEFAULT_STATE = "GO";

export const DEFAULT_COUNCILLORS: Councillor[] = [
  {
    id: "c1",
    fullName: "Antônio Carlos de Oliveira",
    parliamentaryName: "Vereador Toninho de Oliveira",
    party: "MDB",
    role: "Presidente",
    status: "presente",
  },
  {
    id: "c2",
    fullName: "Maria Lúcia Fernandes Guimarães",
    parliamentaryName: "Vereadora Professora Lucinha",
    party: "UNIÃO",
    role: "Vice-Presidente",
    status: "presente",
  },
  {
    id: "c3",
    fullName: "Roberto Ribeiro da Silva",
    parliamentaryName: "Vereador Beto Ribeiro",
    party: "PL",
    role: "1º Secretário",
    status: "presente",
  },
  {
    id: "c4",
    fullName: "Cláudio José dos Santos",
    parliamentaryName: "Vereador Claudinho",
    party: "PP",
    role: "2º Secretário",
    status: "presente",
  },
  {
    id: "c5",
    fullName: "Alexandre Pereira Neto",
    parliamentaryName: "Vereador Alexandre Neto",
    party: "PSD",
    role: "Vereador",
    status: "presente",
  },
  {
    id: "c6",
    fullName: "Aparecida das Graças Souza",
    parliamentaryName: "Vereadora Cida Souza",
    party: "PT",
    role: "Vereador",
    status: "presente",
  },
  {
    id: "c7",
    fullName: "Francisco de Assis Lima",
    parliamentaryName: "Vereador Chiquinho Lima",
    party: "MDB",
    role: "Vereador",
    status: "presente",
  },
  {
    id: "c8",
    fullName: "Gerson Martins Barbosa",
    parliamentaryName: "Vereador Gerson Barbosa",
    party: "REPUBLICANOS",
    role: "Vereador",
    status: "presente",
  },
  {
    id: "c9",
    fullName: "José Eduardo Rodrigues",
    parliamentaryName: "Vereador Zé Eduardo",
    party: "PSDB",
    role: "Vereador",
    status: "presente",
  },
  {
    id: "c10",
    fullName: "Luciano Ramos de Almeida",
    parliamentaryName: "Vereador Luciano Ramos",
    party: "PDT",
    role: "Vereador",
    status: "presente",
  },
  {
    id: "c11",
    fullName: "Waldir Pereira de Castro",
    parliamentaryName: "Vereador Waldir de Castro",
    party: "PRD",
    role: "Vereador",
    status: "ausente_justificado",
  },
];

export const DEFAULT_TEMPLATE_MODEL = `ATA DA [NÚMERO_SESSÃO] SESSÃO [TIPO_SESSÃO] DA [NÚMERO_LEGISLATURA] LEGISLATURA DA CÂMARA MUNICIPAL DE [NOME_CÂMARA], REALIZADA EM [DATA].

Aos [DIA_EXTENSO] dias do mês de [MÊS_EXTENSO] do ano de dois mil e vinte e seis, às [HORÁRIO_INÍCIO], no Plenário da Câmara Municipal de [NOME_CÂMARA], localizado no [LOCAL], sob a Presidência do Vereador [NOME_PRESIDENTE] e secretariada pelo Vereador [NOME_SECRETÁRIO], reuniu-se ordinariamente o Poder Legislativo Municipal. 

EXPEDIENTE E VERIFICAÇÃO DE QUÓRUM:
Registrou-se a presença dos seguintes Senhores Vereadores: [LISTA_VEREADORES_PRESENTES]. Verificado o quórum regimental com a presença de [NÚMERO_PRESENTES] parlamentares, o Senhor Presidente declarou aberta a sessão com a seguinte invocação: "Sob a proteção de Deus e em nome do povo de [NOME_CÂMARA], declaramos abertos os nossos trabalhos". Registrou-se a ausência justificada do Vereador [LISTA_VEREADORES_AUSENTES].

LEITURA E APRECIAÇÃO DA ATA ANTERIOR:
Colocada em discussão e votação a Ata da Sessão anterior, a mesma foi APROVADA por unanimidade dos presentes, sem restrições nem emendas.

PEQUENO EXPEDIENTE:
Apresentação das matérias lidas no expediente: [MENCIONAR CORRESPONDÊNCIAS E OFÍCIOS RECEBIDOS DO EXECUTIVO E DE TERCEIROS].

ORDEM DO DIA:
Passou-se imediatamente à apreciação das matérias constantes da Pauta da Ordem do Dia:

1. [TIPO_MATÉRIA] Nº [NÚMERO_MATÉRIA] – Autoria: [AUTOR_MATÉRIA]. Ementa: [EMENTA_MATÉRIA]. Em discussão e votação. Resultado: [RESULTADO_VOTAÇÃO], com [TIPO_VOTAÇÃO] dos presentes. Votos contrários: [VOTOS_CONTRÁRIOS]. Abstenções: [ABSTENÇÕES].

2. [TIPO_MATÉRIA] Nº [NÚMERO_MATÉRIA] – Autoria: [AUTOR_MATÉRIA]. Ementa: [EMENTA_MATÉRIA]. Em discussão e votação. Resultado: [RESULTADO_VOTAÇÃO], com [TIPO_VOTAÇÃO] dos presentes.

GRANDE EXPEDIENTE E EXPLICAÇÕES PESSOAIS:
Franqueada a palavra aos Senhores Vereadores inscritos para o Grande Expediente e Explicações Pessoais:

- O Vereador [NOME_VEREADOR_1] usou da palavra para [RESUMO_IMPESSOAL_DE_2_A_4_LINHAS_SOBRE_OS_TEMAS_ABORDADOS_NA_FALA].
- A Vereadora [NOME_VEREADOR_2] usou da palavra para [RESUMO_IMPESSOAL_DE_2_A_4_LINHAS_SOBRE_OS_TEMAS_ABORDADOS_NA_FALA].

ENCERRAMENTO:
Nada mais havendo a tratar, o Senhor Presidente agradeceu a presença de todos e declarou encerrada a presente Sessão às [HORÁRIO_TÉRMINO], determinando a lavratura da presente Ata que, após lida e aprovada, será assinada pela Mesa Diretora e demais Vereadores presentes.

Plenário da Câmara Municipal de [NOME_CÂMARA], em [DATA].

_____________________________________________
[NOME_PRESIDENTE] - Presidente da Mesa Diretora

_____________________________________________
[NOME_SECRETÁRIO] - 1º Secretário da Mesa Diretora

_____________________________________________
Demais Vereadores Presentes
`;

export const DEFAULT_SESSION_INFO: SessionInfo = {
  chamberName: "Câmara Municipal de Itapuranga",
  state: "GO",
  legislature: "19ª Legislatura (2025-2028)",
  legislativeSession: "2ª Sessão Legislativa",
  sessionType: "ordinaria",
  sessionNumber: "14ª",
  date: "07/08/2026",
  startTime: "19:00",
  endTime: "21:15",
  location: "Plenário Ulisses Guimarães",
  presidentName: "Antônio Carlos de Oliveira",
  secretaryName: "Roberto Ribeiro da Silva",
};

export const DEFAULT_SAMPLE_PEQUENO_EXPEDIENTE: PequenoExpedienteItem[] = [
  {
    id: "peq1",
    type: "Ofício",
    number: "Ofício nº 085/2026",
    author: "Gabinete do Prefeito Municipal",
    summary: "Encaminha o Balancete Financeiro e Orçamentário referente ao mês anterior para apreciação e arquivamento.",
    destination: "Lido no Expediente e arquivado.",
  },
  {
    id: "peq2",
    type: "Projeto de Lei",
    number: "PL nº 019/2026",
    author: "Vereador Alexandre Neto",
    summary: "Institui o Programa Municipal de Incentivo à Leitura e Apoio às Bibliotecas Comunitárias de Itapuranga.",
    destination: "Lido no Expediente e encaminhado à Comissão de Constituição, Justiça e Redação (CCJR).",
  },
  {
    id: "peq3",
    type: "Requerimento",
    number: "Req. nº 043/2026",
    author: "Vereadora Cida Souza",
    summary: "Solicita a instalação de abrigo de passageiros e iluminação no ponto de ônibus em frente ao Posto de Saúde Central.",
    destination: "Apresentado e encaminhado para inclusão em Pauta futura.",
  },
];

export const DEFAULT_SAMPLE_AGENDA: AgendaItem[] = [
  {
    id: "item1",
    type: "Projeto de Lei",
    number: "018/2026",
    author: "Poder Executivo Municipal",
    summary: "Dispõe sobre a abertura de crédito adicional suplementar no orçamento vigente para reformas das Escolas Municipais e aquisição de transporte escolar.",
    result: "aprovado",
    votingType: "unanimidade",
    votesInFavor: ["Antônio Carlos de Oliveira", "Maria Lúcia Fernandes Guimarães", "Roberto Ribeiro da Silva", "Cláudio José dos Santos", "Alexandre Pereira Neto", "Aparecida das Graças Souza", "Francisco de Assis Lima", "Gerson Martins Barbosa", "José Eduardo Rodrigues", "Luciano Ramos de Almeida"],
    votesAgainst: [],
    abstentions: [],
    notes: "Aprovado em 2ª e definitiva votação em regime de urgência especial.",
  },
  {
    id: "item2",
    type: "Requerimento",
    number: "042/2026",
    author: "Vereador Beto Ribeiro",
    summary: "Solicita ao Secretário Municipal de Obras aoperação tapa-buracos e recapeamento asfáltico na Avenida Bernardo Sayão, Bairro Alto da Boa Vista.",
    result: "aprovado",
    votingType: "unanimidade",
    votesInFavor: [],
    votesAgainst: [],
    abstentions: [],
    notes: "Aprovado por aclamação de todos os presentes.",
  },
  {
    id: "item3",
    type: "Moção",
    number: "009/2026",
    author: "Vereadora Professora Lucinha",
    summary: "Moção de Aplausos e Congratulações aos profissionais da Saúde do Hospital Municipal pelos relevantes serviços prestados à comunidade itapuranguense.",
    result: "aprovado",
    votingType: "unanimidade",
    votesInFavor: [],
    votesAgainst: [],
    abstentions: [],
  },
];

export const DEFAULT_SAMPLE_TRANSCRIPT = `Resumo do Áudio da 14ª Sessão Ordinária:
Abertura às 19:00 pelo Presidente Toninho de Oliveira. Secretário Beto Ribeiro fez a chamada dos 11 vereadores. Presentes 10 vereadores, ausente com justificativa médica o Vereador Waldir de Castro.
Leitura da ata da sessão anterior aprovada por todos.

Ordem do Dia:
1. Projeto de Lei 018/2026 do Prefeito sobre crédito suplementar para reformas das escolas. O Vereador Alexandre Neto pediu a palavra e defendeu a urgência dos recursos antes do retorno das aulas. Colocado em votação, aprovado por unanimidade (10 votos a favor, nenhum contrário).
2. Requerimento 042/2026 do Vereador Beto Ribeiro sobre asfaltamento no Alto da Boa Vista. Colocado em votação e aprovado por unanimidade.
3. Moção 009/2026 da Profe Lucinha para os profissionais de saúde. Aprovada por unanimidade.

Grande Expediente e Explicações Pessoais:
- Vereador Alexandre Neto: Usou a palavra para parabenizar a aprovação do PL 018/2026. Destacou a importância de fiscalizar as obras escolares e solicitou também iluminação pública para o setor rural.
- Vereadora Professora Lucinha: Usou a palavra para agradecer aos vereadores pela aprovação da Moção de Aplausos aos profissionais da saúde. Cobrou da secretaria de assistência social maior apoio às famílias vulneráveis do município.
- Vereador Zé Eduardo: Parabenizou a Mesa Diretora pela condução célere da sessão. Abordou a necessidade de manutenção das estradas vicinais para o escoamento da safra e fez um apelo à empresa de energia sobre constantes quedas de luz.

Sessão encerrada às 21:15 pelo Presidente Toninho de Oliveira.
`;

export const DEFAULT_SAMPLE_PROTOCOLS: any[] = [
  {
    id: "prot_2026_00101",
    protocolNumber: "PROT-2026/00101",
    date: "2026-08-05",
    time: "09:15",
    originType: "Poder Executivo",
    authorName: "Prefeito Municipal de Itapuranga",
    documentType: "Projeto de Lei",
    documentNumber: "018/2026",
    summary: "Dispõe sobre a abertura de crédito adicional suplementar no orçamento vigente para reformas das Escolas Municipais e aquisição de transporte escolar.",
    content: "EXCELENTÍSSIMO SENHOR PRESIDENTE DA CÂMARA MUNICIPAL DE ITAPURANGA,\n\nSubmetemos à elevada apreciação dessa Egrégia Casa de Leis o presente Projeto de Lei nº 018/2026, que autoriza o Poder Executivo a abrir crédito suplementar destinado às melhorias das unidades de ensino municipais...",
    targetDepartment: "Secretaria Geral da Câmara",
    status: "autuado",
    processId: "proc_2026_pl018",
    processNumber: "PL-018/2026",
    createdAt: "2026-08-05T09:15:00Z"
  },
  {
    id: "prot_2026_00102",
    protocolNumber: "PROT-2026/00102",
    date: "2026-08-06",
    time: "14:30",
    originType: "Poder Legislativo",
    authorName: "Vereador Alexandre Neto",
    documentType: "Projeto de Lei",
    documentNumber: "019/2026",
    summary: "Institui o Programa Municipal de Incentivo à Leitura e Apoio às Bibliotecas Comunitárias de Itapuranga.",
    content: "O VEREADOR ALEXANDRE PEREIRA NETO, no uso de suas atribuições regimentais, apresenta o Projeto de Lei nº 019/2026, visando estimular o acesso à leitura no município...",
    targetDepartment: "Comissão de Constituição, Justiça e Redação",
    status: "autuado",
    processId: "proc_2026_pl019",
    processNumber: "PL-019/2026",
    createdAt: "2026-08-06T14:30:00Z"
  },
  {
    id: "prot_2026_00103",
    protocolNumber: "PROT-2026/00103",
    date: "2026-08-07",
    time: "08:45",
    originType: "Poder Executivo",
    authorName: "Gabinete do Prefeito Municipal",
    documentType: "Ofício do Executivo",
    documentNumber: "Ofício nº 088/2026",
    summary: "Solicita cessão de uso do auditório da Câmara para realização da Conferência Municipal de Saúde.",
    content: "Senhor Presidente, solicitamos a autorização de uso das dependências do Plenário no dia 25 de agosto para a realização da 8ª Conferência Municipal de Saúde...",
    targetDepartment: "Mesa Diretora",
    status: "recebido",
    createdAt: "2026-08-07T08:45:00Z"
  },
  {
    id: "prot_2026_00104",
    protocolNumber: "PROT-2026/00104",
    date: "2026-08-07",
    time: "10:20",
    originType: "Entidade / Associação",
    authorName: "Associação Comercial e Industrial de Itapuranga (ACII)",
    documentType: "Correspondência",
    documentNumber: "Carta nº 012/2026",
    summary: "Solicita criação de incentivos fiscais para empresas locais e apoio à feira de negócios da agricultura familiar.",
    content: "A DIRETORIA DA ACII vem mui respeitosamente solicitar o apoio da Câmara Municipal para articulação do projeto de incentivo ao comércio local...",
    targetDepartment: "Comissão de Desenvolvimento Econômico",
    status: "recebido",
    createdAt: "2026-08-07T10:20:00Z"
  }
];

export const DEFAULT_SAMPLE_PROCESSES: any[] = [
  {
    id: "proc_2026_pl018",
    processNumber: "PL-018/2026",
    category: "processo_legislativo",
    protocolId: "prot_2026_00101",
    protocolNumber: "PROT-2026/00101",
    propositionType: "Projeto de Lei",
    propositionNumber: "018/2026",
    year: 2026,
    author: "Poder Executivo Municipal",
    summary: "Dispõe sobre a abertura de crédito adicional suplementar no orçamento vigente para reformas das Escolas Municipais e aquisição de transporte escolar.",
    urgency: "urgencia_especial",
    commission: "Comissão de Constituição, Justiça e Redação (CCJR)",
    rapporteur: "Vereador Alexandre Neto",
    status: "aprovado",
    createdAt: "2026-08-05T09:30:00Z",
    updatedAt: "2026-08-07T21:00:00Z",
    coverSheetNotes: "Tramitação autuada sob regime de Urgência Especial. Aprovado em Plenário na 14ª Sessão Ordinária.",
    finalDecision: "Aprovado por unanimidade dos presentes em 07/08/2026. Encaminhado para sanção do Executivo.",
    tramitacoes: [
      {
        id: "tram_1",
        date: "2026-08-05",
        time: "09:30",
        origin: "Protocolo Geral",
        destination: "Mesa Diretora",
        action: "Autuação e Abertura do Processo Legislativo",
        despacho: "Autuado e numerado como Processo Legislativo PL-018/2026.",
        responsible: "Serviço de Protocolo e Redação"
      },
      {
        id: "tram_2",
        date: "2026-08-05",
        time: "11:00",
        origin: "Mesa Diretora",
        destination: "CCJR - Comissão de Constituição, Justiça e Redação",
        action: "Encaminhamento para Emissão de Parecer",
        despacho: "Designo o Vereador Alexandre Neto como Relator para emitir parecer conclusivo no prazo de 24 horas.",
        responsible: "Presidente Antônio Carlos de Oliveira"
      },
      {
        id: "tram_3",
        date: "2026-08-06",
        time: "16:00",
        origin: "CCJR",
        destination: "Mesa Diretora",
        action: "Emissão de Parecer Favorável com Urgência",
        despacho: "Parecer de Constitucionalidade e Legalidade de nº 012/2026 devidamente aprovado pela Comissão.",
        responsible: "Relator Alexandre Neto"
      },
      {
        id: "tram_4",
        date: "2026-08-07",
        time: "19:30",
        origin: "Mesa Diretora",
        destination: "Plenário da Câmara Municipal",
        action: "Inclusão na Ordem do Dia da 14ª Sessão Ordinária e Votação",
        despacho: "Aprovado por unanimidade dos presentes em 2ª e definitiva votação. Processo concluído na Casa e encaminhado para autógrafo.",
        responsible: "Presidente Antônio Carlos de Oliveira"
      }
    ]
  },
  {
    id: "proc_2026_pl019",
    processNumber: "PL-019/2026",
    category: "processo_legislativo",
    protocolId: "prot_2026_00102",
    protocolNumber: "PROT-2026/00102",
    propositionType: "Projeto de Lei",
    propositionNumber: "019/2026",
    year: 2026,
    author: "Vereador Alexandre Neto",
    summary: "Institui o Programa Municipal de Incentivo à Leitura e Apoio às Bibliotecas Comunitárias de Itapuranga.",
    urgency: "normal",
    commission: "Comissão de Educação, Cultura e Desporto",
    rapporteur: "Vereadora Professora Lucinha",
    status: "em_comissao",
    createdAt: "2026-08-06T15:00:00Z",
    updatedAt: "2026-08-07T10:00:00Z",
    coverSheetNotes: "Aguardando deliberação de parecer na Comissão de Educação.",
    tramitacoes: [
      {
        id: "tram_101",
        date: "2026-08-06",
        time: "15:00",
        origin: "Protocolo Geral",
        destination: "Mesa Diretora",
        action: "Autuação de Processo Legislativo",
        despacho: "Recebido do vereador autor e autuado como Processo PL-019/2026.",
        responsible: "Diretoria Legislativa"
      },
      {
        id: "tram_102",
        date: "2026-08-07",
        time: "10:00",
        origin: "Mesa Diretora",
        destination: "Comissão de Educação, Cultura e Desporto",
        action: "Lido no Pequeno Expediente e distribuído para Relatoria",
        despacho: "Encaminhado para estudo da relatora Professora Lucinha.",
        responsible: "1º Secretário Beto Ribeiro"
      }
    ]
  }
];

