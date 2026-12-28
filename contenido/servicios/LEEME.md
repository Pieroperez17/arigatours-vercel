# Servicios (tours y experiencias) por pull request

Esta carpeta es **solo contenido**, igual que `contenido/blog/`. Aquí se
proponen servicios nuevos y llegan a la web **únicamente cuando el dueño une
el pull request**.

## Cómo se publica un servicio

1. Se crea una rama `servicios/<nombre>` desde `master`.
2. Se añade `contenido/servicios/<id>.json` y su foto en
   `frontend/public/servicios-imagenes/`. La comprobación del PR falla si una
   rama `servicios/…` toca cualquier otro archivo.
3. Se abre el pull request. GitHub Actions valida el archivo (campos, HTML
   permitido, que la foto exista y que no haya precios escritos).
4. **Aprobar = unir el PR.** Al desplegar `master`, el build crea el servicio
   en la tabla `tours` y aparece en `/experiencias` (o `/tours`) y en
   `/tour/<id>`.

## Solo se crea, nunca se pisa

El build **solo crea** los servicios que aún no existen en la base de datos.
Una vez creado, el servicio se edita, se oculta o se borra **desde el panel**
(`/panel`), y los siguientes despliegues no lo vuelven a tocar. Si se borra en
el panel y el archivo sigue aquí, el siguiente despliegue lo volvería a crear:
para quitarlo del todo, borra también el archivo.

## Formato

El nombre del archivo es el id y la dirección: `exp-sakura-yoshino.json` →
`/tour/exp-sakura-yoshino`. Solo minúsculas, números y guiones. Las
experiencias de temporada sakura empiezan por `exp-sakura-`: así la portada
las muestra en su sección de temporada.

| Campo       | Obligatorio | Notas |
|-------------|-------------|-------|
| `tipo`      | sí          | `experiencia` o `privado` |
| `ciudad`    | sí          | `tokio`, `kioto`, `osaka`, `kobe`, `nara`, `himeji`, `fuji`, `kawazu` |
| `categoria` | sí          | `sakura`, `cultura`, `gastronomia`, `naturaleza` |
| `duracion`  | sí          | En español (`3 horas`, `7–8 horas`); la web la traduce |
| `orden`     | no          | Número; menor = sale antes. Por defecto 900 |
| `imagen`    | sí          | `/servicios-imagenes/<archivo>.webp` |
| `galeria`   | no          | Lista de fotos con la misma regla |
| `es`, `en`, `ja` | sí     | Un bloque por idioma (ver abajo) |

Cada bloque de idioma lleva `titulo`, `descripcion` (HTML sencillo: `<br>`,
`<strong>`, `<em>`, listas y enlaces), y de forma opcional `puntoEncuentro`,
`incluye` y `noIncluye` (listas de textos). Un `<strong>Itinerario:</strong>`
al principio de una línea se convierte en un apartado con título en la ficha.

**Sin precios.** El precio siempre sale "a consultar" (la agencia lo da por
WhatsApp); la validación rechaza un archivo que escriba uno.
