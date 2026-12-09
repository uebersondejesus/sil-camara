import { Councillor, SessionInfo, AgendaItem, SpeechItem, PequenoExpedienteItem } from '../types';

export const DEFAULT_CHAMBER_NAME = "Câmara Municipal de Itapuranga";
export const DEFAULT_STATE = "GO";

export const DEFAULT_COUNCILLORS: Councillor[] = [
  {
    id: "c1",
    fullName: "Divino Teixeira de Rezende",
    parliamentaryName: "Vereador Rezende",
    party: "PL",
    role: "Vereador",
    status: "presente",
    matricula: "001/2026",
    cpf: "123.456.789-01",
    accessPin: "1001",
    accessPassword: "itapuranga1001",
    email: "rezende@itapuranga.go.leg.br",
    phone: "(62) 99611-1001",
    biometryRegistered: true,
    isBlocked: false,
    photoUrl: "/councillors/divino_rezende.jpg",
  },
  {
    id: "c2",
    fullName: "Gabriella Ribeiro Rodrigues Pessoa",
    parliamentaryName: "Vereadora Gabriella Pessoa",
    party: "PSB",
    role: "2º Secretário",
    status: "presente",
    matricula: "002/2026",
    cpf: "234.567.890-02",
    accessPin: "1002",
    accessPassword: "itapuranga1002",
    email: "gabriella@itapuranga.go.leg.br",
    phone: "(62) 99611-1002",
    biometryRegistered: true,
    isBlocked: false,
    photoUrl: "/councillors/gabriella_pessoa.jpg",
  },
  {
    id: "c3",
    fullName: "Antônio Avelino da Silva Neto",
    parliamentaryName: "Vereador Antônio Avelino",
    party: "PSB",
    role: "Presidente",
    status: "presente",
    matricula: "003/2026",
    cpf: "345.678.901-03",
    accessPin: "1003",
    accessPassword: "itapuranga1003",
    email: "antonio.avelino@itapuranga.go.leg.br",
    phone: "(62) 99611-1003",
    biometryRegistered: true,
    isBlocked: false,
    photoUrl: "/councillors/antonio_avelino.png",
  },
  {
    id: "c4",
    fullName: "Ricardo Rodrigues dos Santos",
    parliamentaryName: "Vereador Ricardo de Cibele",
    party: "PP",
    role: "1º Secretário",
    status: "presente",
    matricula: "004/2026",
    cpf: "456.789.012-04",
    accessPin: "1004",
    accessPassword: "itapuranga1004",
    email: "ricardo.cibele@itapuranga.go.leg.br",
    phone: "(62) 99611-1004",
    biometryRegistered: true,
    isBlocked: false,
    photoUrl: "/councillors/ricardo_cibele.jpg",
  },
  {
    id: "c5",
    fullName: "Caio Cezar de Andrade",
    parliamentaryName: "Vereador Caio Andrade",
    party: "SOLIDARIEDADE",
    role: "Vereador",
    status: "presente",
    matricula: "005/2026",
    cpf: "567.890.123-05",
    accessPin: "1005",
    accessPassword: "itapuranga1005",
    email: "caio.andrade@itapuranga.go.leg.br",
    phone: "(62) 99611-1005",
    biometryRegistered: true,
    isBlocked: false,
    photoUrl: "/councillors/caio_andrade.jpg",
  },
  {
    id: "c6",
    fullName: "Carlos Antonio Borges de Almeida",
    parliamentaryName: "Vereador Carlos Badeco",
    party: "SOLIDARIEDADE",
    role: "Vereador",
    status: "presente",
    matricula: "006/2026",
    cpf: "678.901.234-06",
    accessPin: "1006",
    accessPassword: "itapuranga1006",
    email: "carlos.badeco@itapuranga.go.leg.br",
    phone: "(62) 99611-1006",
    biometryRegistered: true,
    isBlocked: false,
    photoUrl: "/councillors/carlos_badeco.jpeg",
  },
  {
    id: "c7",
    fullName: "César José Correia",
    parliamentaryName: "Vereador Cesinha",
    party: "PT",
    role: "Vereador",
    status: "presente",
    matricula: "007/2026",
    cpf: "789.012.345-07",
    accessPin: "1007",
    accessPassword: "itapuranga1007",
    email: "cesar.correia@itapuranga.go.leg.br",
    phone: "(62) 99611-1007",
    biometryRegistered: true,
    isBlocked: false,
    photoUrl: "/councillors/cesar_correia.jpg",
  },
  {
    id: "c8",
    fullName: "Rafael Monteiro de Lima",
    parliamentaryName: "Vereador Rafael Torinha",
    party: "MDB",
    role: "Vereador",
    status: "presente",
    matricula: "008/2026",
    cpf: "890.123.456-08",
    accessPin: "1008",
    accessPassword: "itapuranga1008",
    email: "rafael.torinha@itapuranga.go.leg.br",
    phone: "(62) 99611-1008",
    biometryRegistered: true,
    isBlocked: false,
    photoUrl: "/councillors/rafael_torinha.jpg",
  },
  {
    id: "c9",
    fullName: "Kelcy Jany Faria Silva",
    parliamentaryName: "Vereadora Kelcy Jany",
    party: "PL",
    role: "Vice-Presidente",
    status: "presente",
    matricula: "009/2026",
    cpf: "901.234.567-09",
    accessPin: "1009",
    accessPassword: "itapuranga1009",
    email: "kelcy.jany@itapuranga.go.leg.br",
    phone: "(62) 99611-1009",
    biometryRegistered: true,
    isBlocked: false,
    photoUrl: "/councillors/kelcy_jany.jpg",
  },
  {
    id: "c10",
    fullName: "Airton Pires de Barros",
    parliamentaryName: "Vereador Airton Pires da Saúde",
    party: "PP",
    role: "Vereador",
    status: "presente",
    matricula: "010/2026",
    cpf: "012.345.678-10",
    accessPin: "1010",
    accessPassword: "itapuranga1010",
    email: "airton.pires@itapuranga.go.leg.br",
    phone: "(62) 99611-1010",
    biometryRegistered: true,
    isBlocked: false,
    photoUrl: "/councillors/airton_pires.jpg",
  },
  {
    id: "c11",
    fullName: "Juliana Moreira Rodrigues",
    parliamentaryName: "Vereadora Juliana Moreira",
    party: "MDB",
    role: "Vereador",
    status: "presente",
    matricula: "011/2026",
    cpf: "123.456.789-11",
    accessPin: "1011",
    accessPassword: "itapuranga1011",
    email: "juliana.moreira@itapuranga.go.leg.br",
    phone: "(62) 99611-1011",
    biometryRegistered: true,
    isBlocked: false,
    photoUrl: "/councillors/juliana_moreira.jpeg",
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
  location: "Plenário Vereador Hugo Coelho",
  presidentName: "Antônio Avelino da Silva Neto",
  secretaryName: "Ricardo Rodrigues dos Santos",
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
    destination: "Lido no Expediente.",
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
    "id": "prot_itap_13059",
    "protocolNumber": "PROT-2026/03303",
    "date": "2026-07-07",
    "time": "09:00",
    "originType": "Poder Legislativo",
    "authorName": "Câmara Municipal / Vereadores",
    "documentType": "Projeto de Lei Complementar",
    "acronym": "PLC",
    "documentNumber": "Projeto de Lei Complementar nº 3303/2026",
    "projectNumber": "3303",
    "summary": "DÁ NOVA REDAÇÃO E ACRESCENTA PARÁGRAFOS AOS ART. 55 DA LEI COMPLEMENTAR Nº 28/2020, DANDO AS PROVIDÊNCIAS CORRELATAS",
    "pdfUrl": "https://nucleogov.s3.us-east-2.amazonaws.com/pf_itapuranga/outros/46d1e675ff8c354df19937585ffdba9d.pdf?response-content-disposition=attachment%3B%20filename%3DProjeto_de_Lei_Complementar_no_3.303_-_Da_nova_redacao_e_acrescenta_paragrafos_no_art._55_da_Lei_Complementar_no_28-2020__dando_as_providencias_correlatas.pdf&X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Credential=AKIAUYZFFJYOU5OB43MA%2F20260808%2Fus-east-2%2Fs3%2Faws4_request&X-Amz-Date=20260808T161119Z&X-Amz-SignedHeaders=host&X-Amz-Expires=2400&X-Amz-Signature=03a7324a2a0b6accb1619fea733c6fcd2b8a96d35e9b79bd6f7bdd24f980f9d7",
    "pdfTitle": "Projeto de Lei Complementar nº 3.303 - Dá nova redação e acrescenta parágrafos no art. 55 da Lei Complementar nº 28-2020, dando as providências correlatas.pdf",
    "attachments": [
      {
        "id": "att_16781",
        "title": "Projeto de Lei Complementar nº 3.303 - Dá nova redação e acrescenta parágrafos no art. 55 da Lei Complementar nº 28-2020, dando as providências correlatas.pdf",
        "url": "https://nucleogov.s3.us-east-2.amazonaws.com/pf_itapuranga/outros/46d1e675ff8c354df19937585ffdba9d.pdf?response-content-disposition=attachment%3B%20filename%3DProjeto_de_Lei_Complementar_no_3.303_-_Da_nova_redacao_e_acrescenta_paragrafos_no_art._55_da_Lei_Complementar_no_28-2020__dando_as_providencias_correlatas.pdf&X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Credential=AKIAUYZFFJYOU5OB43MA%2F20260808%2Fus-east-2%2Fs3%2Faws4_request&X-Amz-Date=20260808T161119Z&X-Amz-SignedHeaders=host&X-Amz-Expires=2400&X-Amz-Signature=03a7324a2a0b6accb1619fea733c6fcd2b8a96d35e9b79bd6f7bdd24f980f9d7",
        "midia": "46d1e675ff8c354df19937585ffdba9d.pdf"
      }
    ],
    "status": "autuado",
    "processId": "proc_itap_13059",
    "processNumber": "PLC-3303/2026",
    "createdAt": "2026-07-07T09:00:00Z"
  },
  {
    "id": "prot_itap_13060",
    "protocolNumber": "PROT-2026/03302",
    "date": "2026-07-07",
    "time": "09:00",
    "originType": "Poder Executivo",
    "authorName": "Poder Executivo Municipal",
    "documentType": "Projeto de Lei",
    "acronym": "PL",
    "documentNumber": "Projeto de Lei nº 3302/2026",
    "projectNumber": "3302",
    "summary": "DISPÕE SOBRE A HOMOLOGAÇÃO DO LAUDO TÉCNICO DAS CONDIÇÕES AMBIENTAIS DE TRABALHO (LTCAT) E DO LAUDO TÉCNICO DE INSALUBRIDADE E PERICULOSIDADE (LTPI) NO ÂMBITO DA ADMINISTRAÇÃO PÚBLICA MUNICIPAL, ESTABELECENDO-OS COMO DOCUMENTOS OFICIAIS PARA A CONCESSÃO DE ADICIONAIS DE INSALUBRIDADE E PERICULOSIDADE E PARA FINS DE APOSENTADORIA ESPECIAL, E DÁ OUTRAS PROVIDÊNCIAS",
    "pdfUrl": "https://nucleogov.s3.us-east-2.amazonaws.com/pf_itapuranga/outros/7a3f2d941235770df6d531356d1d5751.pdf?response-content-disposition=attachment%3B%20filename%3DProjeto_de_Lei_no_3.302_-_Dispoe_sobre_a_homologacao_do_Laudo_Tecnico_das_Condicoes_Ambientais_de_Trabalho__LTCAT__e_do_Laudo_Tecnico_de_Insalubridade_e_Periculosidade__LPTI_.pdf&X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Credential=AKIAUYZFFJYOU5OB43MA%2F20260808%2Fus-east-2%2Fs3%2Faws4_request&X-Amz-Date=20260808T161119Z&X-Amz-SignedHeaders=host&X-Amz-Expires=2400&X-Amz-Signature=60f7f0a8a4e9b8be92ec3868b38b019ba95815dfb42ade4fa3b800a5104a05f2",
    "pdfTitle": "Projeto de Lei nº 3.302 - Dispõe sobre a homologação do Laudo Técnico das Condições Ambientais de Trabalho (LTCAT) e do Laudo Técnico de Insalubridade e Periculosidade (LPTI).pdf",
    "attachments": [
      {
        "id": "att_16782",
        "title": "Projeto de Lei nº 3.302 - Dispõe sobre a homologação do Laudo Técnico das Condições Ambientais de Trabalho (LTCAT) e do Laudo Técnico de Insalubridade e Periculosidade (LPTI).pdf",
        "url": "https://nucleogov.s3.us-east-2.amazonaws.com/pf_itapuranga/outros/7a3f2d941235770df6d531356d1d5751.pdf?response-content-disposition=attachment%3B%20filename%3DProjeto_de_Lei_no_3.302_-_Dispoe_sobre_a_homologacao_do_Laudo_Tecnico_das_Condicoes_Ambientais_de_Trabalho__LTCAT__e_do_Laudo_Tecnico_de_Insalubridade_e_Periculosidade__LPTI_.pdf&X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Credential=AKIAUYZFFJYOU5OB43MA%2F20260808%2Fus-east-2%2Fs3%2Faws4_request&X-Amz-Date=20260808T161119Z&X-Amz-SignedHeaders=host&X-Amz-Expires=2400&X-Amz-Signature=60f7f0a8a4e9b8be92ec3868b38b019ba95815dfb42ade4fa3b800a5104a05f2",
        "midia": "7a3f2d941235770df6d531356d1d5751.pdf"
      }
    ],
    "status": "autuado",
    "processId": "proc_itap_13060",
    "processNumber": "PL-3302/2026",
    "createdAt": "2026-07-07T09:00:00Z"
  },
  {
    "id": "prot_itap_13058",
    "protocolNumber": "PROT-2026/03300",
    "date": "2026-06-16",
    "time": "09:00",
    "originType": "Poder Executivo",
    "authorName": "Poder Executivo Municipal",
    "documentType": "Projeto de Lei",
    "acronym": "PL",
    "documentNumber": "Projeto de Lei nº 3300/2026",
    "projectNumber": "3300",
    "summary": "AUTORIZA A DOAÇÃO COM ENCARGO DE BEM IMÓVEL À ASSOCIAÇÃO ELES PRECISAM DE NÓS, DANDO AS PROVIDÊNCIAS CORRELATAS",
    "pdfUrl": "https://nucleogov.s3.us-east-2.amazonaws.com/pf_itapuranga/outros/3bb8b37fbb52861d95c1164ac24715ef.pdf?response-content-disposition=attachment%3B%20filename%3DProjeto_de_Lei_no_3.300_-_Autoriza_a_doacao_com_encargo_de_bem_imovel_a_associacao_ELES_PRECISAM_DE_NOS__dando_as_providencias_correlatas.pdf&X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Credential=AKIAUYZFFJYOU5OB43MA%2F20260808%2Fus-east-2%2Fs3%2Faws4_request&X-Amz-Date=20260808T161119Z&X-Amz-SignedHeaders=host&X-Amz-Expires=2400&X-Amz-Signature=2c80cb5432eee4f6e23785ed91a8089bf88f1278c392f491dd47c03d73981215",
    "pdfTitle": "Projeto de Lei nº 3.300 - Autoriza a doação com encargo de bem imóvel à associação ELES PRECISAM DE NÓS, dando as providências correlatas.pdf",
    "attachments": [
      {
        "id": "att_16780",
        "title": "Projeto de Lei nº 3.300 - Autoriza a doação com encargo de bem imóvel à associação ELES PRECISAM DE NÓS, dando as providências correlatas.pdf",
        "url": "https://nucleogov.s3.us-east-2.amazonaws.com/pf_itapuranga/outros/3bb8b37fbb52861d95c1164ac24715ef.pdf?response-content-disposition=attachment%3B%20filename%3DProjeto_de_Lei_no_3.300_-_Autoriza_a_doacao_com_encargo_de_bem_imovel_a_associacao_ELES_PRECISAM_DE_NOS__dando_as_providencias_correlatas.pdf&X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Credential=AKIAUYZFFJYOU5OB43MA%2F20260808%2Fus-east-2%2Fs3%2Faws4_request&X-Amz-Date=20260808T161119Z&X-Amz-SignedHeaders=host&X-Amz-Expires=2400&X-Amz-Signature=2c80cb5432eee4f6e23785ed91a8089bf88f1278c392f491dd47c03d73981215",
        "midia": "3bb8b37fbb52861d95c1164ac24715ef.pdf"
      }
    ],
    "status": "autuado",
    "processId": "proc_itap_13058",
    "processNumber": "PL-3300/2026",
    "createdAt": "2026-06-16T09:00:00Z"
  },
  {
    "id": "prot_itap_13057",
    "protocolNumber": "PROT-2026/03299",
    "date": "2026-06-08",
    "time": "09:00",
    "originType": "Poder Executivo",
    "authorName": "Poder Executivo Municipal",
    "documentType": "Projeto de Lei",
    "acronym": "PL",
    "documentNumber": "Projeto de Lei nº 3299/2026",
    "projectNumber": "3299",
    "summary": "DISPÕE SOBRE A CRIAÇÃO DA CASA DO IDOSO, NO ÂMBITO DO MUNICÍPIO DE ITAPURANGA-GO, E DÁ OUTRAS PROVIDÊNCIAS",
    "pdfUrl": "https://nucleogov.s3.us-east-2.amazonaws.com/pf_itapuranga/outros/1abe15b149a2eb6dc5eb56c9d1405693.pdf?response-content-disposition=attachment%3B%20filename%3DProjeto_de_Lei_no_3.299_-_Dispoe_sobre_a_criacao_da_Casa_do_Idoso__no_ambito_do_municipio_de_Itapuranga-GO__e_da_outras_providencias.pdf&X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Credential=AKIAUYZFFJYOU5OB43MA%2F20260808%2Fus-east-2%2Fs3%2Faws4_request&X-Amz-Date=20260808T161119Z&X-Amz-SignedHeaders=host&X-Amz-Expires=2400&X-Amz-Signature=811969a910a8917b0abbf8baaaeffdb9471f1403fb89302861b86e866872dc1c",
    "pdfTitle": "Projeto de Lei nº 3.299 - Dispõe sobre a criação da Casa do Idoso, no âmbito do município de Itapuranga-GO, e dá outras providências.pdf",
    "attachments": [
      {
        "id": "att_16779",
        "title": "Projeto de Lei nº 3.299 - Dispõe sobre a criação da Casa do Idoso, no âmbito do município de Itapuranga-GO, e dá outras providências.pdf",
        "url": "https://nucleogov.s3.us-east-2.amazonaws.com/pf_itapuranga/outros/1abe15b149a2eb6dc5eb56c9d1405693.pdf?response-content-disposition=attachment%3B%20filename%3DProjeto_de_Lei_no_3.299_-_Dispoe_sobre_a_criacao_da_Casa_do_Idoso__no_ambito_do_municipio_de_Itapuranga-GO__e_da_outras_providencias.pdf&X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Credential=AKIAUYZFFJYOU5OB43MA%2F20260808%2Fus-east-2%2Fs3%2Faws4_request&X-Amz-Date=20260808T161119Z&X-Amz-SignedHeaders=host&X-Amz-Expires=2400&X-Amz-Signature=811969a910a8917b0abbf8baaaeffdb9471f1403fb89302861b86e866872dc1c",
        "midia": "1abe15b149a2eb6dc5eb56c9d1405693.pdf"
      }
    ],
    "status": "autuado",
    "processId": "proc_itap_13057",
    "processNumber": "PL-3299/2026",
    "createdAt": "2026-06-08T09:00:00Z"
  },
  {
    "id": "prot_itap_13056",
    "protocolNumber": "PROT-2026/03294",
    "date": "2026-05-18",
    "time": "09:00",
    "originType": "Poder Executivo",
    "authorName": "Poder Executivo Municipal",
    "documentType": "Projeto de Lei",
    "acronym": "PL",
    "documentNumber": "Projeto de Lei nº 3294/2026",
    "projectNumber": "3294",
    "summary": "DISPÕE SOBRE A ABERTURA DE CRÉDITO ESPECIAL NA LEI ORÇAMENTÁRIA ANUAL PARA O EXERCÍCIO DE 2026",
    "pdfUrl": "https://nucleogov.s3.us-east-2.amazonaws.com/pf_itapuranga/outros/eda7960c4706efb7df77978c15908b94.pdf?response-content-disposition=attachment%3B%20filename%3DProjeto_de_Lei_no_3.294_-_Dispoe_sobre_a_abertura_de_credito_especial_na_Lei_Orcamentaria_Anual_para_o_exercicio_de_2026.pdf&X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Credential=AKIAUYZFFJYOU5OB43MA%2F20260808%2Fus-east-2%2Fs3%2Faws4_request&X-Amz-Date=20260808T161119Z&X-Amz-SignedHeaders=host&X-Amz-Expires=2400&X-Amz-Signature=92cf089fb1e64d5d43b3587b51558dc158644f9b97af854a081eaa288e460cef",
    "pdfTitle": "Projeto de Lei nº 3.294 - Dispõe sobre a abertura de crédito especial na Lei Orçamentária Anual para o exercício de 2026.pdf",
    "attachments": [
      {
        "id": "att_16777",
        "title": "Projeto de Lei nº 3.294 - Dispõe sobre a abertura de crédito especial na Lei Orçamentária Anual para o exercício de 2026.pdf",
        "url": "https://nucleogov.s3.us-east-2.amazonaws.com/pf_itapuranga/outros/eda7960c4706efb7df77978c15908b94.pdf?response-content-disposition=attachment%3B%20filename%3DProjeto_de_Lei_no_3.294_-_Dispoe_sobre_a_abertura_de_credito_especial_na_Lei_Orcamentaria_Anual_para_o_exercicio_de_2026.pdf&X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Credential=AKIAUYZFFJYOU5OB43MA%2F20260808%2Fus-east-2%2Fs3%2Faws4_request&X-Amz-Date=20260808T161119Z&X-Amz-SignedHeaders=host&X-Amz-Expires=2400&X-Amz-Signature=92cf089fb1e64d5d43b3587b51558dc158644f9b97af854a081eaa288e460cef",
        "midia": "eda7960c4706efb7df77978c15908b94.pdf"
      }
    ],
    "status": "autuado",
    "processId": "proc_itap_13056",
    "processNumber": "PL-3294/2026",
    "createdAt": "2026-05-18T09:00:00Z"
  },
  {
    "id": "prot_itap_13055",
    "protocolNumber": "PROT-2026/03293",
    "date": "2026-05-18",
    "time": "09:00",
    "originType": "Poder Legislativo",
    "authorName": "Câmara Municipal / Vereadores",
    "documentType": "Projeto de Lei",
    "acronym": "PL",
    "documentNumber": "Projeto de Lei nº 3293/2026",
    "projectNumber": "3293",
    "summary": "DÁ NOVA REDAÇÃO AOS INCISOS I, II, III E IV DO ARTIGO 3º DA LEI MUNICIPAL Nº 2.287/2025, DANDO AS PROVIDÊNCIAS CORRELATAS",
    "pdfUrl": "https://nucleogov.s3.us-east-2.amazonaws.com/pf_itapuranga/outros/1ce4527925b6cb3f8ae9973d4e1abd4f.pdf?response-content-disposition=attachment%3B%20filename%3DProjeto_de_Lei_no_3.293_-_Da_nova_redacao_aos_incisos_I__II__III_e_IV_do_artigo_3o_da_Lei_Municipal_no_2.287-2025__dando_as_providencias_correlatas.pdf&X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Credential=AKIAUYZFFJYOU5OB43MA%2F20260808%2Fus-east-2%2Fs3%2Faws4_request&X-Amz-Date=20260808T161119Z&X-Amz-SignedHeaders=host&X-Amz-Expires=2400&X-Amz-Signature=924ed4dd32875a00cc558adc5e714e5beca981ba337bae43c59ff952f3611a38",
    "pdfTitle": "Projeto de Lei nº 3.293 - Dá nova redação aos incisos I, II, III e IV do artigo 3º da Lei Municipal nº 2.287-2025, dando as providências correlatas.pdf",
    "attachments": [
      {
        "id": "att_16776",
        "title": "Projeto de Lei nº 3.293 - Dá nova redação aos incisos I, II, III e IV do artigo 3º da Lei Municipal nº 2.287-2025, dando as providências correlatas.pdf",
        "url": "https://nucleogov.s3.us-east-2.amazonaws.com/pf_itapuranga/outros/1ce4527925b6cb3f8ae9973d4e1abd4f.pdf?response-content-disposition=attachment%3B%20filename%3DProjeto_de_Lei_no_3.293_-_Da_nova_redacao_aos_incisos_I__II__III_e_IV_do_artigo_3o_da_Lei_Municipal_no_2.287-2025__dando_as_providencias_correlatas.pdf&X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Credential=AKIAUYZFFJYOU5OB43MA%2F20260808%2Fus-east-2%2Fs3%2Faws4_request&X-Amz-Date=20260808T161119Z&X-Amz-SignedHeaders=host&X-Amz-Expires=2400&X-Amz-Signature=924ed4dd32875a00cc558adc5e714e5beca981ba337bae43c59ff952f3611a38",
        "midia": "1ce4527925b6cb3f8ae9973d4e1abd4f.pdf"
      }
    ],
    "status": "autuado",
    "processId": "proc_itap_13055",
    "processNumber": "PL-3293/2026",
    "createdAt": "2026-05-18T09:00:00Z"
  },
  {
    "id": "prot_itap_13054",
    "protocolNumber": "PROT-2026/03292",
    "date": "2026-05-18",
    "time": "09:00",
    "originType": "Poder Legislativo",
    "authorName": "Câmara Municipal / Vereadores",
    "documentType": "Projeto de Lei",
    "acronym": "PL",
    "documentNumber": "Projeto de Lei nº 3292/2026",
    "projectNumber": "3292",
    "summary": "ALTERA OS ARTS. 1º E 2º DA LEI MUNICIPAL Nº 2.312, DE 05 DE MAIO DE 2026, QUE PRORROGA A VIGÊNCIA DO PLANO MUNICIPAL DE EDUCAÇÃO (PME) DE ITAPURANGA, APROVADO POR MEIO DA LEI MUNICIPAL Nº 1.963, DE 28 DE MAIO DE 2015, E DÁ OUTRAS PROVIDÊNCIAS",
    "pdfUrl": "https://nucleogov.s3.us-east-2.amazonaws.com/pf_itapuranga/outros/43970c6551e5653641ecffe04d6e0693.pdf?response-content-disposition=attachment%3B%20filename%3DProjeto_de_Lei_no_3.292_-_Altera_os_arts._1o_e_2o_da_Lei_Municipal_no_2.312__de_05_de_maio_de_2026__que_prorroga_a_vigencia_do_Plano_Municipal_de_Educacao__PME_.pdf&X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Credential=AKIAUYZFFJYOU5OB43MA%2F20260808%2Fus-east-2%2Fs3%2Faws4_request&X-Amz-Date=20260808T161120Z&X-Amz-SignedHeaders=host&X-Amz-Expires=2400&X-Amz-Signature=934eb4dcef561dc65b8f31129559e8b42ba9f23c98539575a35c89d4256f5be2",
    "pdfTitle": "Projeto de Lei nº 3.292 - Altera os arts. 1º e 2º da Lei Municipal nº 2.312, de 05 de maio de 2026, que prorroga a vigência do Plano Municipal de Educação (PME).pdf",
    "attachments": [
      {
        "id": "att_16775",
        "title": "Projeto de Lei nº 3.292 - Altera os arts. 1º e 2º da Lei Municipal nº 2.312, de 05 de maio de 2026, que prorroga a vigência do Plano Municipal de Educação (PME).pdf",
        "url": "https://nucleogov.s3.us-east-2.amazonaws.com/pf_itapuranga/outros/43970c6551e5653641ecffe04d6e0693.pdf?response-content-disposition=attachment%3B%20filename%3DProjeto_de_Lei_no_3.292_-_Altera_os_arts._1o_e_2o_da_Lei_Municipal_no_2.312__de_05_de_maio_de_2026__que_prorroga_a_vigencia_do_Plano_Municipal_de_Educacao__PME_.pdf&X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Credential=AKIAUYZFFJYOU5OB43MA%2F20260808%2Fus-east-2%2Fs3%2Faws4_request&X-Amz-Date=20260808T161120Z&X-Amz-SignedHeaders=host&X-Amz-Expires=2400&X-Amz-Signature=934eb4dcef561dc65b8f31129559e8b42ba9f23c98539575a35c89d4256f5be2",
        "midia": "43970c6551e5653641ecffe04d6e0693.pdf"
      }
    ],
    "status": "autuado",
    "processId": "proc_itap_13054",
    "processNumber": "PL-3292/2026",
    "createdAt": "2026-05-18T09:00:00Z"
  },
  {
    "id": "prot_itap_13051",
    "protocolNumber": "PROT-2026/03290",
    "date": "2026-05-05",
    "time": "09:00",
    "originType": "Poder Legislativo",
    "authorName": "Câmara Municipal / Vereadores",
    "documentType": "Projeto de Lei",
    "acronym": "PL",
    "documentNumber": "Projeto de Lei nº 3290/2026",
    "projectNumber": "3290",
    "summary": "INSTITUI O PROGRAMA DE REGULARIZAÇÃO FISCAL - PRD/2026, NO MUNICÍPIO DE ITAPURANGA (GO), E DÁ OUTRAS PROVIDÊNCIAS",
    "pdfUrl": "https://nucleogov.s3.us-east-2.amazonaws.com/pf_itapuranga/outros/27472c15b6e6ba808cdb5c0a561015db.pdf?response-content-disposition=attachment%3B%20filename%3DProjeto_de_Lei_no_3.290_-_Insitui_o_Programa_de_Regularizacao_Fiscal_-_PRF-2026__no_Municipio_de_Itapuranga__GO___e_da_outras_providencias.pdf&X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Credential=AKIAUYZFFJYOU5OB43MA%2F20260808%2Fus-east-2%2Fs3%2Faws4_request&X-Amz-Date=20260808T161120Z&X-Amz-SignedHeaders=host&X-Amz-Expires=2400&X-Amz-Signature=8038a2e6bb4e33df0496a69b0f89a182b0344ee3b4760561299e01638d8cb24a",
    "pdfTitle": "Projeto de Lei nº 3.290 - Insitui o Programa de Regularização Fiscal - PRF-2026, no Município de Itapuranga (GO), e dá outras providências.pdf",
    "attachments": [
      {
        "id": "att_16770",
        "title": "Projeto de Lei nº 3.290 - Insitui o Programa de Regularização Fiscal - PRF-2026, no Município de Itapuranga (GO), e dá outras providências.pdf",
        "url": "https://nucleogov.s3.us-east-2.amazonaws.com/pf_itapuranga/outros/27472c15b6e6ba808cdb5c0a561015db.pdf?response-content-disposition=attachment%3B%20filename%3DProjeto_de_Lei_no_3.290_-_Insitui_o_Programa_de_Regularizacao_Fiscal_-_PRF-2026__no_Municipio_de_Itapuranga__GO___e_da_outras_providencias.pdf&X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Credential=AKIAUYZFFJYOU5OB43MA%2F20260808%2Fus-east-2%2Fs3%2Faws4_request&X-Amz-Date=20260808T161120Z&X-Amz-SignedHeaders=host&X-Amz-Expires=2400&X-Amz-Signature=8038a2e6bb4e33df0496a69b0f89a182b0344ee3b4760561299e01638d8cb24a",
        "midia": "27472c15b6e6ba808cdb5c0a561015db.pdf"
      }
    ],
    "status": "autuado",
    "processId": "proc_itap_13051",
    "processNumber": "PL-3290/2026",
    "createdAt": "2026-05-05T09:00:00Z"
  },
  {
    "id": "prot_itap_13050",
    "protocolNumber": "PROT-2026/03288",
    "date": "2026-04-17",
    "time": "09:00",
    "originType": "Poder Executivo",
    "authorName": "Poder Executivo Municipal",
    "documentType": "Projeto de Lei",
    "acronym": "PL",
    "documentNumber": "Projeto de Lei nº 3288/2026",
    "projectNumber": "3288",
    "summary": "AUTORIZA A DOAÇÃO COM ENCARGO DE BEM IMÓVEL À COOPERXIXÁ, DANDO AS PROVIDÊNCIAS CORRELATAS",
    "pdfUrl": "https://nucleogov.s3.us-east-2.amazonaws.com/pf_itapuranga/outros/814a4103dffb8926dccd4bb0ff5e154d.pdf?response-content-disposition=attachment%3B%20filename%3DProjeto_de_Lei_no_3.288_-_Autoriza_a_doacao_com_encargo_de_bem_imovel_a_COOPERXIXA__dando_as_providencias_correlatas.pdf&X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Credential=AKIAUYZFFJYOU5OB43MA%2F20260808%2Fus-east-2%2Fs3%2Faws4_request&X-Amz-Date=20260808T161120Z&X-Amz-SignedHeaders=host&X-Amz-Expires=2400&X-Amz-Signature=88079115d2671994c4f95780b5b90cf762fa4d211583fe044b17fc9f50d473bc",
    "pdfTitle": "Projeto de Lei nº 3.288 - Autoriza a doação com encargo de bem imóvel à COOPERXIXÁ, dando as providências correlatas.pdf",
    "attachments": [
      {
        "id": "att_16768",
        "title": "Projeto de Lei nº 3.288 - Autoriza a doação com encargo de bem imóvel à COOPERXIXÁ, dando as providências correlatas.pdf",
        "url": "https://nucleogov.s3.us-east-2.amazonaws.com/pf_itapuranga/outros/814a4103dffb8926dccd4bb0ff5e154d.pdf?response-content-disposition=attachment%3B%20filename%3DProjeto_de_Lei_no_3.288_-_Autoriza_a_doacao_com_encargo_de_bem_imovel_a_COOPERXIXA__dando_as_providencias_correlatas.pdf&X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Credential=AKIAUYZFFJYOU5OB43MA%2F20260808%2Fus-east-2%2Fs3%2Faws4_request&X-Amz-Date=20260808T161120Z&X-Amz-SignedHeaders=host&X-Amz-Expires=2400&X-Amz-Signature=88079115d2671994c4f95780b5b90cf762fa4d211583fe044b17fc9f50d473bc",
        "midia": "814a4103dffb8926dccd4bb0ff5e154d.pdf"
      }
    ],
    "status": "autuado",
    "processId": "proc_itap_13050",
    "processNumber": "PL-3288/2026",
    "createdAt": "2026-04-17T09:00:00Z"
  },
  {
    "id": "prot_itap_13049",
    "protocolNumber": "PROT-2026/03287",
    "date": "2026-04-15",
    "time": "09:00",
    "originType": "Poder Executivo",
    "authorName": "Poder Executivo Municipal",
    "documentType": "Projeto de Lei",
    "acronym": "PL",
    "documentNumber": "Projeto de Lei nº 3287/2026",
    "projectNumber": "3287",
    "summary": "INSTITUI A LEI DE DIRETRIZES ORÇAMENTÁRIAS, QUE DISPÕE SOBRE AS DIRETRIZES GERAIS PARA A ELABORAÇÃO DA LEI ORÇAMENTÁRIA DE 2027 E DÁ OUTRAS PROVIDÊNCIAS",
    "pdfUrl": "https://nucleogov.s3.us-east-2.amazonaws.com/pf_itapuranga/outros/07c1c3072a1bf5c5a9325266edec1c37.pdf?response-content-disposition=attachment%3B%20filename%3DProjeto_de_Lei_no_3.287_-_Institui_a_Lei_de_Diretrizes_Orcamentarias__que_dispoe_sobre_as_diretrizes_gerais_para_a_elaboracao_da_Lei_Orcamentaria_de_2027_e_da_outras_providencias.pdf&X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Credential=AKIAUYZFFJYOU5OB43MA%2F20260808%2Fus-east-2%2Fs3%2Faws4_request&X-Amz-Date=20260808T161120Z&X-Amz-SignedHeaders=host&X-Amz-Expires=2400&X-Amz-Signature=691e8b862a549cda1b73cc80bd53f23f4669b37272a0d0e72fb714f36aca77c5",
    "pdfTitle": "Projeto de Lei nº 3.287 - Institui a Lei de Diretrizes Orçamentárias, que dispõe sobre as diretrizes gerais para a elaboração da Lei Orçamentária de 2027 e dá outras providências.pdf",
    "attachments": [
      {
        "id": "att_16766",
        "title": "Projeto de Lei nº 3.287 - Institui a Lei de Diretrizes Orçamentárias, que dispõe sobre as diretrizes gerais para a elaboração da Lei Orçamentária de 2027 e dá outras providências.pdf",
        "url": "https://nucleogov.s3.us-east-2.amazonaws.com/pf_itapuranga/outros/07c1c3072a1bf5c5a9325266edec1c37.pdf?response-content-disposition=attachment%3B%20filename%3DProjeto_de_Lei_no_3.287_-_Institui_a_Lei_de_Diretrizes_Orcamentarias__que_dispoe_sobre_as_diretrizes_gerais_para_a_elaboracao_da_Lei_Orcamentaria_de_2027_e_da_outras_providencias.pdf&X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Credential=AKIAUYZFFJYOU5OB43MA%2F20260808%2Fus-east-2%2Fs3%2Faws4_request&X-Amz-Date=20260808T161120Z&X-Amz-SignedHeaders=host&X-Amz-Expires=2400&X-Amz-Signature=691e8b862a549cda1b73cc80bd53f23f4669b37272a0d0e72fb714f36aca77c5",
        "midia": "07c1c3072a1bf5c5a9325266edec1c37.pdf"
      }
    ],
    "status": "autuado",
    "processId": "proc_itap_13049",
    "processNumber": "PL-3287/2026",
    "createdAt": "2026-04-15T09:00:00Z"
  },
  {
    "id": "prot_itap_13052",
    "protocolNumber": "PROT-2026/03286",
    "date": "2026-04-09",
    "time": "09:00",
    "originType": "Poder Legislativo",
    "authorName": "Câmara Municipal / Vereadores",
    "documentType": "Projeto de Lei",
    "acronym": "PL",
    "documentNumber": "Projeto de Lei nº 3286/2026",
    "projectNumber": "3286",
    "summary": "PRORROGA, ATÉ 28 DE MAIO DE 2026, A VIGÊNCIA DO\nPLANO MUNICIPAL DE EDUCAÇÃO, APROVADO POR MEIO\nDA LEI MUNICIPAL N° 1.963, DE 28 DE MAIO DE 2015 E\nDIOUTRAS PROVIDÊNCIAS.&nbsp;",
    "pdfUrl": "https://nucleogov.s3.us-east-2.amazonaws.com/pf_itapuranga/outros/2e227d4248ef0d636165649b44b18cfc.pdf?response-content-disposition=attachment%3B%20filename%3DProjeto_de_Lei_no_3.286_-_Prorroga__ate_28_de_mao_de_2026__a_vigencia_do_Plano_Municipal_de_Educacao__aprovado_por_meio_da_Lei_Municipal_no_1.963__de_28_de_maio_de_2015__1_.pdf&X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Credential=AKIAUYZFFJYOU5OB43MA%2F20260808%2Fus-east-2%2Fs3%2Faws4_request&X-Amz-Date=20260808T161120Z&X-Amz-SignedHeaders=host&X-Amz-Expires=2400&X-Amz-Signature=74ce4e08d5f18c7575534d77b49f794949fbe57272306f3d77accb17079d2494",
    "pdfTitle": "Projeto_de_Lei_no_3.286_-_Prorroga__ate_28_de_mao_de_2026__a_vigencia_do_Plano_Municipal_de_Educacao__aprovado_por_meio_da_Lei_Municipal_no_1.963__de_28_de_maio_de_2015 (1).pdf",
    "attachments": [
      {
        "id": "att_16771",
        "title": "Projeto_de_Lei_no_3.286_-_Prorroga__ate_28_de_mao_de_2026__a_vigencia_do_Plano_Municipal_de_Educacao__aprovado_por_meio_da_Lei_Municipal_no_1.963__de_28_de_maio_de_2015 (1).pdf",
        "url": "https://nucleogov.s3.us-east-2.amazonaws.com/pf_itapuranga/outros/2e227d4248ef0d636165649b44b18cfc.pdf?response-content-disposition=attachment%3B%20filename%3DProjeto_de_Lei_no_3.286_-_Prorroga__ate_28_de_mao_de_2026__a_vigencia_do_Plano_Municipal_de_Educacao__aprovado_por_meio_da_Lei_Municipal_no_1.963__de_28_de_maio_de_2015__1_.pdf&X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Credential=AKIAUYZFFJYOU5OB43MA%2F20260808%2Fus-east-2%2Fs3%2Faws4_request&X-Amz-Date=20260808T161120Z&X-Amz-SignedHeaders=host&X-Amz-Expires=2400&X-Amz-Signature=74ce4e08d5f18c7575534d77b49f794949fbe57272306f3d77accb17079d2494",
        "midia": "2e227d4248ef0d636165649b44b18cfc.pdf"
      }
    ],
    "status": "autuado",
    "processId": "proc_itap_13052",
    "processNumber": "PL-3286/2026",
    "createdAt": "2026-04-09T09:00:00Z"
  },
  {
    "id": "prot_itap_13042",
    "protocolNumber": "PROT-2026/03282",
    "date": "2026-03-17",
    "time": "09:00",
    "originType": "Poder Legislativo",
    "authorName": "Câmara Municipal / Vereadores",
    "documentType": "Projeto de Lei",
    "acronym": "PL",
    "documentNumber": "Projeto de Lei nº 3282/2026",
    "projectNumber": "3282",
    "summary": "FIXA O MENOR SALÁRIO BASE DO MUNICÍPIO NA FORMA QUE ESPECIFICA, DANDO AS PROVIDÊNCIAS CORRELATAS",
    "pdfUrl": "https://nucleogov.s3.us-east-2.amazonaws.com/pf_itapuranga/outros/aab96406f868b388109ace326866e1e0.pdf?response-content-disposition=attachment%3B%20filename%3DProjeto_de_Lei_no_3.282_-_Fixa_o_menor_salario_base_do_Municipio_na_forma_que_especifica__dando_as_providencias_correlatas.pdf&X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Credential=AKIAUYZFFJYOU5OB43MA%2F20260808%2Fus-east-2%2Fs3%2Faws4_request&X-Amz-Date=20260808T161120Z&X-Amz-SignedHeaders=host&X-Amz-Expires=2400&X-Amz-Signature=56cbe5a8f3b2478dd72d675e77aa17163478ee29664e9a8863262dad04d08724",
    "pdfTitle": "Projeto de Lei nº 3.282 - Fixa o menor salário base do Município na forma que especifica, dando as providências correlatas.pdf",
    "attachments": [
      {
        "id": "att_16758",
        "title": "Projeto de Lei nº 3.282 - Fixa o menor salário base do Município na forma que especifica, dando as providências correlatas.pdf",
        "url": "https://nucleogov.s3.us-east-2.amazonaws.com/pf_itapuranga/outros/aab96406f868b388109ace326866e1e0.pdf?response-content-disposition=attachment%3B%20filename%3DProjeto_de_Lei_no_3.282_-_Fixa_o_menor_salario_base_do_Municipio_na_forma_que_especifica__dando_as_providencias_correlatas.pdf&X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Credential=AKIAUYZFFJYOU5OB43MA%2F20260808%2Fus-east-2%2Fs3%2Faws4_request&X-Amz-Date=20260808T161120Z&X-Amz-SignedHeaders=host&X-Amz-Expires=2400&X-Amz-Signature=56cbe5a8f3b2478dd72d675e77aa17163478ee29664e9a8863262dad04d08724",
        "midia": "aab96406f868b388109ace326866e1e0.pdf"
      }
    ],
    "status": "autuado",
    "processId": "proc_itap_13042",
    "processNumber": "PL-3282/2026",
    "createdAt": "2026-03-17T09:00:00Z"
  },
  {
    "id": "prot_itap_13043",
    "protocolNumber": "PROT-2026/03281",
    "date": "2026-03-17",
    "time": "09:00",
    "originType": "Poder Legislativo",
    "authorName": "Câmara Municipal / Vereadores",
    "documentType": "Projeto de Lei",
    "acronym": "PL",
    "documentNumber": "Projeto de Lei nº 3281/2026",
    "projectNumber": "3281",
    "summary": "AUTORIZA O MUNICÍPIO DE ITAPURANGA A OUTORGAR À PERMISSÃO DE USO DE ESPAÇO PÚBLICO, DANDO AS PROVIDÊNCIAS CORRELATAS",
    "pdfUrl": "https://nucleogov.s3.us-east-2.amazonaws.com/pf_itapuranga/outros/828b650267790203e68973cbed3ee0d0.pdf?response-content-disposition=attachment%3B%20filename%3DProjeto_de_Lei_no_3.281_-_Autoriza_o_Municipio_de_Itapuranga_a_outorgar_a_permissao_de_uso_de_espaco_publico__dando_as_providencias_correlatas.pdf&X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Credential=AKIAUYZFFJYOU5OB43MA%2F20260808%2Fus-east-2%2Fs3%2Faws4_request&X-Amz-Date=20260808T161120Z&X-Amz-SignedHeaders=host&X-Amz-Expires=2400&X-Amz-Signature=5add7d80e6ff3a9402ca2758da706ea01b75f63d546b05eabd72b90ec4f120e9",
    "pdfTitle": "Projeto de Lei nº 3.281 - Autoriza o Município de Itapuranga a outorgar à permissão de uso de espaço público, dando as providências correlatas.pdf",
    "attachments": [
      {
        "id": "att_16759",
        "title": "Projeto de Lei nº 3.281 - Autoriza o Município de Itapuranga a outorgar à permissão de uso de espaço público, dando as providências correlatas.pdf",
        "url": "https://nucleogov.s3.us-east-2.amazonaws.com/pf_itapuranga/outros/828b650267790203e68973cbed3ee0d0.pdf?response-content-disposition=attachment%3B%20filename%3DProjeto_de_Lei_no_3.281_-_Autoriza_o_Municipio_de_Itapuranga_a_outorgar_a_permissao_de_uso_de_espaco_publico__dando_as_providencias_correlatas.pdf&X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Credential=AKIAUYZFFJYOU5OB43MA%2F20260808%2Fus-east-2%2Fs3%2Faws4_request&X-Amz-Date=20260808T161120Z&X-Amz-SignedHeaders=host&X-Amz-Expires=2400&X-Amz-Signature=5add7d80e6ff3a9402ca2758da706ea01b75f63d546b05eabd72b90ec4f120e9",
        "midia": "828b650267790203e68973cbed3ee0d0.pdf"
      }
    ],
    "status": "autuado",
    "processId": "proc_itap_13043",
    "processNumber": "PL-3281/2026",
    "createdAt": "2026-03-17T09:00:00Z"
  },
  {
    "id": "prot_itap_13044",
    "protocolNumber": "PROT-2026/03280",
    "date": "2026-03-23",
    "time": "09:00",
    "originType": "Poder Executivo",
    "authorName": "Poder Executivo Municipal",
    "documentType": "Projeto de Lei",
    "acronym": "PL",
    "documentNumber": "Projeto de Lei nº 3280/2026",
    "projectNumber": "3280",
    "summary": "DISPÕE SOBRE A PRORROGAÇÃO DO PRAZO PARA CONSTRUÇÃO DA SEDE DA FACULDADE ITAPURANGA LTDA EPP, OBJETO DA LEI MUNICIPAL Nº 2.085/2019, DANDO AS PROVIDÊNCIAS CORRELATAS",
    "pdfUrl": "https://nucleogov.s3.us-east-2.amazonaws.com/pf_itapuranga/outros/8a55933c47298c895117188a69442a2e.pdf?response-content-disposition=attachment%3B%20filename%3DProjeto_de_Lei_no_3.280_-_Dispoe_sobre_a_prorrogacao_do_prazo_para_construcao_da_sede_da_Faculdade_Itapuranga_Ltda_EPP__objeto_da_Lei_Municipal_no_2.085-2019.pdf&X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Credential=AKIAUYZFFJYOU5OB43MA%2F20260808%2Fus-east-2%2Fs3%2Faws4_request&X-Amz-Date=20260808T161120Z&X-Amz-SignedHeaders=host&X-Amz-Expires=2400&X-Amz-Signature=1890904e81b862a413e0f50a5c774011e90240ab1e120418e1ba918197eca2c0",
    "pdfTitle": "Projeto de Lei nº 3.280 - Dispõe sobre a prorrogação do prazo para construção da sede da Faculdade Itapuranga Ltda EPP, objeto da Lei Municipal nº 2.085-2019.pdf",
    "attachments": [
      {
        "id": "att_16760",
        "title": "Projeto de Lei nº 3.280 - Dispõe sobre a prorrogação do prazo para construção da sede da Faculdade Itapuranga Ltda EPP, objeto da Lei Municipal nº 2.085-2019.pdf",
        "url": "https://nucleogov.s3.us-east-2.amazonaws.com/pf_itapuranga/outros/8a55933c47298c895117188a69442a2e.pdf?response-content-disposition=attachment%3B%20filename%3DProjeto_de_Lei_no_3.280_-_Dispoe_sobre_a_prorrogacao_do_prazo_para_construcao_da_sede_da_Faculdade_Itapuranga_Ltda_EPP__objeto_da_Lei_Municipal_no_2.085-2019.pdf&X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Credential=AKIAUYZFFJYOU5OB43MA%2F20260808%2Fus-east-2%2Fs3%2Faws4_request&X-Amz-Date=20260808T161120Z&X-Amz-SignedHeaders=host&X-Amz-Expires=2400&X-Amz-Signature=1890904e81b862a413e0f50a5c774011e90240ab1e120418e1ba918197eca2c0",
        "midia": "8a55933c47298c895117188a69442a2e.pdf"
      }
    ],
    "status": "autuado",
    "processId": "proc_itap_13044",
    "processNumber": "PL-3280/2026",
    "createdAt": "2026-03-23T09:00:00Z"
  },
  {
    "id": "prot_itap_13045",
    "protocolNumber": "PROT-2026/03268",
    "date": "2026-03-16",
    "time": "09:00",
    "originType": "Poder Executivo",
    "authorName": "Poder Executivo Municipal",
    "documentType": "Projeto de Lei",
    "acronym": "PL",
    "documentNumber": "Projeto de Lei nº 3268/2026",
    "projectNumber": "3268",
    "summary": "REAJUSTA O VENCIMENTO BASE DO CARGO QUE ESPECIFICA, DANDO AS PROVIDÊNCIAS CORRELATAS",
    "pdfUrl": "https://nucleogov.s3.us-east-2.amazonaws.com/pf_itapuranga/outros/0892a709130d2c96fc5b883c0f895379.pdf?response-content-disposition=attachment%3B%20filename%3DProjeto_de_Lei_Complementar_no_3.268_-_Reajusta_o_vencimento_base_do_cargo_que_especifica__dando_as_providencias_correlatas.pdf&X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Credential=AKIAUYZFFJYOU5OB43MA%2F20260808%2Fus-east-2%2Fs3%2Faws4_request&X-Amz-Date=20260808T161120Z&X-Amz-SignedHeaders=host&X-Amz-Expires=2400&X-Amz-Signature=6fc2c432553073af85fc892e0ad4eabafae0601a4c9a8ad07d470bd86fce3622",
    "pdfTitle": "Projeto de Lei Complementar nº 3.268 - Reajusta o vencimento base do cargo que especifica, dando as providências correlatas.pdf",
    "attachments": [
      {
        "id": "att_16761",
        "title": "Projeto de Lei Complementar nº 3.268 - Reajusta o vencimento base do cargo que especifica, dando as providências correlatas.pdf",
        "url": "https://nucleogov.s3.us-east-2.amazonaws.com/pf_itapuranga/outros/0892a709130d2c96fc5b883c0f895379.pdf?response-content-disposition=attachment%3B%20filename%3DProjeto_de_Lei_Complementar_no_3.268_-_Reajusta_o_vencimento_base_do_cargo_que_especifica__dando_as_providencias_correlatas.pdf&X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Credential=AKIAUYZFFJYOU5OB43MA%2F20260808%2Fus-east-2%2Fs3%2Faws4_request&X-Amz-Date=20260808T161120Z&X-Amz-SignedHeaders=host&X-Amz-Expires=2400&X-Amz-Signature=6fc2c432553073af85fc892e0ad4eabafae0601a4c9a8ad07d470bd86fce3622",
        "midia": "0892a709130d2c96fc5b883c0f895379.pdf"
      }
    ],
    "status": "autuado",
    "processId": "proc_itap_13045",
    "processNumber": "PL-3268/2026",
    "createdAt": "2026-03-16T09:00:00Z"
  },
  {
    "id": "prot_itap_13046",
    "protocolNumber": "PROT-2026/03267",
    "date": "2026-03-16",
    "time": "09:00",
    "originType": "Poder Executivo",
    "authorName": "Poder Executivo Municipal",
    "documentType": "Projeto de Lei",
    "acronym": "PL",
    "documentNumber": "Projeto de Lei nº 3267/2026",
    "projectNumber": "3267",
    "summary": "AUTORIZA O PODER EXECUTIVO REALIZAR CONTRATAÇÃO POR TEMPO DETERMINADO PARA ATENDER À NECESSIDADE TEMPORÁRIA DE EXCEPCIONAL INTERESSE PÚBLICO, NOS TERMOS DO INCISO IX DO ARTIGO 37 DA CONSTITUIÇÃO FEDERAL",
    "pdfUrl": "https://nucleogov.s3.us-east-2.amazonaws.com/pf_itapuranga/outros/b0cd872ccc361674709dd5f27f20b814.pdf?response-content-disposition=attachment%3B%20filename%3DProjeto_de_Lei_no_3.267_-_Autoriza_o_Poder_Executivo_realizar_contratacao_por_tempo_determinado_para_atender_a_necessidade_temporaria_de_excepcional_interesse_publico..pdf&X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Credential=AKIAUYZFFJYOU5OB43MA%2F20260808%2Fus-east-2%2Fs3%2Faws4_request&X-Amz-Date=20260808T161121Z&X-Amz-SignedHeaders=host&X-Amz-Expires=2400&X-Amz-Signature=2dbd0ab484b70a9c3f6cd1dd14e3e36ed3fbabec0888453ef97a95b3b7a5abfe",
    "pdfTitle": "Projeto de Lei nº 3.267 - Autoriza o Poder Executivo realizar contratação por tempo determinado para atender à necessidade temporária de excepcional interesse público..pdf",
    "attachments": [
      {
        "id": "att_16762",
        "title": "Projeto de Lei nº 3.267 - Autoriza o Poder Executivo realizar contratação por tempo determinado para atender à necessidade temporária de excepcional interesse público..pdf",
        "url": "https://nucleogov.s3.us-east-2.amazonaws.com/pf_itapuranga/outros/b0cd872ccc361674709dd5f27f20b814.pdf?response-content-disposition=attachment%3B%20filename%3DProjeto_de_Lei_no_3.267_-_Autoriza_o_Poder_Executivo_realizar_contratacao_por_tempo_determinado_para_atender_a_necessidade_temporaria_de_excepcional_interesse_publico..pdf&X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Credential=AKIAUYZFFJYOU5OB43MA%2F20260808%2Fus-east-2%2Fs3%2Faws4_request&X-Amz-Date=20260808T161121Z&X-Amz-SignedHeaders=host&X-Amz-Expires=2400&X-Amz-Signature=2dbd0ab484b70a9c3f6cd1dd14e3e36ed3fbabec0888453ef97a95b3b7a5abfe",
        "midia": "b0cd872ccc361674709dd5f27f20b814.pdf"
      }
    ],
    "status": "autuado",
    "processId": "proc_itap_13046",
    "processNumber": "PL-3267/2026",
    "createdAt": "2026-03-16T09:00:00Z"
  },
  {
    "id": "prot_itap_13040",
    "protocolNumber": "PROT-2026/03263",
    "date": "2026-03-02",
    "time": "09:00",
    "originType": "Poder Legislativo",
    "authorName": "Câmara Municipal / Vereadores",
    "documentType": "Projeto de Lei",
    "acronym": "PL",
    "documentNumber": "Projeto de Lei nº 3263/2026",
    "projectNumber": "3263",
    "summary": "ALTERA A REDAÇÃO DO PARÁGRAFO ÚNICO DO ARTIGO 6º DA LEI MUNICIPAL Nº 2.038/2018, DANDO AS PROVIDÊNCIAS CORRELATAS",
    "pdfUrl": "https://nucleogov.s3.us-east-2.amazonaws.com/pf_itapuranga/outros/e1e2a1e15f6f59089c7d7b58af60c28a.pdf?response-content-disposition=attachment%3B%20filename%3DProjeto_de_Lei_no_3.263_-_Altera_a_redacao_do_paragrafo_unico_do_artigo_6o_da_Lei_Municipal_no_2.038-2018__dando_as_providencias_correlatas.pdf&X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Credential=AKIAUYZFFJYOU5OB43MA%2F20260808%2Fus-east-2%2Fs3%2Faws4_request&X-Amz-Date=20260808T161121Z&X-Amz-SignedHeaders=host&X-Amz-Expires=2400&X-Amz-Signature=399a170f9930016772073e7830d6ea49f51f964781b75f156f92810be6cdbc4c",
    "pdfTitle": "Projeto de Lei nº 3.263 - Altera a redação do parágrafo único do artigo 6º da Lei Municipal nº 2.038-2018, dando as providências correlatas.pdf",
    "attachments": [
      {
        "id": "att_16756",
        "title": "Projeto de Lei nº 3.263 - Altera a redação do parágrafo único do artigo 6º da Lei Municipal nº 2.038-2018, dando as providências correlatas.pdf",
        "url": "https://nucleogov.s3.us-east-2.amazonaws.com/pf_itapuranga/outros/e1e2a1e15f6f59089c7d7b58af60c28a.pdf?response-content-disposition=attachment%3B%20filename%3DProjeto_de_Lei_no_3.263_-_Altera_a_redacao_do_paragrafo_unico_do_artigo_6o_da_Lei_Municipal_no_2.038-2018__dando_as_providencias_correlatas.pdf&X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Credential=AKIAUYZFFJYOU5OB43MA%2F20260808%2Fus-east-2%2Fs3%2Faws4_request&X-Amz-Date=20260808T161121Z&X-Amz-SignedHeaders=host&X-Amz-Expires=2400&X-Amz-Signature=399a170f9930016772073e7830d6ea49f51f964781b75f156f92810be6cdbc4c",
        "midia": "e1e2a1e15f6f59089c7d7b58af60c28a.pdf"
      }
    ],
    "status": "autuado",
    "processId": "proc_itap_13040",
    "processNumber": "PL-3263/2026",
    "createdAt": "2026-03-02T09:00:00Z"
  },
  {
    "id": "prot_itap_13038",
    "protocolNumber": "PROT-2026/03262",
    "date": "2026-01-23",
    "time": "09:00",
    "originType": "Poder Legislativo",
    "authorName": "Câmara Municipal / Vereadores",
    "documentType": "Projeto de Lei Complementar",
    "acronym": "PLC",
    "documentNumber": "Projeto de Lei Complementar nº 3262/2026",
    "projectNumber": "3262",
    "summary": "FIXA O PERCENTUAL DA DATA-BASE PARA O ANO DE 2026 DOS SERVIDORES PÚBLICOS E AGENTES POLÍTICOS DO MUNICÍPIO DE ITAPURANGA-GO, CONFORME DETERMINA A LEI COMPLEMENTAR Nº 021, DE 20 DE DEZEMBRO DE 2019 E LEI Nº 2.051, DE 23 DE NOVEMBRO DE 2018 E DÁ OUTRAS PROVIDÊNCIAS",
    "pdfUrl": "https://nucleogov.s3.us-east-2.amazonaws.com/pf_itapuranga/outros/ca51c15a8c712b4e171b47dae4baee1f.pdf?response-content-disposition=attachment%3B%20filename%3DProjeto_de_Lei_Complementar_no_3.262_-_Fixa_o_percentual_da_data-base_para_o_ano_de_2026_dos_servidores_publicos_e_agentes_politicos_do_Municipio_de_Itapuranga-GO.pdf&X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Credential=AKIAUYZFFJYOU5OB43MA%2F20260808%2Fus-east-2%2Fs3%2Faws4_request&X-Amz-Date=20260808T161121Z&X-Amz-SignedHeaders=host&X-Amz-Expires=2400&X-Amz-Signature=71b37b0ff9e85ed363a6cff97e092b55f9a51052216dea30fc333c42374accd8",
    "pdfTitle": "Projeto de Lei Complementar nº 3.262 - Fixa o percentual da data-base para o ano de 2026 dos servidores públicos e agentes políticos do Município de Itapuranga-GO.pdf",
    "attachments": [
      {
        "id": "att_16748",
        "title": "Projeto de Lei Complementar nº 3.262 - Fixa o percentual da data-base para o ano de 2026 dos servidores públicos e agentes políticos do Município de Itapuranga-GO.pdf",
        "url": "https://nucleogov.s3.us-east-2.amazonaws.com/pf_itapuranga/outros/ca51c15a8c712b4e171b47dae4baee1f.pdf?response-content-disposition=attachment%3B%20filename%3DProjeto_de_Lei_Complementar_no_3.262_-_Fixa_o_percentual_da_data-base_para_o_ano_de_2026_dos_servidores_publicos_e_agentes_politicos_do_Municipio_de_Itapuranga-GO.pdf&X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Credential=AKIAUYZFFJYOU5OB43MA%2F20260808%2Fus-east-2%2Fs3%2Faws4_request&X-Amz-Date=20260808T161121Z&X-Amz-SignedHeaders=host&X-Amz-Expires=2400&X-Amz-Signature=71b37b0ff9e85ed363a6cff97e092b55f9a51052216dea30fc333c42374accd8",
        "midia": "ca51c15a8c712b4e171b47dae4baee1f.pdf"
      }
    ],
    "status": "autuado",
    "processId": "proc_itap_13038",
    "processNumber": "PLC-3262/2026",
    "createdAt": "2026-01-23T09:00:00Z"
  },
  {
    "id": "prot_itap_13037",
    "protocolNumber": "PROT-2026/03261",
    "date": "2026-01-22",
    "time": "09:00",
    "originType": "Poder Executivo",
    "authorName": "Poder Executivo Municipal",
    "documentType": "Projeto de Lei",
    "acronym": "PL",
    "documentNumber": "Projeto de Lei nº 3261/2026",
    "projectNumber": "3261",
    "summary": "REAJUSTA O VENCIMENTO BASE DO CARGO QUE ESPECIFICA, DANDO AS PROVIDÊNCIAS CORRELATAS",
    "pdfUrl": "https://nucleogov.s3.us-east-2.amazonaws.com/pf_itapuranga/outros/940ecbaf1bf37fc582072b5c4cc7d799.pdf?response-content-disposition=attachment%3B%20filename%3DProjeto_de_Lei_Complementar_no_3.261_-_Reajusta_o_vencimento_base_do_cargo_que_especifica__dando_as_providencias_correlatas.pdf&X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Credential=AKIAUYZFFJYOU5OB43MA%2F20260808%2Fus-east-2%2Fs3%2Faws4_request&X-Amz-Date=20260808T161121Z&X-Amz-SignedHeaders=host&X-Amz-Expires=2400&X-Amz-Signature=cf9bb8c76c32706faa443cb0fd3aa1a80dec84edc52e8201b36a82bd5de2d3b4",
    "pdfTitle": "Projeto de Lei Complementar nº 3.261 - Reajusta o vencimento base do cargo que especifica, dando as providências correlatas.pdf",
    "attachments": [
      {
        "id": "att_16747",
        "title": "Projeto de Lei Complementar nº 3.261 - Reajusta o vencimento base do cargo que especifica, dando as providências correlatas.pdf",
        "url": "https://nucleogov.s3.us-east-2.amazonaws.com/pf_itapuranga/outros/940ecbaf1bf37fc582072b5c4cc7d799.pdf?response-content-disposition=attachment%3B%20filename%3DProjeto_de_Lei_Complementar_no_3.261_-_Reajusta_o_vencimento_base_do_cargo_que_especifica__dando_as_providencias_correlatas.pdf&X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Credential=AKIAUYZFFJYOU5OB43MA%2F20260808%2Fus-east-2%2Fs3%2Faws4_request&X-Amz-Date=20260808T161121Z&X-Amz-SignedHeaders=host&X-Amz-Expires=2400&X-Amz-Signature=cf9bb8c76c32706faa443cb0fd3aa1a80dec84edc52e8201b36a82bd5de2d3b4",
        "midia": "940ecbaf1bf37fc582072b5c4cc7d799.pdf"
      }
    ],
    "status": "autuado",
    "processId": "proc_itap_13037",
    "processNumber": "PL-3261/2026",
    "createdAt": "2026-01-22T09:00:00Z"
  },
  {
    "id": "prot_itap_13039",
    "protocolNumber": "PROT-2026/03260",
    "date": "2026-01-22",
    "time": "09:00",
    "originType": "Poder Legislativo",
    "authorName": "Câmara Municipal / Vereadores",
    "documentType": "Projeto de Lei Complementar",
    "acronym": "PLC",
    "documentNumber": "Projeto de Lei Complementar nº 3260/2026",
    "projectNumber": "3260",
    "summary": "ALTERA DISPOSITIVOS DA LEI COMPLEMENTAR Nº 040/2023 E DA LEI COMPLEMENTAR Nº 050/2024, PARA DISPOR SOBRE A APLICAÇÃO DA REVISÃO GERAL ANUAL AOS AGENTES POLÍTICOS DO PODER EXECUTIVO, E DÁ OUTRAS PROVIDÊNCIAS",
    "pdfUrl": "https://nucleogov.s3.us-east-2.amazonaws.com/pf_itapuranga/outros/447f13f9a50cbaed5baa09f218d354ea.pdf?response-content-disposition=attachment%3B%20filename%3DProjeto_de_Lei_Complementar_no_3.260_-_Altera_dispositivos_da_Lei_Complementar_no_040-2023_e_da_Leu_Complementar_no_050-2024__para_dispor_sobre_a_aplicacao_da_revisao_geral_anual.pdf&X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Credential=AKIAUYZFFJYOU5OB43MA%2F20260808%2Fus-east-2%2Fs3%2Faws4_request&X-Amz-Date=20260808T161121Z&X-Amz-SignedHeaders=host&X-Amz-Expires=2400&X-Amz-Signature=788715f328709c804ab67a3c4d3d64a3c6c600278da309dad90096fff9cb835c",
    "pdfTitle": "Projeto de Lei Complementar nº 3.260 - Altera dispositivos da Lei Complementar nº 040-2023 e da Leu Complementar nº 050-2024, para dispor sobre a aplicação da revisão geral anual.pdf",
    "attachments": [
      {
        "id": "att_16749",
        "title": "Projeto de Lei Complementar nº 3.260 - Altera dispositivos da Lei Complementar nº 040-2023 e da Leu Complementar nº 050-2024, para dispor sobre a aplicação da revisão geral anual.pdf",
        "url": "https://nucleogov.s3.us-east-2.amazonaws.com/pf_itapuranga/outros/447f13f9a50cbaed5baa09f218d354ea.pdf?response-content-disposition=attachment%3B%20filename%3DProjeto_de_Lei_Complementar_no_3.260_-_Altera_dispositivos_da_Lei_Complementar_no_040-2023_e_da_Leu_Complementar_no_050-2024__para_dispor_sobre_a_aplicacao_da_revisao_geral_anual.pdf&X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Credential=AKIAUYZFFJYOU5OB43MA%2F20260808%2Fus-east-2%2Fs3%2Faws4_request&X-Amz-Date=20260808T161121Z&X-Amz-SignedHeaders=host&X-Amz-Expires=2400&X-Amz-Signature=788715f328709c804ab67a3c4d3d64a3c6c600278da309dad90096fff9cb835c",
        "midia": "447f13f9a50cbaed5baa09f218d354ea.pdf"
      }
    ],
    "status": "autuado",
    "processId": "proc_itap_13039",
    "processNumber": "PLC-3260/2026",
    "createdAt": "2026-01-22T09:00:00Z"
  },
  {
    "id": "prot_itap_13034",
    "protocolNumber": "PROT-2025/03256",
    "date": "2025-11-25",
    "time": "09:00",
    "originType": "Poder Executivo",
    "authorName": "Poder Executivo Municipal",
    "documentType": "Projeto de Lei",
    "acronym": "PL",
    "documentNumber": "Projeto de Lei nº 3256/2025",
    "projectNumber": "3256",
    "summary": "DISPÕE SOBRE A HOMOLOGAÇÃO DO LAUDO TÉCNICO DAS CONDIÇÕES AMBIENTAIS DE TRABALHO (LTCAT) NO ÂMBITO DA ADMINISTRAÇÃO PÚBLICA MUNICIPAL, ESTABELECE-O COMO DOCUMENTO OFICIAL PARA A CONCESSÃO DE ADICIONAIS DE INSALUBRIDADE E PERICULOSIDADE E PARA FINS DE APOSENTADORIA ESPECIAL, E DÁ OUTRAS PROVIDÊNCIAS",
    "pdfUrl": "https://nucleogov.s3.us-east-2.amazonaws.com/pf_itapuranga/outros/377caa6b6cac64bc77c9735b51538d76.pdf?response-content-disposition=attachment%3B%20filename%3DProjeto_de_Lei_no_3.256_-_Dispoe_sobre_a_homologacao_do_Laudo_Tecnico_das_Condicoes_Ambientais_de_Trabalho__LTCAT_.pdf&X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Credential=AKIAUYZFFJYOU5OB43MA%2F20260808%2Fus-east-2%2Fs3%2Faws4_request&X-Amz-Date=20260808T161121Z&X-Amz-SignedHeaders=host&X-Amz-Expires=2400&X-Amz-Signature=15ca8ef7c53cfd97fdd9cceec732cec137af89d1028fd0fae96b6b17a39f4682",
    "pdfTitle": "Projeto de Lei nº 3.256 - Dispõe sobre a homologação do Laudo Técnico das Condições Ambientais de Trabalho (LTCAT).pdf",
    "attachments": [
      {
        "id": "att_16730",
        "title": "Projeto de Lei nº 3.256 - Dispõe sobre a homologação do Laudo Técnico das Condições Ambientais de Trabalho (LTCAT).pdf",
        "url": "https://nucleogov.s3.us-east-2.amazonaws.com/pf_itapuranga/outros/377caa6b6cac64bc77c9735b51538d76.pdf?response-content-disposition=attachment%3B%20filename%3DProjeto_de_Lei_no_3.256_-_Dispoe_sobre_a_homologacao_do_Laudo_Tecnico_das_Condicoes_Ambientais_de_Trabalho__LTCAT_.pdf&X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Credential=AKIAUYZFFJYOU5OB43MA%2F20260808%2Fus-east-2%2Fs3%2Faws4_request&X-Amz-Date=20260808T161121Z&X-Amz-SignedHeaders=host&X-Amz-Expires=2400&X-Amz-Signature=15ca8ef7c53cfd97fdd9cceec732cec137af89d1028fd0fae96b6b17a39f4682",
        "midia": "377caa6b6cac64bc77c9735b51538d76.pdf"
      }
    ],
    "status": "autuado",
    "processId": "proc_itap_13034",
    "processNumber": "PL-3256/2025",
    "createdAt": "2025-11-25T09:00:00Z"
  },
  {
    "id": "prot_itap_13033",
    "protocolNumber": "PROT-2025/03254",
    "date": "2025-11-24",
    "time": "09:00",
    "originType": "Poder Executivo",
    "authorName": "Poder Executivo Municipal",
    "documentType": "Projeto de Lei",
    "acronym": "PL",
    "documentNumber": "Projeto de Lei nº 3254/2025",
    "projectNumber": "3254",
    "summary": "AUTORIZA A DESAFETAÇÃO DE IMÓVEL PÚBLICO MUNICIPAL E SUA DOAÇÃO AO REGIME PRÓPRIO DE PREVIDÊNCIA SOCIAL DO MUNICÍPIO DE ITAPURANGA- ITAPREV, COM PREVISÃO DE LOCAÇÃO À SECRETARIA MUNICIPAL DE EDUCAÇÃO E ESPORTES",
    "pdfUrl": "https://nucleogov.s3.us-east-2.amazonaws.com/pf_itapuranga/outros/841499d4c1bc729eb6028bd4fcca6d32.pdf?response-content-disposition=attachment%3B%20filename%3DProjeto_de_Lei_no_3.254_-_Autoriza_a_desafetacao_de_imovel_publico_municipal_e_sua_doacao_ao_Regime_Proprio_de_Previdencia_Social_do_Municipio_de_Itapuranga-Itaprev.pdf&X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Credential=AKIAUYZFFJYOU5OB43MA%2F20260808%2Fus-east-2%2Fs3%2Faws4_request&X-Amz-Date=20260808T161121Z&X-Amz-SignedHeaders=host&X-Amz-Expires=2400&X-Amz-Signature=c6539b79bda4fd7ef4a2df34e2f1d7ebb50a816975fe56188a526ba5667f805a",
    "pdfTitle": "Projeto de Lei nº 3.254 - Autoriza a desafetação de imóvel público municipal e sua doação ao Regime Próprio de Previdência Social do Município de Itapuranga-Itaprev.pdf",
    "attachments": [
      {
        "id": "att_16729",
        "title": "Projeto de Lei nº 3.254 - Autoriza a desafetação de imóvel público municipal e sua doação ao Regime Próprio de Previdência Social do Município de Itapuranga-Itaprev.pdf",
        "url": "https://nucleogov.s3.us-east-2.amazonaws.com/pf_itapuranga/outros/841499d4c1bc729eb6028bd4fcca6d32.pdf?response-content-disposition=attachment%3B%20filename%3DProjeto_de_Lei_no_3.254_-_Autoriza_a_desafetacao_de_imovel_publico_municipal_e_sua_doacao_ao_Regime_Proprio_de_Previdencia_Social_do_Municipio_de_Itapuranga-Itaprev.pdf&X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Credential=AKIAUYZFFJYOU5OB43MA%2F20260808%2Fus-east-2%2Fs3%2Faws4_request&X-Amz-Date=20260808T161121Z&X-Amz-SignedHeaders=host&X-Amz-Expires=2400&X-Amz-Signature=c6539b79bda4fd7ef4a2df34e2f1d7ebb50a816975fe56188a526ba5667f805a",
        "midia": "841499d4c1bc729eb6028bd4fcca6d32.pdf"
      }
    ],
    "status": "autuado",
    "processId": "proc_itap_13033",
    "processNumber": "PL-3254/2025",
    "createdAt": "2025-11-24T09:00:00Z"
  },
  {
    "id": "prot_itap_13032",
    "protocolNumber": "PROT-2025/03253",
    "date": "2025-11-24",
    "time": "09:00",
    "originType": "Poder Executivo",
    "authorName": "Poder Executivo Municipal",
    "documentType": "Projeto de Lei",
    "acronym": "PL",
    "documentNumber": "Projeto de Lei nº 3253/2025",
    "projectNumber": "3253",
    "summary": "AUTORIZA O PODER EXECUTIVO MUNICIPAL A EFETUAR DOAÇÃO DE ÁREAS DE TERRAS PÚBLICAS DE SUA PROPRIEDADE PARA CONSTRUÇÃO DE UNIDADES HABITACIONAIS ÀS FAMÍLIAS DO MUNICÍPIO DE ITAPURANGA - GO POR MEIO DE PARCERIA COM A AGEHAB, CONFORME CRITÉRIOS DO PROGRAMA PRA TER ONDE MORAR - MODALIDADE CONSTRUÇÃO, E DÁ OUTRAS PROVIDÊNCIAS",
    "pdfUrl": "https://nucleogov.s3.us-east-2.amazonaws.com/pf_itapuranga/outros/1c7e607e9f42a5c130b75f4df32fa3b9.pdf?response-content-disposition=attachment%3B%20filename%3DProjeto_de_Lei_no_3.253_-_Autoriza_o_Poder_Executivo_Municipal_a_efetuar_doacao_de_areas_de_terras_publicas_de_sua_propriedade_para_construcao_de_unidades_habitacionais.pdf&X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Credential=AKIAUYZFFJYOU5OB43MA%2F20260808%2Fus-east-2%2Fs3%2Faws4_request&X-Amz-Date=20260808T161121Z&X-Amz-SignedHeaders=host&X-Amz-Expires=2400&X-Amz-Signature=96d81a173e5118ff94394f133958dff525271ca8b9fe71610e51a710f8fabd9c",
    "pdfTitle": "Projeto de Lei nº 3.253 - Autoriza o Poder Executivo Municipal a efetuar doação de áreas de terras públicas de sua propriedade para construção de unidades habitacionais.pdf",
    "attachments": [
      {
        "id": "att_16728",
        "title": "Projeto de Lei nº 3.253 - Autoriza o Poder Executivo Municipal a efetuar doação de áreas de terras públicas de sua propriedade para construção de unidades habitacionais.pdf",
        "url": "https://nucleogov.s3.us-east-2.amazonaws.com/pf_itapuranga/outros/1c7e607e9f42a5c130b75f4df32fa3b9.pdf?response-content-disposition=attachment%3B%20filename%3DProjeto_de_Lei_no_3.253_-_Autoriza_o_Poder_Executivo_Municipal_a_efetuar_doacao_de_areas_de_terras_publicas_de_sua_propriedade_para_construcao_de_unidades_habitacionais.pdf&X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Credential=AKIAUYZFFJYOU5OB43MA%2F20260808%2Fus-east-2%2Fs3%2Faws4_request&X-Amz-Date=20260808T161121Z&X-Amz-SignedHeaders=host&X-Amz-Expires=2400&X-Amz-Signature=96d81a173e5118ff94394f133958dff525271ca8b9fe71610e51a710f8fabd9c",
        "midia": "1c7e607e9f42a5c130b75f4df32fa3b9.pdf"
      }
    ],
    "status": "autuado",
    "processId": "proc_itap_13032",
    "processNumber": "PL-3253/2025",
    "createdAt": "2025-11-24T09:00:00Z"
  },
  {
    "id": "prot_itap_13031",
    "protocolNumber": "PROT-2025/03241",
    "date": "2025-09-25",
    "time": "09:00",
    "originType": "Poder Legislativo",
    "authorName": "Câmara Municipal / Vereadores",
    "documentType": "Projeto de Lei Complementar",
    "acronym": "PLC",
    "documentNumber": "Projeto de Lei Complementar nº 3241/2025",
    "projectNumber": "3241",
    "summary": "ALTERA DISPOSITIVOS DA LEI COMPLEMENTAR Nº 019, DE 28 DE SETEMBRO DE 2017, CÓDIGO TRIBUTÁRIO MUNICIPAL DE ITAPURANGA - GO E DÁ OUTRAS PROVIDÊNCIAS",
    "pdfUrl": "https://nucleogov.s3.us-east-2.amazonaws.com/pf_itapuranga/outros/fd80aa839468dadf08e08f5b8b35c0f7.pdf?response-content-disposition=attachment%3B%20filename%3DProjeto_de_Lei_Complementar_no_3.241_-_Altera_dispositivos_da_Lei_Complementar_no_019__de_28_de_setembro_de_2017__Codigo_Tributario_Municipal.pdf&X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Credential=AKIAUYZFFJYOU5OB43MA%2F20260808%2Fus-east-2%2Fs3%2Faws4_request&X-Amz-Date=20260808T161122Z&X-Amz-SignedHeaders=host&X-Amz-Expires=2400&X-Amz-Signature=e5786657e027f4742334ebf95ccc10d3354734b7be81ac8a03a9c6198b970d1a",
    "pdfTitle": "Projeto de Lei Complementar nº 3.241 - Altera dispositivos da Lei Complementar nº 019, de 28 de setembro de 2017, Código Tributário Municipal.pdf",
    "attachments": [
      {
        "id": "att_16727",
        "title": "Projeto de Lei Complementar nº 3.241 - Altera dispositivos da Lei Complementar nº 019, de 28 de setembro de 2017, Código Tributário Municipal.pdf",
        "url": "https://nucleogov.s3.us-east-2.amazonaws.com/pf_itapuranga/outros/fd80aa839468dadf08e08f5b8b35c0f7.pdf?response-content-disposition=attachment%3B%20filename%3DProjeto_de_Lei_Complementar_no_3.241_-_Altera_dispositivos_da_Lei_Complementar_no_019__de_28_de_setembro_de_2017__Codigo_Tributario_Municipal.pdf&X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Credential=AKIAUYZFFJYOU5OB43MA%2F20260808%2Fus-east-2%2Fs3%2Faws4_request&X-Amz-Date=20260808T161122Z&X-Amz-SignedHeaders=host&X-Amz-Expires=2400&X-Amz-Signature=e5786657e027f4742334ebf95ccc10d3354734b7be81ac8a03a9c6198b970d1a",
        "midia": "fd80aa839468dadf08e08f5b8b35c0f7.pdf"
      }
    ],
    "status": "autuado",
    "processId": "proc_itap_13031",
    "processNumber": "PLC-3241/2025",
    "createdAt": "2025-09-25T09:00:00Z"
  },
  {
    "id": "prot_itap_13027",
    "protocolNumber": "PROT-2025/03237",
    "date": "2025-08-28",
    "time": "09:00",
    "originType": "Poder Executivo",
    "authorName": "Poder Executivo Municipal",
    "documentType": "Projeto de Lei",
    "acronym": "PL",
    "documentNumber": "Projeto de Lei nº 3237/2025",
    "projectNumber": "3237",
    "summary": "DISPÕE SOBRE A LOA - 2026, ESTIMA A RECEITA E FIXA A DESPESA DO MUNICÍPIO DE ITAPURANGA, ESTADO DE GOIÁS, DA ADMINISTRAÇÃO DIRETA E INDIRETA PARA O EXERCÍCIO DE 2026",
    "pdfUrl": "https://nucleogov.s3.us-east-2.amazonaws.com/pf_itapuranga/outros/cdde824c23c33f69dc6f68d7d6b57987.pdf?response-content-disposition=attachment%3B%20filename%3DProjeto_de_Lei_no_3.237_-_Dispoe_sobre_a_LOA_-_2026__estima_a_Receita_e_fixa_a_Despesa_do_Municipio_de_Itapuranga__Estado_de_Goias__da_Adminstracao_Direta_e_Indireta.pdf&X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Credential=AKIAUYZFFJYOU5OB43MA%2F20260808%2Fus-east-2%2Fs3%2Faws4_request&X-Amz-Date=20260808T161122Z&X-Amz-SignedHeaders=host&X-Amz-Expires=2400&X-Amz-Signature=c7204f97191ac9f22c816c93009649f62c48b79518235e56a5889680f4793d44",
    "pdfTitle": "Projeto de Lei nº 3.237 - Dispõe sobre a LOA - 2026, estima a Receita e fixa a Despesa do Município de Itapuranga, Estado de Goiás, da Adminstração Direta e Indireta.pdf",
    "attachments": [
      {
        "id": "att_16706",
        "title": "Projeto de Lei nº 3.237 - Dispõe sobre a LOA - 2026, estima a Receita e fixa a Despesa do Município de Itapuranga, Estado de Goiás, da Adminstração Direta e Indireta.pdf",
        "url": "https://nucleogov.s3.us-east-2.amazonaws.com/pf_itapuranga/outros/cdde824c23c33f69dc6f68d7d6b57987.pdf?response-content-disposition=attachment%3B%20filename%3DProjeto_de_Lei_no_3.237_-_Dispoe_sobre_a_LOA_-_2026__estima_a_Receita_e_fixa_a_Despesa_do_Municipio_de_Itapuranga__Estado_de_Goias__da_Adminstracao_Direta_e_Indireta.pdf&X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Credential=AKIAUYZFFJYOU5OB43MA%2F20260808%2Fus-east-2%2Fs3%2Faws4_request&X-Amz-Date=20260808T161122Z&X-Amz-SignedHeaders=host&X-Amz-Expires=2400&X-Amz-Signature=c7204f97191ac9f22c816c93009649f62c48b79518235e56a5889680f4793d44",
        "midia": "cdde824c23c33f69dc6f68d7d6b57987.pdf"
      }
    ],
    "status": "autuado",
    "processId": "proc_itap_13027",
    "processNumber": "PL-3237/2025",
    "createdAt": "2025-08-28T09:00:00Z"
  },
  {
    "id": "prot_itap_13029",
    "protocolNumber": "PROT-2025/03236",
    "date": "2025-08-28",
    "time": "09:00",
    "originType": "Poder Executivo",
    "authorName": "Poder Executivo Municipal",
    "documentType": "Projeto de Lei",
    "acronym": "PL",
    "documentNumber": "Projeto de Lei nº 3236/2025",
    "projectNumber": "3236",
    "summary": "DISPÕE SOBRE O PLANO PLURIANUAL DE AÇÕES - PPA PARA O QUADRIÊNIO 2026/2029.",
    "pdfUrl": "https://nucleogov.s3.us-east-2.amazonaws.com/pf_itapuranga/outros/fd2875ba0180c0bd5be4f98e6d92afbe.pdf?response-content-disposition=attachment%3B%20filename%3DProjeto_de_Lei_no_3.236_-_Dispoe_sobre_o_Plano_Plurianual_de_Acoes_-_PPA_para_o_quadrienio_2026-2029.pdf&X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Credential=AKIAUYZFFJYOU5OB43MA%2F20260808%2Fus-east-2%2Fs3%2Faws4_request&X-Amz-Date=20260808T161122Z&X-Amz-SignedHeaders=host&X-Amz-Expires=2400&X-Amz-Signature=be5fdfb49c7d63b51ba33a33939e03cda20eec6f4ea4142ff9151e2d545ca690",
    "pdfTitle": "Projeto de Lei nº 3.236 - Dispõe sobre o Plano Plurianual de Ações - PPA para o quadriênio 2026-2029.pdf",
    "attachments": [
      {
        "id": "att_16724",
        "title": "Projeto de Lei nº 3.236 - Dispõe sobre o Plano Plurianual de Ações - PPA para o quadriênio 2026-2029.pdf",
        "url": "https://nucleogov.s3.us-east-2.amazonaws.com/pf_itapuranga/outros/fd2875ba0180c0bd5be4f98e6d92afbe.pdf?response-content-disposition=attachment%3B%20filename%3DProjeto_de_Lei_no_3.236_-_Dispoe_sobre_o_Plano_Plurianual_de_Acoes_-_PPA_para_o_quadrienio_2026-2029.pdf&X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Credential=AKIAUYZFFJYOU5OB43MA%2F20260808%2Fus-east-2%2Fs3%2Faws4_request&X-Amz-Date=20260808T161122Z&X-Amz-SignedHeaders=host&X-Amz-Expires=2400&X-Amz-Signature=be5fdfb49c7d63b51ba33a33939e03cda20eec6f4ea4142ff9151e2d545ca690",
        "midia": "fd2875ba0180c0bd5be4f98e6d92afbe.pdf"
      }
    ],
    "status": "autuado",
    "processId": "proc_itap_13029",
    "processNumber": "PL-3236/2025",
    "createdAt": "2025-08-28T09:00:00Z"
  },
  {
    "id": "prot_itap_13022",
    "protocolNumber": "PROT-2025/03226",
    "date": "2025-07-11",
    "time": "09:00",
    "originType": "Poder Executivo",
    "authorName": "Poder Executivo Municipal",
    "documentType": "Projeto de Lei",
    "acronym": "PL",
    "documentNumber": "Projeto de Lei nº 3226/2025",
    "projectNumber": "3226",
    "summary": "AUTORIZA O PODER EXECUTIVO MUNICIPAL A REALIZAR CONTRATAÇÃO POR TEMPO DETERMINADO PARA ATENDER À NECESSIDADE TEMPORÁRIA DE EXCEPCIONAL INTERESSE PÚBLICO, NOS TERMOS DO INCISO IX DO ARTIGO 37 DA CONSTITUIÇÃO FEDERAL.",
    "pdfUrl": "https://nucleogov.s3.us-east-2.amazonaws.com/pf_itapuranga/outros/b57bd8a131cf5929ff68500ddb7bc2c0.pdf?response-content-disposition=attachment%3B%20filename%3DProjeto_de_Lei_no_3.226_-_Autoriza_o_Poder_Executivo_Municipal_a_realizar_contratacao_por_tempo_determinado_para_atender_a_necessidade_temporaria_de_excepcional_interesse_publico.pdf&X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Credential=AKIAUYZFFJYOU5OB43MA%2F20260808%2Fus-east-2%2Fs3%2Faws4_request&X-Amz-Date=20260808T161122Z&X-Amz-SignedHeaders=host&X-Amz-Expires=2400&X-Amz-Signature=dbf0debc406a09091a5a025be61dad900017b2110750d4d263fe402b7618cb41",
    "pdfTitle": "Projeto de Lei nº 3.226 - Autoriza o Poder Executivo Municipal a realizar contratação por tempo determinado para atender à necessidade temporária de excepcional interesse público.pdf",
    "attachments": [
      {
        "id": "att_16697",
        "title": "Projeto de Lei nº 3.226 - Autoriza o Poder Executivo Municipal a realizar contratação por tempo determinado para atender à necessidade temporária de excepcional interesse público.pdf",
        "url": "https://nucleogov.s3.us-east-2.amazonaws.com/pf_itapuranga/outros/b57bd8a131cf5929ff68500ddb7bc2c0.pdf?response-content-disposition=attachment%3B%20filename%3DProjeto_de_Lei_no_3.226_-_Autoriza_o_Poder_Executivo_Municipal_a_realizar_contratacao_por_tempo_determinado_para_atender_a_necessidade_temporaria_de_excepcional_interesse_publico.pdf&X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Credential=AKIAUYZFFJYOU5OB43MA%2F20260808%2Fus-east-2%2Fs3%2Faws4_request&X-Amz-Date=20260808T161122Z&X-Amz-SignedHeaders=host&X-Amz-Expires=2400&X-Amz-Signature=dbf0debc406a09091a5a025be61dad900017b2110750d4d263fe402b7618cb41",
        "midia": "b57bd8a131cf5929ff68500ddb7bc2c0.pdf"
      }
    ],
    "status": "autuado",
    "processId": "proc_itap_13022",
    "processNumber": "PL-3226/2025",
    "createdAt": "2025-07-11T09:00:00Z"
  },
  {
    "id": "prot_itap_13020",
    "protocolNumber": "PROT-2025/03225",
    "date": "2025-05-29",
    "time": "09:00",
    "originType": "Poder Legislativo",
    "authorName": "Câmara Municipal / Vereadores",
    "documentType": "Projeto de Lei",
    "acronym": "PL",
    "documentNumber": "Projeto de Lei nº 3225/2025",
    "projectNumber": "3225",
    "summary": "ALTERA A REDAÇÃO DE DISPOSITIVOS DA LEI MUNICIPAL Nº 2.151/2021, DANDO AS PROVIDÊNCIAS CORRELATAS.",
    "pdfUrl": "https://nucleogov.s3.us-east-2.amazonaws.com/pf_itapuranga/outros/fdee07624504cd2849e400465402bc1b.pdf?response-content-disposition=attachment%3B%20filename%3DProjeto_de_Lei_no_3.225_-_Altera_a_redacao_de_dispositivo_da_lei_Municipal_no_2.151-2021__dando_as_providencias_correlatas.pdf&X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Credential=AKIAUYZFFJYOU5OB43MA%2F20260808%2Fus-east-2%2Fs3%2Faws4_request&X-Amz-Date=20260808T161122Z&X-Amz-SignedHeaders=host&X-Amz-Expires=2400&X-Amz-Signature=d5e109894896735e77a18fa4a60379406ce3fa32cc3f7b2b442eddde10f578d3",
    "pdfTitle": "Projeto de Lei nº 3.225 - Altera a redação de dispositivo da lei Municipal nº 2.151-2021, dando as providências correlatas.pdf",
    "attachments": [
      {
        "id": "att_16682",
        "title": "Projeto de Lei nº 3.225 - Altera a redação de dispositivo da lei Municipal nº 2.151-2021, dando as providências correlatas.pdf",
        "url": "https://nucleogov.s3.us-east-2.amazonaws.com/pf_itapuranga/outros/fdee07624504cd2849e400465402bc1b.pdf?response-content-disposition=attachment%3B%20filename%3DProjeto_de_Lei_no_3.225_-_Altera_a_redacao_de_dispositivo_da_lei_Municipal_no_2.151-2021__dando_as_providencias_correlatas.pdf&X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Credential=AKIAUYZFFJYOU5OB43MA%2F20260808%2Fus-east-2%2Fs3%2Faws4_request&X-Amz-Date=20260808T161122Z&X-Amz-SignedHeaders=host&X-Amz-Expires=2400&X-Amz-Signature=d5e109894896735e77a18fa4a60379406ce3fa32cc3f7b2b442eddde10f578d3",
        "midia": "fdee07624504cd2849e400465402bc1b.pdf"
      }
    ],
    "status": "autuado",
    "processId": "proc_itap_13020",
    "processNumber": "PL-3225/2025",
    "createdAt": "2025-05-29T09:00:00Z"
  },
  {
    "id": "prot_itap_13019",
    "protocolNumber": "PROT-2025/03223",
    "date": "2025-05-26",
    "time": "09:00",
    "originType": "Poder Legislativo",
    "authorName": "Câmara Municipal / Vereadores",
    "documentType": "Projeto de Lei",
    "acronym": "PL",
    "documentNumber": "Projeto de Lei nº 3223/2025",
    "projectNumber": "3223",
    "summary": "CRIA NOVA ESCOLA MUNICIPAL DE EDUCAÇÃO INFANTIL E ENSINO FUNDAMENTAL, EM TEMPO INTEGRAL, E A DENOMINA ESCOLA MUNICIPAL MILTON CAMILO DE FARIA E DÁ OUTRAS PROVIDÊNCIAS.",
    "pdfUrl": "https://nucleogov.s3.us-east-2.amazonaws.com/pf_itapuranga/outros/475acfa59dbc9fe25634c46f96cb8a0c.pdf?response-content-disposition=attachment%3B%20filename%3DProjeto_de_Lei_no_3.223_-_Cria_nova_Escola_Municipal_de_Educacao_Infantil_e_Ensino_Fundamental__em_Tempo_Integral__e_a_denomina_Escola_Municipal_Milton_Camilo_de_Faria.pdf&X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Credential=AKIAUYZFFJYOU5OB43MA%2F20260808%2Fus-east-2%2Fs3%2Faws4_request&X-Amz-Date=20260808T161122Z&X-Amz-SignedHeaders=host&X-Amz-Expires=2400&X-Amz-Signature=03eb8ba01c576f084fd669c0c796f601b0e5c754e808aa4d02bfc8497373efe2",
    "pdfTitle": "Projeto de Lei nº 3.223 - Cria nova Escola Municipal de Educação Infantil e Ensino Fundamental, em Tempo Integral, e a denomina Escola Municipal Milton Camilo de Faria.pdf",
    "attachments": [
      {
        "id": "att_16681",
        "title": "Projeto de Lei nº 3.223 - Cria nova Escola Municipal de Educação Infantil e Ensino Fundamental, em Tempo Integral, e a denomina Escola Municipal Milton Camilo de Faria.pdf",
        "url": "https://nucleogov.s3.us-east-2.amazonaws.com/pf_itapuranga/outros/475acfa59dbc9fe25634c46f96cb8a0c.pdf?response-content-disposition=attachment%3B%20filename%3DProjeto_de_Lei_no_3.223_-_Cria_nova_Escola_Municipal_de_Educacao_Infantil_e_Ensino_Fundamental__em_Tempo_Integral__e_a_denomina_Escola_Municipal_Milton_Camilo_de_Faria.pdf&X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Credential=AKIAUYZFFJYOU5OB43MA%2F20260808%2Fus-east-2%2Fs3%2Faws4_request&X-Amz-Date=20260808T161122Z&X-Amz-SignedHeaders=host&X-Amz-Expires=2400&X-Amz-Signature=03eb8ba01c576f084fd669c0c796f601b0e5c754e808aa4d02bfc8497373efe2",
        "midia": "475acfa59dbc9fe25634c46f96cb8a0c.pdf"
      }
    ],
    "status": "autuado",
    "processId": "proc_itap_13019",
    "processNumber": "13.019/3.223/2025",
    "createdAt": "2025-05-26T09:00:00Z"
  },
  {
    "id": "prot_itap_13018",
    "protocolNumber": "PROT-2025/03221",
    "date": "2025-05-19",
    "time": "09:00",
    "originType": "Poder Executivo",
    "authorName": "Poder Executivo Municipal",
    "documentType": "Projeto de Lei",
    "acronym": "PL",
    "documentNumber": "Projeto de Lei nº 3221/2025",
    "projectNumber": "3221",
    "summary": "AUTORIZA O PODER EXECUTIVO A PROMOVER A DESAFETAÇÃO E O LEILÃO PARA ALIENAÇÃO DE BENS PÚBLICOS E DÁ OUTRAS PROVIDÊNCIAS.",
    "pdfUrl": "https://nucleogov.s3.us-east-2.amazonaws.com/pf_itapuranga/outros/f0878459aa2eb59a5193ab564090678a.pdf?response-content-disposition=attachment%3B%20filename%3DProjeto_de_Lei_no_3.221_-_Autoriza_o_Poder_Executivo_a_promover_a_desafetacao_e_o_leilao_para_alienacao_de_bens_publicos_e_da_outras_providencias.pdf&X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Credential=AKIAUYZFFJYOU5OB43MA%2F20260808%2Fus-east-2%2Fs3%2Faws4_request&X-Amz-Date=20260808T161122Z&X-Amz-SignedHeaders=host&X-Amz-Expires=2400&X-Amz-Signature=054fbc57aa69ecb8537c8521e1f727758fc8b77b1f3d2abb6480772f8e1fabee",
    "pdfTitle": "Projeto de Lei nº 3.221 - Autoriza o Poder Executivo a promover a desafetação e o leilão para alienação de bens públicos e dá outras providências.pdf",
    "attachments": [
      {
        "id": "att_16680",
        "title": "Projeto de Lei nº 3.221 - Autoriza o Poder Executivo a promover a desafetação e o leilão para alienação de bens públicos e dá outras providências.pdf",
        "url": "https://nucleogov.s3.us-east-2.amazonaws.com/pf_itapuranga/outros/f0878459aa2eb59a5193ab564090678a.pdf?response-content-disposition=attachment%3B%20filename%3DProjeto_de_Lei_no_3.221_-_Autoriza_o_Poder_Executivo_a_promover_a_desafetacao_e_o_leilao_para_alienacao_de_bens_publicos_e_da_outras_providencias.pdf&X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Credential=AKIAUYZFFJYOU5OB43MA%2F20260808%2Fus-east-2%2Fs3%2Faws4_request&X-Amz-Date=20260808T161122Z&X-Amz-SignedHeaders=host&X-Amz-Expires=2400&X-Amz-Signature=054fbc57aa69ecb8537c8521e1f727758fc8b77b1f3d2abb6480772f8e1fabee",
        "midia": "f0878459aa2eb59a5193ab564090678a.pdf"
      }
    ],
    "status": "autuado",
    "processId": "proc_itap_13018",
    "processNumber": "13.018/3.221/2025",
    "createdAt": "2025-05-19T09:00:00Z"
  }
];

