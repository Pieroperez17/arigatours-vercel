/**
 * Partners B2B: agencias y plataformas que recomiendan los tours de
 * ArigaTours. Los mismos de la destacada "Partners" de Instagram.
 *
 * Los usa la portada (SeccionPartners.jsx) y la version del servidor
 * (backend/utilidades/paginaTour.js), para que Google lea lo mismo.
 * Para sumar uno: su logo redondo en /recursos/partners/ y una entrada aqui.
 */

export const PARTNERS = [
  {
    id: 'pangea',
    nombre: 'Pangea',
    url: 'https://www.pangea.es/',
    logo: '/recursos/partners/pangea.webp',
    tipo: { es: 'Agencia de viajes', en: 'Travel agency', ja: '旅行会社' },
  },
  {
    id: 'destino-nipon',
    nombre: 'Destino Nipón',
    url: 'https://destinonipon.es/',
    logo: '/recursos/partners/destino-nipon.webp',
    tipo: { es: 'Viajes a Japón', en: 'Japan travel', ja: '日本旅行' },
  },
  {
    id: 'civitatis',
    nombre: 'Civitatis',
    url: 'https://www.civitatis.com/',
    logo: '/recursos/partners/civitatis.webp',
    tipo: { es: 'Tours y actividades', en: 'Tours & activities', ja: 'ツアー・アクティビティ' },
  },
  {
    id: 'guruwalk',
    nombre: 'GuruWalk',
    url: 'https://www.guruwalk.com/',
    logo: '/recursos/partners/guruwalk.webp',
    tipo: { es: 'Free tours', en: 'Free tours', ja: 'フリーツアー' },
  },
];
