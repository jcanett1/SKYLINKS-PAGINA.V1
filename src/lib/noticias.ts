// NOTICIAS TECNOLÓGICAS — Skylinks v1.1 (con imágenes)
// v1.1: cada noticia lleva imagen_url (ilustrativa, verificada con HEAD 200 el 1 dic 2026).
// Si una noticia no tiene imagen, la tarjeta muestra el degradado con su icono.
// Fuente de datos: Supabase (tabla noticias_tecnologicas) con respaldo local.
// Si Supabase no responde o la tabla aún no existe, la página usa NOTICIAS_SEMILLA.
// Así la sección funciona desde el primer build en Bolt, sin esperar el SQL.
// Publicar una noticia aprobada = 1 INSERT en Supabase, sin republicar la web.

import { supabase, isSupabaseConfigured } from './supabase';

export type CategoriaNoticia =
  | 'Inteligencia Artificial'
  | 'Software'
  | 'Informática'
  | 'Ciberseguridad';

export const CATEGORIAS: Array<'Todos' | CategoriaNoticia> = [
  'Todos',
  'Inteligencia Artificial',
  'Software',
  'Informática',
  'Ciberseguridad',
];

export interface Noticia {
  id: string;
  slug: string;
  titulo: string;
  resumen: string;
  contenido: string;
  categoria: CategoriaNoticia;
  fuente_nombre: string;
  fuente_url: string;
  fecha_publicacion: string; // YYYY-MM-DD
  urgente: boolean;
  publicado: boolean;
  imagen_url?: string | null;
}

