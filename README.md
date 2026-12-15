# 🦅 Juego Infantil 5 Años — Exploradores del Cielo (Edición Real)

Suite educativa interactiva (PWA) de **12 juegos sobre aves voladoras** pensada para **Educación Infantil (5 años)**, Pizarra Digital Interactiva (PDI), tablet y ordenador.

## ✨ Mejoras de esta Edición Real

- **🎵 Música realista multi-instrumento (`audio.js`)**: Motor de audio Web Audio con secuenciador sin saltos, reverberación de sala, compresor maestro y *auto-ducking* (baja automáticamente la música cuando habla el narrador):
  - *Aventura Orquestal*: trompa francesa, cuerdas, arpa y timbales.
  - *Bosque Vivo*: flauta de bosque, arpa acústica y trinos suaves de pájaros.
  - *Marimba Arcade*: marimba de madera, piano y percusión ligera.
  - *Piano Acústico*: arpegios cálidos con armónicos naturales.
- **🐦 Sonidos reales y cantos de aves**: Ulular de búho, grito de águila/halcón, zumbido de colibrí, crotoreo de cigüeña, cantos de aves en el Museo Real, aleteos de plumas, mordiscos del Comecocos y clics de madera en la ruleta.
- **🎮 Comecocos del Colibrí renovado (`games-arcade.js`)**: Laberinto tropical real con 3 mapas rotatorios, túneles laterales, bolitas de polen, 6 flores exóticas, **2 Súper-Flores doradas (Power-Up)** que vuelven azules y asustados a los perseguidores para poder ahuyentarlos, 3 vidas ❤️❤️❤️ y giro asistido suave para niños de 5 años.
- **🕹️ Movimiento fluido a 60/120 fps (`canvas-art.js`)**: Aves dibujadas y animadas en Canvas (aleteo dinámico, inclinación en curvas, ojos que siguen al objetivo, estelas de plumas y partículas), paisajes nocturnos con luna y luciérnagas y montañas alpinas con paralaje. Compatible con **táctil/arrastre, cruceta continua y teclado (flechas / WASD)**.
- **🎡 Ruleta Escolar de Feria**: Luces perimetrales animadas, clavijas doradas y puntero con rebote físico + gestión de turnos del aula (24 alumnos o lista personalizada 1–25).

## 📁 Estructura del proyecto

- `index.html` — Interfaz, menú principal, ruleta, puntuaciones y juegos 4 al 11.
- `audio.js` — Motor de música multi-instrumento, reverb y efectos de sonido/cantos reales.
- `canvas-art.js` — Renderizado animado en Canvas 2D (aves articuladas, escenarios con paralaje, nubes 3D y partículas).
- `games-arcade.js` — Juegos de acción con física *delta-time* (Búho Nocturno, Comecocos del Colibrí, Águila de las Sumas y Caza de Nubes 360°).
- `manifest.json`, `sw.js`, `icon.svg` — Soporte PWA instalable y modo offline.
