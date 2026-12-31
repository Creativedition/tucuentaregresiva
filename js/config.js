// Lo que se cambia seguido, en un solo lugar.
export const APP = "Tu cuenta regresiva";                      // nombre de la app (también va en index.html y manifest.webmanifest)
export const CREDITO = "Creado por Creativedition y Navi";
export const CLAVE = "tu-cuenta-regresiva";            // con esto empieza todo lo que se guarda en el celular, para no tocar otras páginas

// El año que llega: de julio a diciembre es el siguiente; de enero a junio, el que va corriendo.
export const anioDe = (f) => f.getFullYear() + (f.getMonth() >= 6 ? 1 : 0);
export const NUEVO = anioDe(new Date());
export const VIEJO = NUEVO - 1; // el que va pintado en el cohete y se truena
export const TEXTO = `te desea un feliz año ${NUEVO}`;

// Tiempos del lanzamiento, en segundos. El sonido (audio/lanzamiento.mp3) está hecho con estos mismos números.
export const DESPEGA = 0.9;    // se levanta de la plataforma
export const CUENTA = 1;       // cae el "10"…
export const PULSO = 0.8;      // …y luego un número cada 0.8 segundos
export const LIBRE = 8.2;      // en el "1" ya se va solo: se puede soltar el dedo
export const ESTALLA = 9;
export const NOMBRE = 9.7, RENGLON = 10.1, ANIO = 10.6; // van apareciendo las letras
export const CIERRE = 13;      // tarjeta final del video
export const DURA = 17.6;      // la dirección y el crédito se quedan unos 4 segundos
