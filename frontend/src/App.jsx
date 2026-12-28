/**
 * Mapa de rutas de la aplicacion.
 *
 * Todas las paginas publicas comparten el mismo armazon (barra de navegacion
 * + pie de pagina) definido en <Disenio>. El panel de administracion vive en
 * /panel y esta protegido por <RutaProtegida>.
 */

import { Routes, Route } from 'react-router-dom';

import Disenio from './componentes/Disenio.jsx';
import RutaProtegida from './componentes/RutaProtegida.jsx';

import PaginaInicio from './paginas/PaginaInicio.jsx';
import PaginaTours from './paginas/PaginaTours.jsx';
import PaginaTour from './paginas/PaginaTour.jsx';
import PaginaBlogs from './paginas/PaginaBlogs.jsx';
import PaginaQuienesSomos from './paginas/PaginaQuienesSomos.jsx';
import PaginaPreguntas from './paginas/PaginaPreguntas.jsx';
import PaginaContacto from './paginas/PaginaContacto.jsx';
import PaginaContactoSocio from './paginas/PaginaContactoSocio.jsx';
import PaginaPanel from './paginas/PaginaPanel.jsx';
import PaginaNoEncontrada from './paginas/PaginaNoEncontrada.jsx';

export default function App() {
  return (
    <Routes>
      <Route element={<Disenio />}>
        <Route path="/" element={<PaginaInicio />} />

        {/* Una sola pagina de listado sirve para los tres catalogos:
            cambia el filtro por tipo y los textos de la cabecera. */}
        <Route path="/tours" element={<PaginaTours variante="todos" />} />
        <Route path="/tours-privados" element={<PaginaTours variante="privados" />} />
        <Route path="/free-walking-tours" element={<PaginaTours variante="gratuitos" />} />
        <Route path="/experiencias" element={<PaginaTours variante="experiencias" />} />
        {/* Pagina propia de cada tour, una direccion por idioma */}
        <Route path="/tour/:id" element={<PaginaTour />} />
        <Route path="/en/tour/:id" element={<PaginaTour />} />
        <Route path="/ja/tour/:id" element={<PaginaTour />} />

        <Route path="/blogs" element={<PaginaBlogs />} />
        <Route path="/quienes-somos" element={<PaginaQuienesSomos />} />
        <Route path="/preguntas-frecuentes" element={<PaginaPreguntas />} />
        <Route path="/contacto" element={<PaginaContacto />} />

        {/* Pagina de cada socio: es a donde lleva el QR de su tarjeta.
            React Router ya da preferencia a /contacto sobre esta, asi que el
            formulario de contacto general no queda tapado. */}
        <Route path="/contacto/:socio" element={<PaginaContactoSocio />} />

        <Route
          path="/panel"
          element={
            <RutaProtegida>
              <PaginaPanel />
            </RutaProtegida>
          }
        />

        <Route path="*" element={<PaginaNoEncontrada />} />
      </Route>
    </Routes>
  );
}
