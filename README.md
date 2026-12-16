# Builder Wrapped

¿Qué construiste este año? ¿Qué llegó a manos de alguien y qué dejaste en pausa? **Builder Wrapped** es una skill para Claude Code y Codex que te ayuda a reconstruir tu año proyecto por proyecto y contarlo en una historia navegable, una tarjeta y un video vertical.

![Cuatro escenas de una historia ficticia con tres proyectos, actividad mensual y horas estimadas por proyecto](docs/preview.jpg)

*La demo usa tres proyectos inventados, un mapa de playas accesibles, un recetario colaborativo y un reloj de lectura. Todos los nombres y las cifras del ejemplo son ficticios.*

[Instalación](#instalación) · [Crea tu wrapped](#crea-tu-wrapped) · [Prueba la demo](#prueba-la-demo) · [Privacidad](#privacidad)

## Instalación

Puedes empezar con una lista de proyectos y una conversación en Claude Code o Codex. Para generar archivos necesitas [Node.js 22 o superior](https://nodejs.org/) con npm. El video requiere [FFmpeg](https://ffmpeg.org/download.html) con `libx264`. El análisis opcional de repositorios locales requiere Git y Python 3.9 o superior.

### En Claude Code

Claude Code busca las skills personales en `~/.claude/skills/`. En macOS o Linux, copia la URL de **Code → HTTPS**, ejecuta este bloque y pégala cuando te la pida.

```sh
(
  set -e
  printf 'URL HTTPS del repositorio: '
  read -r repo
  destino="$HOME/.claude/skills/builder-wrapped"
  mkdir -p "$HOME/.claude/skills"
  git clone -- "$repo" "$destino"
  cd "$destino"
  npm ci --ignore-scripts --no-audit --no-fund
)
```

Abre una sesión nueva y escribe `/builder-wrapped`, o pide tu wrapped con tus palabras. Para instalarla solo en un proyecto, usa su carpeta `.claude/skills/builder-wrapped/`.

### En Codex con Git en macOS o Linux

En **Code → HTTPS**, copia la URL de este repositorio. Ejecuta este bloque en una terminal y pega la URL cuando te la pida.

```sh
(
  set -e
  printf 'URL HTTPS del repositorio: '
  read -r repo
  destino="$HOME/.agents/skills/builder-wrapped"
  mkdir -p "$HOME/.agents/skills"
  git clone -- "$repo" "$destino"
  cd "$destino"
  npm ci --ignore-scripts --no-audit --no-fund
)
```

### En Codex desde un ZIP en cualquier sistema

1. Descarga **Code → Download ZIP** y descomprime el archivo.
2. Renombra la carpeta que contiene `SKILL.md` a `builder-wrapped` y muévela a `~/.agents/skills/`. En Windows usa `%USERPROFILE%\.agents\skills\`.
3. Abre una terminal en esa carpeta y ejecuta `npm ci --ignore-scripts --no-audit --no-fund`.

En ambos casos abre una conversación nueva en Codex y escribe `$builder-wrapped`. Si la skill no aparece, comprueba que la ruta termine en `.agents/skills/builder-wrapped/SKILL.md` y reinicia Codex. También puedes [instalarla solo para un proyecto](https://developers.openai.com/codex/skills/) en su carpeta `.agents/skills/`.

## Crea tu Wrapped

Abre en Claude Code o Codex una carpeta privada donde quieras guardar el resultado. Copia este mensaje y ajusta el periodo y el alcance. En Claude Code escribe `/builder-wrapped` en lugar de `$builder-wrapped`.

> Usa $builder-wrapped para contar mi último año. Empieza preguntándome qué proyectos hice y cuáles puedo mostrar. Separa lo que lancé, lo que probé y lo que quedó en ideas. Pregúntame qué aprendí y qué cifras puedo confirmar. Antes de generar archivos, enséñame la selección y los totales. Quiero una historia en español, una tarjeta y un video vertical sin audio. Guarda todo aquí, sin publicarlo.

1. **Elige las fuentes.** Puedes dictar una lista o indicar qué repositorios puede leer el asistente. Si usas Git, confirma tus correos de autor, el periodo y la zona horaria. Agrupa los repositorios que pertenecen al mismo producto.
2. **Completa lo que falta.** Cuenta cuál fue tu papel y qué cambió para los usuarios. Puedes aportar horas, ingresos, gastos o consumo de IA. Marca las estimaciones y deja en blanco lo que desconozcas. Un commit por sí solo no dice cuántas horas trabajaste.
3. **Edita la historia.** Revisa qué nombres, cifras y aprendizajes quieres mostrar. Pide una prueba de cada escena y ajusta los textos largos antes de generar el video.
4. **Abre los archivos.** Recorre la historia con las flechas del teclado o desliza en el móvil. Comprueba los nombres y totales del cierre antes de compartir.

| Archivo | Qué contiene |
| --- | --- |
| `story.html` | Historia que puedes abrir sin conexión en el navegador |
| `card.png` | Tarjeta vertical con las cuatro cifras de cierre |
| `wrapped.mp4` | Video 9:16 de 1080 × 1920 a 30 fps, H.264 sin audio, para Reels o TikTok |
| `timeline.json` | Inicio y duración de cada escena para editar el montaje |

## Prueba la demo

Desde la carpeta de la skill, ejecuta `npm run demo`. Abre `demo/story.html` y `demo/card.png`. Si tienes FFmpeg, `npm run video` crea `demo/video/wrapped.mp4`. La demo funciona sin conectar cuentas ni leer tus repositorios.

### Personaliza el guion sin asistente

Copia [el guion ficticio](references/example.json) a una carpeta privada. Cambia el alias, el periodo y los textos de portada. En `groups` incluye de uno a cinco proyectos por grupo. En `scenes`, sustituye las métricas, quita las escenas que no te sirvan y termina con `summary`. Si incluyes un gráfico mensual, los doce valores deben sumar el total.

En macOS o Linux puedes crear la copia con estos comandos desde la carpeta de la skill.

```sh
mkdir -p "$HOME/mi-wrapped"
cp -n references/example.json "$HOME/mi-wrapped/guion.json"
```

Después de editar el guion, genera las pruebas y, cuando te gusten, la entrega completa.

```sh
cd "$HOME/.claude/skills/builder-wrapped"  # en Codex, "$HOME/.agents/skills/builder-wrapped"
node scripts/render.cjs "$HOME/mi-wrapped/guion.json" "$HOME/mi-wrapped/prueba" proof
node scripts/render.cjs "$HOME/mi-wrapped/guion.json" "$HOME/mi-wrapped/entrega" all
```

Usa `story` en lugar de `all` para omitir el video. Si ya existe un MP4, elige una nueva carpeta de entrega. Consulta la [guía de escenas y formatos](references/render.md) para añadir gráficos o cambiar el idioma.

## Privacidad

Los scripts incluidos procesan archivos locales. La demo usa únicamente el guion ficticio. Si trabajas con Claude Code o Codex, comparte solo la información que quieras procesar con el asistente.

- Guarda los correos, las rutas, las exportaciones y el inventario en una carpeta privada fuera del repositorio. No hacen falta claves ni contraseñas en el guion.
- El [recolector opcional de Git](references/evidence.md) cuenta tus commits locales por fecha y descarta duplicados. Su informe sirve para comprobar los datos. El generador visual recibe únicamente el guion que prepares.
- Revisa también los textos del HTML. El archivo incluye descripciones accesibles de las escenas. Comparte únicamente las salidas que hayas revisado.

## Licencia

El código se distribuye bajo la [licencia MIT](LICENSE). Las fuentes [Bricolage Grotesque](assets/bricolage-grotesque-LICENSE.txt) y [DM Sans](assets/dm-sans-LICENSE.txt) conservan sus licencias SIL Open Font License.
