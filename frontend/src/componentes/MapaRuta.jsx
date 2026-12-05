/**
 * Mapa "Arma tu ruta".
 *
 * Japon completo, de Hokkaido a Okinawa. Al llegar a la seccion, una linea
 * roja dibuja el recorrido de Tokio a Hiroshima y cada ciudad se enciende al
 * pasar; Kansai se ve ampliado en una lupa porque sus ciudades quedan muy
 * juntas. Cuando termina, el visitante toca las ciudades que quiere visitar:
 * la linea se redibuja solo por ellas y el boton de WhatsApp sale con el
 * mensaje listo ("quiero armar un tour por Kioto y Nara").
 *
 * Las ciudades con tours salen de la base, igual que el indice. Hiroshima
 * (solo grupos grandes), Hokkaido y Okinawa (proximamente) estan fijas en
 * configuracion/mapaJapon.js.
 */

import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';

import ConEnfasis from './ConEnfasis.jsx';
import { IconoChat, IconoFlecha } from './Iconos.jsx';
import { usarIdioma } from '../contexto/ContextoIdioma.jsx';
import { KANJI_CIUDAD, enlaceWhatsapp } from '../configuracion/sitio.js';
import { reportarClicWhatsapp } from '../servicios/seguimiento.js';
import {
  ANCHO_MAPA, ALTO_MAPA, CONTORNO_JAPON, CONTORNO_OKINAWA, RECUADRO_OKINAWA,
  ORDEN_RUTA, POSICIONES, EN_LUPA, LUPA, aLupa, ETIQUETAS, ESPECIALES,
  RUTA_COMPLETA, UMBRALES, FUJI,
} from '../configuracion/mapaJapon.js';

const DURACION_DIBUJO = 7000;
const TOURS_POR_CIUDAD = 3;
const PRONTO = ['hokkaido', 'okinawa'];

// Arranca lento, acelera y frena al final: el trazo se siente como un viaje.
const suavizar = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

/** Curva suave entre las ciudades elegidas, para la ruta del visitante. */
function trazarRuta(claves) {
  return claves.reduce((trazo, clave, indice) => {
    const [x, y] = POSICIONES[clave];
    if (indice === 0) return `M${x} ${y}`;
    const [px, py] = POSICIONES[claves[indice - 1]];
    const cx = ((px + x) / 2 - (y - py) * 0.18).toFixed(1);
    const cy = ((py + y) / 2 + (x - px) * 0.18).toFixed(1);
    return `${trazo} Q${cx} ${cy} ${x} ${y}`;
  }, '');
}

/** "Kioto, Nara y Osaka" en el idioma de la web. */
function unirNombres(nombres, idioma) {
  try {
    return new Intl.ListFormat(idioma, { style: 'long', type: 'conjunction' }).format(nombres);
  } catch {
    return nombres.join(', ');
  }
}

/** Pastilla de texto dentro del SVG ("Proximamente", "Grupos grandes"). */
function Pastilla({ x, y, texto, oscura }) {
  const ancho = texto.length * 7.4 + 24;
  return (
    <g className={`mapa-pastilla${oscura ? ' oscura' : ''}`} aria-hidden="true">
      <rect x={x - ancho / 2} y={y} width={ancho} height="22" rx="11" />
      <text x={x} y={y + 15} textAnchor="middle">{texto}</text>
    </g>
  );
}

