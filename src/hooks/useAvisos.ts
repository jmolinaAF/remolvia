// Avisos por voz y vibración mientras conduces:
// - exceso de velocidad con remolque
// - instrucciones de giro de la ruta
// - proximidad a una parada de descanso
import * as Haptics from 'expo-haptics';
import * as Speech from 'expo-speech';
import { useEffect, useMemo, useRef } from 'react';

import { Ajustes } from '../context/AjustesContext';
import { Instruccion, Ruta } from '../types/ruta';
import { distanciaHablada } from '../utils/geo';

// Margen sobre el límite antes de avisar (los GPS varían un poco)
const MARGEN_KMH = 3;
// Segundos seguidos por encima del límite antes de avisar
const SEGUNDOS_EXCESO = 3;
// Tiempo mínimo entre dos avisos de velocidad
const PAUSA_AVISO_MS = 30000;
// A qué distancia se anuncia una parada de descanso
const AVISO_PARADA_M = 2000;

export function hablar(texto: string) {
  Speech.speak(texto, { language: 'es-ES', rate: 1.0 });
}

/** "Gire a la derecha" → "gire a la derecha" (para "En 300 metros, gire…") */
function minuscula(texto: string) {
  return texto.charAt(0).toLowerCase() + texto.slice(1);
}

interface Entrada {
  ajustes: Ajustes;
  velocidad: number | null;
  limite: number;
  ruta: Ruta | null;
  /** Índice del punto de la ruta en el que estás, o null si no vas por la ruta */
  indice: number | null;
}

export interface SiguienteInstruccion {
  instruccion: Instruccion;
  metros: number;
}

export function useAvisos({ ajustes, velocidad, limite, ruta, indice }: Entrada): SiguienteInstruccion | null {
  const excesoDesde = useRef<number | null>(null);
  const ultimoAviso = useRef(0);
  const anunciados = useRef(new Set<string>());

  // Al cambiar de ruta, olvidamos lo ya anunciado
  useEffect(() => {
    anunciados.current = new Set();
  }, [ruta]);

  // 1) Exceso de velocidad
  useEffect(() => {
    if (!ajustes.avisoVelocidad || velocidad === null) return;
    const ahora = Date.now();
    if (velocidad > limite + MARGEN_KMH) {
      if (excesoDesde.current === null) excesoDesde.current = ahora;
      const seguido = ahora - excesoDesde.current >= SEGUNDOS_EXCESO * 1000;
      if (seguido && ahora - ultimoAviso.current > PAUSA_AVISO_MS) {
        ultimoAviso.current = ahora;
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning).catch(() => {});
        hablar(`Reduce la velocidad. Límite con remolque, ${limite}.`);
      }
    } else {
      excesoDesde.current = null;
    }
  }, [velocidad, limite, ajustes.avisoVelocidad]);

  // 2) Siguiente instrucción de giro y metros hasta ella
  const siguiente = useMemo<SiguienteInstruccion | null>(() => {
    if (!ruta || indice === null) return null;
    const ins = ruta.instrucciones.find((i) => i.indice > indice);
    if (!ins) return null;
    return { instruccion: ins, metros: Math.max(0, ruta.distancias[ins.indice] - ruta.distancias[indice]) };
  }, [ruta, indice]);

  useEffect(() => {
    if (!ajustes.vozNavegacion || !siguiente) return;
    const { instruccion, metros } = siguiente;
    const clave = (fase: string) => `giro-${instruccion.indice}-${fase}`;
    // Aviso con antelación (entre 150 y 600 m) y aviso final (menos de 100 m)
    if (metros <= 100 && !anunciados.current.has(clave('ya'))) {
      anunciados.current.add(clave('ya'));
      anunciados.current.add(clave('antes'));
      hablar(instruccion.mensaje);
    } else if (metros <= 600 && metros > 150 && !anunciados.current.has(clave('antes'))) {
      anunciados.current.add(clave('antes'));
      hablar(`En ${distanciaHablada(metros)}, ${minuscula(instruccion.mensaje)}`);
    }
  }, [siguiente, ajustes.vozNavegacion]);

  // 3) Paradas de descanso cercanas
  useEffect(() => {
    if (!ajustes.avisoParadas || !ruta || indice === null) return;
    const aqui = ruta.distancias[indice];
    ruta.paradas.forEach((p, n) => {
      const falta = ruta.distancias[p.indice] - aqui;
      const clave = `parada-${n}`;
      if (falta > 0 && falta <= AVISO_PARADA_M && !anunciados.current.has(clave)) {
        anunciados.current.add(clave);
        const donde = p.area ? `: ${p.area.nombre}` : '';
        hablar(`Toca descansar. Próxima parada en ${distanciaHablada(falta)}${donde}.`);
      }
    });
  }, [ruta, indice, ajustes.avisoParadas]);

  return siguiente;
}
