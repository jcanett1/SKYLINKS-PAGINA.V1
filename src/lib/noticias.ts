// NOTICIAS TECNOLÓGICAS — Skylinks v1.3 (automático por JSON en GitHub)
// v1.3: la fuente viva es public/noticias.json en el repo SKYLINKS-PAGINA.V1.
// El cron diario actualiza ese JSON en GitHub y la página lo lee al cargar,
// sin republicar en Bolt y sin tocar Supabase. Supabase y la semilla quedan
// como respaldo y se fusionan sin duplicar por slug.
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
  {
    id: 'gemini-4-precio-doble-2026-12-01',
    slug: 'gemini-4-precio-doble-2026-12-01',
    titulo: 'Google duplica hoy el precio de Gemini 4: de $2/$10 a $4/$20 por millón de tokens',
    resumen:
      'Desde hoy, 1 de diciembre, Gemini 4 Carbon y Argon cuestan $4 por millón de tokens de entrada y $20 de salida en la API de Google, el doble de la tarifa promocional de lanzamiento. La app de Gemini no cambia, solo la API para desarrolladores.',
    contenido:
      'Google terminó la tarifa promocional de lanzamiento de Gemini 4. Hasta el 30 de noviembre, Carbon y Argon costaban $2 por millón de tokens de entrada y $10 de salida. Desde el 1 de diciembre, ambas cifras se duplican: $4 y $20. La entrada en caché también se duplica, de $0.10 a $0.20 por millón.\n\nCarbon se lanzó el 10 de noviembre y Argon el 13 de octubre. Son los modelos de razonamiento de Google DeepMind, y con el cambio quedan al mismo precio que Claude Opus 5.5 por token.\n\nSi tu negocio usa la API de Gemini para un chatbot o una automatización, revisa hoy tu gasto de noviembre, activa la caché de entrada y pon un límite de gasto. El cambio no afecta a los usuarios de la app de Gemini (AI Plus, Pro y Ultra son productos aparte).',
    categoria: 'Inteligencia Artificial',
    fuente_nombre: 'Pasquale Pillitteri / Gemini API',
    fuente_url:
      'https://pasqualepillitteri.it/es/news/31909/gemini-4-carbon-llega-precio-doble-30-noviembre',
    fecha_publicacion: '2026-12-01',
    urgente: false,
    publicado: true,
    imagen_url: 'https://lalluram.com/wp-content/uploads/2024/04/image-2024-04-05T203231.066-1024x576.jpg',
  },
  {
    id: 'apple-openai-481-secretos-2026-12-01',
    slug: 'apple-openai-481-secretos-2026-12-01',
    titulo: 'Apple acusa a OpenAI de robar 481 secretos comerciales para su hardware de IA',
    resumen:
      'Apple amplió su demanda contra OpenAI el 30 de noviembre: pasó de 104 a 481 secretos comerciales presuntamente sustraídos para acelerar su hardware de IA. OpenAI contrademandó el 27 de noviembre. El juicio está fijado para julio de 2027.',
    contenido:
      'Apple amplió su demanda judicial contra OpenAI tras identificar 481 secretos comerciales presuntamente robados para el desarrollo de hardware, según una presentación del 30 de noviembre ante un tribunal federal en San José, California.\n\nEl eje es Tang Yew Tan, quien trabajó 24 años en Apple como vicepresidente de Diseño de Producto para el iPhone y el Apple Watch, y ahora dirige el hardware de OpenAI. Apple sostiene que Tan clonó su MacBook de trabajo a una personal antes de renunciar en febrero de 2024, con decenas de miles de archivos confidenciales.\n\nOpenAI rechazó las acusaciones y presentó una contrademanda el 27 de noviembre, acusando a Apple de fomentar la mezcla de cuentas personales y laborales para atrapar a empleados que se van. Ambas son alegaciones en documentos judiciales, no hechos establecidos por el tribunal.',
    categoria: 'Inteligencia Artificial',
    fuente_nombre: 'Infobae / Bloomberg',
    fuente_url:
      'https://www.infobae.com/estados-unidos/2026/12/01/apple-acuso-a-openai-de-robar-481-secretos-comerciales-para-crear-sus-propios-dispositivos/',
    fecha_publicacion: '2026-12-01',
    urgente: false,
    publicado: true,
    imagen_url: 'https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?w=1200&q=80',
  },
  {
    id: 'mistral-devstral-codigo-abierto-2026-12-01',
    slug: 'mistral-devstral-codigo-abierto-2026-12-01',
    titulo: 'Mistral lanza Devstral, su modelo de código abierto para programar que supera a GPT-4.1 Mini',
    resumen:
      'Mistral lanzó Devstral, un modelo de código abierto enfocado en programar, que actúa como agente de desarrollo y, según la empresa, supera a GPT-4.1 Mini en tareas de código.',
    contenido:
      'Mistral presentó Devstral, un modelo nuevo de inteligencia artificial enfocado en código. Es un agente de programación de código abierto: puede hacer tareas de desarrollo de software, no solo completar líneas.\n\nSegún Mistral, Devstral supera a GPT-4.1 Mini en sus pruebas de código. Al ser abierto, un equipo puede usarlo en su propia infraestructura, sin depender solo de la API de un laboratorio grande.\n\nPara las empresas que desarrollan software, es una opción a revisar si buscan bajar costos o tener más control sobre dónde corre su código. Habrá que probarlo en proyectos reales antes de cambiar de herramienta.',
    categoria: 'Software',
    fuente_nombre: 'Gadgets 360',
    fuente_url:
      'https://turbo.gadgets360.com/en/ai/mistral-devstral-agentic-coding-ai-model-open-source-released-features-outperforms-openai-gpt-4-1-mini-8478674?utm_source=website&utm_medium=content&utm_campaign=gadgets360turbo',
    fecha_publicacion: '2026-12-01',
    urgente: false,
    publicado: true,
    imagen_url: 'https://www.talentcrowd.com/hubfs/a-programmer-developer-making-new-code-script-wor-2022-11-16-18-42-12-utc-1.jpg',
  },
  {
    id: 'cursor-grok-build-2026-12-01',
    slug: 'cursor-grok-build-2026-12-01',
    titulo: 'Cursor ahora es Grok Build: el editor de código de IA cambia de nombre y de dueño',
    resumen:
      'Cursor anunció que sus productos de código se unen bajo la marca Grok Build, de xAI / SpaceX. La app de escritorio renombrada promete más velocidad y nuevas funciones de desarrollo asistido por IA.',
    contenido:
      'Cursor, el editor de código con IA, anunció que sus productos de programación se reúnen bajo la marca Grok Build. La aplicación de escritorio renombrada promete mejoras de rendimiento y nuevas funciones de desarrollo asistido por IA.\n\nEl cambio llega con SpaceX detrás: la empresa compró la startup en agosto para consolidar sus herramientas de programación con IA bajo una sola marca.\n\nSi tu equipo usa Cursor, revisa el nombre en tus cuentas y confirma el precio antes de renovar un plan anual, porque el cambio de marca puede venir con cambios de plan.',
    categoria: 'Software',
    fuente_nombre: 'The Neuron',
    fuente_url: 'https://www.theneuron.ai/digest/everything-that-happened-in-ai-today-december-1-2026/',
    fecha_publicacion: '2026-12-01',
    urgente: false,
    publicado: true,
    imagen_url: 'https://gogonfts.com/wp-content/uploads/2021/10/coding-in-dark-RLAZ3VR.jpg',
  },
  {
    id: 'wp-rocket-rce-urgente-2026-12-01',
    slug: 'wp-rocket-rce-urgente-2026-12-01',
    titulo: 'Alerta urgente: WP Rocket tiene un fallo crítico ya en ataque, actualiza a la 3.24.2',
    resumen:
      'El plugin WP Rocket para WordPress tiene un fallo crítico de ejecución remota de código (CVE-2026-125812, CVSS 9.8) que ya se está explotando desde el 25 de noviembre. Afecta a versiones anteriores a la 3.24.2 y a más de 5.5 millones de sitios.',
    contenido:
      'WP Rocket, un plugin de caché muy usado en WordPress, tiene un fallo crítico que ya se está atacando. Según Patchstack, permite a alguien sin cuenta ejecutar código en el servidor de la web. Es el CVE-2026-125812, con puntuación CVSS de 9.8 sobre 10.\n\nAfecta a las versiones anteriores a la 3.24.2 que tengan activada la carga diferida de imágenes de fondo en CSS o el alojamiento local de las fuentes de Google. La versión corregida es la 3.24.2, del 19 de noviembre, y la más reciente es la 3.24.3.\n\nSi tu web usa WP Rocket, actualiza hoy a la última versión y busca archivos PHP sospechosos como wp-media-*.php en wp-content/uploads y wp-content/cache. Actualizar frena los ataques nuevos, pero no borra los archivos que un atacante ya haya dejado.',
    categoria: 'Ciberseguridad',
    fuente_nombre: 'DEV Community / BleepingComputer',
    fuente_url:
      'https://dev.to/marbelvega/threat-intel-fallo-rce-en-wp-rocket-easydns-vulnerado-y-riesgos-en-ics-2mc0',
    fecha_publicacion: '2026-12-01',
    urgente: true,
    publicado: true,
    imagen_url: 'https://celestiq.com/wp-content/uploads/2026/02/9-Techniques-to-Secure-Your-WordPress-Website-featured-image.jpg',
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

export const NOTICIAS_JSON_URL =
  'https://raw.githubusercontent.com/jcanett1/SKYLINKS-PAGINA.V1/main/public/noticias.json';

async function obtenerNoticiasJson(): Promise<Noticia[]> {
  try {
    const res = await fetch(NOTICIAS_JSON_URL, { cache: 'no-store' });
    if (!res.ok) return [];
    const data = (await res.json()) as Noticia[];
    if (!Array.isArray(data)) return [];
    return data.filter((n) => n && n.publicado && n.slug && n.titulo);
  } catch (e) {
    console.warn('Noticias: no se pudo leer noticias.json, uso respaldo.', e);
    return [];
  }
}

export async function obtenerNoticias(): Promise<Noticia[]> {
  const porSlug = new Map<string, Noticia>();
  // 1) Semilla local (respaldo)
  for (const n of NOTICIAS_SEMILLA) porSlug.set(n.slug, n);
  // 2) JSON automático en GitHub (fuente viva del cron diario)
  for (const n of await obtenerNoticiasJson()) porSlug.set(n.slug, n);
  // 3) Supabase (publicaciones manuales de Julio) manda sobre las anteriores
  if (isSupabaseConfigured && supabase) {
    try {
      const { data, error } = await supabase
        .from('noticias_tecnologicas')
        .select('*')
        .eq('publicado', true)
        .order('urgente', { ascending: false })
        .order('fecha_publicacion', { ascending: false });
      if (!error && data) {
        for (const n of data as Noticia[]) porSlug.set(n.slug, n);
      }
    } catch (e) {
      console.warn('Noticias: Supabase no respondió, uso JSON + semilla.', e);
    }
  }
  return [...porSlug.values()].sort((a, b) => {
    if (a.urgente !== b.urgente) return a.urgente ? -1 : 1;
    return b.fecha_publicacion.localeCompare(a.fecha_publicacion);
  });
}

export async function obtenerNoticiaPorSlug(slug: string): Promise<Noticia | null> {
  const todas = await obtenerNoticias();
  return todas.find((n) => n.slug === slug) ?? null;
}