export const DEFAULT_SAMPLE_PROCESSES: any[] = [
  {
    "id": "proc_itap_13059",
    "processNumber": "13.059/3.303/2026",
    "autuacaoNumber": "13.059",
    "category": "processo_legislativo",
    "protocolId": "prot_itap_13059",
    "protocolNumber": "PROT-2026/03303",
    "propositionType": "Projeto de Lei Complementar",
    "acronym": "PLC",
    "propositionNumber": "3303/2026",
    "projectNumber": "3303",
    "year": 2026,
    "author": "Câmara Municipal / Vereadores",
    "summary": "DÁ NOVA REDAÇÃO E ACRESCENTA PARÁGRAFOS AOS ART. 55 DA LEI COMPLEMENTAR Nº 28/2020, DANDO AS PROVIDÊNCIAS CORRELATAS",
    "urgency": "normal",
    "commission": "Comissão de Constituição, Justiça e Redação (CCJR)",
    "status": "em_comissao",
    "pdfUrl": "https://nucleogov.s3.us-east-2.amazonaws.com/pf_itapuranga/outros/46d1e675ff8c354df19937585ffdba9d.pdf?response-content-disposition=attachment%3B%20filename%3DProjeto_de_Lei_Complementar_no_3.303_-_Da_nova_redacao_e_acrescenta_paragrafos_no_art._55_da_Lei_Complementar_no_28-2020__dando_as_providencias_correlatas.pdf&X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Credential=AKIAUYZFFJYOU5OB43MA%2F20260808%2Fus-east-2%2Fs3%2Faws4_request&X-Amz-Date=20260808T161119Z&X-Amz-SignedHeaders=host&X-Amz-Expires=2400&X-Amz-Signature=03a7324a2a0b6accb1619fea733c6fcd2b8a96d35e9b79bd6f7bdd24f980f9d7",
    "pdfTitle": "Projeto de Lei Complementar nº 3.303 - Dá nova redação e acrescenta parágrafos no art. 55 da Lei Complementar nº 28-2020, dando as providências correlatas.pdf",
    "attachments": [
      {
        "id": "att_16781",
        "title": "Projeto de Lei Complementar nº 3.303 - Dá nova redação e acrescenta parágrafos no art. 55 da Lei Complementar nº 28-2020, dando as providências correlatas.pdf",
        "url": "https://nucleogov.s3.us-east-2.amazonaws.com/pf_itapuranga/outros/46d1e675ff8c354df19937585ffdba9d.pdf?response-content-disposition=attachment%3B%20filename%3DProjeto_de_Lei_Complementar_no_3.303_-_Da_nova_redacao_e_acrescenta_paragrafos_no_art._55_da_Lei_Complementar_no_28-2020__dando_as_providencias_correlatas.pdf&X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Credential=AKIAUYZFFJYOU5OB43MA%2F20260808%2Fus-east-2%2Fs3%2Faws4_request&X-Amz-Date=20260808T161119Z&X-Amz-SignedHeaders=host&X-Amz-Expires=2400&X-Amz-Signature=03a7324a2a0b6accb1619fea733c6fcd2b8a96d35e9b79bd6f7bdd24f980f9d7",
        "midia": "46d1e675ff8c354df19937585ffdba9d.pdf"
      }
    ],
    "createdAt": "2026-07-07T09:00:00Z",
    "updatedAt": "2026-07-07T10:00:00Z",
    "tramitacoes": [
      {
        "id": "tram_itap_13059_1",
        "date": "2026-07-07",
        "time": "09:00",
        "origin": "Protocolo Geral",
        "destination": "Secretaria Geral",
        "action": "Recebimento e Autuação do Projeto de Lei com Anexo PDF do Portal",
        "despacho": "Processo autuado com anexo original do Portal de Transparência (Projeto de Lei Complementar nº 3.303 - Dá nova redação e acrescenta parágrafos no art. 55 da Lei Complementar nº 28-2020, dando as providências correlatas.pdf).",
        "responsible": "Protocolo Geral"
      }
    ]
  },
  {
    "id": "proc_itap_13060",
    "processNumber": "13.060/3.302/2026",
    "autuacaoNumber": "13.060",
    "category": "processo_legislativo",
    "protocolId": "prot_itap_13060",
    "protocolNumber": "PROT-2026/03302",
    "propositionType": "Projeto de Lei",
    "acronym": "PL",
    "propositionNumber": "3302/2026",
    "projectNumber": "3302",
    "year": 2026,
    "author": "Poder Executivo Municipal",
    "summary": "DISPÕE SOBRE A HOMOLOGAÇÃO DO LAUDO TÉCNICO DAS CONDIÇÕES AMBIENTAIS DE TRABALHO (LTCAT) E DO LAUDO TÉCNICO DE INSALUBRIDADE E PERICULOSIDADE (LTPI) NO ÂMBITO DA ADMINISTRAÇÃO PÚBLICA MUNICIPAL, ESTABELECENDO-OS COMO DOCUMENTOS OFICIAIS PARA A CONCESSÃO DE ADICIONAIS DE INSALUBRIDADE E PERICULOSIDADE E PARA FINS DE APOSENTADORIA ESPECIAL, E DÁ OUTRAS PROVIDÊNCIAS",
    "urgency": "normal",
    "commission": "Comissão de Constituição, Justiça e Redação (CCJR)",
    "status": "em_comissao",
    "pdfUrl": "https://nucleogov.s3.us-east-2.amazonaws.com/pf_itapuranga/outros/7a3f2d941235770df6d531356d1d5751.pdf?response-content-disposition=attachment%3B%20filename%3DProjeto_de_Lei_no_3.302_-_Dispoe_sobre_a_homologacao_do_Laudo_Tecnico_das_Condicoes_Ambientais_de_Trabalho__LTCAT__e_do_Laudo_Tecnico_de_Insalubridade_e_Periculosidade__LPTI_.pdf&X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Credential=AKIAUYZFFJYOU5OB43MA%2F20260808%2Fus-east-2%2Fs3%2Faws4_request&X-Amz-Date=20260808T161119Z&X-Amz-SignedHeaders=host&X-Amz-Expires=2400&X-Amz-Signature=60f7f0a8a4e9b8be92ec3868b38b019ba95815dfb42ade4fa3b800a5104a05f2",
    "pdfTitle": "Projeto de Lei nº 3.302 - Dispõe sobre a homologação do Laudo Técnico das Condições Ambientais de Trabalho (LTCAT) e do Laudo Técnico de Insalubridade e Periculosidade (LPTI).pdf",
    "attachments": [
      {
        "id": "att_16782",
        "title": "Projeto de Lei nº 3.302 - Dispõe sobre a homologação do Laudo Técnico das Condições Ambientais de Trabalho (LTCAT) e do Laudo Técnico de Insalubridade e Periculosidade (LPTI).pdf",
        "url": "https://nucleogov.s3.us-east-2.amazonaws.com/pf_itapuranga/outros/7a3f2d941235770df6d531356d1d5751.pdf?response-content-disposition=attachment%3B%20filename%3DProjeto_de_Lei_no_3.302_-_Dispoe_sobre_a_homologacao_do_Laudo_Tecnico_das_Condicoes_Ambientais_de_Trabalho__LTCAT__e_do_Laudo_Tecnico_de_Insalubridade_e_Periculosidade__LPTI_.pdf&X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Credential=AKIAUYZFFJYOU5OB43MA%2F20260808%2Fus-east-2%2Fs3%2Faws4_request&X-Amz-Date=20260808T161119Z&X-Amz-SignedHeaders=host&X-Amz-Expires=2400&X-Amz-Signature=60f7f0a8a4e9b8be92ec3868b38b019ba95815dfb42ade4fa3b800a5104a05f2",
        "midia": "7a3f2d941235770df6d531356d1d5751.pdf"
      }
    ],
    "createdAt": "2026-07-07T09:00:00Z",
    "updatedAt": "2026-07-07T10:00:00Z",
    "tramitacoes": [
      {
        "id": "tram_itap_13060_1",
        "date": "2026-07-07",
        "time": "09:00",
        "origin": "Protocolo Geral",
        "destination": "Secretaria Geral",
        "action": "Recebimento e Autuação do Projeto de Lei com Anexo PDF do Portal",
        "despacho": "Processo autuado com anexo original do Portal de Transparência (Projeto de Lei nº 3.302 - Dispõe sobre a homologação do Laudo Técnico das Condições Ambientais de Trabalho (LTCAT) e do Laudo Técnico de Insalubridade e Periculosidade (LPTI).pdf).",
        "responsible": "Protocolo Geral"
      }
    ]
  },
  {
    "id": "proc_itap_13058",
    "processNumber": "13.058/3.300/2026",
    "autuacaoNumber": "13.058",
    "category": "processo_legislativo",
    "protocolId": "prot_itap_13058",
    "protocolNumber": "PROT-2026/03300",
    "propositionType": "Projeto de Lei",
    "acronym": "PL",
    "propositionNumber": "3300/2026",
    "projectNumber": "3300",
    "year": 2026,
    "author": "Poder Executivo Municipal",
    "summary": "AUTORIZA A DOAÇÃO COM ENCARGO DE BEM IMÓVEL À ASSOCIAÇÃO ELES PRECISAM DE NÓS, DANDO AS PROVIDÊNCIAS CORRELATAS",
    "urgency": "normal",
    "commission": "Comissão de Constituição, Justiça e Redação (CCJR)",
    "status": "em_comissao",
    "pdfUrl": "https://nucleogov.s3.us-east-2.amazonaws.com/pf_itapuranga/outros/3bb8b37fbb52861d95c1164ac24715ef.pdf?response-content-disposition=attachment%3B%20filename%3DProjeto_de_Lei_no_3.300_-_Autoriza_a_doacao_com_encargo_de_bem_imovel_a_associacao_ELES_PRECISAM_DE_NOS__dando_as_providencias_correlatas.pdf&X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Credential=AKIAUYZFFJYOU5OB43MA%2F20260808%2Fus-east-2%2Fs3%2Faws4_request&X-Amz-Date=20260808T161119Z&X-Amz-SignedHeaders=host&X-Amz-Expires=2400&X-Amz-Signature=2c80cb5432eee4f6e23785ed91a8089bf88f1278c392f491dd47c03d73981215",
    "pdfTitle": "Projeto de Lei nº 3.300 - Autoriza a doação com encargo de bem imóvel à associação ELES PRECISAM DE NÓS, dando as providências correlatas.pdf",
    "attachments": [
      {
        "id": "att_16780",
        "title": "Projeto de Lei nº 3.300 - Autoriza a doação com encargo de bem imóvel à associação ELES PRECISAM DE NÓS, dando as providências correlatas.pdf",
        "url": "https://nucleogov.s3.us-east-2.amazonaws.com/pf_itapuranga/outros/3bb8b37fbb52861d95c1164ac24715ef.pdf?response-content-disposition=attachment%3B%20filename%3DProjeto_de_Lei_no_3.300_-_Autoriza_a_doacao_com_encargo_de_bem_imovel_a_associacao_ELES_PRECISAM_DE_NOS__dando_as_providencias_correlatas.pdf&X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Credential=AKIAUYZFFJYOU5OB43MA%2F20260808%2Fus-east-2%2Fs3%2Faws4_request&X-Amz-Date=20260808T161119Z&X-Amz-SignedHeaders=host&X-Amz-Expires=2400&X-Amz-Signature=2c80cb5432eee4f6e23785ed91a8089bf88f1278c392f491dd47c03d73981215",
        "midia": "3bb8b37fbb52861d95c1164ac24715ef.pdf"
      }
    ],
    "createdAt": "2026-06-16T09:00:00Z",
    "updatedAt": "2026-06-16T10:00:00Z",
    "tramitacoes": [
      {
        "id": "tram_itap_13058_1",
        "date": "2026-06-16",
        "time": "09:00",
        "origin": "Protocolo Geral",
        "destination": "Secretaria Geral",
        "action": "Recebimento e Autuação do Projeto de Lei com Anexo PDF do Portal",
        "despacho": "Processo autuado com anexo original do Portal de Transparência (Projeto de Lei nº 3.300 - Autoriza a doação com encargo de bem imóvel à associação ELES PRECISAM DE NÓS, dando as providências correlatas.pdf).",
        "responsible": "Protocolo Geral"
      }
    ]
  },
  {
    "id": "proc_itap_13057",
    "processNumber": "13.057/3.299/2026",
    "autuacaoNumber": "13.057",
    "category": "processo_legislativo",
    "protocolId": "prot_itap_13057",
    "protocolNumber": "PROT-2026/03299",
    "propositionType": "Projeto de Lei",
    "acronym": "PL",
    "propositionNumber": "3299/2026",
    "projectNumber": "3299",
    "year": 2026,
    "author": "Poder Executivo Municipal",
    "summary": "DISPÕE SOBRE A CRIAÇÃO DA CASA DO IDOSO, NO ÂMBITO DO MUNICÍPIO DE ITAPURANGA-GO, E DÁ OUTRAS PROVIDÊNCIAS",
    "urgency": "normal",
    "commission": "Comissão de Constituição, Justiça e Redação (CCJR)",
    "status": "em_comissao",
    "pdfUrl": "https://nucleogov.s3.us-east-2.amazonaws.com/pf_itapuranga/outros/1abe15b149a2eb6dc5eb56c9d1405693.pdf?response-content-disposition=attachment%3B%20filename%3DProjeto_de_Lei_no_3.299_-_Dispoe_sobre_a_criacao_da_Casa_do_Idoso__no_ambito_do_municipio_de_Itapuranga-GO__e_da_outras_providencias.pdf&X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Credential=AKIAUYZFFJYOU5OB43MA%2F20260808%2Fus-east-2%2Fs3%2Faws4_request&X-Amz-Date=20260808T161119Z&X-Amz-SignedHeaders=host&X-Amz-Expires=2400&X-Amz-Signature=811969a910a8917b0abbf8baaaeffdb9471f1403fb89302861b86e866872dc1c",
    "pdfTitle": "Projeto de Lei nº 3.299 - Dispõe sobre a criação da Casa do Idoso, no âmbito do município de Itapuranga-GO, e dá outras providências.pdf",
    "attachments": [
      {
        "id": "att_16779",
        "title": "Projeto de Lei nº 3.299 - Dispõe sobre a criação da Casa do Idoso, no âmbito do município de Itapuranga-GO, e dá outras providências.pdf",
        "url": "https://nucleogov.s3.us-east-2.amazonaws.com/pf_itapuranga/outros/1abe15b149a2eb6dc5eb56c9d1405693.pdf?response-content-disposition=attachment%3B%20filename%3DProjeto_de_Lei_no_3.299_-_Dispoe_sobre_a_criacao_da_Casa_do_Idoso__no_ambito_do_municipio_de_Itapuranga-GO__e_da_outras_providencias.pdf&X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Credential=AKIAUYZFFJYOU5OB43MA%2F20260808%2Fus-east-2%2Fs3%2Faws4_request&X-Amz-Date=20260808T161119Z&X-Amz-SignedHeaders=host&X-Amz-Expires=2400&X-Amz-Signature=811969a910a8917b0abbf8baaaeffdb9471f1403fb89302861b86e866872dc1c",
        "midia": "1abe15b149a2eb6dc5eb56c9d1405693.pdf"
      }
    ],
    "createdAt": "2026-06-08T09:00:00Z",
    "updatedAt": "2026-06-08T10:00:00Z",
    "tramitacoes": [
      {
        "id": "tram_itap_13057_1",
        "date": "2026-06-08",
        "time": "09:00",
        "origin": "Protocolo Geral",
        "destination": "Secretaria Geral",
        "action": "Recebimento e Autuação do Projeto de Lei com Anexo PDF do Portal",
        "despacho": "Processo autuado com anexo original do Portal de Transparência (Projeto de Lei nº 3.299 - Dispõe sobre a criação da Casa do Idoso, no âmbito do município de Itapuranga-GO, e dá outras providências.pdf).",
        "responsible": "Protocolo Geral"
      }
    ]
  },
  {
    "id": "proc_itap_13056",
    "processNumber": "13.056/3.294/2026",
    "autuacaoNumber": "13.056",
    "category": "processo_legislativo",
    "protocolId": "prot_itap_13056",
    "protocolNumber": "PROT-2026/03294",
    "propositionType": "Projeto de Lei",
    "acronym": "PL",
    "propositionNumber": "3294/2026",
    "projectNumber": "3294",
    "year": 2026,
    "author": "Poder Executivo Municipal",
    "summary": "DISPÕE SOBRE A ABERTURA DE CRÉDITO ESPECIAL NA LEI ORÇAMENTÁRIA ANUAL PARA O EXERCÍCIO DE 2026",
    "urgency": "normal",
    "commission": "Comissão de Constituição, Justiça e Redação (CCJR)",
    "status": "aprovado",
    "pdfUrl": "https://nucleogov.s3.us-east-2.amazonaws.com/pf_itapuranga/outros/eda7960c4706efb7df77978c15908b94.pdf?response-content-disposition=attachment%3B%20filename%3DProjeto_de_Lei_no_3.294_-_Dispoe_sobre_a_abertura_de_credito_especial_na_Lei_Orcamentaria_Anual_para_o_exercicio_de_2026.pdf&X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Credential=AKIAUYZFFJYOU5OB43MA%2F20260808%2Fus-east-2%2Fs3%2Faws4_request&X-Amz-Date=20260808T161119Z&X-Amz-SignedHeaders=host&X-Amz-Expires=2400&X-Amz-Signature=92cf089fb1e64d5d43b3587b51558dc158644f9b97af854a081eaa288e460cef",
    "pdfTitle": "Projeto de Lei nº 3.294 - Dispõe sobre a abertura de crédito especial na Lei Orçamentária Anual para o exercício de 2026.pdf",
    "attachments": [
      {
        "id": "att_16777",
        "title": "Projeto de Lei nº 3.294 - Dispõe sobre a abertura de crédito especial na Lei Orçamentária Anual para o exercício de 2026.pdf",
        "url": "https://nucleogov.s3.us-east-2.amazonaws.com/pf_itapuranga/outros/eda7960c4706efb7df77978c15908b94.pdf?response-content-disposition=attachment%3B%20filename%3DProjeto_de_Lei_no_3.294_-_Dispoe_sobre_a_abertura_de_credito_especial_na_Lei_Orcamentaria_Anual_para_o_exercicio_de_2026.pdf&X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Credential=AKIAUYZFFJYOU5OB43MA%2F20260808%2Fus-east-2%2Fs3%2Faws4_request&X-Amz-Date=20260808T161119Z&X-Amz-SignedHeaders=host&X-Amz-Expires=2400&X-Amz-Signature=92cf089fb1e64d5d43b3587b51558dc158644f9b97af854a081eaa288e460cef",
        "midia": "eda7960c4706efb7df77978c15908b94.pdf"
      }
    ],
    "createdAt": "2026-05-18T09:00:00Z",
    "updatedAt": "2026-05-18T10:00:00Z",
    "tramitacoes": [
      {
        "id": "tram_itap_13056_1",
        "date": "2026-05-18",
        "time": "09:00",
        "origin": "Protocolo Geral",
        "destination": "Secretaria Geral",
        "action": "Recebimento e Autuação do Projeto de Lei com Anexo PDF do Portal",
        "despacho": "Processo autuado com anexo original do Portal de Transparência (Projeto de Lei nº 3.294 - Dispõe sobre a abertura de crédito especial na Lei Orçamentária Anual para o exercício de 2026.pdf).",
        "responsible": "Protocolo Geral"
      }
    ]
  },
  {
    "id": "proc_itap_13055",
    "processNumber": "13.055/3.293/2026",
    "autuacaoNumber": "13.055",
    "category": "processo_legislativo",
    "protocolId": "prot_itap_13055",
    "protocolNumber": "PROT-2026/03293",
    "propositionType": "Projeto de Lei",
    "acronym": "PL",
    "propositionNumber": "3293/2026",
    "projectNumber": "3293",
    "year": 2026,
    "author": "Câmara Municipal / Vereadores",
    "summary": "DÁ NOVA REDAÇÃO AOS INCISOS I, II, III E IV DO ARTIGO 3º DA LEI MUNICIPAL Nº 2.287/2025, DANDO AS PROVIDÊNCIAS CORRELATAS",
    "urgency": "normal",
    "commission": "Comissão de Constituição, Justiça e Redação (CCJR)",
    "status": "aprovado",
    "pdfUrl": "https://nucleogov.s3.us-east-2.amazonaws.com/pf_itapuranga/outros/1ce4527925b6cb3f8ae9973d4e1abd4f.pdf?response-content-disposition=attachment%3B%20filename%3DProjeto_de_Lei_no_3.293_-_Da_nova_redacao_aos_incisos_I__II__III_e_IV_do_artigo_3o_da_Lei_Municipal_no_2.287-2025__dando_as_providencias_correlatas.pdf&X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Credential=AKIAUYZFFJYOU5OB43MA%2F20260808%2Fus-east-2%2Fs3%2Faws4_request&X-Amz-Date=20260808T161119Z&X-Amz-SignedHeaders=host&X-Amz-Expires=2400&X-Amz-Signature=924ed4dd32875a00cc558adc5e714e5beca981ba337bae43c59ff952f3611a38",
    "pdfTitle": "Projeto de Lei nº 3.293 - Dá nova redação aos incisos I, II, III e IV do artigo 3º da Lei Municipal nº 2.287-2025, dando as providências correlatas.pdf",
    "attachments": [
      {
        "id": "att_16776",
        "title": "Projeto de Lei nº 3.293 - Dá nova redação aos incisos I, II, III e IV do artigo 3º da Lei Municipal nº 2.287-2025, dando as providências correlatas.pdf",
        "url": "https://nucleogov.s3.us-east-2.amazonaws.com/pf_itapuranga/outros/1ce4527925b6cb3f8ae9973d4e1abd4f.pdf?response-content-disposition=attachment%3B%20filename%3DProjeto_de_Lei_no_3.293_-_Da_nova_redacao_aos_incisos_I__II__III_e_IV_do_artigo_3o_da_Lei_Municipal_no_2.287-2025__dando_as_providencias_correlatas.pdf&X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Credential=AKIAUYZFFJYOU5OB43MA%2F20260808%2Fus-east-2%2Fs3%2Faws4_request&X-Amz-Date=20260808T161119Z&X-Amz-SignedHeaders=host&X-Amz-Expires=2400&X-Amz-Signature=924ed4dd32875a00cc558adc5e714e5beca981ba337bae43c59ff952f3611a38",
        "midia": "1ce4527925b6cb3f8ae9973d4e1abd4f.pdf"
      }
    ],
    "createdAt": "2026-05-18T09:00:00Z",
    "updatedAt": "2026-05-18T10:00:00Z",
    "tramitacoes": [
      {
        "id": "tram_itap_13055_1",
        "date": "2026-05-18",
        "time": "09:00",
        "origin": "Protocolo Geral",
        "destination": "Secretaria Geral",
        "action": "Recebimento e Autuação do Projeto de Lei com Anexo PDF do Portal",
        "despacho": "Processo autuado com anexo original do Portal de Transparência (Projeto de Lei nº 3.293 - Dá nova redação aos incisos I, II, III e IV do artigo 3º da Lei Municipal nº 2.287-2025, dando as providências correlatas.pdf).",
        "responsible": "Protocolo Geral"
      }
    ]
  },
  {
    "id": "proc_itap_13054",
    "processNumber": "13.054/3.292/2026",
    "autuacaoNumber": "13.054",
    "category": "processo_legislativo",
    "protocolId": "prot_itap_13054",
    "protocolNumber": "PROT-2026/03292",
    "propositionType": "Projeto de Lei",
    "acronym": "PL",
    "propositionNumber": "3292/2026",
    "projectNumber": "3292",
    "year": 2026,
    "author": "Câmara Municipal / Vereadores",
    "summary": "ALTERA OS ARTS. 1º E 2º DA LEI MUNICIPAL Nº 2.312, DE 05 DE MAIO DE 2026, QUE PRORROGA A VIGÊNCIA DO PLANO MUNICIPAL DE EDUCAÇÃO (PME) DE ITAPURANGA, APROVADO POR MEIO DA LEI MUNICIPAL Nº 1.963, DE 28 DE MAIO DE 2015, E DÁ OUTRAS PROVIDÊNCIAS",
    "urgency": "normal",
    "commission": "Comissão de Constituição, Justiça e Redação (CCJR)",
    "status": "aprovado",
    "pdfUrl": "https://nucleogov.s3.us-east-2.amazonaws.com/pf_itapuranga/outros/43970c6551e5653641ecffe04d6e0693.pdf?response-content-disposition=attachment%3B%20filename%3DProjeto_de_Lei_no_3.292_-_Altera_os_arts._1o_e_2o_da_Lei_Municipal_no_2.312__de_05_de_maio_de_2026__que_prorroga_a_vigencia_do_Plano_Municipal_de_Educacao__PME_.pdf&X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Credential=AKIAUYZFFJYOU5OB43MA%2F20260808%2Fus-east-2%2Fs3%2Faws4_request&X-Amz-Date=20260808T161120Z&X-Amz-SignedHeaders=host&X-Amz-Expires=2400&X-Amz-Signature=934eb4dcef561dc65b8f31129559e8b42ba9f23c98539575a35c89d4256f5be2",
    "pdfTitle": "Projeto de Lei nº 3.292 - Altera os arts. 1º e 2º da Lei Municipal nº 2.312, de 05 de maio de 2026, que prorroga a vigência do Plano Municipal de Educação (PME).pdf",
    "attachments": [
      {
        "id": "att_16775",
        "title": "Projeto de Lei nº 3.292 - Altera os arts. 1º e 2º da Lei Municipal nº 2.312, de 05 de maio de 2026, que prorroga a vigência do Plano Municipal de Educação (PME).pdf",
        "url": "https://nucleogov.s3.us-east-2.amazonaws.com/pf_itapuranga/outros/43970c6551e5653641ecffe04d6e0693.pdf?response-content-disposition=attachment%3B%20filename%3DProjeto_de_Lei_no_3.292_-_Altera_os_arts._1o_e_2o_da_Lei_Municipal_no_2.312__de_05_de_maio_de_2026__que_prorroga_a_vigencia_do_Plano_Municipal_de_Educacao__PME_.pdf&X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Credential=AKIAUYZFFJYOU5OB43MA%2F20260808%2Fus-east-2%2Fs3%2Faws4_request&X-Amz-Date=20260808T161120Z&X-Amz-SignedHeaders=host&X-Amz-Expires=2400&X-Amz-Signature=934eb4dcef561dc65b8f31129559e8b42ba9f23c98539575a35c89d4256f5be2",
        "midia": "43970c6551e5653641ecffe04d6e0693.pdf"
      }
    ],
    "createdAt": "2026-05-18T09:00:00Z",
    "updatedAt": "2026-05-18T10:00:00Z",
    "tramitacoes": [
      {
        "id": "tram_itap_13054_1",
        "date": "2026-05-18",
        "time": "09:00",
        "origin": "Protocolo Geral",
        "destination": "Secretaria Geral",
        "action": "Recebimento e Autuação do Projeto de Lei com Anexo PDF do Portal",
        "despacho": "Processo autuado com anexo original do Portal de Transparência (Projeto de Lei nº 3.292 - Altera os arts. 1º e 2º da Lei Municipal nº 2.312, de 05 de maio de 2026, que prorroga a vigência do Plano Municipal de Educação (PME).pdf).",
        "responsible": "Protocolo Geral"
      }
    ]
  },
  {
    "id": "proc_itap_13051",
    "processNumber": "13.051/3.290/2026",
    "autuacaoNumber": "13.051",
    "category": "processo_legislativo",
    "protocolId": "prot_itap_13051",
    "protocolNumber": "PROT-2026/03290",
    "propositionType": "Projeto de Lei",
    "acronym": "PL",
    "propositionNumber": "3290/2026",
    "projectNumber": "3290",
    "year": 2026,
    "author": "Câmara Municipal / Vereadores",
    "summary": "INSTITUI O PROGRAMA DE REGULARIZAÇÃO FISCAL - PRD/2026, NO MUNICÍPIO DE ITAPURANGA (GO), E DÁ OUTRAS PROVIDÊNCIAS",
    "urgency": "normal",
    "commission": "Comissão de Constituição, Justiça e Redação (CCJR)",
    "status": "aprovado",
    "pdfUrl": "https://nucleogov.s3.us-east-2.amazonaws.com/pf_itapuranga/outros/27472c15b6e6ba808cdb5c0a561015db.pdf?response-content-disposition=attachment%3B%20filename%3DProjeto_de_Lei_no_3.290_-_Insitui_o_Programa_de_Regularizacao_Fiscal_-_PRF-2026__no_Municipio_de_Itapuranga__GO___e_da_outras_providencias.pdf&X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Credential=AKIAUYZFFJYOU5OB43MA%2F20260808%2Fus-east-2%2Fs3%2Faws4_request&X-Amz-Date=20260808T161120Z&X-Amz-SignedHeaders=host&X-Amz-Expires=2400&X-Amz-Signature=8038a2e6bb4e33df0496a69b0f89a182b0344ee3b4760561299e01638d8cb24a",
    "pdfTitle": "Projeto de Lei nº 3.290 - Insitui o Programa de Regularização Fiscal - PRF-2026, no Município de Itapuranga (GO), e dá outras providências.pdf",
    "attachments": [
      {
        "id": "att_16770",
        "title": "Projeto de Lei nº 3.290 - Insitui o Programa de Regularização Fiscal - PRF-2026, no Município de Itapuranga (GO), e dá outras providências.pdf",
        "url": "https://nucleogov.s3.us-east-2.amazonaws.com/pf_itapuranga/outros/27472c15b6e6ba808cdb5c0a561015db.pdf?response-content-disposition=attachment%3B%20filename%3DProjeto_de_Lei_no_3.290_-_Insitui_o_Programa_de_Regularizacao_Fiscal_-_PRF-2026__no_Municipio_de_Itapuranga__GO___e_da_outras_providencias.pdf&X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Credential=AKIAUYZFFJYOU5OB43MA%2F20260808%2Fus-east-2%2Fs3%2Faws4_request&X-Amz-Date=20260808T161120Z&X-Amz-SignedHeaders=host&X-Amz-Expires=2400&X-Amz-Signature=8038a2e6bb4e33df0496a69b0f89a182b0344ee3b4760561299e01638d8cb24a",
        "midia": "27472c15b6e6ba808cdb5c0a561015db.pdf"
      }
    ],
    "createdAt": "2026-05-05T09:00:00Z",
    "updatedAt": "2026-05-05T10:00:00Z",
    "tramitacoes": [
      {
        "id": "tram_itap_13051_1",
        "date": "2026-05-05",
        "time": "09:00",
        "origin": "Protocolo Geral",
        "destination": "Secretaria Geral",
        "action": "Recebimento e Autuação do Projeto de Lei com Anexo PDF do Portal",
        "despacho": "Processo autuado com anexo original do Portal de Transparência (Projeto de Lei nº 3.290 - Insitui o Programa de Regularização Fiscal - PRF-2026, no Município de Itapuranga (GO), e dá outras providências.pdf).",
        "responsible": "Protocolo Geral"
      }
    ]
  },
  {
    "id": "proc_itap_13050",
    "processNumber": "13.050/3.288/2026",
    "autuacaoNumber": "13.050",
    "category": "processo_legislativo",
    "protocolId": "prot_itap_13050",
    "protocolNumber": "PROT-2026/03288",
    "propositionType": "Projeto de Lei",
    "acronym": "PL",
    "propositionNumber": "3288/2026",
    "projectNumber": "3288",
    "year": 2026,
    "author": "Poder Executivo Municipal",
    "summary": "AUTORIZA A DOAÇÃO COM ENCARGO DE BEM IMÓVEL À COOPERXIXÁ, DANDO AS PROVIDÊNCIAS CORRELATAS",
    "urgency": "normal",
    "commission": "Comissão de Constituição, Justiça e Redação (CCJR)",
    "status": "aprovado",
    "pdfUrl": "https://nucleogov.s3.us-east-2.amazonaws.com/pf_itapuranga/outros/814a4103dffb8926dccd4bb0ff5e154d.pdf?response-content-disposition=attachment%3B%20filename%3DProjeto_de_Lei_no_3.288_-_Autoriza_a_doacao_com_encargo_de_bem_imovel_a_COOPERXIXA__dando_as_providencias_correlatas.pdf&X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Credential=AKIAUYZFFJYOU5OB43MA%2F20260808%2Fus-east-2%2Fs3%2Faws4_request&X-Amz-Date=20260808T161120Z&X-Amz-SignedHeaders=host&X-Amz-Expires=2400&X-Amz-Signature=88079115d2671994c4f95780b5b90cf762fa4d211583fe044b17fc9f50d473bc",
    "pdfTitle": "Projeto de Lei nº 3.288 - Autoriza a doação com encargo de bem imóvel à COOPERXIXÁ, dando as providências correlatas.pdf",
    "attachments": [
      {
        "id": "att_16768",
        "title": "Projeto de Lei nº 3.288 - Autoriza a doação com encargo de bem imóvel à COOPERXIXÁ, dando as providências correlatas.pdf",
        "url": "https://nucleogov.s3.us-east-2.amazonaws.com/pf_itapuranga/outros/814a4103dffb8926dccd4bb0ff5e154d.pdf?response-content-disposition=attachment%3B%20filename%3DProjeto_de_Lei_no_3.288_-_Autoriza_a_doacao_com_encargo_de_bem_imovel_a_COOPERXIXA__dando_as_providencias_correlatas.pdf&X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Credential=AKIAUYZFFJYOU5OB43MA%2F20260808%2Fus-east-2%2Fs3%2Faws4_request&X-Amz-Date=20260808T161120Z&X-Amz-SignedHeaders=host&X-Amz-Expires=2400&X-Amz-Signature=88079115d2671994c4f95780b5b90cf762fa4d211583fe044b17fc9f50d473bc",
        "midia": "814a4103dffb8926dccd4bb0ff5e154d.pdf"
      }
    ],
    "createdAt": "2026-04-17T09:00:00Z",
    "updatedAt": "2026-04-17T10:00:00Z",
    "tramitacoes": [
      {
        "id": "tram_itap_13050_1",
        "date": "2026-04-17",
        "time": "09:00",
        "origin": "Protocolo Geral",
        "destination": "Secretaria Geral",
        "action": "Recebimento e Autuação do Projeto de Lei com Anexo PDF do Portal",
        "despacho": "Processo autuado com anexo original do Portal de Transparência (Projeto de Lei nº 3.288 - Autoriza a doação com encargo de bem imóvel à COOPERXIXÁ, dando as providências correlatas.pdf).",
        "responsible": "Protocolo Geral"
      }
    ]
  },
  {
    "id": "proc_itap_13049",
    "processNumber": "13.049/3.287/2026",
    "autuacaoNumber": "13.049",
    "category": "processo_legislativo",
    "protocolId": "prot_itap_13049",
    "protocolNumber": "PROT-2026/03287",
    "propositionType": "Projeto de Lei",
    "acronym": "PL",
    "propositionNumber": "3287/2026",
    "projectNumber": "3287",
    "year": 2026,
    "author": "Poder Executivo Municipal",
    "summary": "INSTITUI A LEI DE DIRETRIZES ORÇAMENTÁRIAS, QUE DISPÕE SOBRE AS DIRETRIZES GERAIS PARA A ELABORAÇÃO DA LEI ORÇAMENTÁRIA DE 2027 E DÁ OUTRAS PROVIDÊNCIAS",
    "urgency": "normal",
    "commission": "Comissão de Constituição, Justiça e Redação (CCJR)",
    "status": "aprovado",
    "pdfUrl": "https://nucleogov.s3.us-east-2.amazonaws.com/pf_itapuranga/outros/07c1c3072a1bf5c5a9325266edec1c37.pdf?response-content-disposition=attachment%3B%20filename%3DProjeto_de_Lei_no_3.287_-_Institui_a_Lei_de_Diretrizes_Orcamentarias__que_dispoe_sobre_as_diretrizes_gerais_para_a_elaboracao_da_Lei_Orcamentaria_de_2027_e_da_outras_providencias.pdf&X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Credential=AKIAUYZFFJYOU5OB43MA%2F20260808%2Fus-east-2%2Fs3%2Faws4_request&X-Amz-Date=20260808T161120Z&X-Amz-SignedHeaders=host&X-Amz-Expires=2400&X-Amz-Signature=691e8b862a549cda1b73cc80bd53f23f4669b37272a0d0e72fb714f36aca77c5",
    "pdfTitle": "Projeto de Lei nº 3.287 - Institui a Lei de Diretrizes Orçamentárias, que dispõe sobre as diretrizes gerais para a elaboração da Lei Orçamentária de 2027 e dá outras providências.pdf",
    "attachments": [
      {
        "id": "att_16766",
        "title": "Projeto de Lei nº 3.287 - Institui a Lei de Diretrizes Orçamentárias, que dispõe sobre as diretrizes gerais para a elaboração da Lei Orçamentária de 2027 e dá outras providências.pdf",
        "url": "https://nucleogov.s3.us-east-2.amazonaws.com/pf_itapuranga/outros/07c1c3072a1bf5c5a9325266edec1c37.pdf?response-content-disposition=attachment%3B%20filename%3DProjeto_de_Lei_no_3.287_-_Institui_a_Lei_de_Diretrizes_Orcamentarias__que_dispoe_sobre_as_diretrizes_gerais_para_a_elaboracao_da_Lei_Orcamentaria_de_2027_e_da_outras_providencias.pdf&X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Credential=AKIAUYZFFJYOU5OB43MA%2F20260808%2Fus-east-2%2Fs3%2Faws4_request&X-Amz-Date=20260808T161120Z&X-Amz-SignedHeaders=host&X-Amz-Expires=2400&X-Amz-Signature=691e8b862a549cda1b73cc80bd53f23f4669b37272a0d0e72fb714f36aca77c5",
        "midia": "07c1c3072a1bf5c5a9325266edec1c37.pdf"
      }
    ],
    "createdAt": "2026-04-15T09:00:00Z",
    "updatedAt": "2026-04-15T10:00:00Z",
    "tramitacoes": [
      {
        "id": "tram_itap_13049_1",
        "date": "2026-04-15",
        "time": "09:00",
        "origin": "Protocolo Geral",
        "destination": "Secretaria Geral",
        "action": "Recebimento e Autuação do Projeto de Lei com Anexo PDF do Portal",
        "despacho": "Processo autuado com anexo original do Portal de Transparência (Projeto de Lei nº 3.287 - Institui a Lei de Diretrizes Orçamentárias, que dispõe sobre as diretrizes gerais para a elaboração da Lei Orçamentária de 2027 e dá outras providências.pdf).",
        "responsible": "Protocolo Geral"
      }
    ]
  },
  {
    "id": "proc_itap_13052",
    "processNumber": "13.052/3.286/2026",
    "autuacaoNumber": "13.052",
    "category": "processo_legislativo",
    "protocolId": "prot_itap_13052",
    "protocolNumber": "PROT-2026/03286",
    "propositionType": "Projeto de Lei",
    "acronym": "PL",
    "propositionNumber": "3286/2026",
    "projectNumber": "3286",
    "year": 2026,
    "author": "Câmara Municipal / Vereadores",
    "summary": "PRORROGA, ATÉ 28 DE MAIO DE 2026, A VIGÊNCIA DO\nPLANO MUNICIPAL DE EDUCAÇÃO, APROVADO POR MEIO\nDA LEI MUNICIPAL N° 1.963, DE 28 DE MAIO DE 2015 E\nDIOUTRAS PROVIDÊNCIAS.&nbsp;",
    "urgency": "normal",
    "commission": "Comissão de Constituição, Justiça e Redação (CCJR)",
    "status": "aprovado",
    "pdfUrl": "https://nucleogov.s3.us-east-2.amazonaws.com/pf_itapuranga/outros/2e227d4248ef0d636165649b44b18cfc.pdf?response-content-disposition=attachment%3B%20filename%3DProjeto_de_Lei_no_3.286_-_Prorroga__ate_28_de_mao_de_2026__a_vigencia_do_Plano_Municipal_de_Educacao__aprovado_por_meio_da_Lei_Municipal_no_1.963__de_28_de_maio_de_2015__1_.pdf&X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Credential=AKIAUYZFFJYOU5OB43MA%2F20260808%2Fus-east-2%2Fs3%2Faws4_request&X-Amz-Date=20260808T161120Z&X-Amz-SignedHeaders=host&X-Amz-Expires=2400&X-Amz-Signature=74ce4e08d5f18c7575534d77b49f794949fbe57272306f3d77accb17079d2494",
    "pdfTitle": "Projeto_de_Lei_no_3.286_-_Prorroga__ate_28_de_mao_de_2026__a_vigencia_do_Plano_Municipal_de_Educacao__aprovado_por_meio_da_Lei_Municipal_no_1.963__de_28_de_maio_de_2015 (1).pdf",
    "attachments": [
      {
        "id": "att_16771",
        "title": "Projeto_de_Lei_no_3.286_-_Prorroga__ate_28_de_mao_de_2026__a_vigencia_do_Plano_Municipal_de_Educacao__aprovado_por_meio_da_Lei_Municipal_no_1.963__de_28_de_maio_de_2015 (1).pdf",
        "url": "https://nucleogov.s3.us-east-2.amazonaws.com/pf_itapuranga/outros/2e227d4248ef0d636165649b44b18cfc.pdf?response-content-disposition=attachment%3B%20filename%3DProjeto_de_Lei_no_3.286_-_Prorroga__ate_28_de_mao_de_2026__a_vigencia_do_Plano_Municipal_de_Educacao__aprovado_por_meio_da_Lei_Municipal_no_1.963__de_28_de_maio_de_2015__1_.pdf&X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Credential=AKIAUYZFFJYOU5OB43MA%2F20260808%2Fus-east-2%2Fs3%2Faws4_request&X-Amz-Date=20260808T161120Z&X-Amz-SignedHeaders=host&X-Amz-Expires=2400&X-Amz-Signature=74ce4e08d5f18c7575534d77b49f794949fbe57272306f3d77accb17079d2494",
        "midia": "2e227d4248ef0d636165649b44b18cfc.pdf"
      }
    ],
    "createdAt": "2026-04-09T09:00:00Z",
    "updatedAt": "2026-04-09T10:00:00Z",
    "tramitacoes": [
      {
        "id": "tram_itap_13052_1",
        "date": "2026-04-09",
        "time": "09:00",
        "origin": "Protocolo Geral",
        "destination": "Secretaria Geral",
        "action": "Recebimento e Autuação do Projeto de Lei com Anexo PDF do Portal",
        "despacho": "Processo autuado com anexo original do Portal de Transparência (Projeto_de_Lei_no_3.286_-_Prorroga__ate_28_de_mao_de_2026__a_vigencia_do_Plano_Municipal_de_Educacao__aprovado_por_meio_da_Lei_Municipal_no_1.963__de_28_de_maio_de_2015 (1).pdf).",
        "responsible": "Protocolo Geral"
      }
    ]
  },
  {
    "id": "proc_itap_13042",
    "processNumber": "13.042/3.282/2026",
    "autuacaoNumber": "13.042",
    "category": "processo_legislativo",
    "protocolId": "prot_itap_13042",
    "protocolNumber": "PROT-2026/03282",
    "propositionType": "Projeto de Lei",
    "acronym": "PL",
    "propositionNumber": "3282/2026",
    "projectNumber": "3282",
    "year": 2026,
    "author": "Câmara Municipal / Vereadores",
    "summary": "FIXA O MENOR SALÁRIO BASE DO MUNICÍPIO NA FORMA QUE ESPECIFICA, DANDO AS PROVIDÊNCIAS CORRELATAS",
    "urgency": "normal",
    "commission": "Comissão de Constituição, Justiça e Redação (CCJR)",
    "status": "aprovado",
    "pdfUrl": "https://nucleogov.s3.us-east-2.amazonaws.com/pf_itapuranga/outros/aab96406f868b388109ace326866e1e0.pdf?response-content-disposition=attachment%3B%20filename%3DProjeto_de_Lei_no_3.282_-_Fixa_o_menor_salario_base_do_Municipio_na_forma_que_especifica__dando_as_providencias_correlatas.pdf&X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Credential=AKIAUYZFFJYOU5OB43MA%2F20260808%2Fus-east-2%2Fs3%2Faws4_request&X-Amz-Date=20260808T161120Z&X-Amz-SignedHeaders=host&X-Amz-Expires=2400&X-Amz-Signature=56cbe5a8f3b2478dd72d675e77aa17163478ee29664e9a8863262dad04d08724",
    "pdfTitle": "Projeto de Lei nº 3.282 - Fixa o menor salário base do Município na forma que especifica, dando as providências correlatas.pdf",
    "attachments": [
      {
        "id": "att_16758",
        "title": "Projeto de Lei nº 3.282 - Fixa o menor salário base do Município na forma que especifica, dando as providências correlatas.pdf",
        "url": "https://nucleogov.s3.us-east-2.amazonaws.com/pf_itapuranga/outros/aab96406f868b388109ace326866e1e0.pdf?response-content-disposition=attachment%3B%20filename%3DProjeto_de_Lei_no_3.282_-_Fixa_o_menor_salario_base_do_Municipio_na_forma_que_especifica__dando_as_providencias_correlatas.pdf&X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Credential=AKIAUYZFFJYOU5OB43MA%2F20260808%2Fus-east-2%2Fs3%2Faws4_request&X-Amz-Date=20260808T161120Z&X-Amz-SignedHeaders=host&X-Amz-Expires=2400&X-Amz-Signature=56cbe5a8f3b2478dd72d675e77aa17163478ee29664e9a8863262dad04d08724",
        "midia": "aab96406f868b388109ace326866e1e0.pdf"
      }
    ],
    "createdAt": "2026-03-17T09:00:00Z",
    "updatedAt": "2026-03-17T10:00:00Z",
    "tramitacoes": [
      {
        "id": "tram_itap_13042_1",
        "date": "2026-03-17",
        "time": "09:00",
        "origin": "Protocolo Geral",
        "destination": "Secretaria Geral",
        "action": "Recebimento e Autuação do Projeto de Lei com Anexo PDF do Portal",
        "despacho": "Processo autuado com anexo original do Portal de Transparência (Projeto de Lei nº 3.282 - Fixa o menor salário base do Município na forma que especifica, dando as providências correlatas.pdf).",
        "responsible": "Protocolo Geral"
      }
    ]
  },
  {
    "id": "proc_itap_13043",
    "processNumber": "13.043/3.281/2026",
    "autuacaoNumber": "13.043",
    "category": "processo_legislativo",
    "protocolId": "prot_itap_13043",
    "protocolNumber": "PROT-2026/03281",
    "propositionType": "Projeto de Lei",
    "acronym": "PL",
    "propositionNumber": "3281/2026",
    "projectNumber": "3281",
    "year": 2026,
    "author": "Câmara Municipal / Vereadores",
    "summary": "AUTORIZA O MUNICÍPIO DE ITAPURANGA A OUTORGAR À PERMISSÃO DE USO DE ESPAÇO PÚBLICO, DANDO AS PROVIDÊNCIAS CORRELATAS",
    "urgency": "normal",
    "commission": "Comissão de Constituição, Justiça e Redação (CCJR)",
    "status": "aprovado",
    "pdfUrl": "https://nucleogov.s3.us-east-2.amazonaws.com/pf_itapuranga/outros/828b650267790203e68973cbed3ee0d0.pdf?response-content-disposition=attachment%3B%20filename%3DProjeto_de_Lei_no_3.281_-_Autoriza_o_Municipio_de_Itapuranga_a_outorgar_a_permissao_de_uso_de_espaco_publico__dando_as_providencias_correlatas.pdf&X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Credential=AKIAUYZFFJYOU5OB43MA%2F20260808%2Fus-east-2%2Fs3%2Faws4_request&X-Amz-Date=20260808T161120Z&X-Amz-SignedHeaders=host&X-Amz-Expires=2400&X-Amz-Signature=5add7d80e6ff3a9402ca2758da706ea01b75f63d546b05eabd72b90ec4f120e9",
    "pdfTitle": "Projeto de Lei nº 3.281 - Autoriza o Município de Itapuranga a outorgar à permissão de uso de espaço público, dando as providências correlatas.pdf",
    "attachments": [
      {
        "id": "att_16759",
        "title": "Projeto de Lei nº 3.281 - Autoriza o Município de Itapuranga a outorgar à permissão de uso de espaço público, dando as providências correlatas.pdf",
        "url": "https://nucleogov.s3.us-east-2.amazonaws.com/pf_itapuranga/outros/828b650267790203e68973cbed3ee0d0.pdf?response-content-disposition=attachment%3B%20filename%3DProjeto_de_Lei_no_3.281_-_Autoriza_o_Municipio_de_Itapuranga_a_outorgar_a_permissao_de_uso_de_espaco_publico__dando_as_providencias_correlatas.pdf&X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Credential=AKIAUYZFFJYOU5OB43MA%2F20260808%2Fus-east-2%2Fs3%2Faws4_request&X-Amz-Date=20260808T161120Z&X-Amz-SignedHeaders=host&X-Amz-Expires=2400&X-Amz-Signature=5add7d80e6ff3a9402ca2758da706ea01b75f63d546b05eabd72b90ec4f120e9",
        "midia": "828b650267790203e68973cbed3ee0d0.pdf"
      }
    ],
    "createdAt": "2026-03-17T09:00:00Z",
    "updatedAt": "2026-03-17T10:00:00Z",
    "tramitacoes": [
      {
        "id": "tram_itap_13043_1",
        "date": "2026-03-17",
        "time": "09:00",
        "origin": "Protocolo Geral",
        "destination": "Secretaria Geral",
        "action": "Recebimento e Autuação do Projeto de Lei com Anexo PDF do Portal",
        "despacho": "Processo autuado com anexo original do Portal de Transparência (Projeto de Lei nº 3.281 - Autoriza o Município de Itapuranga a outorgar à permissão de uso de espaço público, dando as providências correlatas.pdf).",
        "responsible": "Protocolo Geral"
      }
    ]
  },
  {
    "id": "proc_itap_13044",
    "processNumber": "13.044/3.280/2026",
    "autuacaoNumber": "13.044",
    "category": "processo_legislativo",
    "protocolId": "prot_itap_13044",
    "protocolNumber": "PROT-2026/03280",
    "propositionType": "Projeto de Lei",
    "acronym": "PL",
    "propositionNumber": "3280/2026",
    "projectNumber": "3280",
    "year": 2026,
    "author": "Poder Executivo Municipal",
    "summary": "DISPÕE SOBRE A PRORROGAÇÃO DO PRAZO PARA CONSTRUÇÃO DA SEDE DA FACULDADE ITAPURANGA LTDA EPP, OBJETO DA LEI MUNICIPAL Nº 2.085/2019, DANDO AS PROVIDÊNCIAS CORRELATAS",
    "urgency": "normal",
    "commission": "Comissão de Constituição, Justiça e Redação (CCJR)",
    "status": "aprovado",
    "pdfUrl": "https://nucleogov.s3.us-east-2.amazonaws.com/pf_itapuranga/outros/8a55933c47298c895117188a69442a2e.pdf?response-content-disposition=attachment%3B%20filename%3DProjeto_de_Lei_no_3.280_-_Dispoe_sobre_a_prorrogacao_do_prazo_para_construcao_da_sede_da_Faculdade_Itapuranga_Ltda_EPP__objeto_da_Lei_Municipal_no_2.085-2019.pdf&X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Credential=AKIAUYZFFJYOU5OB43MA%2F20260808%2Fus-east-2%2Fs3%2Faws4_request&X-Amz-Date=20260808T161120Z&X-Amz-SignedHeaders=host&X-Amz-Expires=2400&X-Amz-Signature=1890904e81b862a413e0f50a5c774011e90240ab1e120418e1ba918197eca2c0",
    "pdfTitle": "Projeto de Lei nº 3.280 - Dispõe sobre a prorrogação do prazo para construção da sede da Faculdade Itapuranga Ltda EPP, objeto da Lei Municipal nº 2.085-2019.pdf",
    "attachments": [
      {
        "id": "att_16760",
        "title": "Projeto de Lei nº 3.280 - Dispõe sobre a prorrogação do prazo para construção da sede da Faculdade Itapuranga Ltda EPP, objeto da Lei Municipal nº 2.085-2019.pdf",
        "url": "https://nucleogov.s3.us-east-2.amazonaws.com/pf_itapuranga/outros/8a55933c47298c895117188a69442a2e.pdf?response-content-disposition=attachment%3B%20filename%3DProjeto_de_Lei_no_3.280_-_Dispoe_sobre_a_prorrogacao_do_prazo_para_construcao_da_sede_da_Faculdade_Itapuranga_Ltda_EPP__objeto_da_Lei_Municipal_no_2.085-2019.pdf&X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Credential=AKIAUYZFFJYOU5OB43MA%2F20260808%2Fus-east-2%2Fs3%2Faws4_request&X-Amz-Date=20260808T161120Z&X-Amz-SignedHeaders=host&X-Amz-Expires=2400&X-Amz-Signature=1890904e81b862a413e0f50a5c774011e90240ab1e120418e1ba918197eca2c0",
        "midia": "8a55933c47298c895117188a69442a2e.pdf"
      }
    ],
    "createdAt": "2026-03-23T09:00:00Z",
    "updatedAt": "2026-03-23T10:00:00Z",
    "tramitacoes": [
      {
        "id": "tram_itap_13044_1",
        "date": "2026-03-23",
        "time": "09:00",
        "origin": "Protocolo Geral",
        "destination": "Secretaria Geral",
        "action": "Recebimento e Autuação do Projeto de Lei com Anexo PDF do Portal",
        "despacho": "Processo autuado com anexo original do Portal de Transparência (Projeto de Lei nº 3.280 - Dispõe sobre a prorrogação do prazo para construção da sede da Faculdade Itapuranga Ltda EPP, objeto da Lei Municipal nº 2.085-2019.pdf).",
        "responsible": "Protocolo Geral"
      }
    ]
  },
  {
    "id": "proc_itap_13045",
    "processNumber": "13.045/3.268/2026",
    "autuacaoNumber": "13.045",
    "category": "processo_legislativo",
    "protocolId": "prot_itap_13045",
    "protocolNumber": "PROT-2026/03268",
    "propositionType": "Projeto de Lei",
    "acronym": "PL",
    "propositionNumber": "3268/2026",
    "projectNumber": "3268",
    "year": 2026,
    "author": "Poder Executivo Municipal",
    "summary": "REAJUSTA O VENCIMENTO BASE DO CARGO QUE ESPECIFICA, DANDO AS PROVIDÊNCIAS CORRELATAS",
    "urgency": "normal",
    "commission": "Comissão de Constituição, Justiça e Redação (CCJR)",
    "status": "aprovado",
    "pdfUrl": "https://nucleogov.s3.us-east-2.amazonaws.com/pf_itapuranga/outros/0892a709130d2c96fc5b883c0f895379.pdf?response-content-disposition=attachment%3B%20filename%3DProjeto_de_Lei_Complementar_no_3.268_-_Reajusta_o_vencimento_base_do_cargo_que_especifica__dando_as_providencias_correlatas.pdf&X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Credential=AKIAUYZFFJYOU5OB43MA%2F20260808%2Fus-east-2%2Fs3%2Faws4_request&X-Amz-Date=20260808T161120Z&X-Amz-SignedHeaders=host&X-Amz-Expires=2400&X-Amz-Signature=6fc2c432553073af85fc892e0ad4eabafae0601a4c9a8ad07d470bd86fce3622",
    "pdfTitle": "Projeto de Lei Complementar nº 3.268 - Reajusta o vencimento base do cargo que especifica, dando as providências correlatas.pdf",
    "attachments": [
      {
        "id": "att_16761",
        "title": "Projeto de Lei Complementar nº 3.268 - Reajusta o vencimento base do cargo que especifica, dando as providências correlatas.pdf",
        "url": "https://nucleogov.s3.us-east-2.amazonaws.com/pf_itapuranga/outros/0892a709130d2c96fc5b883c0f895379.pdf?response-content-disposition=attachment%3B%20filename%3DProjeto_de_Lei_Complementar_no_3.268_-_Reajusta_o_vencimento_base_do_cargo_que_especifica__dando_as_providencias_correlatas.pdf&X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Credential=AKIAUYZFFJYOU5OB43MA%2F20260808%2Fus-east-2%2Fs3%2Faws4_request&X-Amz-Date=20260808T161120Z&X-Amz-SignedHeaders=host&X-Amz-Expires=2400&X-Amz-Signature=6fc2c432553073af85fc892e0ad4eabafae0601a4c9a8ad07d470bd86fce3622",
        "midia": "0892a709130d2c96fc5b883c0f895379.pdf"
      }
    ],
    "createdAt": "2026-03-16T09:00:00Z",
    "updatedAt": "2026-03-16T10:00:00Z",
    "tramitacoes": [
      {
        "id": "tram_itap_13045_1",
        "date": "2026-03-16",
        "time": "09:00",
        "origin": "Protocolo Geral",
        "destination": "Secretaria Geral",
        "action": "Recebimento e Autuação do Projeto de Lei com Anexo PDF do Portal",
        "despacho": "Processo autuado com anexo original do Portal de Transparência (Projeto de Lei Complementar nº 3.268 - Reajusta o vencimento base do cargo que especifica, dando as providências correlatas.pdf).",
        "responsible": "Protocolo Geral"
      }
    ]
  },
  {
    "id": "proc_itap_13046",
    "processNumber": "13.046/3.267/2026",
    "autuacaoNumber": "13.046",
    "category": "processo_legislativo",
    "protocolId": "prot_itap_13046",
    "protocolNumber": "PROT-2026/03267",
    "propositionType": "Projeto de Lei",
    "acronym": "PL",
    "propositionNumber": "3267/2026",
    "projectNumber": "3267",
    "year": 2026,
    "author": "Poder Executivo Municipal",
    "summary": "AUTORIZA O PODER EXECUTIVO REALIZAR CONTRATAÇÃO POR TEMPO DETERMINADO PARA ATENDER À NECESSIDADE TEMPORÁRIA DE EXCEPCIONAL INTERESSE PÚBLICO, NOS TERMOS DO INCISO IX DO ARTIGO 37 DA CONSTITUIÇÃO FEDERAL",
    "urgency": "normal",
    "commission": "Comissão de Constituição, Justiça e Redação (CCJR)",
    "status": "aprovado",
    "pdfUrl": "https://nucleogov.s3.us-east-2.amazonaws.com/pf_itapuranga/outros/b0cd872ccc361674709dd5f27f20b814.pdf?response-content-disposition=attachment%3B%20filename%3DProjeto_de_Lei_no_3.267_-_Autoriza_o_Poder_Executivo_realizar_contratacao_por_tempo_determinado_para_atender_a_necessidade_temporaria_de_excepcional_interesse_publico..pdf&X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Credential=AKIAUYZFFJYOU5OB43MA%2F20260808%2Fus-east-2%2Fs3%2Faws4_request&X-Amz-Date=20260808T161121Z&X-Amz-SignedHeaders=host&X-Amz-Expires=2400&X-Amz-Signature=2dbd0ab484b70a9c3f6cd1dd14e3e36ed3fbabec0888453ef97a95b3b7a5abfe",
    "pdfTitle": "Projeto de Lei nº 3.267 - Autoriza o Poder Executivo realizar contratação por tempo determinado para atender à necessidade temporária de excepcional interesse público..pdf",
    "attachments": [
      {
        "id": "att_16762",
        "title": "Projeto de Lei nº 3.267 - Autoriza o Poder Executivo realizar contratação por tempo determinado para atender à necessidade temporária de excepcional interesse público..pdf",
        "url": "https://nucleogov.s3.us-east-2.amazonaws.com/pf_itapuranga/outros/b0cd872ccc361674709dd5f27f20b814.pdf?response-content-disposition=attachment%3B%20filename%3DProjeto_de_Lei_no_3.267_-_Autoriza_o_Poder_Executivo_realizar_contratacao_por_tempo_determinado_para_atender_a_necessidade_temporaria_de_excepcional_interesse_publico..pdf&X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Credential=AKIAUYZFFJYOU5OB43MA%2F20260808%2Fus-east-2%2Fs3%2Faws4_request&X-Amz-Date=20260808T161121Z&X-Amz-SignedHeaders=host&X-Amz-Expires=2400&X-Amz-Signature=2dbd0ab484b70a9c3f6cd1dd14e3e36ed3fbabec0888453ef97a95b3b7a5abfe",
        "midia": "b0cd872ccc361674709dd5f27f20b814.pdf"
      }
    ],
    "createdAt": "2026-03-16T09:00:00Z",
    "updatedAt": "2026-03-16T10:00:00Z",
    "tramitacoes": [
      {
        "id": "tram_itap_13046_1",
        "date": "2026-03-16",
        "time": "09:00",
        "origin": "Protocolo Geral",
        "destination": "Secretaria Geral",
        "action": "Recebimento e Autuação do Projeto de Lei com Anexo PDF do Portal",
        "despacho": "Processo autuado com anexo original do Portal de Transparência (Projeto de Lei nº 3.267 - Autoriza o Poder Executivo realizar contratação por tempo determinado para atender à necessidade temporária de excepcional interesse público..pdf).",
        "responsible": "Protocolo Geral"
      }
    ]
  },
  {
    "id": "proc_itap_13040",
    "processNumber": "13.040/3.263/2026",
    "autuacaoNumber": "13.040",
    "category": "processo_legislativo",
    "protocolId": "prot_itap_13040",
    "protocolNumber": "PROT-2026/03263",
    "propositionType": "Projeto de Lei",
    "acronym": "PL",
    "propositionNumber": "3263/2026",
    "projectNumber": "3263",
    "year": 2026,
    "author": "Câmara Municipal / Vereadores",
    "summary": "ALTERA A REDAÇÃO DO PARÁGRAFO ÚNICO DO ARTIGO 6º DA LEI MUNICIPAL Nº 2.038/2018, DANDO AS PROVIDÊNCIAS CORRELATAS",
    "urgency": "normal",
    "commission": "Comissão de Constituição, Justiça e Redação (CCJR)",
    "status": "aprovado",
    "pdfUrl": "https://nucleogov.s3.us-east-2.amazonaws.com/pf_itapuranga/outros/e1e2a1e15f6f59089c7d7b58af60c28a.pdf?response-content-disposition=attachment%3B%20filename%3DProjeto_de_Lei_no_3.263_-_Altera_a_redacao_do_paragrafo_unico_do_artigo_6o_da_Lei_Municipal_no_2.038-2018__dando_as_providencias_correlatas.pdf&X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Credential=AKIAUYZFFJYOU5OB43MA%2F20260808%2Fus-east-2%2Fs3%2Faws4_request&X-Amz-Date=20260808T161121Z&X-Amz-SignedHeaders=host&X-Amz-Expires=2400&X-Amz-Signature=399a170f9930016772073e7830d6ea49f51f964781b75f156f92810be6cdbc4c",
    "pdfTitle": "Projeto de Lei nº 3.263 - Altera a redação do parágrafo único do artigo 6º da Lei Municipal nº 2.038-2018, dando as providências correlatas.pdf",
    "attachments": [
      {
        "id": "att_16756",
        "title": "Projeto de Lei nº 3.263 - Altera a redação do parágrafo único do artigo 6º da Lei Municipal nº 2.038-2018, dando as providências correlatas.pdf",
        "url": "https://nucleogov.s3.us-east-2.amazonaws.com/pf_itapuranga/outros/e1e2a1e15f6f59089c7d7b58af60c28a.pdf?response-content-disposition=attachment%3B%20filename%3DProjeto_de_Lei_no_3.263_-_Altera_a_redacao_do_paragrafo_unico_do_artigo_6o_da_Lei_Municipal_no_2.038-2018__dando_as_providencias_correlatas.pdf&X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Credential=AKIAUYZFFJYOU5OB43MA%2F20260808%2Fus-east-2%2Fs3%2Faws4_request&X-Amz-Date=20260808T161121Z&X-Amz-SignedHeaders=host&X-Amz-Expires=2400&X-Amz-Signature=399a170f9930016772073e7830d6ea49f51f964781b75f156f92810be6cdbc4c",
        "midia": "e1e2a1e15f6f59089c7d7b58af60c28a.pdf"
      }
    ],
    "createdAt": "2026-03-02T09:00:00Z",
    "updatedAt": "2026-03-02T10:00:00Z",
    "tramitacoes": [
      {
        "id": "tram_itap_13040_1",
        "date": "2026-03-02",
        "time": "09:00",
        "origin": "Protocolo Geral",
        "destination": "Secretaria Geral",
        "action": "Recebimento e Autuação do Projeto de Lei com Anexo PDF do Portal",
        "despacho": "Processo autuado com anexo original do Portal de Transparência (Projeto de Lei nº 3.263 - Altera a redação do parágrafo único do artigo 6º da Lei Municipal nº 2.038-2018, dando as providências correlatas.pdf).",
        "responsible": "Protocolo Geral"
      }
    ]
  },
  {
    "id": "proc_itap_13038",
    "processNumber": "13.038/3.262/2026",
    "autuacaoNumber": "13.038",
    "category": "processo_legislativo",
    "protocolId": "prot_itap_13038",
    "protocolNumber": "PROT-2026/03262",
    "propositionType": "Projeto de Lei Complementar",
    "acronym": "PLC",
    "propositionNumber": "3262/2026",
    "projectNumber": "3262",
    "year": 2026,
    "author": "Câmara Municipal / Vereadores",
    "summary": "FIXA O PERCENTUAL DA DATA-BASE PARA O ANO DE 2026 DOS SERVIDORES PÚBLICOS E AGENTES POLÍTICOS DO MUNICÍPIO DE ITAPURANGA-GO, CONFORME DETERMINA A LEI COMPLEMENTAR Nº 021, DE 20 DE DEZEMBRO DE 2019 E LEI Nº 2.051, DE 23 DE NOVEMBRO DE 2018 E DÁ OUTRAS PROVIDÊNCIAS",
    "urgency": "normal",
    "commission": "Comissão de Constituição, Justiça e Redação (CCJR)",
    "status": "aprovado",
    "pdfUrl": "https://nucleogov.s3.us-east-2.amazonaws.com/pf_itapuranga/outros/ca51c15a8c712b4e171b47dae4baee1f.pdf?response-content-disposition=attachment%3B%20filename%3DProjeto_de_Lei_Complementar_no_3.262_-_Fixa_o_percentual_da_data-base_para_o_ano_de_2026_dos_servidores_publicos_e_agentes_politicos_do_Municipio_de_Itapuranga-GO.pdf&X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Credential=AKIAUYZFFJYOU5OB43MA%2F20260808%2Fus-east-2%2Fs3%2Faws4_request&X-Amz-Date=20260808T161121Z&X-Amz-SignedHeaders=host&X-Amz-Expires=2400&X-Amz-Signature=71b37b0ff9e85ed363a6cff97e092b55f9a51052216dea30fc333c42374accd8",
    "pdfTitle": "Projeto de Lei Complementar nº 3.262 - Fixa o percentual da data-base para o ano de 2026 dos servidores públicos e agentes políticos do Município de Itapuranga-GO.pdf",
    "attachments": [
      {
        "id": "att_16748",
        "title": "Projeto de Lei Complementar nº 3.262 - Fixa o percentual da data-base para o ano de 2026 dos servidores públicos e agentes políticos do Município de Itapuranga-GO.pdf",
        "url": "https://nucleogov.s3.us-east-2.amazonaws.com/pf_itapuranga/outros/ca51c15a8c712b4e171b47dae4baee1f.pdf?response-content-disposition=attachment%3B%20filename%3DProjeto_de_Lei_Complementar_no_3.262_-_Fixa_o_percentual_da_data-base_para_o_ano_de_2026_dos_servidores_publicos_e_agentes_politicos_do_Municipio_de_Itapuranga-GO.pdf&X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Credential=AKIAUYZFFJYOU5OB43MA%2F20260808%2Fus-east-2%2Fs3%2Faws4_request&X-Amz-Date=20260808T161121Z&X-Amz-SignedHeaders=host&X-Amz-Expires=2400&X-Amz-Signature=71b37b0ff9e85ed363a6cff97e092b55f9a51052216dea30fc333c42374accd8",
        "midia": "ca51c15a8c712b4e171b47dae4baee1f.pdf"
      }
    ],
    "createdAt": "2026-01-23T09:00:00Z",
    "updatedAt": "2026-01-23T10:00:00Z",
    "tramitacoes": [
      {
        "id": "tram_itap_13038_1",
        "date": "2026-01-23",
        "time": "09:00",
        "origin": "Protocolo Geral",
        "destination": "Secretaria Geral",
        "action": "Recebimento e Autuação do Projeto de Lei com Anexo PDF do Portal",
        "despacho": "Processo autuado com anexo original do Portal de Transparência (Projeto de Lei Complementar nº 3.262 - Fixa o percentual da data-base para o ano de 2026 dos servidores públicos e agentes políticos do Município de Itapuranga-GO.pdf).",
        "responsible": "Protocolo Geral"
      }
    ]
  },
  {
    "id": "proc_itap_13037",
    "processNumber": "13.037/3.261/2026",
    "autuacaoNumber": "13.037",
    "category": "processo_legislativo",
    "protocolId": "prot_itap_13037",
    "protocolNumber": "PROT-2026/03261",
    "propositionType": "Projeto de Lei",
    "acronym": "PL",
    "propositionNumber": "3261/2026",
    "projectNumber": "3261",
    "year": 2026,
    "author": "Poder Executivo Municipal",
    "summary": "REAJUSTA O VENCIMENTO BASE DO CARGO QUE ESPECIFICA, DANDO AS PROVIDÊNCIAS CORRELATAS",
    "urgency": "normal",
    "commission": "Comissão de Constituição, Justiça e Redação (CCJR)",
    "status": "aprovado",
    "pdfUrl": "https://nucleogov.s3.us-east-2.amazonaws.com/pf_itapuranga/outros/940ecbaf1bf37fc582072b5c4cc7d799.pdf?response-content-disposition=attachment%3B%20filename%3DProjeto_de_Lei_Complementar_no_3.261_-_Reajusta_o_vencimento_base_do_cargo_que_especifica__dando_as_providencias_correlatas.pdf&X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Credential=AKIAUYZFFJYOU5OB43MA%2F20260808%2Fus-east-2%2Fs3%2Faws4_request&X-Amz-Date=20260808T161121Z&X-Amz-SignedHeaders=host&X-Amz-Expires=2400&X-Amz-Signature=cf9bb8c76c32706faa443cb0fd3aa1a80dec84edc52e8201b36a82bd5de2d3b4",
    "pdfTitle": "Projeto de Lei Complementar nº 3.261 - Reajusta o vencimento base do cargo que especifica, dando as providências correlatas.pdf",
    "attachments": [
      {
        "id": "att_16747",
        "title": "Projeto de Lei Complementar nº 3.261 - Reajusta o vencimento base do cargo que especifica, dando as providências correlatas.pdf",
        "url": "https://nucleogov.s3.us-east-2.amazonaws.com/pf_itapuranga/outros/940ecbaf1bf37fc582072b5c4cc7d799.pdf?response-content-disposition=attachment%3B%20filename%3DProjeto_de_Lei_Complementar_no_3.261_-_Reajusta_o_vencimento_base_do_cargo_que_especifica__dando_as_providencias_correlatas.pdf&X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Credential=AKIAUYZFFJYOU5OB43MA%2F20260808%2Fus-east-2%2Fs3%2Faws4_request&X-Amz-Date=20260808T161121Z&X-Amz-SignedHeaders=host&X-Amz-Expires=2400&X-Amz-Signature=cf9bb8c76c32706faa443cb0fd3aa1a80dec84edc52e8201b36a82bd5de2d3b4",
        "midia": "940ecbaf1bf37fc582072b5c4cc7d799.pdf"
      }
    ],
    "createdAt": "2026-01-22T09:00:00Z",
    "updatedAt": "2026-01-22T10:00:00Z",
    "tramitacoes": [
      {
        "id": "tram_itap_13037_1",
        "date": "2026-01-22",
        "time": "09:00",
        "origin": "Protocolo Geral",
        "destination": "Secretaria Geral",
        "action": "Recebimento e Autuação do Projeto de Lei com Anexo PDF do Portal",
        "despacho": "Processo autuado com anexo original do Portal de Transparência (Projeto de Lei Complementar nº 3.261 - Reajusta o vencimento base do cargo que especifica, dando as providências correlatas.pdf).",
        "responsible": "Protocolo Geral"
      }
    ]
  },
  {
    "id": "proc_itap_13039",
    "processNumber": "13.039/3.260/2026",
    "autuacaoNumber": "13.039",
    "category": "processo_legislativo",
    "protocolId": "prot_itap_13039",
    "protocolNumber": "PROT-2026/03260",
    "propositionType": "Projeto de Lei Complementar",
    "acronym": "PLC",
    "propositionNumber": "3260/2026",
    "projectNumber": "3260",
    "year": 2026,
    "author": "Câmara Municipal / Vereadores",
    "summary": "ALTERA DISPOSITIVOS DA LEI COMPLEMENTAR Nº 040/2023 E DA LEI COMPLEMENTAR Nº 050/2024, PARA DISPOR SOBRE A APLICAÇÃO DA REVISÃO GERAL ANUAL AOS AGENTES POLÍTICOS DO PODER EXECUTIVO, E DÁ OUTRAS PROVIDÊNCIAS",
    "urgency": "normal",
    "commission": "Comissão de Constituição, Justiça e Redação (CCJR)",
    "status": "aprovado",
    "pdfUrl": "https://nucleogov.s3.us-east-2.amazonaws.com/pf_itapuranga/outros/447f13f9a50cbaed5baa09f218d354ea.pdf?response-content-disposition=attachment%3B%20filename%3DProjeto_de_Lei_Complementar_no_3.260_-_Altera_dispositivos_da_Lei_Complementar_no_040-2023_e_da_Leu_Complementar_no_050-2024__para_dispor_sobre_a_aplicacao_da_revisao_geral_anual.pdf&X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Credential=AKIAUYZFFJYOU5OB43MA%2F20260808%2Fus-east-2%2Fs3%2Faws4_request&X-Amz-Date=20260808T161121Z&X-Amz-SignedHeaders=host&X-Amz-Expires=2400&X-Amz-Signature=788715f328709c804ab67a3c4d3d64a3c6c600278da309dad90096fff9cb835c",
    "pdfTitle": "Projeto de Lei Complementar nº 3.260 - Altera dispositivos da Lei Complementar nº 040-2023 e da Leu Complementar nº 050-2024, para dispor sobre a aplicação da revisão geral anual.pdf",
    "attachments": [
      {
        "id": "att_16749",
        "title": "Projeto de Lei Complementar nº 3.260 - Altera dispositivos da Lei Complementar nº 040-2023 e da Leu Complementar nº 050-2024, para dispor sobre a aplicação da revisão geral anual.pdf",
        "url": "https://nucleogov.s3.us-east-2.amazonaws.com/pf_itapuranga/outros/447f13f9a50cbaed5baa09f218d354ea.pdf?response-content-disposition=attachment%3B%20filename%3DProjeto_de_Lei_Complementar_no_3.260_-_Altera_dispositivos_da_Lei_Complementar_no_040-2023_e_da_Leu_Complementar_no_050-2024__para_dispor_sobre_a_aplicacao_da_revisao_geral_anual.pdf&X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Credential=AKIAUYZFFJYOU5OB43MA%2F20260808%2Fus-east-2%2Fs3%2Faws4_request&X-Amz-Date=20260808T161121Z&X-Amz-SignedHeaders=host&X-Amz-Expires=2400&X-Amz-Signature=788715f328709c804ab67a3c4d3d64a3c6c600278da309dad90096fff9cb835c",
        "midia": "447f13f9a50cbaed5baa09f218d354ea.pdf"
      }
    ],
    "createdAt": "2026-01-22T09:00:00Z",
    "updatedAt": "2026-01-22T10:00:00Z",
    "tramitacoes": [
      {
        "id": "tram_itap_13039_1",
        "date": "2026-01-22",
        "time": "09:00",
        "origin": "Protocolo Geral",
        "destination": "Secretaria Geral",
        "action": "Recebimento e Autuação do Projeto de Lei com Anexo PDF do Portal",
        "despacho": "Processo autuado com anexo original do Portal de Transparência (Projeto de Lei Complementar nº 3.260 - Altera dispositivos da Lei Complementar nº 040-2023 e da Leu Complementar nº 050-2024, para dispor sobre a aplicação da revisão geral anual.pdf).",
        "responsible": "Protocolo Geral"
      }
    ]
  },
  {
    "id": "proc_itap_13034",
    "processNumber": "13.034/3.256/2025",
    "autuacaoNumber": "13.034",
    "category": "processo_legislativo",
    "protocolId": "prot_itap_13034",
    "protocolNumber": "PROT-2025/03256",
    "propositionType": "Projeto de Lei",
    "acronym": "PL",
    "propositionNumber": "3256/2025",
    "projectNumber": "3256",
    "year": 2025,
    "author": "Poder Executivo Municipal",
    "summary": "DISPÕE SOBRE A HOMOLOGAÇÃO DO LAUDO TÉCNICO DAS CONDIÇÕES AMBIENTAIS DE TRABALHO (LTCAT) NO ÂMBITO DA ADMINISTRAÇÃO PÚBLICA MUNICIPAL, ESTABELECE-O COMO DOCUMENTO OFICIAL PARA A CONCESSÃO DE ADICIONAIS DE INSALUBRIDADE E PERICULOSIDADE E PARA FINS DE APOSENTADORIA ESPECIAL, E DÁ OUTRAS PROVIDÊNCIAS",
    "urgency": "normal",
    "commission": "Comissão de Constituição, Justiça e Redação (CCJR)",
    "status": "aprovado",
    "pdfUrl": "https://nucleogov.s3.us-east-2.amazonaws.com/pf_itapuranga/outros/377caa6b6cac64bc77c9735b51538d76.pdf?response-content-disposition=attachment%3B%20filename%3DProjeto_de_Lei_no_3.256_-_Dispoe_sobre_a_homologacao_do_Laudo_Tecnico_das_Condicoes_Ambientais_de_Trabalho__LTCAT_.pdf&X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Credential=AKIAUYZFFJYOU5OB43MA%2F20260808%2Fus-east-2%2Fs3%2Faws4_request&X-Amz-Date=20260808T161121Z&X-Amz-SignedHeaders=host&X-Amz-Expires=2400&X-Amz-Signature=15ca8ef7c53cfd97fdd9cceec732cec137af89d1028fd0fae96b6b17a39f4682",
    "pdfTitle": "Projeto de Lei nº 3.256 - Dispõe sobre a homologação do Laudo Técnico das Condições Ambientais de Trabalho (LTCAT).pdf",
    "attachments": [
      {
        "id": "att_16730",
        "title": "Projeto de Lei nº 3.256 - Dispõe sobre a homologação do Laudo Técnico das Condições Ambientais de Trabalho (LTCAT).pdf",
        "url": "https://nucleogov.s3.us-east-2.amazonaws.com/pf_itapuranga/outros/377caa6b6cac64bc77c9735b51538d76.pdf?response-content-disposition=attachment%3B%20filename%3DProjeto_de_Lei_no_3.256_-_Dispoe_sobre_a_homologacao_do_Laudo_Tecnico_das_Condicoes_Ambientais_de_Trabalho__LTCAT_.pdf&X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Credential=AKIAUYZFFJYOU5OB43MA%2F20260808%2Fus-east-2%2Fs3%2Faws4_request&X-Amz-Date=20260808T161121Z&X-Amz-SignedHeaders=host&X-Amz-Expires=2400&X-Amz-Signature=15ca8ef7c53cfd97fdd9cceec732cec137af89d1028fd0fae96b6b17a39f4682",
        "midia": "377caa6b6cac64bc77c9735b51538d76.pdf"
      }
    ],
    "createdAt": "2025-11-25T09:00:00Z",
    "updatedAt": "2025-11-25T10:00:00Z",
    "tramitacoes": [
      {
        "id": "tram_itap_13034_1",
        "date": "2025-11-25",
        "time": "09:00",
        "origin": "Protocolo Geral",
        "destination": "Secretaria Geral",
        "action": "Recebimento e Autuação do Projeto de Lei com Anexo PDF do Portal",
        "despacho": "Processo autuado com anexo original do Portal de Transparência (Projeto de Lei nº 3.256 - Dispõe sobre a homologação do Laudo Técnico das Condições Ambientais de Trabalho (LTCAT).pdf).",
        "responsible": "Protocolo Geral"
      }
    ]
  },
  {
    "id": "proc_itap_13033",
    "processNumber": "13.033/3.254/2025",
    "autuacaoNumber": "13.033",
    "category": "processo_legislativo",
    "protocolId": "prot_itap_13033",
    "protocolNumber": "PROT-2025/03254",
    "propositionType": "Projeto de Lei",
    "acronym": "PL",
    "propositionNumber": "3254/2025",
    "projectNumber": "3254",
    "year": 2025,
    "author": "Poder Executivo Municipal",
    "summary": "AUTORIZA A DESAFETAÇÃO DE IMÓVEL PÚBLICO MUNICIPAL E SUA DOAÇÃO AO REGIME PRÓPRIO DE PREVIDÊNCIA SOCIAL DO MUNICÍPIO DE ITAPURANGA- ITAPREV, COM PREVISÃO DE LOCAÇÃO À SECRETARIA MUNICIPAL DE EDUCAÇÃO E ESPORTES",
    "urgency": "normal",
    "commission": "Comissão de Constituição, Justiça e Redação (CCJR)",
    "status": "aprovado",
    "pdfUrl": "https://nucleogov.s3.us-east-2.amazonaws.com/pf_itapuranga/outros/841499d4c1bc729eb6028bd4fcca6d32.pdf?response-content-disposition=attachment%3B%20filename%3DProjeto_de_Lei_no_3.254_-_Autoriza_a_desafetacao_de_imovel_publico_municipal_e_sua_doacao_ao_Regime_Proprio_de_Previdencia_Social_do_Municipio_de_Itapuranga-Itaprev.pdf&X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Credential=AKIAUYZFFJYOU5OB43MA%2F20260808%2Fus-east-2%2Fs3%2Faws4_request&X-Amz-Date=20260808T161121Z&X-Amz-SignedHeaders=host&X-Amz-Expires=2400&X-Amz-Signature=c6539b79bda4fd7ef4a2df34e2f1d7ebb50a816975fe56188a526ba5667f805a",
    "pdfTitle": "Projeto de Lei nº 3.254 - Autoriza a desafetação de imóvel público municipal e sua doação ao Regime Próprio de Previdência Social do Município de Itapuranga-Itaprev.pdf",
    "attachments": [
      {
        "id": "att_16729",
        "title": "Projeto de Lei nº 3.254 - Autoriza a desafetação de imóvel público municipal e sua doação ao Regime Próprio de Previdência Social do Município de Itapuranga-Itaprev.pdf",
        "url": "https://nucleogov.s3.us-east-2.amazonaws.com/pf_itapuranga/outros/841499d4c1bc729eb6028bd4fcca6d32.pdf?response-content-disposition=attachment%3B%20filename%3DProjeto_de_Lei_no_3.254_-_Autoriza_a_desafetacao_de_imovel_publico_municipal_e_sua_doacao_ao_Regime_Proprio_de_Previdencia_Social_do_Municipio_de_Itapuranga-Itaprev.pdf&X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Credential=AKIAUYZFFJYOU5OB43MA%2F20260808%2Fus-east-2%2Fs3%2Faws4_request&X-Amz-Date=20260808T161121Z&X-Amz-SignedHeaders=host&X-Amz-Expires=2400&X-Amz-Signature=c6539b79bda4fd7ef4a2df34e2f1d7ebb50a816975fe56188a526ba5667f805a",
        "midia": "841499d4c1bc729eb6028bd4fcca6d32.pdf"
      }
    ],
    "createdAt": "2025-11-24T09:00:00Z",
    "updatedAt": "2025-11-24T10:00:00Z",
    "tramitacoes": [
      {
        "id": "tram_itap_13033_1",
        "date": "2025-11-24",
        "time": "09:00",
        "origin": "Protocolo Geral",
        "destination": "Secretaria Geral",
        "action": "Recebimento e Autuação do Projeto de Lei com Anexo PDF do Portal",
        "despacho": "Processo autuado com anexo original do Portal de Transparência (Projeto de Lei nº 3.254 - Autoriza a desafetação de imóvel público municipal e sua doação ao Regime Próprio de Previdência Social do Município de Itapuranga-Itaprev.pdf).",
        "responsible": "Protocolo Geral"
      }
    ]
  },
  {
    "id": "proc_itap_13032",
    "processNumber": "13.032/3.253/2025",
    "autuacaoNumber": "13.032",
    "category": "processo_legislativo",
    "protocolId": "prot_itap_13032",
    "protocolNumber": "PROT-2025/03253",
    "propositionType": "Projeto de Lei",
    "acronym": "PL",
    "propositionNumber": "3253/2025",
    "projectNumber": "3253",
    "year": 2025,
    "author": "Poder Executivo Municipal",
    "summary": "AUTORIZA O PODER EXECUTIVO MUNICIPAL A EFETUAR DOAÇÃO DE ÁREAS DE TERRAS PÚBLICAS DE SUA PROPRIEDADE PARA CONSTRUÇÃO DE UNIDADES HABITACIONAIS ÀS FAMÍLIAS DO MUNICÍPIO DE ITAPURANGA - GO POR MEIO DE PARCERIA COM A AGEHAB, CONFORME CRITÉRIOS DO PROGRAMA PRA TER ONDE MORAR - MODALIDADE CONSTRUÇÃO, E DÁ OUTRAS PROVIDÊNCIAS",
    "urgency": "normal",
    "commission": "Comissão de Constituição, Justiça e Redação (CCJR)",
    "status": "aprovado",
    "pdfUrl": "https://nucleogov.s3.us-east-2.amazonaws.com/pf_itapuranga/outros/1c7e607e9f42a5c130b75f4df32fa3b9.pdf?response-content-disposition=attachment%3B%20filename%3DProjeto_de_Lei_no_3.253_-_Autoriza_o_Poder_Executivo_Municipal_a_efetuar_doacao_de_areas_de_terras_publicas_de_sua_propriedade_para_construcao_de_unidades_habitacionais.pdf&X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Credential=AKIAUYZFFJYOU5OB43MA%2F20260808%2Fus-east-2%2Fs3%2Faws4_request&X-Amz-Date=20260808T161121Z&X-Amz-SignedHeaders=host&X-Amz-Expires=2400&X-Amz-Signature=96d81a173e5118ff94394f133958dff525271ca8b9fe71610e51a710f8fabd9c",
    "pdfTitle": "Projeto de Lei nº 3.253 - Autoriza o Poder Executivo Municipal a efetuar doação de áreas de terras públicas de sua propriedade para construção de unidades habitacionais.pdf",
    "attachments": [
      {
        "id": "att_16728",
        "title": "Projeto de Lei nº 3.253 - Autoriza o Poder Executivo Municipal a efetuar doação de áreas de terras públicas de sua propriedade para construção de unidades habitacionais.pdf",
        "url": "https://nucleogov.s3.us-east-2.amazonaws.com/pf_itapuranga/outros/1c7e607e9f42a5c130b75f4df32fa3b9.pdf?response-content-disposition=attachment%3B%20filename%3DProjeto_de_Lei_no_3.253_-_Autoriza_o_Poder_Executivo_Municipal_a_efetuar_doacao_de_areas_de_terras_publicas_de_sua_propriedade_para_construcao_de_unidades_habitacionais.pdf&X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Credential=AKIAUYZFFJYOU5OB43MA%2F20260808%2Fus-east-2%2Fs3%2Faws4_request&X-Amz-Date=20260808T161121Z&X-Amz-SignedHeaders=host&X-Amz-Expires=2400&X-Amz-Signature=96d81a173e5118ff94394f133958dff525271ca8b9fe71610e51a710f8fabd9c",
        "midia": "1c7e607e9f42a5c130b75f4df32fa3b9.pdf"
      }
    ],
    "createdAt": "2025-11-24T09:00:00Z",
    "updatedAt": "2025-11-24T10:00:00Z",
    "tramitacoes": [
      {
        "id": "tram_itap_13032_1",
        "date": "2025-11-24",
        "time": "09:00",
        "origin": "Protocolo Geral",
        "destination": "Secretaria Geral",
        "action": "Recebimento e Autuação do Projeto de Lei com Anexo PDF do Portal",
        "despacho": "Processo autuado com anexo original do Portal de Transparência (Projeto de Lei nº 3.253 - Autoriza o Poder Executivo Municipal a efetuar doação de áreas de terras públicas de sua propriedade para construção de unidades habitacionais.pdf).",
        "responsible": "Protocolo Geral"
      }
    ]
  },
  {
    "id": "proc_itap_13031",
    "processNumber": "13.031/3.241/2025",
    "autuacaoNumber": "13.031",
    "category": "processo_legislativo",
    "protocolId": "prot_itap_13031",
    "protocolNumber": "PROT-2025/03241",
    "propositionType": "Projeto de Lei Complementar",
    "acronym": "PLC",
    "propositionNumber": "3241/2025",
    "projectNumber": "3241",
    "year": 2025,
    "author": "Câmara Municipal / Vereadores",
    "summary": "ALTERA DISPOSITIVOS DA LEI COMPLEMENTAR Nº 019, DE 28 DE SETEMBRO DE 2017, CÓDIGO TRIBUTÁRIO MUNICIPAL DE ITAPURANGA - GO E DÁ OUTRAS PROVIDÊNCIAS",
    "urgency": "normal",
    "commission": "Comissão de Constituição, Justiça e Redação (CCJR)",
    "status": "aprovado",
    "pdfUrl": "https://nucleogov.s3.us-east-2.amazonaws.com/pf_itapuranga/outros/fd80aa839468dadf08e08f5b8b35c0f7.pdf?response-content-disposition=attachment%3B%20filename%3DProjeto_de_Lei_Complementar_no_3.241_-_Altera_dispositivos_da_Lei_Complementar_no_019__de_28_de_setembro_de_2017__Codigo_Tributario_Municipal.pdf&X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Credential=AKIAUYZFFJYOU5OB43MA%2F20260808%2Fus-east-2%2Fs3%2Faws4_request&X-Amz-Date=20260808T161122Z&X-Amz-SignedHeaders=host&X-Amz-Expires=2400&X-Amz-Signature=e5786657e027f4742334ebf95ccc10d3354734b7be81ac8a03a9c6198b970d1a",
    "pdfTitle": "Projeto de Lei Complementar nº 3.241 - Altera dispositivos da Lei Complementar nº 019, de 28 de setembro de 2017, Código Tributário Municipal.pdf",
    "attachments": [
      {
        "id": "att_16727",
        "title": "Projeto de Lei Complementar nº 3.241 - Altera dispositivos da Lei Complementar nº 019, de 28 de setembro de 2017, Código Tributário Municipal.pdf",
        "url": "https://nucleogov.s3.us-east-2.amazonaws.com/pf_itapuranga/outros/fd80aa839468dadf08e08f5b8b35c0f7.pdf?response-content-disposition=attachment%3B%20filename%3DProjeto_de_Lei_Complementar_no_3.241_-_Altera_dispositivos_da_Lei_Complementar_no_019__de_28_de_setembro_de_2017__Codigo_Tributario_Municipal.pdf&X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Credential=AKIAUYZFFJYOU5OB43MA%2F20260808%2Fus-east-2%2Fs3%2Faws4_request&X-Amz-Date=20260808T161122Z&X-Amz-SignedHeaders=host&X-Amz-Expires=2400&X-Amz-Signature=e5786657e027f4742334ebf95ccc10d3354734b7be81ac8a03a9c6198b970d1a",
        "midia": "fd80aa839468dadf08e08f5b8b35c0f7.pdf"
      }
    ],
    "createdAt": "2025-09-25T09:00:00Z",
    "updatedAt": "2025-09-25T10:00:00Z",
    "tramitacoes": [
      {
        "id": "tram_itap_13031_1",
        "date": "2025-09-25",
        "time": "09:00",
        "origin": "Protocolo Geral",
        "destination": "Secretaria Geral",
        "action": "Recebimento e Autuação do Projeto de Lei com Anexo PDF do Portal",
        "despacho": "Processo autuado com anexo original do Portal de Transparência (Projeto de Lei Complementar nº 3.241 - Altera dispositivos da Lei Complementar nº 019, de 28 de setembro de 2017, Código Tributário Municipal.pdf).",
        "responsible": "Protocolo Geral"
      }
    ]
  },
  {
    "id": "proc_itap_13027",
    "processNumber": "13.027/3.237/2025",
    "autuacaoNumber": "13.027",
    "category": "processo_legislativo",
    "protocolId": "prot_itap_13027",
    "protocolNumber": "PROT-2025/03237",
    "propositionType": "Projeto de Lei",
    "acronym": "PL",
    "propositionNumber": "3237/2025",
    "projectNumber": "3237",
    "year": 2025,
    "author": "Poder Executivo Municipal",
    "summary": "DISPÕE SOBRE A LOA - 2026, ESTIMA A RECEITA E FIXA A DESPESA DO MUNICÍPIO DE ITAPURANGA, ESTADO DE GOIÁS, DA ADMINISTRAÇÃO DIRETA E INDIRETA PARA O EXERCÍCIO DE 2026",
    "urgency": "normal",
    "commission": "Comissão de Constituição, Justiça e Redação (CCJR)",
    "status": "aprovado",
    "pdfUrl": "https://nucleogov.s3.us-east-2.amazonaws.com/pf_itapuranga/outros/cdde824c23c33f69dc6f68d7d6b57987.pdf?response-content-disposition=attachment%3B%20filename%3DProjeto_de_Lei_no_3.237_-_Dispoe_sobre_a_LOA_-_2026__estima_a_Receita_e_fixa_a_Despesa_do_Municipio_de_Itapuranga__Estado_de_Goias__da_Adminstracao_Direta_e_Indireta.pdf&X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Credential=AKIAUYZFFJYOU5OB43MA%2F20260808%2Fus-east-2%2Fs3%2Faws4_request&X-Amz-Date=20260808T161122Z&X-Amz-SignedHeaders=host&X-Amz-Expires=2400&X-Amz-Signature=c7204f97191ac9f22c816c93009649f62c48b79518235e56a5889680f4793d44",
    "pdfTitle": "Projeto de Lei nº 3.237 - Dispõe sobre a LOA - 2026, estima a Receita e fixa a Despesa do Município de Itapuranga, Estado de Goiás, da Adminstração Direta e Indireta.pdf",
    "attachments": [
      {
        "id": "att_16706",
        "title": "Projeto de Lei nº 3.237 - Dispõe sobre a LOA - 2026, estima a Receita e fixa a Despesa do Município de Itapuranga, Estado de Goiás, da Adminstração Direta e Indireta.pdf",
        "url": "https://nucleogov.s3.us-east-2.amazonaws.com/pf_itapuranga/outros/cdde824c23c33f69dc6f68d7d6b57987.pdf?response-content-disposition=attachment%3B%20filename%3DProjeto_de_Lei_no_3.237_-_Dispoe_sobre_a_LOA_-_2026__estima_a_Receita_e_fixa_a_Despesa_do_Municipio_de_Itapuranga__Estado_de_Goias__da_Adminstracao_Direta_e_Indireta.pdf&X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Credential=AKIAUYZFFJYOU5OB43MA%2F20260808%2Fus-east-2%2Fs3%2Faws4_request&X-Amz-Date=20260808T161122Z&X-Amz-SignedHeaders=host&X-Amz-Expires=2400&X-Amz-Signature=c7204f97191ac9f22c816c93009649f62c48b79518235e56a5889680f4793d44",
        "midia": "cdde824c23c33f69dc6f68d7d6b57987.pdf"
      }
    ],
    "createdAt": "2025-08-28T09:00:00Z",
    "updatedAt": "2025-08-28T10:00:00Z",
    "tramitacoes": [
      {
        "id": "tram_itap_13027_1",
        "date": "2025-08-28",
        "time": "09:00",
        "origin": "Protocolo Geral",
        "destination": "Secretaria Geral",
        "action": "Recebimento e Autuação do Projeto de Lei com Anexo PDF do Portal",
        "despacho": "Processo autuado com anexo original do Portal de Transparência (Projeto de Lei nº 3.237 - Dispõe sobre a LOA - 2026, estima a Receita e fixa a Despesa do Município de Itapuranga, Estado de Goiás, da Adminstração Direta e Indireta.pdf).",
        "responsible": "Protocolo Geral"
      }
    ]
  },
  {
    "id": "proc_itap_13029",
    "processNumber": "13.029/3.236/2025",
    "autuacaoNumber": "13.029",
    "category": "processo_legislativo",
    "protocolId": "prot_itap_13029",
    "protocolNumber": "PROT-2025/03236",
    "propositionType": "Projeto de Lei",
    "acronym": "PL",
    "propositionNumber": "3236/2025",
    "projectNumber": "3236",
    "year": 2025,
    "author": "Poder Executivo Municipal",
    "summary": "DISPÕE SOBRE O PLANO PLURIANUAL DE AÇÕES - PPA PARA O QUADRIÊNIO 2026/2029.",
    "urgency": "normal",
    "commission": "Comissão de Constituição, Justiça e Redação (CCJR)",
    "status": "aprovado",
    "pdfUrl": "https://nucleogov.s3.us-east-2.amazonaws.com/pf_itapuranga/outros/fd2875ba0180c0bd5be4f98e6d92afbe.pdf?response-content-disposition=attachment%3B%20filename%3DProjeto_de_Lei_no_3.236_-_Dispoe_sobre_o_Plano_Plurianual_de_Acoes_-_PPA_para_o_quadrienio_2026-2029.pdf&X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Credential=AKIAUYZFFJYOU5OB43MA%2F20260808%2Fus-east-2%2Fs3%2Faws4_request&X-Amz-Date=20260808T161122Z&X-Amz-SignedHeaders=host&X-Amz-Expires=2400&X-Amz-Signature=be5fdfb49c7d63b51ba33a33939e03cda20eec6f4ea4142ff9151e2d545ca690",
    "pdfTitle": "Projeto de Lei nº 3.236 - Dispõe sobre o Plano Plurianual de Ações - PPA para o quadriênio 2026-2029.pdf",
    "attachments": [
      {
        "id": "att_16724",
        "title": "Projeto de Lei nº 3.236 - Dispõe sobre o Plano Plurianual de Ações - PPA para o quadriênio 2026-2029.pdf",
        "url": "https://nucleogov.s3.us-east-2.amazonaws.com/pf_itapuranga/outros/fd2875ba0180c0bd5be4f98e6d92afbe.pdf?response-content-disposition=attachment%3B%20filename%3DProjeto_de_Lei_no_3.236_-_Dispoe_sobre_o_Plano_Plurianual_de_Acoes_-_PPA_para_o_quadrienio_2026-2029.pdf&X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Credential=AKIAUYZFFJYOU5OB43MA%2F20260808%2Fus-east-2%2Fs3%2Faws4_request&X-Amz-Date=20260808T161122Z&X-Amz-SignedHeaders=host&X-Amz-Expires=2400&X-Amz-Signature=be5fdfb49c7d63b51ba33a33939e03cda20eec6f4ea4142ff9151e2d545ca690",
        "midia": "fd2875ba0180c0bd5be4f98e6d92afbe.pdf"
      }
    ],
    "createdAt": "2025-08-28T09:00:00Z",
    "updatedAt": "2025-08-28T10:00:00Z",
    "tramitacoes": [
      {
        "id": "tram_itap_13029_1",
        "date": "2025-08-28",
        "time": "09:00",
        "origin": "Protocolo Geral",
        "destination": "Secretaria Geral",
        "action": "Recebimento e Autuação do Projeto de Lei com Anexo PDF do Portal",
        "despacho": "Processo autuado com anexo original do Portal de Transparência (Projeto de Lei nº 3.236 - Dispõe sobre o Plano Plurianual de Ações - PPA para o quadriênio 2026-2029.pdf).",
        "responsible": "Protocolo Geral"
      }
    ]
  },
  {
    "id": "proc_itap_13022",
    "processNumber": "13.022/3.226/2025",
    "autuacaoNumber": "13.022",
    "category": "processo_legislativo",
    "protocolId": "prot_itap_13022",
    "protocolNumber": "PROT-2025/03226",
    "propositionType": "Projeto de Lei",
    "acronym": "PL",
    "propositionNumber": "3226/2025",
    "projectNumber": "3226",
    "year": 2025,
    "author": "Poder Executivo Municipal",
    "summary": "AUTORIZA O PODER EXECUTIVO MUNICIPAL A REALIZAR CONTRATAÇÃO POR TEMPO DETERMINADO PARA ATENDER À NECESSIDADE TEMPORÁRIA DE EXCEPCIONAL INTERESSE PÚBLICO, NOS TERMOS DO INCISO IX DO ARTIGO 37 DA CONSTITUIÇÃO FEDERAL.",
    "urgency": "normal",
    "commission": "Comissão de Constituição, Justiça e Redação (CCJR)",
    "status": "aprovado",
    "pdfUrl": "https://nucleogov.s3.us-east-2.amazonaws.com/pf_itapuranga/outros/b57bd8a131cf5929ff68500ddb7bc2c0.pdf?response-content-disposition=attachment%3B%20filename%3DProjeto_de_Lei_no_3.226_-_Autoriza_o_Poder_Executivo_Municipal_a_realizar_contratacao_por_tempo_determinado_para_atender_a_necessidade_temporaria_de_excepcional_interesse_publico.pdf&X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Credential=AKIAUYZFFJYOU5OB43MA%2F20260808%2Fus-east-2%2Fs3%2Faws4_request&X-Amz-Date=20260808T161122Z&X-Amz-SignedHeaders=host&X-Amz-Expires=2400&X-Amz-Signature=dbf0debc406a09091a5a025be61dad900017b2110750d4d263fe402b7618cb41",
    "pdfTitle": "Projeto de Lei nº 3.226 - Autoriza o Poder Executivo Municipal a realizar contratação por tempo determinado para atender à necessidade temporária de excepcional interesse público.pdf",
    "attachments": [
      {
        "id": "att_16697",
        "title": "Projeto de Lei nº 3.226 - Autoriza o Poder Executivo Municipal a realizar contratação por tempo determinado para atender à necessidade temporária de excepcional interesse público.pdf",
        "url": "https://nucleogov.s3.us-east-2.amazonaws.com/pf_itapuranga/outros/b57bd8a131cf5929ff68500ddb7bc2c0.pdf?response-content-disposition=attachment%3B%20filename%3DProjeto_de_Lei_no_3.226_-_Autoriza_o_Poder_Executivo_Municipal_a_realizar_contratacao_por_tempo_determinado_para_atender_a_necessidade_temporaria_de_excepcional_interesse_publico.pdf&X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Credential=AKIAUYZFFJYOU5OB43MA%2F20260808%2Fus-east-2%2Fs3%2Faws4_request&X-Amz-Date=20260808T161122Z&X-Amz-SignedHeaders=host&X-Amz-Expires=2400&X-Amz-Signature=dbf0debc406a09091a5a025be61dad900017b2110750d4d263fe402b7618cb41",
        "midia": "b57bd8a131cf5929ff68500ddb7bc2c0.pdf"
      }
    ],
    "createdAt": "2025-07-11T09:00:00Z",
    "updatedAt": "2025-07-11T10:00:00Z",
    "tramitacoes": [
      {
        "id": "tram_itap_13022_1",
        "date": "2025-07-11",
        "time": "09:00",
        "origin": "Protocolo Geral",
        "destination": "Secretaria Geral",
        "action": "Recebimento e Autuação do Projeto de Lei com Anexo PDF do Portal",
        "despacho": "Processo autuado com anexo original do Portal de Transparência (Projeto de Lei nº 3.226 - Autoriza o Poder Executivo Municipal a realizar contratação por tempo determinado para atender à necessidade temporária de excepcional interesse público.pdf).",
        "responsible": "Protocolo Geral"
      }
    ]
  },
  {
    "id": "proc_itap_13020",
    "processNumber": "13.020/3.225/2025",
    "autuacaoNumber": "13.020",
    "category": "processo_legislativo",
    "protocolId": "prot_itap_13020",
    "protocolNumber": "PROT-2025/03225",
    "propositionType": "Projeto de Lei",
    "acronym": "PL",
    "propositionNumber": "3225/2025",
    "projectNumber": "3225",
    "year": 2025,
    "author": "Câmara Municipal / Vereadores",
    "summary": "ALTERA A REDAÇÃO DE DISPOSITIVOS DA LEI MUNICIPAL Nº 2.151/2021, DANDO AS PROVIDÊNCIAS CORRELATAS.",
    "urgency": "normal",
    "commission": "Comissão de Constituição, Justiça e Redação (CCJR)",
    "status": "aprovado",
    "pdfUrl": "https://nucleogov.s3.us-east-2.amazonaws.com/pf_itapuranga/outros/fdee07624504cd2849e400465402bc1b.pdf?response-content-disposition=attachment%3B%20filename%3DProjeto_de_Lei_no_3.225_-_Altera_a_redacao_de_dispositivo_da_lei_Municipal_no_2.151-2021__dando_as_providencias_correlatas.pdf&X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Credential=AKIAUYZFFJYOU5OB43MA%2F20260808%2Fus-east-2%2Fs3%2Faws4_request&X-Amz-Date=20260808T161122Z&X-Amz-SignedHeaders=host&X-Amz-Expires=2400&X-Amz-Signature=d5e109894896735e77a18fa4a60379406ce3fa32cc3f7b2b442eddde10f578d3",
    "pdfTitle": "Projeto de Lei nº 3.225 - Altera a redação de dispositivo da lei Municipal nº 2.151-2021, dando as providências correlatas.pdf",
    "attachments": [
      {
        "id": "att_16682",
        "title": "Projeto de Lei nº 3.225 - Altera a redação de dispositivo da lei Municipal nº 2.151-2021, dando as providências correlatas.pdf",
        "url": "https://nucleogov.s3.us-east-2.amazonaws.com/pf_itapuranga/outros/fdee07624504cd2849e400465402bc1b.pdf?response-content-disposition=attachment%3B%20filename%3DProjeto_de_Lei_no_3.225_-_Altera_a_redacao_de_dispositivo_da_lei_Municipal_no_2.151-2021__dando_as_providencias_correlatas.pdf&X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Credential=AKIAUYZFFJYOU5OB43MA%2F20260808%2Fus-east-2%2Fs3%2Faws4_request&X-Amz-Date=20260808T161122Z&X-Amz-SignedHeaders=host&X-Amz-Expires=2400&X-Amz-Signature=d5e109894896735e77a18fa4a60379406ce3fa32cc3f7b2b442eddde10f578d3",
        "midia": "fdee07624504cd2849e400465402bc1b.pdf"
      }
    ],
    "createdAt": "2025-05-29T09:00:00Z",
    "updatedAt": "2025-05-29T10:00:00Z",
    "tramitacoes": [
      {
        "id": "tram_itap_13020_1",
        "date": "2025-05-29",
        "time": "09:00",
        "origin": "Protocolo Geral",
        "destination": "Secretaria Geral",
        "action": "Recebimento e Autuação do Projeto de Lei com Anexo PDF do Portal",
        "despacho": "Processo autuado com anexo original do Portal de Transparência (Projeto de Lei nº 3.225 - Altera a redação de dispositivo da lei Municipal nº 2.151-2021, dando as providências correlatas.pdf).",
        "responsible": "Protocolo Geral"
      }
    ]
  },
  {
    "id": "proc_itap_13019",
    "processNumber": "13.019/3.223/2025",
    "autuacaoNumber": "13.019",
    "category": "processo_legislativo",
    "protocolId": "prot_itap_13019",
    "protocolNumber": "PROT-2025/03223",
    "propositionType": "Projeto de Lei",
    "acronym": "PL",
    "propositionNumber": "3223/2025",
    "projectNumber": "3223",
    "year": 2025,
    "author": "Câmara Municipal / Vereadores",
    "summary": "CRIA NOVA ESCOLA MUNICIPAL DE EDUCAÇÃO INFANTIL E ENSINO FUNDAMENTAL, EM TEMPO INTEGRAL, E A DENOMINA ESCOLA MUNICIPAL MILTON CAMILO DE FARIA E DÁ OUTRAS PROVIDÊNCIAS.",
    "urgency": "normal",
    "commission": "Comissão de Constituição, Justiça e Redação (CCJR)",
    "status": "aprovado",
    "pdfUrl": "https://nucleogov.s3.us-east-2.amazonaws.com/pf_itapuranga/outros/475acfa59dbc9fe25634c46f96cb8a0c.pdf?response-content-disposition=attachment%3B%20filename%3DProjeto_de_Lei_no_3.223_-_Cria_nova_Escola_Municipal_de_Educacao_Infantil_e_Ensino_Fundamental__em_Tempo_Integral__e_a_denomina_Escola_Municipal_Milton_Camilo_de_Faria.pdf&X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Credential=AKIAUYZFFJYOU5OB43MA%2F20260808%2Fus-east-2%2Fs3%2Faws4_request&X-Amz-Date=20260808T161122Z&X-Amz-SignedHeaders=host&X-Amz-Expires=2400&X-Amz-Signature=03eb8ba01c576f084fd669c0c796f601b0e5c754e808aa4d02bfc8497373efe2",
    "pdfTitle": "Projeto de Lei nº 3.223 - Cria nova Escola Municipal de Educação Infantil e Ensino Fundamental, em Tempo Integral, e a denomina Escola Municipal Milton Camilo de Faria.pdf",
    "attachments": [
      {
        "id": "att_16681",
        "title": "Projeto de Lei nº 3.223 - Cria nova Escola Municipal de Educação Infantil e Ensino Fundamental, em Tempo Integral, e a denomina Escola Municipal Milton Camilo de Faria.pdf",
        "url": "https://nucleogov.s3.us-east-2.amazonaws.com/pf_itapuranga/outros/475acfa59dbc9fe25634c46f96cb8a0c.pdf?response-content-disposition=attachment%3B%20filename%3DProjeto_de_Lei_no_3.223_-_Cria_nova_Escola_Municipal_de_Educacao_Infantil_e_Ensino_Fundamental__em_Tempo_Integral__e_a_denomina_Escola_Municipal_Milton_Camilo_de_Faria.pdf&X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Credential=AKIAUYZFFJYOU5OB43MA%2F20260808%2Fus-east-2%2Fs3%2Faws4_request&X-Amz-Date=20260808T161122Z&X-Amz-SignedHeaders=host&X-Amz-Expires=2400&X-Amz-Signature=03eb8ba01c576f084fd669c0c796f601b0e5c754e808aa4d02bfc8497373efe2",
        "midia": "475acfa59dbc9fe25634c46f96cb8a0c.pdf"
      }
    ],
    "createdAt": "2025-05-26T09:00:00Z",
    "updatedAt": "2025-05-26T10:00:00Z",
    "tramitacoes": [
      {
        "id": "tram_itap_13019_1",
        "date": "2025-05-26",
        "time": "09:00",
        "origin": "Protocolo Geral",
        "destination": "Secretaria Geral",
        "action": "Recebimento e Autuação do Projeto de Lei com Anexo PDF do Portal",
        "despacho": "Processo autuado com anexo original do Portal de Transparência (Projeto de Lei nº 3.223 - Cria nova Escola Municipal de Educação Infantil e Ensino Fundamental, em Tempo Integral, e a denomina Escola Municipal Milton Camilo de Faria.pdf).",
        "responsible": "Protocolo Geral"
      }
    ]
  },
  {
    "id": "proc_itap_13018",
    "processNumber": "13.018/3.221/2025",
    "autuacaoNumber": "13.018",
    "category": "processo_legislativo",
    "protocolId": "prot_itap_13018",
    "protocolNumber": "PROT-2025/03221",
    "propositionType": "Projeto de Lei",
    "acronym": "PL",
    "propositionNumber": "3221/2025",
    "projectNumber": "3221",
    "year": 2025,
    "author": "Poder Executivo Municipal",
    "summary": "AUTORIZA O PODER EXECUTIVO A PROMOVER A DESAFETAÇÃO E O LEILÃO PARA ALIENAÇÃO DE BENS PÚBLICOS E DÁ OUTRAS PROVIDÊNCIAS.",
    "urgency": "normal",
    "commission": "Comissão de Constituição, Justiça e Redação (CCJR)",
    "status": "aprovado",
    "pdfUrl": "https://nucleogov.s3.us-east-2.amazonaws.com/pf_itapuranga/outros/f0878459aa2eb59a5193ab564090678a.pdf?response-content-disposition=attachment%3B%20filename%3DProjeto_de_Lei_no_3.221_-_Autoriza_o_Poder_Executivo_a_promover_a_desafetacao_e_o_leilao_para_alienacao_de_bens_publicos_e_da_outras_providencias.pdf&X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Credential=AKIAUYZFFJYOU5OB43MA%2F20260808%2Fus-east-2%2Fs3%2Faws4_request&X-Amz-Date=20260808T161122Z&X-Amz-SignedHeaders=host&X-Amz-Expires=2400&X-Amz-Signature=054fbc57aa69ecb8537c8521e1f727758fc8b77b1f3d2abb6480772f8e1fabee",
    "pdfTitle": "Projeto de Lei nº 3.221 - Autoriza o Poder Executivo a promover a desafetação e o leilão para alienação de bens públicos e dá outras providências.pdf",
    "attachments": [
      {
        "id": "att_16680",
        "title": "Projeto de Lei nº 3.221 - Autoriza o Poder Executivo a promover a desafetação e o leilão para alienação de bens públicos e dá outras providências.pdf",
        "url": "https://nucleogov.s3.us-east-2.amazonaws.com/pf_itapuranga/outros/f0878459aa2eb59a5193ab564090678a.pdf?response-content-disposition=attachment%3B%20filename%3DProjeto_de_Lei_no_3.221_-_Autoriza_o_Poder_Executivo_a_promover_a_desafetacao_e_o_leilao_para_alienacao_de_bens_publicos_e_da_outras_providencias.pdf&X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Credential=AKIAUYZFFJYOU5OB43MA%2F20260808%2Fus-east-2%2Fs3%2Faws4_request&X-Amz-Date=20260808T161122Z&X-Amz-SignedHeaders=host&X-Amz-Expires=2400&X-Amz-Signature=054fbc57aa69ecb8537c8521e1f727758fc8b77b1f3d2abb6480772f8e1fabee",
        "midia": "f0878459aa2eb59a5193ab564090678a.pdf"
      }
    ],
    "createdAt": "2025-05-19T09:00:00Z",
    "updatedAt": "2025-05-19T10:00:00Z",
    "tramitacoes": [
      {
        "id": "tram_itap_13018_1",
        "date": "2025-05-19",
        "time": "09:00",
        "origin": "Protocolo Geral",
        "destination": "Secretaria Geral",
        "action": "Recebimento e Autuação do Projeto de Lei com Anexo PDF do Portal",
        "despacho": "Processo autuado com anexo original do Portal de Transparência (Projeto de Lei nº 3.221 - Autoriza o Poder Executivo a promover a desafetação e o leilão para alienação de bens públicos e dá outras providências.pdf).",
        "responsible": "Protocolo Geral"
      }
    ]
  }
];
