// Tipos de datos de los perfiles de remolque de Remolvía

export type TipoCarga = 'caballos' | 'caravana' | 'carga' | 'barco' | 'ganado';

export interface PerfilRemolque {
  id: string;
  nombre: string;
  tipo: TipoCarga;
  /** Largo total del conjunto (vehículo + remolque), en metros */
  largoTotal: number;
  /** Alto máximo, en metros */
  alto: number;
  /** Ancho máximo, en metros */
  ancho: number;
  /** Masa máxima del conjunto, en kg */
  pesoTotal: number;
  /** Número de animales (solo caballos y ganado) */
  numAnimales?: number;
  /** Cada cuántos minutos avisar de una parada de descanso */
  pausaCadaMin?: number;
}

export interface InfoTipo {
  id: TipoCarga;
  nombre: string;
  /** Nombre del icono de MaterialCommunityIcons */
  icono: 'horse' | 'caravan' | 'truck-trailer' | 'sail-boat' | 'cow';
  llevaAnimales: boolean;
}

export const TIPOS: InfoTipo[] = [
  { id: 'caballos', nombre: 'Caballos', icono: 'horse', llevaAnimales: true },
  { id: 'caravana', nombre: 'Caravana', icono: 'caravan', llevaAnimales: false },
  { id: 'carga', nombre: 'Carga', icono: 'truck-trailer', llevaAnimales: false },
  { id: 'barco', nombre: 'Barco', icono: 'sail-boat', llevaAnimales: false },
  { id: 'ganado', nombre: 'Ganado', icono: 'cow', llevaAnimales: true },
];

export function infoTipo(tipo: TipoCarga): InfoTipo {
  return TIPOS.find((t) => t.id === tipo) ?? TIPOS[0];
}
