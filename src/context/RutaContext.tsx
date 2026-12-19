// Guarda la ruta activa para que la vean el mapa y la pantalla de ruta
import React, { createContext, useContext, useMemo, useState } from 'react';

import { Ruta } from '../types/ruta';

interface ValorRuta {
  ruta: Ruta | null;
  setRuta: (r: Ruta | null) => void;
}

const RutaContext = createContext<ValorRuta | undefined>(undefined);

export function RutaProvider({ children }: { children: React.ReactNode }) {
  const [ruta, setRuta] = useState<Ruta | null>(null);
  const valor = useMemo(() => ({ ruta, setRuta }), [ruta]);
  return <RutaContext.Provider value={valor}>{children}</RutaContext.Provider>;
}

export function useRuta(): ValorRuta {
  const ctx = useContext(RutaContext);
  if (!ctx) throw new Error('useRuta debe usarse dentro de <RutaProvider>');
  return ctx;
}
