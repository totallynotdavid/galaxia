# Galaxia

Galaxia es un feed de enlaces de Internet: diseño, herramientas, IA, bibliotecas
y recursos. Cada entrada es una tarjeta con una nota breve sobre su uso
práctico. Es para quien busca una herramienta o un recurso concreto y prefiere
una lista curada a un buscador.

El sitio solo enlaza: no aloja archivos. Se publica en
<https://totallynotdavid.github.io/galaxia/>.

## Ejecutar el sitio en local

Necesitas [mise](https://mise.jdx.dev), que instala Bun desde
[`mise.toml`](mise.toml).

```sh
mise install
bun install
bun run dev
```

El sitio queda en <http://localhost:5173/galaxia/>.

## Una entrada

Las entradas viven en [`src/data/entries.json`](src/data/entries.json). Las
categorías y sus filtros viven en [`src/categories.ts`](src/categories.ts).

```json
{
  "id": "the-movie-database-tmdb-a44f",
  "name": "The Movie Database (TMDb)",
  "url": "https://www.themoviedb.org/",
  "category": "basededatos",
  "note": "Información general sobre películas y series.",
  "added": "2026-10-17"
}
```

## Más información

- Para añadir o corregir un enlace, ver
  [CONTRIBUTING.md](.github/CONTRIBUTING.md).
- Licencia: [CC0 1.0](LICENSE).
