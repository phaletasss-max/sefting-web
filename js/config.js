/* ============================================================
   SEFTING — datos editables de la web.
   Lo que quede vacío ('') no se muestra en la página.
   ============================================================ */
window.SEFTING = {
  whatsapp: '',      // ⚠ número con código de país, sin + ni espacios: '51987654321'. Vacío → WhatsApp pide elegir el contacto.
  telefono: '',      // texto visible, ej. '987 654 321'
  horario: '',       // ej. 'Lun a Sáb · 8:00 a 18:00'
  email: '',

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

  marcas: ['Toyota', 'Hyundai', 'Kia', 'Nissan', 'Chevrolet', 'Suzuki', 'Mitsubishi', 'Volkswagen', 'Mazda', 'Honda', 'Renault', 'Changan', 'Great Wall', 'JAC', 'Otra'],
};
