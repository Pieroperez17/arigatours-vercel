/**
 * /preguntas-frecuentes: todas las preguntas en su propia direccion, con su
 * titulo y su FAQPage. La portada muestra solo las primeras y enlaza aqui.
 * El servidor entrega estas mismas preguntas ya escritas en el HTML
 * (backend/utilidades/paginaTour.js, partesListado).
 */

import CabeceraPagina from '../componentes/CabeceraPagina.jsx';
import PreguntasFrecuentes from '../componentes/PreguntasFrecuentes.jsx';
import LlamadaFinal from '../componentes/LlamadaFinal.jsx';
import { usarIdioma } from '../contexto/ContextoIdioma.jsx';

export default function PaginaPreguntas() {
  const { t } = usarIdioma();

  return (
    <>
      <CabeceraPagina
        entradilla={t.preguntasEntradilla}
        titulo={t.preguntasTitulo}
        subtitulo={t.preguntasPaginaSubtitulo}
        kanji="問"
      />
      <PreguntasFrecuentes completa />
      <LlamadaFinal />
    </>
  );
}
