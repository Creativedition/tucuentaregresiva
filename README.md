# Tu cuenta regresiva

Página web para poner tu nombre, decorar un cohete, encenderlo dejando el dedo en la pantalla (o el clic sostenido), girarlo hacia los lados mientras suena la cuenta del 10 al 1 y verlo estallar en luces con tu mensaje de feliz año nuevo. Al final sale un video de unos 15 segundos para compartir. Creado por Creativedition y Navi.

- Si se suelta el dedo antes del 1, el cohete se ceba y sale "Reintentar". En el 1 ya se va solo.
- El cohete es la varilla de luz y sonido, con el año viejo pintado; sale de una calle mexicana (`js/mexico.js`) y truena sobre la ciudad. Los fuegos están en `js/fuegos.js`.
- El video repite el lanzamiento con las mismas vueltas que dio cada quien.
- No pide registro ni tiene servidor: el nombre, el diseño y el último video se guardan en el celular de cada quien.
- Es una página sin paso de compilación: basta con servir esta carpeta.
- Nombre de la app, crédito, año y tiempos: `js/config.js`. Varillas, adornos y colores: `js/cohete.js`. Letras: `js/letras.js`. Tomas y animación: `js/escena.js`.
- Sonido: `audio/lanzamiento.mp3` trae todo junto (música original, cohete, voz sintética y truenos) con los tiempos de `js/config.js`. `audio/ceba.mp3` es la corneta y `audio/fiesta.mp3` los fuegos que se repiten mientras se arma el video.
- Al publicar cambios: subir todos los `?v=` y el número de `sw.js`. Si la página se muda, cambiar `og:image` en `index.html`.

De terceros: Mediabunny y su codificador AAC (`vendor/`, con sus licencias) y las letras de `fuentes/` (licencia OFL). La voz de la cuenta se hizo con SVOX Pico (Apache 2.0).
