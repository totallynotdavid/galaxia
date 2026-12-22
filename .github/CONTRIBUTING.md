# Contribuir

Galaxia es un sitio de React y Vite que se genera como HTML estático. Su
contenido son entradas en un archivo JSON, con notas en español. Una
contribución añade, corrige o quita enlaces.

## Preparar el entorno

Necesitas [mise](https://mise.jdx.dev), que instala Bun desde
[`mise.toml`](../mise.toml).

```sh
mise install
bun install
bun run dev
```

El sitio queda en <http://localhost:5173/galaxia/> y se recarga al guardar.

| Comando             | Qué hace                                                             |
| ------------------- | -------------------------------------------------------------------- |
| `bun run dev`       | Servidor local.                                                      |
| `bun run dev:lan`   | Servidor local visible desde la red (`--host`).                      |
| `bun run build`     | Genera el sitio en `dist/`.                                          |
| `bun run preview`   | Sirve el resultado de `build`.                                       |
| `bun run lint`      | Revisa el código, el formato, el Markdown y las entradas.            |
| `bun run typecheck` | Revisa los tipos.                                                    |
| `bun run fix`       | Aplica las correcciones seguras y da formato.                        |
| `bun run check`     | Ejecuta `lint`, `typecheck` y `build`, como la integración continua. |
| `bun run add <url>` | Añade un enlace con su nombre, icono, miniatura y fecha.             |
| `bun run links`     | Comprueba los enlaces y escribe `src/data/links.json`.               |

## Añadir un enlace

```sh
bun run add https://ejemplo.com --sub Tipografías --note "Para qué sirve"
```

El comando abre la página en Chrome, que debe estar instalado, y toma de ella el
nombre, el icono y la miniatura. Si la página no ofrece una imagen adecuada, usa
una captura. Luego escribe la entrada en
[`src/data/entries.json`](../src/data/entries.json) y muestra el resultado.

- `--category`: categoría de [`src/categories.ts`](../src/categories.ts). Sin
  ella, el enlace va a `diseno`.
- `--sub`: una de las `subs` de la categoría.
- `--note`: una línea en español que diga para qué sirve el enlace.
- `--name`: reemplaza el nombre que da la página.
- `--added`: fecha `AAAA-MM-DD`. Sin ella, la de hoy.
- `--image`: archivo o dirección de otra miniatura, o `none` para no usar
  ninguna.

Antes de subir el cambio, mira la miniatura y revisa la tarjeta con
`bun run dev`.

## Corregir un enlace

Edita su entrada en `src/data/entries.json`. `id` es único y va en minúsculas y
con guiones. `"lang": "es"` indica que el sitio se puede leer en español, y la
tarjeta lo muestra. Después ejecuta `bun run lint:entries`: señala campos que
faltan o sobran, categorías que no existen, enlaces repetidos y archivos de
`public/` que ninguna entrada usa. La integración continua ejecuta la misma
revisión.

## Revisar los enlaces rotos

`bun run links` visita cada enlace y guarda los que fallan en
[`src/data/links.json`](../src/data/links.json). Tarda uno o dos minutos y no se
ejecuta en la integración continua. El archivo separa dos estados:

- `dead`: la página o el dominio ya no existen, o el dominio está en venta. La
  entrada sale de la galería.
- `doubtful`: el sitio no respondió, bloqueó la visita o dio otro error. La
  entrada sigue en la galería.

La página <https://totallynotdavid.github.io/galaxia/revision> muestra ambos
grupos. No está enlazada ni aparece en buscadores, pero es pública. Al corregir
la `url` de una entrada, sale de la lista sin repetir la comprobación. Las
copias de Internet Archive y las direcciones `.onion` no se comprueban.

## Añadir una categoría

Añade un objeto a la lista de [`src/categories.ts`](../src/categories.ts), en la
posición en que quieres verla. El campo `group` decide si va en «Explorar» o en
«Recursos». La barra lateral y los filtros salen de esa lista.

## Publicación

El flujo [`publish.yml`](workflows/publish.yml) compila el sitio con
`bun run build` y lo publica en GitHub Pages. Se ejecuta al subir a `master` un
cambio en `src/`, `public/`, `scripts/`, `index.html`, `vite.config.ts`,
`package.json`, `bun.lock`, `mise.toml` o el propio `publish.yml`. Para publicar
sin un cambio de esos archivos, ejecútalo desde la pestaña Actions del
repositorio (`Run workflow`).
