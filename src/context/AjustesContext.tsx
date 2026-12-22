// Ajustes de la app, guardados en el móvil
import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

export interface Ajustes {
  /** Voz y vibración al superar el límite con remolque */
  avisoVelocidad: boolean;
  /** Leer en voz alta las instrucciones de giro */
  vozNavegacion: boolean;
  /** Avisar por voz al acercarse a una parada de descanso */
  avisoParadas: boolean;
}

const AJUSTES_INICIALES: Ajustes = {
  avisoVelocidad: true,
  vozNavegacion: true,
  avisoParadas: true,
};

const CLAVE = 'remolvia.ajustes.v1';

interface ValorAjustes {
  ajustes: Ajustes;
  cambiar: <K extends keyof Ajustes>(clave: K, valor: Ajustes[K]) => void;
}

const AjustesContext = createContext<ValorAjustes | undefined>(undefined);

export function AjustesProvider({ children }: { children: React.ReactNode }) {
  const [ajustes, setAjustes] = useState<Ajustes>(AJUSTES_INICIALES);
  const [cargado, setCargado] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(CLAVE)
      .then((t) => {
        if (t) setAjustes({ ...AJUSTES_INICIALES, ...JSON.parse(t) });
      })
      .catch(() => {})
      .finally(() => setCargado(true));
  }, []);

  useEffect(() => {
    if (cargado) AsyncStorage.setItem(CLAVE, JSON.stringify(ajustes)).catch(() => {});
  }, [ajustes, cargado]);

  const cambiar = useCallback(<K extends keyof Ajustes>(clave: K, valor: Ajustes[K]) => {
    setAjustes((a) => ({ ...a, [clave]: valor }));
  }, []);

  const valor = useMemo(() => ({ ajustes, cambiar }), [ajustes, cambiar]);
  return <AjustesContext.Provider value={valor}>{children}</AjustesContext.Provider>;
}

export function useAjustes(): ValorAjustes {
  const ctx = useContext(AjustesContext);
  if (!ctx) throw new Error('useAjustes debe usarse dentro de <AjustesProvider>');
  return ctx;
}
