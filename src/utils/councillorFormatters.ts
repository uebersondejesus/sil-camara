import { Councillor } from '../types';

/**
 * Checks if a councillor is female based on role, parliamentary name or common name
 */
export function isFemaleCouncillor(councillorOrName: string | Partial<Councillor>): boolean {
  if (!councillorOrName) return false;
  const str = typeof councillorOrName === 'string' 
    ? councillorOrName.toLowerCase() 
    : `${councillorOrName.fullName || ''} ${councillorOrName.parliamentaryName || ''} ${councillorOrName.role || ''}`.toLowerCase();

  return (
    str.includes('vereadora') ||
    str.includes('verª') ||
    str.includes('vera.') ||
    str.includes('gabriella') ||
    str.includes('kelcy') ||
    str.includes('juliana') ||
    str.includes('cida') ||
    str.includes('lucinha') ||
    str.includes('iris') ||
    str.includes('maria') ||
    str.includes('lucilene') ||
    str.includes('ana') ||
    str.includes('secretária') ||
    str.includes('presidenta')
  );
}

/**
 * Abbreviates "Vereador" -> "Ver." and "Vereadora" -> "Verª." in parliamentary names or text strings
 * Examples:
 * "Vereador Rezende" -> "Ver. Rezende"
 * "Vereadora Gabriella Pessoa" -> "Verª. Gabriella Pessoa"
 * "Vereador Antônio Avelino" -> "Ver. Antônio Avelino"
 * "Vereadora Kelcy Jany" -> "Verª. Kelcy Jany"
 * "Vereadora Juliana Moreira" -> "Verª. Juliana Moreira"
 */
export function formatAbbreviatedName(name: string, isFemale?: boolean): string {
  if (!name) return '';
  const trimmed = name.trim();
  
  if (/^vereadora\b/i.test(trimmed)) {
    return trimmed.replace(/^vereadora\s+/i, 'Verª. ');
  }
  if (/^vereador\b/i.test(trimmed)) {
    return trimmed.replace(/^vereador\s+/i, 'Ver. ');
  }
  if (/^verª\.?\s*/i.test(trimmed)) {
    return trimmed.replace(/^verª\.?\s*/i, 'Verª. ');
  }
  if (/^ver\.?\s*/i.test(trimmed)) {
    return trimmed.replace(/^ver\.?\s*/i, 'Ver. ');
  }
  
  // Se não possuir prefixo explícito, adiciona Verª. se mulher ou Ver. se homem
  const female = isFemale !== undefined ? isFemale : isFemaleCouncillor(trimmed);
  return `${female ? 'Verª.' : 'Ver.'} ${trimmed}`;
}

/**
 * Returns abbreviated prefix: "Verª." if female, otherwise "Ver."
 */
export function getCouncillorPrefix(councillorOrName: string | Partial<Councillor>): 'Verª.' | 'Ver.' {
  return isFemaleCouncillor(councillorOrName) ? 'Verª.' : 'Ver.';
}

/**
 * Ensures name starts with abbreviated prefix "Ver." or "Verª."
 */
export function formatDisplayNameWithPrefix(councillor: Partial<Councillor>): string {
  const baseName = councillor.parliamentaryName || councillor.fullName || '';
  const cleanName = baseName.replace(/^(Vereador|Vereadora|Ver\.|Verª\.)\s*/i, '').trim();
  const prefix = getCouncillorPrefix(councillor);
  return `${prefix} ${cleanName}`;
}

/**
 * Abbreviates councillor role for badges and tables:
 * "Vereador" -> "Ver."
 * "Vereadora" -> "Verª."
 * "Presidente" -> "Pres."
 * "Vice-Presidente" -> "Vice-Pres."
 * "1º Secretário" -> "1º Sec."
 * "2º Secretário" -> "2º Sec."
 */
export function formatAbbreviatedRole(role: string, councillorOrName?: string | Partial<Councillor>): string {
  if (!role) return getCouncillorPrefix(councillorOrName || '');
  const r = role.trim();
  const isFemale = isFemaleCouncillor(councillorOrName || r);

  if (r.toLowerCase() === 'vereadora') return 'Verª.';
  if (r.toLowerCase() === 'vereador') return isFemale ? 'Verª.' : 'Ver.';
  if (r.toLowerCase() === 'presidente') return isFemale ? 'Presª.' : 'Pres.';
  if (r.toLowerCase() === 'vice-presidente' || r.toLowerCase() === 'vice presidente') return isFemale ? 'Vice-Presª.' : 'Vice-Pres.';
  if (r.toLowerCase().includes('1º secretár') || r.toLowerCase().includes('1ª secretár')) return isFemale ? '1ª Secª.' : '1º Sec.';
  if (r.toLowerCase().includes('2º secretár') || r.toLowerCase().includes('2ª secretár')) return isFemale ? '2ª Secª.' : '2º Sec.';
  
  return r;
}
