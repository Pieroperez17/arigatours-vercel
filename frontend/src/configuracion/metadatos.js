/**
 * Titulo y descripcion de cada pagina publica, por idioma.
 *
 * Todas las rutas comparten el mismo index.html, asi que sin esto Google
 * veria el mismo titulo en todas. Disenio.jsx los aplica al cambiar de ruta
 * o de idioma. Si una ruta no esta aqui, se queda con los del index.html.
 */

const MARCA = 'ArigaTours';

export const METADATOS = {
  '/': {
    es: {
      titulo: `${MARCA} — Tours privados y experiencias en Japón`,
      descripcion: 'Tours privados y experiencias culturales en Kioto, Osaka, Nara, Kobe, Tokio, Himeji y Kamakura, con guías locales en español, inglés, portugués y chino.',
    },
    en: {
      titulo: `${MARCA} — Private tours and experiences in Japan`,
      descripcion: 'Private tours and cultural experiences in Kyoto, Osaka, Nara, Kobe, Tokyo, Himeji and Kamakura, with local guides who speak English, Spanish, Portuguese and Chinese.',
    },
    ja: {
      titulo: `${MARCA} — 日本のプライベートツアーと体験`,
      descripcion: '京都・大阪・奈良・神戸・東京・姫路・鎌倉のプライベートツアーと文化体験。英語・スペイン語・ポルトガル語・中国語を話す現地ガイドがご案内します。',
    },
  },
  '/tours': {
    es: { titulo: `Tours en Japón | ${MARCA}`, descripcion: 'Todos los tours de ArigaTours por ciudad: Kioto, Osaka, Nara, Kobe, Tokio, Himeji y Kamakura.' },
    en: { titulo: `Tours in Japan | ${MARCA}`, descripcion: 'All ArigaTours tours by city: Kyoto, Osaka, Nara, Kobe, Tokyo, Himeji and Kamakura.' },
    ja: { titulo: `日本のツアー | ${MARCA}`, descripcion: '京都・大阪・奈良・神戸・東京・姫路・鎌倉のツアー一覧。' },
  },
  '/tours-privados': {
    es: { titulo: `Tours privados en Japón | ${MARCA}`, descripcion: 'Tours privados de 3, 5 u 8 horas solo para tu grupo, con guía local y transporte privado opcional.' },
    en: { titulo: `Private tours in Japan | ${MARCA}`, descripcion: 'Private 3, 5 or 8-hour tours just for your group, with a local guide and optional private transport.' },
    ja: { titulo: `日本のプライベートツアー | ${MARCA}`, descripcion: 'グループ専用の3・5・8時間のプライベートツアー。現地ガイド付き、専用車も手配できます。' },
  },
  '/experiencias': {
    es: { titulo: `Experiencias en Japón: cultura, gastronomía y sakura | ${MARCA}`, descripcion: 'Talleres, gastronomía, cultura samurái, maikos y experiencias de temporada de sakura en Kioto, Osaka, Nara, Kobe y Tokio.' },
    en: { titulo: `Experiences in Japan: culture, food and sakura | ${MARCA}`, descripcion: 'Workshops, food, samurai culture, maiko encounters and cherry blossom season experiences in Kyoto, Osaka, Nara, Kobe and Tokyo.' },
    ja: { titulo: `日本の体験：文化・グルメ・桜 | ${MARCA}`, descripcion: '京都・大阪・奈良・神戸・東京で、工芸体験、グルメ、侍文化、舞妓体験、桜シーズン限定の体験をご用意しています。' },
  },
  '/free-walking-tours': {
    es: { titulo: `Free walking tours en Japón | ${MARCA}`, descripcion: 'Free walking tours en Japón con guías locales: pagas lo que consideres al final.' },
    en: { titulo: `Free walking tours in Japan | ${MARCA}`, descripcion: 'Free walking tours in Japan with local guides: pay what you think it was worth at the end.' },
    ja: { titulo: `フリーウォーキングツアー | ${MARCA}`, descripcion: '現地ガイドによるフリーウォーキングツアー。料金はツアー後にお気持ちでお支払いください。' },
  },
  '/blogs': {
    es: { titulo: `Blog de viajes por Japón | ${MARCA}`, descripcion: 'Guías y consejos para viajar por Japón escritos por nuestros guías locales.' },
    en: { titulo: `Japan travel blog | ${MARCA}`, descripcion: 'Japan travel guides and tips written by our local guides.' },
    ja: { titulo: `日本旅行ブログ | ${MARCA}`, descripcion: '現地ガイドが書く日本旅行のガイドとヒント。' },
  },
  '/quienes-somos': {
    es: { titulo: `Quiénes somos | ${MARCA}`, descripcion: 'Conoce al equipo y a los guías de ArigaTours, que viven en Japón.' },
    en: { titulo: `About us | ${MARCA}`, descripcion: 'Meet the ArigaTours team and our guides, who live in Japan.' },
    ja: { titulo: `私たちについて | ${MARCA}`, descripcion: '日本在住のArigaToursチームとガイドをご紹介します。' },
  },
  '/preguntas-frecuentes': {
    es: { titulo: `Preguntas frecuentes | ${MARCA}`, descripcion: 'Cómo reservar, idiomas, qué incluye el precio, tours a medida, transporte privado, sakura y agencias: respuestas sobre los tours de ArigaTours en Japón.' },
    en: { titulo: `FAQ | ${MARCA}`, descripcion: 'How to book, languages, what the price includes, custom tours, private transport, sakura season and agencies: answers about ArigaTours tours in Japan.' },
    ja: { titulo: `よくある質問 | ${MARCA}`, descripcion: '予約方法、言語、料金に含まれるもの、オーダーメイド、専用車、桜シーズン、旅行会社について。ArigaToursのツアーに関するご質問にお答えします。' },
  },
  '/contacto': {
    es: { titulo: `Contacto | ${MARCA}`, descripcion: 'Escríbenos por WhatsApp o correo para planear tu tour en Japón.' },
    en: { titulo: `Contact | ${MARCA}`, descripcion: 'Message us on WhatsApp or by email to plan your tour in Japan.' },
    ja: { titulo: `お問い合わせ | ${MARCA}`, descripcion: 'WhatsAppまたはメールでツアーのご相談をお受けしています。' },
  },
};
