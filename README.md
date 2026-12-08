# sefting-web

Landing de **SEFTING E.I.R.L.**, taller automotriz en El Tambo, Huancayo: un **simulador de servicios** en 4 pasos (Vehículo → Servicio → Repuestos → Cotización) que termina en un mensaje de WhatsApp con lo elegido.

Sitio estático: HTML + CSS + JS, sin librerías ni build. Vercel lo publica tal cual (Framework Preset: *Other*, sin comando de build, directorio raíz `/`).

## Estructura

| Archivo | Qué hace |
|---|---|
| `index.html` | marcado: escena oscura (pasos 1-3) y panel claro (cotización) |
| `css/styles.css` | estilos, tablet ≤1100 px, móvil ≤600 px |
| `js/engine.js` | tweens con `requestAnimationFrame`, curvas, tablas de radios |
| `js/vehicles.js` | vehículos dibujados en SVG (lateral, superior, ícono) |
| `js/services.js` | servicios, tipos de repuesto, íconos y capas de rayos X |
| `js/app.js` | estado, construcción del DOM, layout y cámara |
| `js/flow.js` | transiciones entre pasos y cola de pedidos |
| `js/input.js` | pestañas, botones, rueda, toque, teclas, flecha y arranque |

## Cómo se usa

- Las **pestañas** y **Siguiente paso** son lo único que cambia de paso.
- Rueda, deslizar y flechas ↑/↓ recorren las opciones del paso actual (←/→ en Vehículo). Clic en una opción solo la previsualiza.
- Enlace directo a un estado: `#paso=2&veh=1&svc=3&rep=0` (paso 0-3; veh 0-4; svc 0-5; rep 0-3).
- Depuración: `#lento=5` hace todas las animaciones 5 veces más lentas.

## Pendiente de confirmar con SEFTING

- [ ] **Número de WhatsApp** → constante `WHATSAPP` en `js/app.js` (formato `51XXXXXXXXX`). Mientras esté vacía, el botón abre WhatsApp para elegir el contacto.
- [ ] Lista de **servicios** y lo que **incluye** cada uno (`js/services.js`): hoy es referencial.
- [ ] Tipos de **repuesto** ofrecidos.
- [ ] Logo, fotos reales del taller, horario y redes.

Datos de la empresa tomados de la Consulta RUC (SUNAT, 08/12/2026): RUC 20602466516, domicilio fiscal Av. Ricardo Palma 139, El Tambo, Huancayo; inicio de actividades 01/10/2017.
