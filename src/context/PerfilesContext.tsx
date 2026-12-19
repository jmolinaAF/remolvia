// Guarda los perfiles de remolque en el móvil y los comparte entre pantallas
import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

import { PerfilRemolque } from '../types/perfil';

const CLAVE_PERFILES = 'remolvia.perfiles.v1';
const CLAVE_ACTIVO = 'remolvia.perfilActivo.v1';

const PERFILES_INICIALES: PerfilRemolque[] = [
  {
    id: 'ejemplo-caballos',
    nombre: 'Remolque de caballos',
    tipo: 'caballos',
    largoTotal: 10.5,
    alto: 2.6,
    ancho: 2.1,
    pesoTotal: 3500,
    numAnimales: 2,
    pausaCadaMin: 120,
  },
];

interface ValorContexto {
  perfiles: PerfilRemolque[];
  perfilActivo: PerfilRemolque | undefined;
  cargando: boolean;
  guardarPerfil: (perfil: PerfilRemolque) => void;
  borrarPerfil: (id: string) => void;
  elegirActivo: (id: string) => void;
}

const PerfilesContext = createContext<ValorContexto | undefined>(undefined);

export function nuevoId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

export function PerfilesProvider({ children }: { children: React.ReactNode }) {
  const [perfiles, setPerfiles] = useState<PerfilRemolque[]>([]);
  const [activoId, setActivoId] = useState<string | undefined>();
  const [cargando, setCargando] = useState(true);

  // Cargar al abrir la app
  useEffect(() => {
    (async () => {
      try {
        const [guardados, activo] = await Promise.all([
          AsyncStorage.getItem(CLAVE_PERFILES),
          AsyncStorage.getItem(CLAVE_ACTIVO),
        ]);
        const lista: PerfilRemolque[] = guardados ? JSON.parse(guardados) : PERFILES_INICIALES;
        setPerfiles(lista);
        setActivoId(activo ?? lista[0]?.id);
      } catch {
        setPerfiles(PERFILES_INICIALES);
        setActivoId(PERFILES_INICIALES[0].id);
      } finally {
        setCargando(false);
      }
    })();
  }, []);

  // Guardar cada vez que cambian
  useEffect(() => {
    if (cargando) return;
    AsyncStorage.setItem(CLAVE_PERFILES, JSON.stringify(perfiles)).catch(() => {});
  }, [perfiles, cargando]);

  useEffect(() => {
    if (cargando || !activoId) return;
    AsyncStorage.setItem(CLAVE_ACTIVO, activoId).catch(() => {});
  }, [activoId, cargando]);

  const guardarPerfil = useCallback((perfil: PerfilRemolque) => {
    setPerfiles((lista) => {
      const existe = lista.some((p) => p.id === perfil.id);
      return existe ? lista.map((p) => (p.id === perfil.id ? perfil : p)) : [...lista, perfil];
    });
    setActivoId((actual) => actual ?? perfil.id);
  }, []);

  const borrarPerfil = useCallback(
    (id: string) => {
      const resto = perfiles.filter((p) => p.id !== id);
      setPerfiles(resto);
      if (activoId === id) setActivoId(resto[0]?.id);
    },
    [perfiles, activoId],
  );

  const elegirActivo = useCallback((id: string) => setActivoId(id), []);

  const valor = useMemo<ValorContexto>(
    () => ({
      perfiles,
      perfilActivo: perfiles.find((p) => p.id === activoId),
      cargando,
      guardarPerfil,
      borrarPerfil,
      elegirActivo,
    }),
    [perfiles, activoId, cargando, guardarPerfil, borrarPerfil, elegirActivo],
  );

  return <PerfilesContext.Provider value={valor}>{children}</PerfilesContext.Provider>;
}

export function usePerfiles(): ValorContexto {
  const ctx = useContext(PerfilesContext);
  if (!ctx) throw new Error('usePerfiles debe usarse dentro de <PerfilesProvider>');
  return ctx;
}
