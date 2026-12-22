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

/** Lugar real encontrado cerca de una parada (área de servicio, veterinario…) */
export interface LugarCercano {
  nombre: string;
  coordenada: Coordenada;
  /** Distancia en metros desde el punto de la ruta */
  distancia: number;
}

export interface ParadaDescanso {
  /** Punto aproximado de la ruta donde toca parar */
  coordenada: Coordenada;
  /** Índice de ese punto en `puntos` */
  indice: number;
  /** Minutos de viaje aproximados hasta esta parada */
  minutos: number;
  /** Área de servicio o gasolinera más cercana, si se encontró */
  area?: LugarCercano;
  /** Veterinario más cercano (solo si llevas animales), si se encontró */
  veterinario?: LugarCercano;
}

/** Instrucción de giro: "Gire a la derecha hacia la A-92" */
export interface Instruccion {
  /** Índice del punto de la ruta donde hay que hacer la maniobra */
  indice: number;
  mensaje: string;
  maniobra?: string;
}

export interface Ruta {
  origenNombre: string;
  destinoNombre: string;
  puntos: Coordenada[];
  /** Metros recorridos desde la salida hasta cada punto */
  distancias: number[];
  tramos: Tramo[];
  instrucciones: Instruccion[];
  distanciaMetros: number;
  duracionSegundos: number;
  paradas: ParadaDescanso[];
}
