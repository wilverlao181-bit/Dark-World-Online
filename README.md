# Dark World Online — prototipo 0.1

Este proyecto es una primera base jugable para Android mediante navegador y se puede instalar como PWA. Incluye movimiento táctil/teclado, selección de seis clases (incluidos Druida y Chamán), monstruos, ataques y sincronización de jugadores por WebSocket.

## Ejecutar en una computadora
1. Instala Node.js 18 o superior.
2. Abre una terminal en esta carpeta.
3. Ejecuta `npm install`
4. Ejecuta `npm start`
5. Abre `http://localhost:3000`

## Jugar desde Android y activar el multijugador
El servidor debe estar publicado en un hosting Node.js con soporte WebSocket. Sube esta carpeta a un servicio como Render o Railway, configura el comando de inicio `npm start` y usa el puerto indicado por `PORT`. Abre la URL HTTPS pública desde Chrome en Android. Para instalar: menú de Chrome → Añadir a pantalla de inicio.

## Importante
- Esta versión es un prototipo inicial, no un MMORPG comercial terminado.
- Para multijugador entre teléfonos, todos deben entrar a la misma URL pública del servidor.
- La conexión WebSocket funciona como `wss://` cuando el sitio usa HTTPS.
- Todavía faltan cuentas seguras, persistencia de personajes/objetos, guardado de progreso, chat, inventario, misiones, PvP, economía y protección anti-trampas.
- No compartas contraseñas ni datos personales dentro del prototipo.
