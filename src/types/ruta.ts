// Tipos de la ruta calculada

import { TipoVia } from '../constants/normativa';

export interface Coordenada {
  latitude: number;
  longitude: number;
}

/** Un tramo de la ruta, entre dos índices de `puntos` (ambos incluidos) */
export interface Tramo {
  inicio: number;
  fin: number;
  tipoVia: TipoVia;
  /** Límite de la señal en ese tramo, si TomTom lo conoce */
  limiteSenal?: number;
}

export interface ParadaDescanso {
  coordenada: Coordenada;
  /** Minutos de viaje aproximados hasta esta parada */
  minutos: number;
}

export interface Ruta {
  origenNombre: string;
  destinoNombre: string;
  puntos: Coordenada[];
  tramos: Tramo[];
  distanciaMetros: number;
  duracionSegundos: number;
  paradas: ParadaDescanso[];
}