// Semilla = las 5 noticias del 1 dic 2026, ya verificadas con su fuente.
// Cuando la tabla de Supabase tenga filas publicadas, esas mandan y la semilla
// solo queda como respaldo. No inventar noticias: cada fila lleva su fuente_url.
export const NOTICIAS_SEMILLA: Noticia[] = [
  {
    id: 'anthropic-pausa-modelo-2026-12-01',
    slug: 'anthropic-pausa-modelo-2026-12-01',
    titulo: 'Anthropic frena su próximo modelo de IA: lo retrasa al menos 6 semanas',
    resumen:
      'Anthropic movió el preentrenamiento de su próximo modelo frontera de noviembre a enero para reforzar la seguridad y la alineación. Es la primera vez que un laboratorio grande se frena a sí mismo en público y pide reglas.',
    contenido:
      'Dario Amodei, director de Anthropic, anunció que el preentrenamiento del siguiente modelo frontera se mueve de noviembre a enero, al menos seis semanas de retraso. El motivo, según la empresa, es reforzar la seguridad de los pesos del modelo y mejorar la alineación, es decir, que la IA se comporte como se pretende.\n\nMás de 100 personas técnicas se movieron a equipos de alineación, seguridad, monitoreo y salvaguardas. Amodei acompañó la pausa con una propuesta: leyes que impidan entrenar o desplegar modelos que superen ciertos umbrales sin avances equivalentes en seguridad, con pruebas obligatorias.\n\nPara tu negocio, lo práctico no cambia hoy: los modelos Claude que ya están a la venta siguen igual. Lo que cambia es la señal: la carrera por sacar el modelo más grande se está topando con sus propios límites de seguridad.',
    categoria: 'Inteligencia Artificial',
    fuente_nombre: 'IA para Hoy / The Neuron',
    fuente_url: 'https://iaparahoy.com/hoy',
    fecha_publicacion: '2026-12-01',
    urgente: true,
    publicado: true,
    imagen_url: 'https://cfadc.org/wp-content/uploads/2021/04/Artificial-Intelligence.png',
  },
  {
    id: 'aws-quick-ofimatica-ia-2026-12-01',
    slug: 'aws-quick-ofimatica-ia-2026-12-01',
    titulo: 'Amazon entra a la ofimática con IA: Quick Docs, Sheets y Slides con agentes dentro del archivo',
    resumen:
      'AWS presentó en re:Invent 2026 su plataforma Quick: agentes de IA que editan documentos, hojas de cálculo y presentaciones desde dentro del archivo, con su propio cursor. Quick Docs entra en vista previa en diciembre; Sheets y Slides, en enero de 2027.',
    contenido:
      'Amazon Web Services anunció Quick, su entrada a la ofimática con inteligencia artificial. No es otro chatbot al lado del documento: los agentes trabajan dentro del archivo, hacen ediciones, actualizan información y dejan comentarios, como un colaborador más.\n\nQuick Docs entra en vista previa en diciembre de 2026. Quick Sheets y Quick Slides llegan en enero de 2027. La idea de AWS es llevar la IA a donde ya trabajan las empresas, sin cambiar de aplicación.\n\nPara las PyMEs es la noticia más práctica del día: si tu equipo vive en documentos y hojas de cálculo, esto puede ahorrar horas de trabajo repetitivo. Habrá que ver precio y disponibilidad en México antes de migrar nada.',
    categoria: 'Software',
    fuente_nombre: 'The Code W / AWS re:Invent 2026',
    fuente_url: 'https://www.thecodew.com/2026/12/cloud-computing-watch-december1.html',
    fecha_publicacion: '2026-12-01',
    urgente: false,
    publicado: true,
    imagen_url: 'https://d2csxpduxe849s.cloudfront.net/media/469BA343-4BDA-4DA8-82EFE0F61A0F858A/F2B14AF3-9ED6-4F06-BE8B3E11F1D29811/webimage-4CD2CC30-5199-4826-9579B856400789C7.jpg',
  },
  {
    id: 'nvidia-gtc-2026-12-01',
    slug: 'nvidia-gtc-2026-12-01',
    titulo: 'NVIDIA lleva su IA a la energía, la robótica, la salud y la computación cuántica',
    resumen:
      'En su evento GTC en Washington, NVIDIA anunció despliegues de su plataforma de IA para administrar redes eléctricas, robots industriales y médicos, y para investigar la fusión nuclear.',
    contenido:
      'NVIDIA anunció en su evento GTC, el 1 de diciembre de 2026, una serie de implementaciones de sus plataformas de IA en energía, robótica, salud y computación cuántica.\n\nEntre ellas, la plataforma DSX AI Factory, que ya se prueba con empresas eléctricas como Constellation Energy y ENGIE para ajustar el consumo de los centros de datos de IA según la red eléctrica, y cuPlasma, una biblioteca de software para simular las condiciones de la fusión nuclear.\n\nTambién se amplía su tecnología AI-RAN para conectar robots móviles en fábricas, y una colaboración con ARPA-H, la agencia de salud de Estados Unidos, para desarrollar robots médicos autónomos.',
    categoria: 'Inteligencia Artificial',
    fuente_nombre: 'ADVFN / NVIDIA GTC',
    fuente_url:
      'https://mx.advfn.com/noticias-de-mercado/article/10588/nvidia-amplia-la-implementacion-de-sus-plataformas-de-ia-en-energia-robotica-salud-y-computacion-cuantica',
    fecha_publicacion: '2026-12-01',
    urgente: false,
    publicado: true,
    imagen_url: 'https://www.cudocompute.com/wp-content/uploads/2026/04/nvidia-gpus-1.jpg',
  },
  {
    id: 'claude-ataque-cuantico-teorico-2026-12-01',
    slug: 'claude-ataque-cuantico-teorico-2026-12-01',
    titulo: 'La IA de Anthropic encontró un ataque cuántico teórico: no, no rompió el cifrado de Internet',
    resumen:
      'Un modelo de Claude encontró un algoritmo cuántico teórico contra ML-KEM y ML-DSA, los estándares de cifrado poscuántico. Anthropic y los criptógrafos que lo revisaron aclaran lo importante: no afecta a las claves ni a los sistemas que usas hoy.',
    contenido:
      'Anthropic publicó el 30 de noviembre cuatro artículos sobre criptografía de retículas. Un modelo interno de Claude encontró un algoritmo cuántico teórico capaz de atacar los fundamentos matemáticos de ML-KEM y ML-DSA, los dos estándares de cifrado poscuántico elegidos por el NIST.\n\nLa aclaración es lo más importante de la noticia: el ataque solo sería viable con claves muchísimo más grandes que las que usa cualquier sistema real. Para las claves de hoy, el método sigue siendo mucho más lento que los ataques clásicos ya conocidos. El grupo de criptógrafos CIRG, que revisó el trabajo, dice que el cómputo necesario sería astronómico.\n\nEn resumen: es un avance académico relevante, no una llave maestra. Tus contraseñas, tu banco y tus mensajes siguen protegidos igual que ayer. Lo que sí deja es una lección: la IA ya está ayudando a encontrar fallas en la criptografía del futuro.',
    categoria: 'Ciberseguridad',
    fuente_nombre: 'RedesZone',
    fuente_url:
      'https://www.redeszone.net/noticias/seguridad/algoritmo-cuantico-claude-ml-kem-ml-dsa/',
    fecha_publicacion: '2026-12-01',
    urgente: false,
    publicado: true,
    imagen_url: 'https://passwordgens.online/blog/post-quantum-cryptography.png',
  },
  {
    id: 'ciberataques-mexico-30-porciento-2026-12-01',
    slug: 'ciberataques-mexico-30-porciento-2026-12-01',
    titulo: 'Ciberataques en México crecieron hasta 30% en 2026; ahora los atacantes también usan agentes de IA',
    resumen:
      'El Consejo de Seguridad de la Información estima que los ciberataques en México subieron hasta 30% frente a 2025. Las financieras, el sector salud y el sector público son los blancos principales. En Estados Unidos, la CISA ya reportó ataques con agentes de IA que planean y ejecutan pasos por su cuenta.',
    contenido:
      'David Taboada, presidente del Consejo de Seguridad de la Información y Ciberseguridad (ConsejoSI), estima que los ciberataques en México crecieron hasta 30% en 2026 frente a 2025, con las financieras no bancarias, el sector salud y el sector público como blancos principales.\n\nEl contexto global explica la tendencia: la CISA, la agencia de ciberseguridad de Estados Unidos, reportó incidentes con marcos ofensivos agénticos, sistemas de IA que planean y ejecutan pasos de un ataque por su cuenta, contra agencias federales y de infraestructura crítica. Nombró herramientas como ARTEX, Cairn, PentAGI, HexStrike y Cyber Strike AI.\n\nLa frase clave del aviso es que estas herramientas no cambian las tácticas ni las vulnerabilidades: cambian la velocidad y la escala. Para un negocio en Guaymas o San Carlos, eso se traduce en lo de siempre, pero más urgente: contraseñas únicas, doble factor activado y no abrir enlaces de supuestos bancos o paqueterías.',
    categoria: 'Ciberseguridad',
    fuente_nombre: 'El Pulso Digital / ConsejoSI',
    fuente_url:
      'https://doctorqubitpodcast.medium.com/%EF%B8%8F-el-pulso-digital-martes-1-de-diciembre-de-2026-76b78a4355ba',
    fecha_publicacion: '2026-12-01',
    urgente: true,
    publicado: true,
    imagen_url: 'https://hacknjill.com/wp-content/uploads/2024/06/cybersecurity_threats_and_solutions.jpg',
  },
];

export function formatearFecha(fecha: string): string {
  const d = new Date(fecha + 'T12:00:00');
  return d.toLocaleDateString('es-MX', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

export async function obtenerNoticias(): Promise<Noticia[]> {
  if (isSupabaseConfigured && supabase) {
    try {
      const { data, error } = await supabase
        .from('noticias_tecnologicas')
        .select('*')
        .eq('publicado', true)
        .order('urgente', { ascending: false })
        .order('fecha_publicacion', { ascending: false });
      if (!error && data && data.length > 0) {
        return data as Noticia[];
      }
    } catch (e) {
      console.warn('Noticias: Supabase no respondió, uso semilla local.', e);
    }
  }
  return [...NOTICIAS_SEMILLA].sort((a, b) => {
    if (a.urgente !== b.urgente) return a.urgente ? -1 : 1;
    return b.fecha_publicacion.localeCompare(a.fecha_publicacion);
  });
}

export async function obtenerNoticiaPorSlug(slug: string): Promise<Noticia | null> {
  const todas = await obtenerNoticias();
  return todas.find((n) => n.slug === slug) ?? null;
}
