# Artículos del blog por pull request

Esta carpeta es **solo contenido**. Aquí se proponen artículos del blog
(los puede escribir Claude o cualquiera) y llegan a la web **únicamente cuando
el dueño une el pull request**. Diseño y funciones no se tocan desde aquí.

## Cómo se publica un artículo

1. Se crea una rama `blog/<id>` desde `master`.
2. Se añade `contenido/blog/<id>.json` (y, si hace falta, su imagen en
   `frontend/public/blog-imagenes/`). Nada más: la comprobación del PR falla
   si una rama `blog/…` toca cualquier otro archivo.
3. Se abre el pull request. GitHub Actions valida el archivo y Vercel crea un
   preview con la vista previa en `/borradores/<id>.html`, con el diseño real
   de la página del artículo.
4. **Aprobar = unir el PR.** Al desplegar `master`, el build guarda el
   artículo en la base de datos y aparece en `/blogs` y en `/blog/<id>`.
   Si no se une, no se publica nada: los previews nunca tocan la base.

## Formato

El nombre del archivo es el id y la dirección del artículo:
`sakura-kioto-2027.json` → `/blog/sakura-kioto-2027`. Solo minúsculas,
números y guiones.

| Campo       | Obligatorio | Notas |
|-------------|-------------|-------|
| `idioma`    | no          | `es` (por defecto), `en` o `ja` |
| `categoria` | sí          | Texto. Ej.: Tips, Experiencias, Noticias |
| `titulo`    | sí          | Texto plano, hasta 300 caracteres |
| `autor`     | sí          | Texto plano |
| `fecha`     | sí          | Como se muestra: `20 Diciembre 2026` |
| `imagen`    | sí          | `/blog-imagenes/<archivo>.webp` o una URL de Vercel Blob |
| `resumen`   | sí          | Texto plano, hasta 400 caracteres |
| `contenido` | sí          | HTML sencillo (ver abajo) |

Ver `_ejemplo.json`. Los archivos que empiezan por `_` no se publican.

### HTML permitido en `contenido`

`p, br, h2, h3, strong, b, em, i, ul, ol, li, blockquote, figure,
figcaption, a, img, iframe`.

- `a`: solo `href` (http/https, rutas del sitio, `mailto:`, `tel:`), `target`, `rel`.
- `img`: solo imágenes de `/blog-imagenes/`, `/recursos/` o Vercel Blob.
- `iframe`: solo videos de YouTube (`https://www.youtube.com/embed/...`).
- Nada de `script`, `style`, `class`, `style=""`, `on…=""` ni comentarios.

Si algo no cumple, la comprobación lo dice con un mensaje claro y el PR no pasa.

Para comprobarlo en local: `node backend/scripts/sincronizarBlog.js`

## Qué pasa después

- **Editar** un artículo publicado: se cambia su archivo por PR. Al desplegar
  se actualiza en la base. El archivo manda: si ese artículo se edita en el
  panel, el siguiente despliegue vuelve a dejar el texto del archivo.
- **Ocultar**: desde el panel (casilla publicado). Se respeta en los
  despliegues siguientes.
- **Borrar**: hay que quitar el archivo por PR **y** borrarlo en el panel. Si
  solo se borra en el panel, el siguiente despliegue lo vuelve a crear.
