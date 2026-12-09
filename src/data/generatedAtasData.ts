import type { AtaDraft } from '../types';
import rawAtas from './generatedAtasData.json';

// Export all 260 official Atas generated for all sessions of Câmara Municipal de Itapuranga
// based on official session info, councillor attendance, pautas, legislative projects and YouTube live streams
export const ITAPURANGA_GENERATED_ATAS: AtaDraft[] = rawAtas as unknown as AtaDraft[];

export function getGeneratedAtaForSession(sessionId: string): AtaDraft | undefined {
  return ITAPURANGA_GENERATED_ATAS.find(
    a => a.id === `ata_${sessionId}` || a.id === sessionId
  );
}

export function getGeneratedAtaByDate(date: string): AtaDraft | undefined {
  return ITAPURANGA_GENERATED_ATAS.find(
    a => a.sessionInfo?.date === date
  );
}
