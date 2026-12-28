/**
 * Seccion de temporada sakura de la portada, justo debajo de la foto grande.
 *
 * Fondo rosa claro, unos pocos petalos que caen y las experiencias de la
 * temporada en fotos tipo polaroid. Las experiencias salen de la base: son
 * las que tienen un id que empieza por "exp-sakura-" (se cargan por pull
 * request desde contenido/servicios/ y se editan u ocultan en el panel).
 * Si todavia no hay ninguna, la seccion se queda con el texto y los botones.
 *
 * Cuando acabe la temporada, basta con quitar <TemporadaSakura /> de
 * PaginaInicio.jsx (y el aviso de PortadaCine.jsx).
 */

import { useMemo } from 'react';
import { Link } from 'react-router-dom';

import ConEnfasis from './ConEnfasis.jsx';
import { IconoChat, IconoFlecha } from './Iconos.jsx';
import { usarIdioma } from '../contexto/ContextoIdioma.jsx';
import { enlaceWhatsapp } from '../configuracion/sitio.js';
import { rutaTour } from '../configuracion/rutasTour.js';
import { reportarClicWhatsapp } from '../servicios/seguimiento.js';

export const PREFIJO_SAKURA = 'exp-sakura-';

/** Cuantas experiencias se ven en la portada; el resto, en /experiencias. */
const EN_PORTADA = 4;

/** Posicion, retraso y tamano de cada petalo: pocos, para no cargar la vista. */
const PETALOS = [
  { x: 6, retraso: 0, duracion: 13, tamano: 14 },
  { x: 22, retraso: 5, duracion: 16, tamano: 10 },
  { x: 47, retraso: 2, duracion: 14, tamano: 12 },
  { x: 68, retraso: 8, duracion: 17, tamano: 9 },
  { x: 84, retraso: 3.5, duracion: 15, tamano: 13 },
  { x: 95, retraso: 10, duracion: 18, tamano: 10 },
];

export default function TemporadaSakura({ tours = [] }) {
  const { idioma, t } = usarIdioma();

  const experiencias = useMemo(
    () => tours.filter((tour) => tour.id?.startsWith(PREFIJO_SAKURA)),
    [tours]
  );

  return (
    <section className="temporada-sakura" aria-labelledby="temporada-sakura-titulo">
      <div className="temporada-petalos" aria-hidden="true">
        {PETALOS.map((petalo, indice) => (
          <span
            key={indice}
            style={{
              left: `${petalo.x}%`,
              width: petalo.tamano,
              height: petalo.tamano,
              animationDelay: `${petalo.retraso}s`,
              animationDuration: `${petalo.duracion}s`,
            }}
          />
        ))}
      </div>

      <div className="temporada-cabeza revelar">
        <div className="entradilla entradilla-sola temporada-entradilla">{t.sakuraEntradilla}</div>
        <h2 id="temporada-sakura-titulo" className="titulo-seccion">
          <ConEnfasis texto={t.sakuraTitulo} />
        </h2>
        <p className="temporada-texto">{t.sakuraTexto}</p>
      </div>

      {experiencias.length > 0 && (
        <ul className="temporada-rejilla">
          {experiencias.slice(0, EN_PORTADA).map((tour) => (
            <li key={tour.id} className="revelar">
              <Link to={rutaTour(tour.id, idioma)} className="temporada-polaroid">
                <span className="temporada-foto">
                  <img src={tour.imagen} alt="" loading="lazy" />
                </span>
                <span className="temporada-ciudad">{tour.ciudad}{tour.duracion ? ` · ${tour.duracion}` : ''}</span>
                <span className="temporada-nombre">{tour.titulo}</span>
                <span className="temporada-ver">
                  {t.sakuraVer} <IconoFlecha tamano={16} />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}

      {experiencias.length > EN_PORTADA && (
        <p className="temporada-todas revelar">
          <Link to={`/experiencias?tematica=${encodeURIComponent(experiencias[0].tematica || '')}`} className="enlace-flecha">
            {t.sakuraVerTodas.replace('{n}', experiencias.length)} <IconoFlecha tamano={18} />
          </Link>
        </p>
      )}

      <div className="temporada-botones revelar">
        <a className="boton boton-solido" href={t.sakuraEnlace}>
          {t.sakuraGuia} <IconoFlecha tamano={18} />
        </a>
        <a
          className="boton boton-linea"
          href={enlaceWhatsapp(t.sakuraMensaje)}
          target="_blank"
          rel="noreferrer"
          onClick={reportarClicWhatsapp}
        >
          <IconoChat tamano={18} /> {t.sakuraWhatsapp}
        </a>
      </div>
    </section>
  );
}
