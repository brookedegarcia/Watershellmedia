/* Watershell Media: site settings and the events service tree.
   If you change the SERVICE_TREE, update SERVICES in google-apps-script/events-inquiry.gs to match. */
window.WS_CONFIG = {
  booking: 'https://calendar.app.google/1UcWvwjwaLjuqKN36',
  email: 'info@watershellmedia.com',
  endpoints: {
    // Social media inquiry script (already deployed)
    social: 'https://script.google.com/macros/s/AKfycbwieyZGn4HDS57F3zTuxmkFKXngp9ALg6ijTYghrWjivAB0uid7rB9DwsDtRfYYVP-u/exec',
    // Events & production script
    events: 'https://script.google.com/macros/s/AKfycbz8eWmp1VTaAuztkbamC6AH15JsVyjrvD22QTwUq9Vaf62jXfHURoSN9uRypuLPkMoufg/exec'
  }
};

window.WS_SERVICE_TREE = [
  {
    key: 'wedding', label: 'Wedding', icon: '◇',
    blurb: 'Photography and film of your wedding day, in English, Spanish or both.',
    groups: [
      { key: 'capture', label: 'What would you like?', multi: true, options: [
        ['photo', 'Photography'],
        ['video', 'Wedding film'],
        ['audio', 'Studio-quality audio of vows & toasts']
      ]},
      { key: 'language', label: 'What language is the ceremony?', multi: false, options: [
        ['english', 'English'],
        ['spanish', 'Spanish'],
        ['bilingual', 'Bilingual']
      ]}
    ]
  },
  {
    key: 'live', label: 'Live Event', icon: '◉',
    blurb: 'Any live event: video, photography and audio recording, together or on their own.',
    groups: [
      { key: 'type', label: 'What kind of event?', multi: false, options: [
        ['corporate', 'Corporate & conference'],
        ['music', 'Concert & music performance'],
        ['celebration', 'Celebration or party'],
        ['nonprofit', 'Nonprofit & fundraiser'],
        ['other', 'Other event']
      ]},
      { key: 'capture', label: 'What should we capture?', multi: true, options: [
        ['video', 'Video'],
        ['photo', 'Photography'],
        ['audio', 'Live audio recording']
      ]}
    ]
  },
  {
    key: 'brand', label: 'Brand Video', icon: '▶',
    blurb: 'Story-led videos that show people who you are and why you.',
    groups: [
      { key: 'type', label: 'What kind of video?', multi: true, options: [
        ['story', 'Brand story'],
        ['showcase', 'Product or service showcase'],
        ['promo', 'Promo or commercial'],
        ['social', 'Social media content'],
        ['other', 'Something else']
      ]}
    ]
  },
  {
    key: 'photo', label: 'Photography', icon: '◐',
    blurb: 'Photo sessions outside of live events.',
    groups: [
      { key: 'type', label: 'What kind of photos?', multi: true, options: [
        ['headshots', 'Headshots & team photos'],
        ['product', 'Product & brand photos'],
        ['lifestyle', 'Lifestyle & portraits'],
        ['other', 'Something else']
      ]}
    ]
  },
  {
    key: 'music', label: 'Music Production', icon: '♪',
    blurb: 'From recording to the final master, plus music videos.',
    groups: [
      { key: 'type', label: 'What do you need?', multi: true, options: [
        ['recording', 'Recording'],
        ['mixing', 'Mixing & mastering'],
        ['full', 'Full production (record to master)'],
        ['video', 'Music video']
      ]}
    ]
  },
  {
    key: 'podcast', label: 'Podcast & Voiceover', icon: '◎',
    blurb: 'Clean, professional voice recording and editing.',
    groups: [
      { key: 'type', label: 'What do you need?', multi: true, options: [
        ['podcast', 'Podcast recording & editing'],
        ['voiceover', 'Voiceover recording'],
        ['other', 'Something else']
      ]}
    ]
  }
];

/* Spanish labels (neutral Latin American Spanish). Same keys, so submissions are identical. */
window.WS_TREE_ES = {
  wedding: { label: 'Boda', blurb: 'Fotografía y video de tu boda, en inglés, español o ambos.', groups: {
    capture: { label: '¿Qué te gustaría?', options: { photo: 'Fotografía', video: 'Video de boda', audio: 'Audio profesional de votos y brindis' } },
    language: { label: '¿En qué idioma es la ceremonia?', options: { english: 'Inglés', spanish: 'Español', bilingual: 'Bilingüe' } } } },
  live: { label: 'Evento en vivo', blurb: 'Cualquier evento en vivo: video, fotografía y grabación de audio, juntos o por separado.', groups: {
    type: { label: '¿Qué tipo de evento?', options: { corporate: 'Corporativo y conferencias', music: 'Concierto y presentación musical', celebration: 'Celebración o fiesta', nonprofit: 'Organización sin fines de lucro y recaudación de fondos', other: 'Otro evento' } },
    capture: { label: '¿Qué debemos capturar?', options: { video: 'Video', photo: 'Fotografía', audio: 'Grabación de audio en vivo' } } } },
  brand: { label: 'Video de marca', blurb: 'Videos que cuentan tu historia y muestran quién eres y por qué elegirte.', groups: {
    type: { label: '¿Qué tipo de video?', options: { story: 'Historia de marca', showcase: 'Presentación de producto o servicio', promo: 'Promocional o comercial', social: 'Contenido para redes sociales', other: 'Otra cosa' } } } },
  photo: { label: 'Fotografía', blurb: 'Sesiones de fotos fuera de eventos en vivo.', groups: {
    type: { label: '¿Qué tipo de fotos?', options: { headshots: 'Retratos profesionales y fotos de equipo', product: 'Fotos de producto y marca', lifestyle: 'Estilo de vida y retratos', other: 'Otra cosa' } } } },
  music: { label: 'Producción musical', blurb: 'Desde la grabación hasta el máster final, y también videos musicales.', groups: {
    type: { label: '¿Qué necesitas?', options: { recording: 'Grabación', mixing: 'Mezcla y masterización', full: 'Producción completa (de la grabación al máster)', video: 'Video musical' } } } },
  podcast: { label: 'Podcast y locución', blurb: 'Grabación y edición de voz limpia y profesional.', groups: {
    type: { label: '¿Qué necesitas?', options: { podcast: 'Grabación y edición de podcast', voiceover: 'Grabación de locución', other: 'Otra cosa' } } } }
};
if (document.documentElement.lang === 'es') {
  window.WS_SERVICE_TREE.forEach(function(c) {
    var t = window.WS_TREE_ES[c.key]; if (!t) return;
    c.label = t.label; c.blurb = t.blurb;
    c.groups.forEach(function(g) {
      var tg = t.groups[g.key]; if (!tg) return;
      g.label = tg.label;
      g.options = g.options.map(function(o) { return [o[0], tg.options[o[0]] || o[1]]; });
    });
  });
}
