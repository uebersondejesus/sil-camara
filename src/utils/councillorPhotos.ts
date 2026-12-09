import { Councillor } from '../types';

/**
 * Mapeamento local das fotos oficiais dos 11 vereadores da Câmara Municipal de Itapuranga (GO).
 * As imagens estão armazenadas localmente no diretório /public/councillors/ sem qualquer link externo.
 */
export const ITAPURANGA_COUNCILLOR_PHOTOS: Record<string, string> = {
  // Por ID
  c1: '/councillors/divino_rezende.jpg',
  c2: '/councillors/gabriella_pessoa.jpg',
  c3: '/councillors/antonio_avelino.png',
  c4: '/councillors/ricardo_cibele.jpg',
  c5: '/councillors/caio_andrade.jpg',
  c6: '/councillors/carlos_badeco.jpeg',
  c7: '/councillors/cesar_correia.jpg',
  c8: '/councillors/rafael_torinha.jpg',
  c9: '/councillors/kelcy_jany.jpg',
  c10: '/councillors/airton_pires.jpg',
  c11: '/councillors/juliana_moreira.jpeg',
};

function normalizeStr(str: string): string {
  return str
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
}

/**
 * Retorna o caminho relativo da foto local do vereador baixada para o sistema (/councillors/...).
 */
export function getCouncillorPhotoUrl(c?: Partial<Councillor> | string | null): string {
  if (!c) return '/councillors/antonio_avelino.png';

  if (typeof c === 'string') {
    const raw = normalizeStr(c);
    if (raw.includes('rezende') || raw.includes('divino')) return '/councillors/divino_rezende.jpg';
    if (raw.includes('gabriella') || raw.includes('pessoa')) return '/councillors/gabriella_pessoa.jpg';
    if (raw.includes('avelino') || raw.includes('antonio')) return '/councillors/antonio_avelino.png';
    if (raw.includes('cibele') || raw.includes('ricardo')) return '/councillors/ricardo_cibele.jpg';
    if (raw.includes('caio') || raw.includes('andrade')) return '/councillors/caio_andrade.jpg';
    if (raw.includes('badeco') || raw.includes('borges')) return '/councillors/carlos_badeco.jpeg';
    if (raw.includes('cesar') || raw.includes('cesinha') || raw.includes('correia')) return '/councillors/cesar_correia.jpg';
    if (raw.includes('torinha') || raw.includes('rafael')) return '/councillors/rafael_torinha.jpg';
    if (raw.includes('kelcy') || raw.includes('jany')) return '/councillors/kelcy_jany.jpg';
    if (raw.includes('airton') || raw.includes('saude') || raw.includes('pires')) return '/councillors/airton_pires.jpg';
    if (raw.includes('juliana') || raw.includes('moreira')) return '/councillors/juliana_moreira.jpeg';
    return '';
  }

  // Se já tiver uma photoUrl local definida
  if (c.photoUrl && c.photoUrl.startsWith('/councillors/')) {
    return c.photoUrl;
  }

  // Busca direta por ID
  if (c.id && ITAPURANGA_COUNCILLOR_PHOTOS[c.id]) {
    return ITAPURANGA_COUNCILLOR_PHOTOS[c.id];
  }

  // Busca por nome civil ou parlamentar
  const fullName = normalizeStr(c.fullName || '');
  const parlName = normalizeStr(c.parliamentaryName || '');
  const combined = `${fullName} ${parlName}`;

  if (combined.includes('rezende') || combined.includes('divino')) return '/councillors/divino_rezende.jpg';
  if (combined.includes('gabriella') || combined.includes('pessoa')) return '/councillors/gabriella_pessoa.jpg';
  if (combined.includes('avelino') || combined.includes('antonio')) return '/councillors/antonio_avelino.png';
  if (combined.includes('cibele') || combined.includes('ricardo')) return '/councillors/ricardo_cibele.jpg';
  if (combined.includes('caio') || combined.includes('andrade')) return '/councillors/caio_andrade.jpg';
  if (combined.includes('badeco') || combined.includes('borges')) return '/councillors/carlos_badeco.jpeg';
  if (combined.includes('cesar') || combined.includes('cesinha') || combined.includes('correia')) return '/councillors/cesar_correia.jpg';
  if (combined.includes('torinha') || combined.includes('rafael')) return '/councillors/rafael_torinha.jpg';
  if (combined.includes('kelcy') || combined.includes('jany')) return '/councillors/kelcy_jany.jpg';
  if (combined.includes('airton') || combined.includes('saude') || combined.includes('pires')) return '/councillors/airton_pires.jpg';
  if (combined.includes('juliana') || combined.includes('moreira')) return '/councillors/juliana_moreira.jpeg';

  return '';
}
