/**
 * Seccion "Momentos" del panel: la tira de fotos de la pagina Quienes somos
 * ("Con nuestros viajeros").
 *
 * Aqui se suben fotos nuevas conforme se hacen tours, se corrigen la ciudad y
 * el lugar que aparecen en cada una, se cambia el orden y se ocultan o quitan
 * las que ya no se quieran mostrar.
 */

import { useState, useEffect, useCallback } from 'react';

import { apiMomentos } from '../../servicios/clienteApi.js';
import { Cargando, ErrorCarga } from '../Estado.jsx';

const FORMULARIO_VACIO = { ciudadEs: '', ciudadEn: '', ciudadJa: '', lugar: '' };

export default function GestionMomentos() {
  const [momentos, setMomentos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);
  const [aviso, setAviso] = useState(null);

  const [archivo, setArchivo] = useState(null);
  const [nuevo, setNuevo] = useState(FORMULARIO_VACIO);
  const [subiendo, setSubiendo] = useState(false);

  // Edicion de una foto existente: su id y los textos que se estan escribiendo.
  const [editandoId, setEditandoId] = useState(null);
  const [edicion, setEdicion] = useState(FORMULARIO_VACIO);

  const cargar = useCallback(async () => {
    setCargando(true);
    setError(null);

    try {
      setMomentos(await apiMomentos.listarTodosAdmin());
    } catch (fallo) {
      setError(fallo.message);
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => { cargar(); }, [cargar]);

  function limpiarMensajes() {
    setError(null);
    setAviso(null);
  }

  async function subir(evento) {
    evento.preventDefault();
    const formulario = evento.target;
    limpiarMensajes();

    if (!archivo) {
      setError('Elige una imagen antes de añadirla.');
      return;
    }

    if (!nuevo.ciudadEs.trim()) {
      setError('Escribe la ciudad (en español).');
      return;
    }

    setSubiendo(true);

    try {
      const datos = new FormData();
      datos.append('archivoImagen', archivo);
      Object.entries(nuevo).forEach(([clave, valor]) => datos.append(clave, valor));
      await apiMomentos.crear(datos);

      setArchivo(null);
      setNuevo(FORMULARIO_VACIO);
      // El campo de archivo no se limpia solo al cambiar el estado.
      formulario.reset();
      setAviso('Foto añadida al final de la tira.');
      await cargar();
    } catch (fallo) {
      setError(fallo.message);
    } finally {
      setSubiendo(false);
    }
  }

  async function ejecutar(accion, mensajeExito) {
    limpiarMensajes();

    try {
      const respuesta = await accion();
      setAviso(mensajeExito || respuesta?.mensaje || null);
      await cargar();
      return true;
    } catch (fallo) {
      setError(fallo.message);
      return false;
    }
  }

  const alternar = (momento) =>
    ejecutar(() => apiMomentos.actualizar(momento.id, { activo: !momento.activo }));

  const mover = (momento, direccion) =>
    ejecutar(() => apiMomentos.mover(momento.id, direccion), null);

  function eliminar(momento) {
    if (!window.confirm('¿Quitar esta foto de la tira?\n\nEl archivo no se borra: solo deja de mostrarse.')) {
      return;
    }
    ejecutar(() => apiMomentos.eliminar(momento.id));
  }

  function empezarEdicion(momento) {
    limpiarMensajes();
    setEditandoId(momento.id);
    setEdicion({
      ciudadEs: momento.ciudadEs,
      ciudadEn: momento.ciudadEn,
      ciudadJa: momento.ciudadJa,
      lugar: momento.lugar,
    });
  }

  async function guardarEdicion(evento) {
    evento.preventDefault();

    if (!edicion.ciudadEs.trim()) {
      setError('La ciudad en español no puede quedar vacía.');
      return;
    }

    const guardado = await ejecutar(() => apiMomentos.actualizar(editandoId, edicion));
    if (guardado) setEditandoId(null);
  }

  const activos = momentos.filter((momento) => momento.activo).length;

  return (
    <section className="panel-seccion">
      <div className="panel-barra">
        <h2>Momentos <span className="panel-contador">{activos} activos</span></h2>
      </div>

      <p className="panel-nota">
        Son las fotos de la tira «Con nuestros viajeros» al final de la página
        Quiénes somos. Se muestran en el orden de esta lista. La ciudad en
        inglés y en japonés es opcional: si la dejas vacía se usa la de español.
      </p>

      <form className="portadas-subida" onSubmit={subir}>
        <label htmlFor="momento-archivo">Añadir una foto</label>
        <div className="portadas-subida-fila">
          <input
            id="momento-archivo"
            type="file"
            accept="image/*"
            onChange={(evento) => setArchivo(evento.target.files[0] || null)}
          />
        </div>

        <div className="momentos-campos">
          <input
            type="text"
            placeholder="Ciudad (español) *"
            value={nuevo.ciudadEs}
            maxLength={80}
            onChange={(evento) => setNuevo({ ...nuevo, ciudadEs: evento.target.value })}
          />
          <input
            type="text"
            placeholder="City (English)"
            value={nuevo.ciudadEn}
            maxLength={80}
            onChange={(evento) => setNuevo({ ...nuevo, ciudadEn: evento.target.value })}
          />
          <input
            type="text"
            placeholder="都市 (日本語)"
            value={nuevo.ciudadJa}
            maxLength={80}
            onChange={(evento) => setNuevo({ ...nuevo, ciudadJa: evento.target.value })}
          />
          <input
            type="text"
            placeholder="Lugar (ej. Fushimi Inari)"
            value={nuevo.lugar}
            maxLength={80}
            onChange={(evento) => setNuevo({ ...nuevo, lugar: evento.target.value })}
          />
        </div>

        <div className="portadas-subida-fila">
          <button type="submit" className="boton-primario" disabled={subiendo || !archivo}>
            {subiendo ? 'Subiendo…' : 'Añadir'}
          </button>
        </div>

        <small>
          Se muestran en formato vertical-cuadrado dentro de la tira; una foto
          de grupo o de personas con buena luz funciona mejor.
        </small>
      </form>

      {aviso && (
        <div className="panel-aviso exito" role="status">
          <i className="fas fa-circle-check" /> {aviso}
        </div>
      )}

      {error && (
        <div className="panel-aviso error" role="alert">
          <i className="fas fa-circle-exclamation" /> {error}
        </div>
      )}

      {cargando && <Cargando mensaje="Cargando momentos…" />}
      {!cargando && error && momentos.length === 0 && (
        <ErrorCarga mensaje={error} alReintentar={cargar} />
      )}

      {!cargando && momentos.length > 0 && (
        <div className="portadas-rejilla">
          {momentos.map((momento, indice) => (
            <figure
              key={momento.id}
              className={`portada-ficha${momento.activo ? '' : ' inactiva'}`}
            >
              <img src={momento.imagen} alt={momento.textoAlt || ''} loading="lazy" />

              {editandoId === momento.id ? (
                <form className="momento-edicion" onSubmit={guardarEdicion}>
                  <input
                    type="text" placeholder="Ciudad (español) *" maxLength={80}
                    value={edicion.ciudadEs}
                    onChange={(evento) => setEdicion({ ...edicion, ciudadEs: evento.target.value })}
                  />
                  <input
                    type="text" placeholder="City (English)" maxLength={80}
                    value={edicion.ciudadEn}
                    onChange={(evento) => setEdicion({ ...edicion, ciudadEn: evento.target.value })}
                  />
                  <input
                    type="text" placeholder="都市 (日本語)" maxLength={80}
                    value={edicion.ciudadJa}
                    onChange={(evento) => setEdicion({ ...edicion, ciudadJa: evento.target.value })}
                  />
                  <input
                    type="text" placeholder="Lugar" maxLength={80}
                    value={edicion.lugar}
                    onChange={(evento) => setEdicion({ ...edicion, lugar: evento.target.value })}
                  />
                  <div className="portada-ficha-acciones">
                    <button type="submit" className="boton-primario">Guardar</button>
                    <button type="button" className="boton-contorno" onClick={() => setEditandoId(null)}>
                      Cancelar
                    </button>
                  </div>
                </form>
              ) : (
                <figcaption>
                  <div className="momento-datos">
                    <span className="momento-posicion">{String(indice + 1).padStart(2, '0')}</span>
                    <b>{momento.ciudadEs}</b> {momento.lugar}
                    {!momento.activo && <span className="panel-etiqueta oculto">Oculta</span>}
                  </div>

                  <div className="portada-ficha-acciones">
                    <button
                      type="button" className="panel-boton-icono"
                      onClick={() => mover(momento, 'arriba')}
                      disabled={indice === 0} title="Mover antes"
                    >
                      <i className="fas fa-arrow-left" />
                    </button>
                    <button
                      type="button" className="panel-boton-icono"
                      onClick={() => mover(momento, 'abajo')}
                      disabled={indice === momentos.length - 1} title="Mover después"
                    >
                      <i className="fas fa-arrow-right" />
                    </button>
                    <button
                      type="button" className="panel-boton-icono"
                      onClick={() => empezarEdicion(momento)} title="Editar textos"
                    >
                      <i className="fas fa-pen" />
                    </button>
                    <button
                      type="button" className="panel-boton-icono"
                      onClick={() => alternar(momento)}
                      title={momento.activo ? 'Ocultar' : 'Mostrar'}
                    >
                      <i className={`fas ${momento.activo ? 'fa-eye-slash' : 'fa-eye'}`} />
                    </button>
                    <button
                      type="button" className="panel-boton-icono peligro"
                      onClick={() => eliminar(momento)} title="Quitar de la tira"
                    >
                      <i className="fas fa-trash" />
                    </button>
                  </div>
                </figcaption>
              )}
            </figure>
          ))}
        </div>
      )}
    </section>
  );
}
