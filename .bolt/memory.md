# Project memory

## Product intent & audience

- Aplicación web tipo sitio institucional/producto en español, con navegación por secciones y rutas dedicadas.
- Incluye un chatbot integrado como funcionalidad existente (no debe modificarse salvo solicitud explícita).
- Audiencia: usuarios hispanohablantes; contenido editorial/tecnológico (sección "Noticias Tecnológicas").

## Brand personality & voice

- Tono informativo y profesional en español.
- Etiquetas de navegación cortas y claras (ej. "Noticias" para la sección Noticias Tecnológicas).

## Visual design & UX direction

- Stack UI: React + TypeScript (Vite), Tailwind CSS, lucide-react para íconos.
- Navbar con arreglo `links` cuyos items tienen forma `{ to, icon, label }`; los íconos se pasan como elementos JSX (ej. `<Newspaper className="w-4 h-4" />`).
- Íconos de navegación a tamaño `w-4 h-4`.
- Rutas con slugs en español kebab-case (ej. `/noticias-tecnologicas`, `/noticias-tecnologicas/:slug`).
- Preferencia por fotos de Unsplash via URL (sin descargar) y logos con lucide-react.

## Decisions, constraints & rationale

- Router definido en `src/main.tsx` (no en App.tsx).
- Restricción recurrente del usuario: cambios quirúrgicos, "no tocar nada más"; no modificar `index.html` ni el chatbot salvo pedido expreso.
- Resultados de compilación verificados tras cambios (build pasa sin errores).
- No instalar paquetes adicionales para UI/íconos salvo necesidad justificada.

## Open questions & assumptions

- Se asume que `NoticiasTecnologicas` y `NoticiaDetalle` ya existen como componentes al importarlos.
- Estructura detallada de páginas y estilos globales aún no inspeccionada; ampliar cuando se edite diseño.