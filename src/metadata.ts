import { home } from "./categories.ts";
import { site } from "./site.ts";

export type Metadata = {
  title: string;
  description: string;
  /** The path search engines should index, when another page has this content. */
  canonical?: string;
  /** Kept out of search engines and the sitemap. */
  hidden?: boolean;
};

/** What a search result says about each section. Titles stay under 60 characters. */
const copy: Record<string, { title: string; description: string }> = {
  herramientas: {
    title: "Herramientas web útiles",
    description:
      "Herramientas web para editar imágenes, publicar un sitio, organizar el tiempo y trabajar mejor, con una nota breve en español sobre cada una.",
  },
  ia: {
    title: "Herramientas de inteligencia artificial",
    description:
      "Modelos, asistentes y herramientas de inteligencia artificial para escribir, programar, diseñar e investigar, explicados en una línea.",
  },
  aprender: {
    title: "Cursos y guías para aprender en línea",
    description:
      "Cursos, guías, ensayos y charlas para aprender programación, diseño, ciencia e inteligencia artificial por tu cuenta.",
  },
  busqueda: {
    title: "Buscadores alternativos e indexadores",
    description:
      "Buscadores e indexadores para encontrar archivos, libros, video y sitios que no aparecen en los buscadores de siempre.",
  },
  desarrollo: {
    title: "Recursos de programación y desarrollo web",
    description:
      "Bibliotecas, servicios y herramientas para programar: componentes, bases de datos, terminal, pruebas y publicación de sitios web.",
  },
  biblioteca: {
    title: "Libros, cómics y revistas en línea",
    description:
      "Bibliotecas digitales y colecciones de libros, artículos académicos, cómics, manga y revistas, ordenadas por tema.",
  },
  mediateca: {
    title: "Imágenes, video y cine",
    description: "Archivos y colecciones de imágenes, video y cine en línea.",
  },
  canales: {
    title: "Canales de YouTube para aprender",
    description:
      "Canales de YouTube de matemáticas, física, programación y otras disciplinas, en español y en inglés.",
  },
  discoteca: {
    title: "Música y audiolibros en línea",
    description:
      "Sitios para escuchar y descargar música y audiolibros, con temas de uso libre para tus videos y proyectos.",
  },
  basededatos: {
    title: "Bases de datos de cine, series y libros",
    description:
      "Catálogos para consultar datos de películas, series, anime, guiones, libros y música.",
  },
  software: {
    title: "Programas y aplicaciones recomendadas",
    description:
      "Programas, extensiones y aplicaciones para el navegador y la computadora, con una nota sobre para qué sirve cada uno.",
  },
  utilidades: {
    title: "Utilidades web",
    description:
      "Utilidades sueltas: noticias, lectores RSS, mensajes de texto, multimedia y camisetas.",
  },
};

export const homeMetadata: Metadata = {
  title: `${site.name}: inspiración de diseño y recursos web`,
  description: site.description,
};

export function sectionMetadata(slug: string): Metadata {
  // The first section is what the home page shows.
  if (slug === home.slug) return { ...homeMetadata, canonical: "/" };
  const { title, description } = copy[slug];
  return { title: `${title} · ${site.name}`, description };
}
