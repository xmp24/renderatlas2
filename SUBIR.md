# How Many Countries Fit Inside Each Ocean? — paquete de subida

Canal de destino: **Atlas Of War** (channel ID `UCEEXgh3tEnMEejIboMADDOQ`, cuenta de Google propia).
Ojo: el 15-dic-2026 se subió una versión como `wP0SOJVgC5I`, con la monetización desactivada. Pregunta a Jordi si hay que borrarla y en qué canal está antes de duplicar nada.

## Contenido
- `video/`: el mp4 en 4 trozos de 90 MiB. Une con `bash video/join.sh`, que también comprueba el SHA256. Resultado: 1080p, EN, 312.564.658 bytes.
- `audio/`: pistas de doblaje AAC: ar, de, es-419, es-ES, fr, hi, id, it, ja, pa, pt-BR, ru, th, tr, ur. `en.m4a` es el audio original, para las pistas en-US y en-GB si se quieren.
- `miniaturas/ocean_1..5.jpg`: 5 opciones. La principal fue `ocean_3.jpg`; pon 3 en "Probar y comparar".
- `miniaturas/idiomas/<idioma>.jpg`: miniatura traducida para cada pista.
- `textos/titulos.txt`: 3 títulos, descripción EN con capítulos, fuentes y créditos.
- `textos/titles.json`: título y descripción de cada idioma, con las mismas claves que las pistas.

## Ajustes de subida
- Título EN: opción 1 de `titulos.txt`. Descripción EN completa.
- Idioma del vídeo: inglés. No es contenido para niños.
- Monetización ACTIVADA. Cuestionario de idoneidad: "Nada de lo anterior" en todas las categorías. Mid-rolls automáticos.
- Programar a la hora que diga Jordi (los largos de Atlas of War salen a las 21:00, hora de Madrid).
- Studio → Idiomas: por cada idioma, primero añade el audio (Publicar) y luego título y descripción de `titles.json` (Actualizar). Si al cerrar reaparece un diálogo vacío, elige "Descartar cambios". Para elegir el idioma de la lista, haz clic por JavaScript en el `tp-yt-paper-item`, no por coordenadas.
