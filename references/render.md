# Generar los archivos

Usa Node.js 22 o compatible, @napi-rs/canvas 0.1.100 y FFmpeg con libx264 para el MP4. El HTML y los PNG no requieren FFmpeg. Los archivos WOFF2 y sus licencias están en assets. Renderiza localmente.

Sustituye `SKILL` por la ruta absoluta de la carpeta de la skill y usa un destino nuevo bajo el espacio de trabajo. Si la biblioteca gráfica ya está disponible, omite la instalación. Si falta, ejecuta `npm ci --ignore-scripts --no-audit --no-fund` en la carpeta instalada. Si es de solo lectura, copia la skill en un directorio de trabajo privado y ejecuta los comandos desde allí.

```sh
node "SKILL/scripts/render.cjs" /ruta/guion.json /ruta/prueba proof
node "SKILL/scripts/render.cjs" /ruta/guion.json /ruta/entrega all
```

Modos disponibles

- `proof` escribe un JPG por escena para inspección previa.
- `story` produce story.html con páginas navegables sin conexión y card.png con el cierre.
- `card` solo dibuja la tarjeta de cierre.
- `video` genera wrapped.mp4 a 1080 × 1920, 30 fps, H.264, yuv420p, sin audio y con inicio rápido.
- `all` combina story y video. Cada modo incluye timeline.json con los intervalos en fotogramas.

El render del video puede tardar varios minutos (como referencia, 72 segundos para un video de 23 en un Mac). En Claude Code ejecuta `video` y `all` en segundo plano, porque un comando normal se corta a los 2 minutos por defecto, y espera el aviso de término antes de revisar el MP4. En otros agentes mantén la sesión activa hasta que termine. Si FFmpeg falla conserva el guion y renderiza en otro destino vacío. Si desearan más interactividad como búsqueda por proyecto, usa una copia de la plantilla HTML y solo los campos públicos de la base.

## Guion

Parte de example.json. Usa texto plano con caracteres latinos. Prepara cifras con separadores y moneda inequívocos. Los campos de texto no se traducen automáticamente.

- `language` usa es o en, `creator` es el alias público, `year` es una cadena y `period` indica fechas reales. `intro` e `intro2` son líneas breves. La marca de portada es Builder Wrapped.
- `groups` es una lista de objetos con `title` de dos líneas y `projects` con entre uno y cinco pares de nombre único y descripción corta. Intenta usar menos de 23 y 37 caracteres respectivamente. Si hay menos de cinco prioriza que tengan relación entre sí.
- `scenes` es una lista en orden narrativo. Termina con una escena summary. Cada escena de texto usa cadenas y cada `title` dos líneas cortas. Usa cifras coherentes entre escena, introducción y resumen.
- `months` dibuja un histograma de enero a diciembre. Requiere `series` con 12 enteros no negativos que sumen `value`, `unit`, `headline`, `caption` y `note`. Omítelo si la serie tiene huecos sin explicar.
- `rank` usa un total entero `value`, `unit`, `headline`, `suffix` y hasta cinco pares de etiqueta y número en `rows`. Ordena de mayor a menor. Las barras usan el valor máximo como escala.
- `orbit` presenta un contador entero `value`, `unit`, `headline` y `caption` junto a un objeto 3D. Úsalo para mostrar cobertura cuando un conteo sea parcial.
- `receipt` presenta dos pares de etiquetas e importes en `rows`, además de `title`, `headline`, `value` y `note`. Estos valores son cadenas ya formateadas. Úsalo para contrastar volumen e ingresos.
- `balance` compara dos pares de cadenas en `rows`. Añade `title`, `headline`, `caption` y `note`. Las dos franjas tienen ancho fijo.
- `burst` destaca una cifra corta `value` en texto, con `title`, `unit`, `caption` y `note`.
- `summary` usa `title`, cuatro pares de cadenas en `rows` y un cierre corto `note`. Este fotograma sirve de tarjeta.

## Última revisión

Comprueba que la duración resulte adecuada al encargo y que ningún titular, signo, moneda o etiqueta se corte. Si se pide un límite de duración, usa timeline.json para priorizar escenas o dividir en partes. No suprimas proyectos sin avisar. Revisa el primer y último fotograma y una muestra por escena. Confirma códec, duración y ausencia de audio con ffprobe.

```sh
ffprobe -v error -show_entries stream=codec_name,codec_type,width,height,r_frame_rate,nb_frames,duration -of compact /ruta/entrega/wrapped.mp4
```
