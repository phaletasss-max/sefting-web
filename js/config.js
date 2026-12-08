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
      desc: 'Cambio de aceite y filtros, revisión de niveles y check list según el kilometraje de tu auto.' },
    { id: 'frenos', nombre: 'Frenos', img: 'img/srv-frenos.jpg',
      desc: 'Pastillas, discos, zapatas y líquido de frenos. Revisión y cambio con prueba en ruta.' },
    { id: 'suspension', nombre: 'Suspensión y dirección', img: 'img/srv-suspension.jpg',
      desc: 'Amortiguadores, resortes, rótulas, terminales y bujes. Diagnóstico de ruidos y golpes.' },
    { id: 'motor', nombre: 'Motor y afinamiento', img: 'img/srv-motor.jpg',
      desc: 'Afinamiento, bujías, limpieza de inyectores, distribución y reparación de motor.' },
    { id: 'electrico', nombre: 'Sistema eléctrico', img: 'img/srv-electrico.jpg',
      desc: 'Batería, alternador, motor de arranque, luces y cableado. Búsqueda de fallas eléctricas.' },
    { id: 'estructuras', nombre: 'Soldadura y estructuras', img: 'img/srv-estructuras.jpg',
      desc: 'Parrillas, racks, barandas, refuerzos y soportes. Reparación por soldadura y fabricación a medida.' },
    { id: 'diagnostico', nombre: 'Diagnóstico general', img: '',
      desc: '¿No sabes qué tiene? Revisamos el auto y te decimos qué necesita.' },
  ],

  marcas: ['Toyota', 'Hyundai', 'Kia', 'Nissan', 'Chevrolet', 'Suzuki', 'Mitsubishi', 'Volkswagen', 'Mazda', 'Honda', 'Renault', 'Changan', 'Great Wall', 'JAC', 'Otra'],
};
