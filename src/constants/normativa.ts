// Normativa de velocidad para vehículos con remolque en España (DGT).
// Turismo con remolque: 90 km/h en autopista y autovía, 80 km/h en
// carretera convencional. En ciudad manda el límite de la calle.
// Revísalo antes de publicar la app: las normas pueden cambiar.

export type TipoVia = 'autopista' | 'convencional' | 'urbana';

export const LIMITES_REMOLQUE: Record<TipoVia, number> = {
  autopista: 90,
  convencional: 80,
  urbana: 50,
};

export const NOMBRE_VIA: Record<TipoVia, string> = {
  autopista: 'Autovía',
  convencional: 'Convencional',
  urbana: 'Ciudad',
};

/**
 * Límite que debe respetar el conductor: el más bajo entre el genérico
 * para remolques en ese tipo de vía y el de la señal (si se conoce).
 */
export function limiteEfectivo(tipoVia: TipoVia, limiteSenal?: number): number {
  const generico = LIMITES_REMOLQUE[tipoVia];
  return limiteSenal ? Math.min(generico, limiteSenal) : generico;
}

/**
 * Carnet orientativo según la masa del conjunto. Solo es una pista para el
 * usuario: el carnet real depende también de la MMA de cada vehículo.
 */
export function carnetOrientativo(pesoTotalKg: number): string {
  if (!pesoTotalKg) return 'Indica el peso para ver el carnet orientativo';
  if (pesoTotalKg <= 3500) return 'Carnet B (conjunto de hasta 3.500 kg)';
  if (pesoTotalKg <= 4250) return 'Carnet B con código 96, o B+E';
  if (pesoTotalKg <= 7000) return 'Carnet B+E';
  return 'Revisa tu carnet: puede requerir C1E o superior';
}
