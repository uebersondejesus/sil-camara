import { Councillor, LegislativeRole } from '../types';
import { DEFAULT_COUNCILLORS } from '../data/defaults';
import { getCouncillorPhotoUrl } from './councillorPhotos';

/**
 * Normaliza um texto para comparação fonética/textual estrita:
 * remove acentuações, pontuações, títulos comuns e espaços múltiplos.
 */
export function normalizeNameForComparison(name: string): string {
  if (!name) return '';
  return name
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\b(vereador|vereadora|dr|dra|doutor|doutora|prof|professora|professor|da saude|de cibele)\b/gi, '')
    .replace(/[^a-z0-9]/g, '')
    .trim();
}

/**
 * Retorna uma chave única e canônica de identidade para o vereador.
 * Garante que qualquer variação de ID (c1, mat_1, nome, cpf) do mesmo parlamentar
 * resulte SEMPRE na mesma chave única, impedindo a duplicação dos 11 vereadores de Itapuranga.
 */
export function getCouncillorIdentityKey(c: Partial<Councillor>): string {
  if (!c) return 'unknown';

  const rawId = (c.id || '').toLowerCase().trim();
  const normFullName = normalizeNameForComparison(c.fullName || '');
  const normParlName = normalizeNameForComparison(c.parliamentaryName || '');
  const cleanMatricula = (c.matricula || '').replace(/\D/g, '');
  const cleanCpf = (c.cpf || '').replace(/\D/g, '');

  // 1. Divino Teixeira de Rezende (Rezende) - Presidente (c1 / 001)
  if (
    rawId === 'c1' || rawId.startsWith('c1_') || cleanMatricula === '001' || cleanMatricula === '1' ||
    normFullName.includes('divinoteixeira') || normFullName.includes('rezende') ||
    normParlName.includes('rezende') || cleanCpf.endsWith('8901')
  ) {
    return 'itap_c1';
  }

  // 2. Gabriella Ribeiro Rodrigues Pessoa (Gabriella Pessoa) - Vice-Presidente (c2 / 002)
  if (
    rawId === 'c2' || rawId.startsWith('c2_') || cleanMatricula === '002' || cleanMatricula === '2' ||
    normFullName.includes('gabriella') || normFullName.includes('pessoa') ||
    normParlName.includes('gabriella') || normParlName.includes('pessoa') || cleanCpf.endsWith('9002')
  ) {
    return 'itap_c2';
  }

  // 3. Antônio Avelino da Silva Neto (Antônio Avelino) - 1º Secretário (c3 / 003)
  if (
    rawId === 'c3' || rawId.startsWith('c3_') || cleanMatricula === '003' || cleanMatricula === '3' ||
    normFullName.includes('antonioavelino') || normFullName.includes('avelino') ||
    normParlName.includes('avelino') || cleanCpf.endsWith('0103')
  ) {
    return 'itap_c3';
  }

  // 4. Ricardo Rodrigues dos Santos (Ricardo de Cibele) - 2º Secretário (c4 / 004)
  if (
    rawId === 'c4' || rawId.startsWith('c4_') || cleanMatricula === '004' || cleanMatricula === '4' ||
    normFullName.includes('ricardorodrigues') || normFullName.includes('cibele') ||
    normParlName.includes('cibele') || normParlName.includes('ricardo') || cleanCpf.endsWith('1204')
  ) {
    return 'itap_c4';
  }

  // 5. Caio Cezar de Andrade (Caio Andrade) (c5 / 005)
  if (
    rawId === 'c5' || rawId.startsWith('c5_') || cleanMatricula === '005' || cleanMatricula === '5' ||
    normFullName.includes('caiocesar') || normFullName.includes('caiocazar') || normFullName.includes('caioandrade') || normFullName.includes('caiocezar') ||
    normParlName.includes('caio') || cleanCpf.endsWith('2305')
  ) {
    return 'itap_c5';
  }

  // 6. Carlos Antonio Borges de Almeida (Carlos Badeco) (c6 / 006)
  if (
    rawId === 'c6' || rawId.startsWith('c6_') || cleanMatricula === '006' || cleanMatricula === '6' ||
    normFullName.includes('carlosantonio') || normFullName.includes('badeco') ||
    normParlName.includes('badeco') || cleanCpf.endsWith('3406')
  ) {
    return 'itap_c6';
  }

  // 7. César José Correia (Cesinha) (c7 / 007)
  if (
    rawId === 'c7' || rawId.startsWith('c7_') || cleanMatricula === '007' || cleanMatricula === '7' ||
    normFullName.includes('cesarjose') || normFullName.includes('cesinha') || normFullName.includes('correia') ||
    normParlName.includes('cesinha') || normParlName.includes('cesar') || cleanCpf.endsWith('4507')
  ) {
    return 'itap_c7';
  }

  // 8. Rafael Monteiro de Lima (Rafael Torinha) (c8 / 008)
  if (
    rawId === 'c8' || rawId.startsWith('c8_') || cleanMatricula === '008' || cleanMatricula === '8' ||
    normFullName.includes('rafaelmonteiro') || normFullName.includes('torinha') ||
    normParlName.includes('torinha') || normParlName.includes('rafael') || cleanCpf.endsWith('5608')
  ) {
    return 'itap_c8';
  }

  // 9. Kelcy Jany Faria Silva (Kelcy Jany) (c9 / 009)
  if (
    rawId === 'c9' || rawId.startsWith('c9_') || cleanMatricula === '009' || cleanMatricula === '9' ||
    normFullName.includes('kelcyjany') || normFullName.includes('kelcy') || normFullName.includes('jany') ||
    normParlName.includes('kelcy') || normParlName.includes('jany') || cleanCpf.endsWith('6709')
  ) {
    return 'itap_c9';
  }

  // 10. Airton Pires de Barros (Airton Pires da Saúde) (c10 / 010)
  if (
    rawId === 'c10' || rawId.startsWith('c10_') || cleanMatricula === '010' || cleanMatricula === '10' ||
    normFullName.includes('airtonpires') || normFullName.includes('barros') || normFullName.includes('saude') ||
    normParlName.includes('airton') || cleanCpf.endsWith('7810')
  ) {
    return 'itap_c10';
  }

  // 11. Juliana Moreira Rodrigues (Juliana Moreira) (c11 / 011)
  if (
    rawId === 'c11' || rawId.startsWith('c11_') || cleanMatricula === '011' || cleanMatricula === '11' ||
    normFullName.includes('julianamoreira') || normFullName.includes('moreira') ||
    normParlName.includes('juliana') || cleanCpf.endsWith('8911')
  ) {
    return 'itap_c11';
  }

  // Genérico para cadastros adicionais se houver:
  if (cleanCpf.length === 11) return `cpf_${cleanCpf}`;
  if (cleanMatricula && parseInt(cleanMatricula, 10) > 0) return `mat_${parseInt(cleanMatricula, 10)}`;
  if (normFullName.length >= 4) return `name_${normFullName}`;
  if (normParlName.length >= 3) return `parl_${normParlName}`;
  if (c.id) return `id_${c.id}`;

  return `unique_${Math.random().toString(36).substring(2, 9)}`;
}

