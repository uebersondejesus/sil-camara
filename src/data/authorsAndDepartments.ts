import { Councillor } from '../types';

export interface AuthorCategory {
  category: string;
  items: string[];
}

export interface DepartmentCategory {
  category: string;
  items: string[];
}

export const DEFAULT_PREDEFINED_AUTHORS: AuthorCategory[] = [
  {
    category: 'Poder Executivo & Prefeito',
    items: [
      'Prefeito Municipal de Itapuranga',
      'Gabinete do Prefeito Municipal',
      'Secretaria Municipal de Administração e Finanças',
      'Secretaria Municipal de Obras e Infraestrutura',
      'Secretaria Municipal de Educação e Cultura',
      'Secretaria Municipal de Saúde',
      'Secretaria Municipal de Assistência Social e Habitação',
      'Procuradoria Geral do Município',
      'Superintendência de Meio Ambiente e Turismo'
    ]
  },
  {
    category: 'Mesa Diretora (Eleita da Câmara)',
    items: [
      'Mesa Diretora da Câmara Municipal',
      'Presidente da Mesa Diretora',
      '1º Secretário da Mesa Diretora',
      '2º Secretário da Mesa Diretora',
      'Vice-Presidente da Mesa Diretora'
    ]
  },
  {
    category: 'Comissões Permanentes',
    items: [
      'Comissão de Constituição, Justiça e Redação (CCJR)',
      'Comissão de Orçamento, Finanças e Infraestrutura (COFP)',
      'Comissão de Educação, Saúde, Assistência Social e Cultura',
      'Comissão de Ética e Decoro Parlamentar',
      'Comissão de Direitos Humanos e Cidadania',
      'Comissão Especial de Inquérito (CEI)'
    ]
  },
  {
    category: 'Servidores & Órgãos Internos da Câmara',
    items: [
      'Secretaria Geral da Câmara Municipal',
      'Procuradoria Jurídica da Câmara',
      'Controladoria Interna da Câmara',
      'Diretoria Legislativa e Redação',
      'Departamento de Recursos Humanos',
      'Departamento de Licitações e Contratos',
      'Assessoria de Comunicação e Imprensa'
    ]
  },
  {
    category: 'Entidades, População & Outros',
    items: [
      'Iniciativa Popular / Cidadão',
      'Associação Comercial e Industrial de Itapuranga (ACII)',
      'Sindicato dos Trabalhadores Rurais de Itapuranga',
      'OAB - Subseção Itapuranga',
      'Conselho Municipal de Saúde',
      'Conselho Tutelar de Itapuranga',
      'Ministério Público do Estado de Goiás (MPGO)',
      'Tribunal de Contas dos Municípios (TCM-GO)'
    ]
  }
];

export const DEFAULT_DEPARTMENTS: DepartmentCategory[] = [
  {
    category: 'Poder Legislativo (Câmara Municipal)',
    items: [
      'Secretaria Geral e Protocolo',
      'Mesa Diretora',
      'Presidência da Câmara Municipal',
      'Procuradoria Jurídica da Câmara',
      'Comissão de Constituição, Justiça e Redação (CCJR)',
      'Comissão de Orçamento, Finanças e Infraestrutura (COFP)',
      'Comissão de Educação, Saúde, Assistência Social e Cultura',
      'Diretoria Legislativa e Redação',
      'Controladoria Interna da Câmara',
      'Departamento de Recursos Humanos e Pessoal',
      'Assessoria de Comunicação e Imprensa',
      'Plenário da Câmara Municipal',
      'Arquivo Geral e Histórico'
    ]
  },
  {
    category: 'Poder Executivo (Prefeitura)',
    items: [
      'Gabinete do Prefeito Municipal',
      'Secretaria Municipal de Administração e Finanças',
      'Secretaria Municipal de Obras e Infraestrutura',
      'Secretaria Municipal de Educação e Cultura',
      'Secretaria Municipal de Saúde',
      'Secretaria Municipal de Assistência Social',
      'Procuradoria Geral do Município'
    ]
  },
  {
    category: 'Órgãos Externos & Outros',
    items: [
      'Ministério Público (MPGO)',
      'Tribunal de Contas dos Municípios (TCM-GO)',
      'Poder Judiciário / Fórum de Itapuranga',
      'Cartório de Registro Civil e Títulos'
    ]
  }
];

/**
 * Retorna lista estruturada de autores combinando a lista dinâmica de Vereadores
 * e os autores pré-definidos (Executivo, Mesa Diretora, Comissões, Servidores, etc).
 */
export function getFormattedAuthorList(councillors: Councillor[] = []): AuthorCategory[] {
  const vereadoresCategory: AuthorCategory = {
    category: 'Vereadores (Poder Legislativo)',
    items: councillors.length > 0
      ? councillors.map(c => c.parliamentaryName || c.fullName)
      : [
          'Vereador Toninho de Oliveira',
          'Vereadora Professora Lucinha',
          'Vereador Beto Ribeiro',
          'Vereador Claudinho',
          'Vereador Alexandre Neto',
          'Vereadora Cida Souza',
          'Vereador Chiquinho Lima',
          'Vereador Gerson Barbosa',
          'Vereador Zé Eduardo',
          'Vereador Luciano Ramos',
          'Vereador Waldir de Castro'
        ]
  };

  return [
    vereadoresCategory,
    ...DEFAULT_PREDEFINED_AUTHORS
  ];
}
