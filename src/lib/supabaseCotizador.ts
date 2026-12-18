import { createClient } from '@supabase/supabase-js';

// Cliente Supabase SOLO para el login/cotizador.
//
// La página en vivo usa el proyecto principal (VITE_SUPABASE_URL), donde
// viven Syscom, Stripe, el carrito y contacts. Las tablas del cotizador
// (perfiles, clientes, cotizaciones) y el usuario admin están en el
// proyecto propio de Skylinks, así que el cotizador se conecta ahí con
// sus propias variables:
//   VITE_COTIZADOR_SUPABASE_URL
//   VITE_COTIZADOR_SUPABASE_ANON_KEY
// Si esas variables no existen, usa las del proyecto principal como
// respaldo (comportamiento anterior).
const cotizadorUrl =
  import.meta.env.VITE_COTIZADOR_SUPABASE_URL || import.meta.env.VITE_SUPABASE_URL;
const cotizadorAnonKey =
  import.meta.env.VITE_COTIZADOR_SUPABASE_ANON_KEY ||
  import.meta.env.VITE_SUPABASE_ANON_KEY;

export const isCotizadorConfigured = Boolean(cotizadorUrl && cotizadorAnonKey);

export const supabaseCotizador = isCotizadorConfigured
  ? createClient(cotizadorUrl, cotizadorAnonKey, {
      auth: {
        // Sesión separada de la del cliente principal para que ambos
        // clientes convivan en el mismo origen sin pisarse.
        storageKey: 'skylinks-cotizador-auth',
      },
    })
  : (null as unknown as ReturnType<typeof createClient>);