const ROLE_PRIORITY: Record<LegislativeRole, number> = {
  'Presidente': 5,
  'Vice-Presidente': 4,
  '1º Secretário': 3,
  '2º Secretário': 2,
  'Vereador': 1
};

/**
 * Unifica uma lista bruta de vereadores eliminando duplicatas,
 * mantendo somente os primeiros cadastrados e preservando os 11 oficiais de Itapuranga.
 */
export function unifyAndDeduplicateCouncillors(rawList: Councillor[]): Councillor[] {
  if (!rawList || rawList.length === 0) {
    return [...DEFAULT_COUNCILLORS];
  }

  // Mapa de primeiro registro por chave única
  const groups: Map<string, Councillor[]> = new Map();

  for (const c of rawList) {
    if (!c) continue;

    // Ignora dados fictícios de testes antigos que não pertencem a Itapuranga
    const norm = normalizeNameForComparison((c.fullName || '') + (c.parliamentaryName || ''));
    if (
      norm.includes('toninhodeoliveira') ||
      norm.includes('betoribeiro') ||
      norm.includes('marialucia') ||
      norm.includes('claudiojose') ||
      norm.includes('alexandrepereiraneto') ||
      norm.includes('aparecidadasgracas') ||
      norm.includes('franciscodeassis') ||
      norm.includes('gersonmartins') ||
      norm.includes('joseeduardo') ||
      norm.includes('lucianoramos') ||
      norm.includes('waldirpereira')
    ) {
      continue;
    }

    const key = getCouncillorIdentityKey(c);
    const existing = groups.get(key) || [];
    existing.push(c);
    groups.set(key, existing);
  }

  if (groups.size === 0) {
    return [...DEFAULT_COUNCILLORS];
  }

  const unifiedList: Councillor[] = [];

  for (const [key, items] of groups.entries()) {
    // Localiza o modelo de referência canônico dos 11 oficiais (se for um deles)
    const defaultMatch = DEFAULT_COUNCILLORS.find(
      def => getCouncillorIdentityKey(def) === key
    );

    // O usuário solicitou explicitamente: "mantenha somente os vereadores que foram cadastrados primeiro"
    // Pegamos o primeiro registro da lista do grupo (items[0]) ou o defaultMatch
    const firstRegistered = items[0];

    // Define ID oficial prioritário (c1 a c11 se for um dos oficiais)
    let bestId = defaultMatch?.id || firstRegistered.id;
    const canonicalItem = items.find(i => /^c([1-9]|1[0-1])$/.test(i.id));
    if (canonicalItem) {
      bestId = canonicalItem.id;
    }

    // Role prioritário (A Mesa Diretora oficial definida nos DEFAULT_COUNCILLORS tem precedência caso seja um dos oficiais)
    let bestRole: LegislativeRole = defaultMatch ? defaultMatch.role : (firstRegistered.role || 'Vereador');
    if (!defaultMatch) {
      for (const item of items) {
        if (ROLE_PRIORITY[item.role] > ROLE_PRIORITY[bestRole]) {
          bestRole = item.role;
        }
      }
    }

    // Mantém os dados do primeiro cadastrado, completando com o padrão caso estejam vazios
    const fullName = (firstRegistered.fullName && firstRegistered.fullName.trim().length > 3)
      ? firstRegistered.fullName
      : (defaultMatch?.fullName || firstRegistered.fullName);

    const parliamentaryName = (firstRegistered.parliamentaryName && firstRegistered.parliamentaryName.trim().length > 2)
      ? firstRegistered.parliamentaryName
      : (defaultMatch?.parliamentaryName || firstRegistered.parliamentaryName);

    const party = ((firstRegistered.party && firstRegistered.party !== 'SEM PARTIDO')
      ? firstRegistered.party
      : (defaultMatch?.party || 'PL')).toUpperCase();

    const matricula = firstRegistered.matricula || defaultMatch?.matricula || `00${unifiedList.length + 1}/2026`;
    const cpf = firstRegistered.cpf || defaultMatch?.cpf || '';
    const phone = firstRegistered.phone || defaultMatch?.phone || '';
    const email = firstRegistered.email || defaultMatch?.email || '';

    // PIN e Senha (mantém o primeiro criado ou padrão oficial)
    const accessPin = firstRegistered.accessPin || defaultMatch?.accessPin || '1234';
    const accessPassword = firstRegistered.accessPassword || defaultMatch?.accessPassword || `itapuranga${accessPin}`;

    const isBlocked = items.some(i => i.isBlocked === true);
    const biometryRegistered = items.some(i => i.biometryRegistered === true) || defaultMatch?.biometryRegistered || true;
    
    // Prioriza status de ausência ou licença expressamente definido pelo operador
    const explicitStatusItem = items.find(
      i => i.status === 'ausente_injustificado' || i.status === 'ausente_justificado' || i.status === 'licenciado'
    );
    const status = explicitStatusItem ? explicitStatusItem.status : (firstRegistered.status || defaultMatch?.status || 'presente');
    const justifiedReason = explicitStatusItem?.justifiedReason || items.find(i => i.justifiedReason)?.justifiedReason;
    const arrivalTime = items.find(i => i.arrivalTime)?.arrivalTime;

    const merged: Councillor = {
      id: bestId,
      fullName: fullName.trim(),
      parliamentaryName: parliamentaryName.trim(),
      party,
      role: bestRole,
      status,
      matricula,
      cpf,
      phone,
      email,
      accessPin,
      accessPassword,
      isBlocked,
      biometryRegistered,
      justifiedReason,
      arrivalTime,
      photoUrl: firstRegistered.photoUrl || defaultMatch?.photoUrl || getCouncillorPhotoUrl({ id: bestId, fullName, parliamentaryName })
    };

    unifiedList.push(merged);
  }

  // Se faltar algum vereador oficial de Itapuranga na lista, completa com o cadastro oficial
  for (const def of DEFAULT_COUNCILLORS) {
    const defKey = getCouncillorIdentityKey(def);
    const exists = unifiedList.some(u => getCouncillorIdentityKey(u) === defKey);
    if (!exists) {
      unifiedList.push({ ...def });
    }
  }

  // Ordenação oficial da Câmara: Mesa Diretora primeiro (Presidente, Vice, 1º Sec, 2º Sec) depois vereadores por ID (c1..c11)
  unifiedList.sort((a, b) => {
    const pA = ROLE_PRIORITY[a.role] || 0;
    const pB = ROLE_PRIORITY[b.role] || 0;
    if (pA !== pB) return pB - pA;

    const numA = parseInt(a.id.replace(/\D/g, ''), 10) || 999;
    const numB = parseInt(b.id.replace(/\D/g, ''), 10) || 999;
    if (numA !== numB) return numA - numB;

    return a.parliamentaryName.localeCompare(b.parliamentaryName);
  });

  return unifiedList;
}

/**
 * Mapeia IDs antigos ou duplicados para o ID canônico unificado correspondente.
 */
export function buildCouncillorIdMap(rawList: Councillor[], unifiedList: Councillor[]): Record<string, string> {
  const map: Record<string, string> = {};
  for (const raw of rawList) {
    const rawKey = getCouncillorIdentityKey(raw);
    const matched = unifiedList.find(u => getCouncillorIdentityKey(u) === rawKey);
    if (matched) {
      map[raw.id] = matched.id;
    } else {
      map[raw.id] = raw.id;
    }
  }
  return map;
}

