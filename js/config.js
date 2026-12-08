/* ============================================================
   SEFTING — datos editables de la web.
   Lo que quede vacío ('') no se muestra en la página.
   ============================================================ */
window.SEFTING = {
  whatsapp: '',      // ⚠ número con código de país, sin + ni espacios: '51987654321'. Vacío → WhatsApp pide elegir el contacto.
  telefono: '',      // texto visible, ej. '987 654 321'
  horario: '',       // ej. 'Lun a Sáb · 8:00 a 18:00'
  email: '',
  direccion: 'Av. Ricardo Palma 139, El Tambo, Huancayo',   // sale en la imagen de la cotización
  ruc: '20602466516',

  /* Servicios: tarjetas, cotizador y pie de página.
     ⚠ Descripciones referenciales: confirmar con SEFTING. */
  servicios: [
    { id: 'mantenimiento', nombre: 'Mantenimiento preventivo', img: 'img/srv-mantenimiento.jpg',
      desc: 'Cambio de aceite según el tipo que usa tu motor (mineral, semisintético o sintético), filtros y revisión general.',
      opcion: { pregunta: 'Tipo de aceite', etiqueta: 'aceite', valores: ['Mineral', 'Semisintético', 'Sintético', 'No sé'] } },
    { id: 'frenos', nombre: 'Frenos', img: 'img/srv-frenos.jpg',
      desc: 'Pastillas, discos, zapatas y líquido de frenos. Revisión y cambio con prueba en ruta.' },
    { id: 'suspension', nombre: 'Suspensión', img: 'img/srv-suspension.jpg',
      desc: 'Amortiguadores, resortes, rótulas y bujes. Diagnóstico de ruidos y golpes.' },
    { id: 'direccion', nombre: 'Dirección', img: 'img/srv-direccion.jpg',
      desc: 'Terminales, cremallera y bomba de dirección. Juego y vibraciones en el timón.' },
    { id: 'embrague', nombre: 'Embrague', img: 'img/srv-embrague.jpg',
      desc: 'Cambio de kit de embrague (disco, prensa y collarín) y regulación.' },
    { id: 'afinamiento', nombre: 'Afinamiento de motor', img: 'img/srv-afinamiento.jpg',
      desc: 'Bujías, filtros, limpieza de inyectores y cuerpo de aceleración.' },
    { id: 'glp', nombre: 'Conversión a GLP', img: 'img/srv-glp.jpg',
      desc: 'Convertimos tu auto para que funcione también a gas (GLP).' },
    { id: 'grua', nombre: 'Grúa con rampa', img: 'img/srv-grua.jpg',
      desc: 'Trasladamos tu vehículo al taller en grúa con rampa.',
      opcion: { pregunta: '¿Dónde recogemos tu auto?', etiqueta: 'recojo en', tipo: 'texto', placeholder: 'Distrito o dirección' } },
    { id: 'diagnostico', nombre: 'Diagnóstico general', img: '',
      desc: '¿No sabes qué tiene? Revisamos tu auto y te decimos qué necesita.' },
  ],

  /* carrocerías del auto 3D (las formas están en js/bodies.js) */
  carrocerias: [['sedan', 'Sedán'], ['hatch', 'Hatchback'], ['suv', 'SUV'], ['pickup', 'Pick-up'], ['van', 'Van']],

  /* colores (m = metalizado, r = rugosidad de la pintura) */
  colores: [
    { n: 'Blanco', c: '#eeeeea', m: 0.1, r: 0.3 }, { n: 'Plata', c: '#b4b8bd', m: 0.8, r: 0.3 }, { n: 'Gris', c: '#555960', m: 0.6, r: 0.32 },
    { n: 'Negro', c: '#0e0f11', m: 0.4, r: 0.25 }, { n: 'Rojo', c: '#9a0f14', m: 0.35, r: 0.34 }, { n: 'Guinda', c: '#560c17', m: 0.5, r: 0.3 },
    { n: 'Azul', c: '#1b3a74', m: 0.55, r: 0.3 }, { n: 'Celeste', c: '#7aa9c9', m: 0.3, r: 0.32 }, { n: 'Verde', c: '#1d4a34', m: 0.5, r: 0.3 },
    { n: 'Beige', c: '#c6b596', m: 0.4, r: 0.32 }, { n: 'Naranja', c: '#d2561f', m: 0.3, r: 0.34 }, { n: 'Amarillo', c: '#e2b21c', m: 0.2, r: 0.34 },
  ],

  /* modelos frecuentes → carrocería (sirve para sugerir el modelo y cambiar el 3D solo) */
  modelos: {
    Toyota: { Yaris: 'sedan', Corolla: 'sedan', 'Corolla Cross': 'suv', Etios: 'sedan', Agya: 'hatch', Raize: 'suv', Rush: 'suv', RAV4: 'suv', Fortuner: 'suv', Prado: 'suv', 'Land Cruiser': 'suv', Avanza: 'van', Hiace: 'van', Hilux: 'pickup' },
    Hyundai: { Accent: 'sedan', Elantra: 'sedan', i10: 'hatch', 'Grand i10': 'hatch', Venue: 'suv', Creta: 'suv', Tucson: 'suv', 'Santa Fe': 'suv', 'H-1': 'van', Staria: 'van', H100: 'pickup' },
    Kia: { Rio: 'sedan', Soluto: 'sedan', Cerato: 'sedan', Picanto: 'hatch', Soul: 'hatch', Sonet: 'suv', Seltos: 'suv', Sportage: 'suv', Sorento: 'suv', K2700: 'pickup' },
    Nissan: { Versa: 'sedan', Sentra: 'sedan', March: 'hatch', Kicks: 'suv', Qashqai: 'suv', 'X-Trail': 'suv', Frontier: 'pickup', Navara: 'pickup', Urvan: 'van' },
    Chevrolet: { Sail: 'sedan', Onix: 'sedan', Aveo: 'sedan', Spark: 'hatch', Groove: 'suv', Tracker: 'suv', Captiva: 'suv', 'D-Max': 'pickup', Colorado: 'pickup', N300: 'van' },
    Suzuki: { Dzire: 'sedan', Ciaz: 'sedan', Swift: 'hatch', Celerio: 'hatch', Alto: 'hatch', Baleno: 'hatch', 'S-Presso': 'hatch', Vitara: 'suv', Jimny: 'suv', Ertiga: 'van', APV: 'van' },
    Mitsubishi: { Mirage: 'hatch', ASX: 'suv', Outlander: 'suv', Montero: 'suv', Xpander: 'van', L200: 'pickup' },
    Volkswagen: { Voyage: 'sedan', Virtus: 'sedan', Jetta: 'sedan', Gol: 'hatch', Polo: 'hatch', 'T-Cross': 'suv', Tiguan: 'suv', Amarok: 'pickup' },
    Mazda: { 'Mazda 3': 'sedan', 'Mazda 2': 'hatch', 'CX-3': 'suv', 'CX-30': 'suv', 'CX-5': 'suv', 'BT-50': 'pickup' },
    Honda: { City: 'sedan', Civic: 'sedan', Accord: 'sedan', Fit: 'hatch', 'WR-V': 'suv', 'HR-V': 'suv', 'CR-V': 'suv', Pilot: 'suv' },
    Renault: { Logan: 'sedan', Sandero: 'hatch', Kwid: 'hatch', Duster: 'suv', Koleos: 'suv', Oroch: 'pickup' },
    Changan: { Alsvin: 'sedan', CS15: 'suv', CS35: 'suv', CS55: 'suv', Hunter: 'pickup', Star: 'van' },
    'Great Wall': { 'Haval H6': 'suv', Wingle: 'pickup', Poer: 'pickup' },
    JAC: { J4: 'sedan', S2: 'suv', S3: 'suv', T6: 'pickup', T8: 'pickup', Refine: 'van' },
  },

  marcas: ['Toyota', 'Hyundai', 'Kia', 'Nissan', 'Chevrolet', 'Suzuki', 'Mitsubishi', 'Volkswagen', 'Mazda', 'Honda', 'Renault', 'Changan', 'Great Wall', 'JAC', 'Otra'],
};
