# sefting-web

Web de **SEFTING E.I.R.L.**, taller automotriz en El Tambo, Huancayo: página clásica de servicios con un **cotizador 3D**. El cliente pone la placa y los datos de su auto, el 3D cambia al tipo de auto (sedán, hatchback, SUV, pick-up o van) y al color que elige, marca los servicios sobre el modelo y obtiene el link de WhatsApp con el mensaje listo **y una imagen de su cotización** para adjuntar en el chat.

Sitio estático (HTML + CSS + JS, sin build). En Vercel: Framework Preset **Other**, sin comando de build, directorio raíz `/`.

## Secciones

Inicio · Nosotros · Servicios · Repuestos · **Cotiza en 3D** · Cómo funciona · Ubicación (Google Maps) · Contacto · pie, más el botón flotante de WhatsApp.

## Archivos

| Archivo | Qué hace |
|---|---|
| `index.html` | toda la página |
| `css/site.css` | estilos; tablet ≤1024 px, móvil ≤640 px |
| `js/config.js` | **datos editables**: WhatsApp, teléfono, horario, correo, dirección, servicios, tipos de auto, colores, modelos por marca, marcas |
| `js/site.js` | menú, cabecera, tarjetas de servicio, datos de contacto, animaciones |
| `js/cotiza.js` | formulario del cotizador, tipo de auto según el modelo, mensaje de WhatsApp e imagen (funciona aunque el 3D no cargue) |
| `js/car3d.js` | auto 3D con three.js (CDN jsdelivr): carrocería y color, placa en vivo, puntos de servicio, cámara, captura para la imagen |
| `js/bodies.js` | las 5 carrocerías: perfil lateral de cada una (el 3D se extruye de ahí) |
| `js/ficha.js` | imagen de la cotización (PNG 1080×1350): logo, auto, placa, datos y servicios |
| `img/` | fotos (Pexels) |

## Cotizador: tipo de auto, color e imagen

- Al escribir el modelo, el tipo de auto se elige solo con la lista `modelos` de `js/config.js` (Hilux → pick-up, RAV4 → SUV, Civic → sedán, Swift → hatchback, H-1 → van). Si la marca está vacía, también la completa. Si el cliente toca otro tipo, se respeta su elección.
- El 3D es **referencial del tipo de auto**, no del modelo exacto (lo dice la imagen).
- **Enviar por WhatsApp** descarga `cotizacion-PLACA.png` y abre el chat con el mensaje; el cliente adjunta la imagen con el clip. En celulares que lo permiten aparece además **Compartir imagen** (menú de compartir del teléfono, imagen + texto).

Para probar en local hace falta un servidor (los módulos no cargan desde `file://`): `npx serve` o la extensión Live Server de VS Code.

## ⚠ Antes de publicar, confirmar con SEFTING

- [ ] **Número de WhatsApp**, en `js/config.js` → `whatsapp: '51XXXXXXXXX'`. Mientras esté vacío, WhatsApp pide elegir el contacto.
- [ ] Teléfono, horario y correo (`js/config.js`). Si quedan vacíos, no se muestran.
- [ ] **Dirección del taller**: hoy es el domicilio fiscal de la Consulta RUC (Av. Ricardo Palma 139, El Tambo). Si el taller está en otro lugar, cambiarla en `index.html` (topbar, ubicación, mapa, pie) y en `js/config.js` → `direccion` (sale en la imagen de la cotización).
- [x] Lista de servicios (del cliente, 08/12/2026): frenos, suspensión, dirección, embrague, afinamiento de motor, mantenimiento preventivo según tipo de aceite, conversión a GLP, grúa con rampa, más diagnóstico general.
- [ ] Confirmar que «breage» del cliente es **embrague**.
- [ ] Descripciones de cada servicio (`js/config.js`): son referenciales.
- [ ] ¿Se agregan más servicios? (el cliente dijo «y así»). Se añaden en `js/config.js`; para que salgan en el 3D, también un punto en `hotspotsFor()` de `js/car3d.js`.
- [ ] Modelos más comunes en Huancayo: completar la lista `modelos` de `js/config.js` (modelo → tipo de auto).
- [ ] **Logo real**: el actual (hexágono con la S) es provisional, está en el `<symbol id="logo-mark">` de `index.html`.
- [ ] **Fotos reales**: todas son de stock. Reemplazar sobre todo `img/taller.jpg` (ubicación) por la **fachada del local** y `img/nosotros.jpg` por el equipo.

## Fotos (Pexels, licencia libre: https://www.pexels.com/license/)

| Archivo | Foto |
|---|---|
| hero.jpg | https://www.pexels.com/photo/15489246/ |
| nosotros.jpg | https://www.pexels.com/photo/39062395/ |
| taller.jpg | https://www.pexels.com/photo/33814734/ |
| srv-mantenimiento.jpg | https://www.pexels.com/photo/13065697/ |
| srv-frenos.jpg | https://www.pexels.com/photo/6870307/ |
| srv-suspension.jpg | https://www.pexels.com/photo/15489247/ |
| srv-direccion.jpg | https://www.pexels.com/photo/31097241/ |
| srv-embrague.jpg | https://www.pexels.com/photo/15526437/ |
| srv-afinamiento.jpg | https://www.pexels.com/photo/12555015/ |
| srv-glp.jpg | https://www.pexels.com/photo/12377482/ (provisional: surtidor, no kit GLP) |
| srv-grua.jpg | https://www.pexels.com/photo/10061763/ |
| repuestos.jpg | https://www.pexels.com/photo/6870299/ |

Datos de la empresa: Consulta RUC (SUNAT, 08/12/2026), RUC 20602466516, inicio de actividades 01/10/2017.