export default function MapaRuta({ ciudades, tours }) {
  const { idioma, t } = usarIdioma();
  const seccion = useRef(null);
  const trazo = useRef(null);
  const animacion = useRef(0);
  const [avance, setAvance] = useState(0);
  const [elegidas, setElegidas] = useState([]);
  const [foco, setFoco] = useState(null);

  const nombreEspecial = (clave) => ESPECIALES[clave].nombre[idioma] || ESPECIALES[clave].nombre.es;

  // Ciudades con tours y lugar en el mapa, en orden de ruta, y Hiroshima al final.
  const paradas = useMemo(() => {
    const porClave = new Map(ciudades.map((ciudad) => [ciudad.clave, ciudad]));
    return ORDEN_RUTA.flatMap((clave) => {
      if (porClave.has(clave)) return [porClave.get(clave)];
      if (ESPECIALES[clave]) return [{ clave, nombre: nombreEspecial(clave), total: 0, especial: ESPECIALES[clave].tipo }];
      return [];
    });
  }, [ciudades, idioma]);

  const proximas = PRONTO.map((clave) => ({ clave, nombre: nombreEspecial(clave), especial: 'pronto' }));
  const todas = [...paradas, ...proximas];

  const toursPorCiudad = useMemo(() => {
    const grupos = {};
    for (const tour of tours) {
      const clave = tour.ciudadClave || tour.ciudad;
      (grupos[clave] ||= []).push(tour);
    }
    return grupos;
  }, [tours]);

  function dibujar() {
    cancelAnimationFrame(animacion.current);
    const inicio = performance.now();
    const paso = (ahora) => {
      const t0 = Math.min(1, (ahora - inicio) / DURACION_DIBUJO);
      setAvance(t0 >= 1 ? 1 : suavizar(t0));
      if (t0 < 1) animacion.current = requestAnimationFrame(paso);
    };
    animacion.current = requestAnimationFrame(paso);
  }

  // Se dibuja una sola vez, al entrar en pantalla. Sin animaciones, aparece hecho.
  useEffect(() => {
    if (!seccion.current) return undefined;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      setAvance(1);
      return undefined;
    }
    const observador = new IntersectionObserver(([entrada]) => {
      if (entrada.isIntersecting) {
        dibujar();
        observador.disconnect();
      }
    }, { threshold: 0.3 });
    observador.observe(seccion.current);
    return () => {
      observador.disconnect();
      cancelAnimationFrame(animacion.current);
    };
  }, []);

  const terminado = avance >= 1;
  const elegidasEnOrden = paradas.filter((ciudad) => elegidas.includes(ciudad.clave));
  const nombresElegidos = elegidasEnOrden.map((ciudad) => ciudad.nombre);
  const rutaPropia = elegidasEnOrden.length > 1 ? trazarRuta(elegidasEnOrden.map((c) => c.clave)) : '';

  let actual = paradas[0];
  for (const ciudad of paradas) if (avance >= UMBRALES[ciudad.clave]) actual = ciudad;
  const enfocada = todas.find((ciudad) => ciudad.clave === foco) || paradas[0];
  const enRuta = elegidas.includes(enfocada.clave);

  // El tren sigue la punta del trazo mientras se dibuja.
  let tren = POSICIONES[paradas[0].clave];
  if (trazo.current?.getTotalLength) {
    const punto = trazo.current.getPointAtLength(avance * trazo.current.getTotalLength());
    tren = [punto.x, punto.y];
  }
  const trenEnLupa = tren[0] >= LUPA.origen[0] && tren[0] <= LUPA.origen[0] + LUPA.ancho
    && tren[1] >= LUPA.origen[1] && tren[1] <= LUPA.origen[1] + LUPA.alto;

  const tocar = (clave) => {
    if (!terminado) return;
    setFoco(clave);
    if (PRONTO.includes(clave)) return;
    setElegidas((antes) => (antes.includes(clave) ? antes.filter((c) => c !== clave) : [...antes, clave]));
  };

  let mensaje = nombresElegidos.length
    ? t.mensajeWhatsappRuta.replace('{ciudades}', unirNombres(nombresElegidos, idioma))
    : t.mensajeWhatsappGeneral;
  if (elegidas.includes('hiroshima')) mensaje += ` ${t.mensajeWhatsappGrupo}`;

  const kanji = (clave) => KANJI_CIUDAD[clave] || ESPECIALES[clave]?.kanji || '';
  const cuenta = (ciudad) => `${ciudad.total} ${ciudad.total === 1 ? t.ciudadesTour : t.ciudadesTours}`;
  // En el movil el kanji se esconde para que el nombre pueda verse mas grande.
  const etiqueta = (ciudad) => (idioma === 'ja'
    ? kanji(ciudad.clave) || ciudad.nombre
    : <>{ciudad.nombre}<tspan className="mapa-nombre-kanji"> {kanji(ciudad.clave)}</tspan></>);
  const clases = (ciudad) => {
    const lista = ['mapa-ciudad'];
    if (avance >= (UMBRALES[ciudad.clave] ?? 1)) lista.push('encendida');
    if (elegidas.includes(ciudad.clave)) lista.push('elegida');
    if (terminado) lista.push('activa');
    if (ciudad.especial) lista.push(ciudad.especial);
    return lista.join(' ');
  };

  /** Marca de una ciudad: circulo, rombo (grupos) o circulo punteado (pronto). */
  const marca = (ciudad, [x, y], grande) => {
    const r = grande ? 9 : 5;
    if (ciudad.especial === 'grupos') {
      const m = r + 3;
      return <path d={`M${x} ${y - m} L${x + m} ${y} L${x} ${y + m} L${x - m} ${y} Z`} className="mapa-punto" />;
    }
    return <circle cx={x} cy={y} r={elegidas.includes(ciudad.clave) ? r + 2 : r} className="mapa-punto" />;
  };

  const [lupaX, lupaY] = [LUPA.x - LUPA.origen[0] * LUPA.escala, LUPA.y - LUPA.origen[1] * LUPA.escala];
  const anchoLupa = LUPA.ancho * LUPA.escala;
  const altoLupa = LUPA.alto * LUPA.escala;
  const lineaRuta = (extra) => (
    <path
      d={RUTA_COMPLETA}
      pathLength="1"
      className={`mapa-linea${terminado && elegidas.length ? ' apagada' : ''}${extra || ''}`}
      strokeDasharray="1"
      strokeDashoffset={terminado ? 0 : 1 - avance}
      vectorEffect="non-scaling-stroke"
    />
  );

  return (
    <section className="seccion mapa-ruta" ref={seccion}>
      <div className="cabeza-centrada revelar">
        <div className="entradilla entradilla-sola">{t.mapaEntradilla}</div>
        <h2 className="titulo-seccion"><ConEnfasis texto={t.mapaTitulo} /></h2>
        <p className="mapa-ruta-intro">{t.mapaTexto}</p>
      </div>

      <div className="mapa-ruta-cuerpo">
        <div className="mapa-ruta-lienzo">
          <div className="mapa-ruta-marco">
            <svg viewBox={`0 0 ${ANCHO_MAPA} ${ALTO_MAPA}`} role="img" aria-label={t.mapaAria}>
              <defs>
                <clipPath id="mapa-recorte-lupa">
                  <rect x={LUPA.x} y={LUPA.y} width={anchoLupa} height={altoLupa} rx="14" />
                </clipPath>
              </defs>

              <path d={CONTORNO_JAPON} className="mapa-tierra" />

              <g className="mapa-leyenda" aria-hidden="true">
                <circle cx="48" cy="56" r="6" className="mapa-leyenda-tours" />
                <text x="64" y="61">{t.mapaLeyendaTours}</text>
                <path d="M48 75 L56 83 L48 91 L40 83 Z" className="mapa-leyenda-grupos" />
                <text x="64" y="88">{t.mapaLeyendaGrupos}</text>
                <circle cx="48" cy="110" r="6" className="mapa-leyenda-pronto" />
                <text x="64" y="115">{t.mapaLeyendaPronto}</text>
              </g>

              <g aria-hidden="true">
                <path d={`M${FUJI[0] - 9} ${FUJI[1] + 4} L${FUJI[0]} ${FUJI[1] - 10} L${FUJI[0] + 9} ${FUJI[1] + 4} Z`} className="mapa-fuji" />
                <text x={FUJI[0]} y={FUJI[1] - 16} textAnchor="middle" className="mapa-fuji-nombre">富士山</text>
              </g>

              <path ref={trazo} d={RUTA_COMPLETA} className="mapa-linea-medida" />
              {lineaRuta()}
              {rutaPropia && <path d={rutaPropia} className="mapa-linea-propia" vectorEffect="non-scaling-stroke" />}

              {/* Ciudades del mapa general: las de Kansai se nombran en la lupa. */}
              {paradas.map((ciudad) => {
                const enLupa = EN_LUPA.includes(ciudad.clave);
                const nombre = ETIQUETAS[ciudad.clave];
                return (
                  <g key={ciudad.clave} className={clases(ciudad)} onClick={() => tocar(ciudad.clave)} aria-hidden="true">
                    {marca(ciudad, POSICIONES[ciudad.clave], false)}
                    {!enLupa && (
                      <text x={nombre.x} y={nombre.y} textAnchor={nombre.ancla} className="mapa-nombre">{etiqueta(ciudad)}</text>
                    )}
                  </g>
                );
              })}

              {/* Hiroshima: solo grupos grandes. */}
              {paradas.some((c) => c.clave === 'hiroshima') && (
                <g aria-hidden="true">
                  <line x1="267.5" y1="680" x2="267.5" y2="752" className="mapa-guia" />
                  <Pastilla x={267.5} y={657} texto={t.mapaGruposGrandes.toUpperCase()} oscura />
                </g>
              )}

              {/* Hokkaido: proximamente. */}
              <g className="mapa-ciudad pronto activa" onClick={() => terminado && setFoco('hokkaido')} aria-hidden="true">
                <circle cx={POSICIONES.hokkaido[0]} cy={POSICIONES.hokkaido[1]} r="6" className="mapa-punto" />
                <text x={ETIQUETAS.hokkaido.x} y={ETIQUETAS.hokkaido.y} className="mapa-nombre">{etiqueta(proximas[0])}</text>
                <Pastilla x={ETIQUETAS.hokkaido.x + 56} y={ETIQUETAS.hokkaido.y + 10} texto={t.mapaProximamente.toUpperCase()} />
              </g>

              {/* Okinawa queda fuera del lienzo: va en su recuadro. */}
              <g className="mapa-ciudad pronto activa" onClick={() => terminado && setFoco('okinawa')} aria-hidden="true">
                <rect
                  x={RECUADRO_OKINAWA.x}
                  y={RECUADRO_OKINAWA.y}
                  width={RECUADRO_OKINAWA.ancho}
                  height={RECUADRO_OKINAWA.alto}
                  rx="14"
                  className="mapa-recuadro"
                />
                <path d={CONTORNO_OKINAWA} className="mapa-tierra" />
                <circle cx={POSICIONES.okinawa[0]} cy={POSICIONES.okinawa[1]} r="6" className="mapa-punto" />
                <text x={ETIQUETAS.okinawa.x} y={ETIQUETAS.okinawa.y} className="mapa-nombre">{etiqueta(proximas[1])}</text>
                <Pastilla x={ETIQUETAS.okinawa.x + 56} y={ETIQUETAS.okinawa.y + 8} texto={t.mapaProximamente.toUpperCase()} />
              </g>

              {/* Lupa de Kansai. */}
              <g aria-hidden="true">
                <rect x={LUPA.origen[0]} y={LUPA.origen[1]} width={LUPA.ancho} height={LUPA.alto} className="mapa-lupa-origen" />
                <line x1={LUPA.origen[0] + LUPA.ancho} y1={LUPA.origen[1]} x2={LUPA.x} y2={LUPA.y} className="mapa-guia" />
                <line x1={LUPA.origen[0] + LUPA.ancho} y1={LUPA.origen[1] + LUPA.alto} x2={LUPA.x} y2={LUPA.y + altoLupa} className="mapa-guia" />
                <rect x={LUPA.x} y={LUPA.y} width={anchoLupa} height={altoLupa} rx="14" className="mapa-recuadro" />
                <g clipPath="url(#mapa-recorte-lupa)">
                  <g transform={`translate(${lupaX} ${lupaY}) scale(${LUPA.escala})`}>
                    <path d={CONTORNO_JAPON} className="mapa-tierra" vectorEffect="non-scaling-stroke" />
                    {lineaRuta(' en-lupa')}
                    {rutaPropia && <path d={rutaPropia} className="mapa-linea-propia en-lupa" vectorEffect="non-scaling-stroke" />}
                  </g>
                </g>
                <rect x={LUPA.x} y={LUPA.y} width={anchoLupa} height={altoLupa} rx="14" className="mapa-lupa-borde" />
                <text x={LUPA.x + 16} y={LUPA.y + 26} className="mapa-lupa-titulo">KANSAI 関西</text>
              </g>
              {paradas.filter((ciudad) => EN_LUPA.includes(ciudad.clave)).map((ciudad) => {
                const nombre = ETIQUETAS[ciudad.clave];
                return (
                  <g key={`lupa-${ciudad.clave}`} className={clases(ciudad)} onClick={() => tocar(ciudad.clave)} aria-hidden="true">
                    {terminado && foco === ciudad.clave && (
                      <circle cx={aLupa(POSICIONES[ciudad.clave])[0]} cy={aLupa(POSICIONES[ciudad.clave])[1]} r="17" className="mapa-foco" />
                    )}
                    {marca(ciudad, aLupa(POSICIONES[ciudad.clave]), true)}
                    <text x={nombre.x} y={nombre.y} textAnchor={nombre.ancla} className="mapa-nombre">{etiqueta(ciudad)}</text>
                  </g>
                );
              })}

              {avance > 0 && avance < 1 && (
                <g aria-hidden="true" className="mapa-tren">
                  <circle cx={tren[0]} cy={tren[1]} r="8" />
                  {trenEnLupa && <circle cx={aLupa(tren)[0]} cy={aLupa(tren)[1]} r="12" />}
                </g>
              )}
            </svg>
          </div>

          <p className="mapa-ruta-pista">{terminado ? t.mapaPistaElegir : t.mapaPistaDibujo}</p>
          <div className="mapa-ruta-chips">
            {paradas.map((ciudad) => {
              const elegida = elegidas.includes(ciudad.clave);
              return (
                <button
                  key={ciudad.clave}
                  type="button"
                  className={`mapa-chip${elegida ? ' elegida' : ''}`}
                  aria-pressed={elegida}
                  disabled={!terminado}
                  onClick={() => tocar(ciudad.clave)}
                >
                  {elegida && '✓ '}{ciudad.nombre}
                  {ciudad.especial === 'grupos' && <small> · {t.mapaGruposGrandes}</small>}
                </button>
              );
            })}
            {proximas.map((ciudad) => (
              <button
                key={ciudad.clave}
                type="button"
                className="mapa-chip pronto"
                disabled={!terminado}
                onClick={() => tocar(ciudad.clave)}
              >
                {ciudad.nombre} <small>· {t.mapaProximamente}</small>
              </button>
            ))}
          </div>
          <button
            type="button"
            className="mapa-repetir"
            onClick={() => { setElegidas([]); setFoco(null); dibujar(); }}
          >
            {t.mapaRepetir}
          </button>
        </div>

        <aside className="mapa-ruta-panel" aria-live="polite">
          {!terminado ? (
            <>
              <p className="entradilla">{t.mapaParada} {paradas.indexOf(actual) + 1} {t.mapaDe} {paradas.length}</p>
              <p className="mapa-panel-kanji" aria-hidden="true">{kanji(actual.clave)}</p>
              <h3>{actual.nombre}</h3>
              <p className="mapa-panel-cuenta">
                {actual.especial === 'grupos' ? t.mapaGruposGrandes : cuenta(actual)}
              </p>
              <div className="mapa-progreso"><span style={{ width: `${Math.round(avance * 100)}%` }} /></div>
            </>
          ) : (
            <div className="mapa-panel-detalle">
              {enfocada.especial === 'pronto' && <p className="mapa-etiqueta">{t.mapaProximamente}</p>}
              {enfocada.especial === 'grupos' && <p className="mapa-etiqueta oscura">{t.mapaGruposGrandes}</p>}
              {!enfocada.especial && <p className="entradilla">{cuenta(enfocada)}</p>}

              <div className="mapa-panel-cabeza">
                <span className="mapa-panel-kanji" aria-hidden="true">{kanji(enfocada.clave)}</span>
                <h3>{enfocada.nombre}</h3>
              </div>

              {enfocada.especial === 'pronto' && <p className="mapa-panel-nota">{t.mapaProximamenteTexto}</p>}
              {enfocada.especial === 'grupos' && <p className="mapa-panel-nota">{t.mapaGruposTexto}</p>}

              {!enfocada.especial && (
                <>
                  <ul className="mapa-panel-tours">
                    {(toursPorCiudad[enfocada.clave] || []).slice(0, TOURS_POR_CIUDAD).map((tour) => (
                      <li key={tour.id}>
                        <Link to={`/tours?tour=${tour.id}`}>{tour.titulo}</Link>
                        <span>{[tour.duracion, tour.precio].filter(Boolean).join(' · ')}</span>
                      </li>
                    ))}
                  </ul>
                  <Link to={`/tours?ciudad=${enfocada.clave}`} className="enlace-flecha">
                    {t.mapaVerCiudad.replace('{ciudad}', enfocada.nombre)} <IconoFlecha tamano={16} />
                  </Link>
                </>
              )}

              {enfocada.especial !== 'pronto' && (
                <button
                  type="button"
                  className={`boton ${enRuta ? 'boton-linea' : 'boton-solido'} mapa-panel-alternar`}
                  onClick={() => tocar(enfocada.clave)}
                >
                  {enRuta ? t.mapaQuitar : t.mapaAnadir}
                </button>
              )}

              <div className="mapa-panel-ruta">
                <p className="entradilla">{t.mapaTuRuta}</p>
                <p className="mapa-panel-ruta-texto">
                  {nombresElegidos.length ? nombresElegidos.join(' → ') : t.mapaSinCiudades}
                </p>
                <a
                  className="boton mapa-whatsapp"
                  href={enlaceWhatsapp(mensaje)}
                  target="_blank"
                  rel="noreferrer"
                  onClick={reportarClicWhatsapp}
                >
                  <IconoChat tamano={18} /> {nombresElegidos.length ? t.mapaPedirRuta : t.reservarWhatsapp}
                </a>
              </div>
            </div>
          )}
        </aside>
      </div>
    </section>
  );
}
