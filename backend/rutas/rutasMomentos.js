/**
 * Rutas de momentos — /api/momentos
 */

import { Router } from 'express';
import * as controlador from '../controladores/controladorMomentos.js';
import { verificarSesion } from '../intermedios/verificarSesion.js';
import { subirImagenBlog } from '../intermedios/subirImagenes.js';

const rutas = Router();

// "/admin/todos" va antes que las rutas con parametro, para que no lo capture
// como si "admin" fuera el id de un momento.
rutas.get('/', controlador.listar);
rutas.get('/admin/todos', verificarSesion, controlador.listarTodosAdmin);

rutas.post('/', verificarSesion, subirImagenBlog, controlador.crear);
rutas.post('/:id/mover', verificarSesion, controlador.mover);
rutas.patch('/:id', verificarSesion, controlador.actualizar);
rutas.delete('/:id', verificarSesion, controlador.eliminar);

export default rutas;
