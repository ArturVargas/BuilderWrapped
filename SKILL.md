---
name: builder-wrapped
description: Crea un Builder Wrapped o resumen de proyectos de un periodo a partir de Git, métricas de IA y entrevistas. Produce una selección verificable, historia HTML, tarjeta PNG y video vertical para Reels o TikTok. También sirve para actualizar un recap existente o convertirlo en video. Úsala cuando pidan su wrapped, su año como builder, un resumen anual de proyectos, a builder wrapped or a year in review of their projects.
---

# Builder Wrapped

Trabaja en el idioma de la persona. El generador incluye textos de interfaz en español e inglés. Si ya existe un inventario o una historia aprobada, parte de ese contenido y de las correcciones más recientes. Adapta las salidas al encargo.

## Rutas y ejecución

La skill funciona en Claude Code y en Codex. Su carpeta es la que contiene este SKILL.md (Claude Code la muestra como directorio base al cargarla) y suele ser distinta del directorio de trabajo de la persona.

- Ejecuta los scripts con la ruta absoluta de la skill y pasa rutas absolutas para el guion y las salidas, que van en el directorio privado del encargo. No escribas datos de la persona dentro de la carpeta de la skill.
- Antes del primer render comprueba que exista `node_modules/@napi-rs/canvas` en la carpeta de la skill. Si falta, sigue la instalación de [references/render.md](references/render.md).
- Genera el video en segundo plano. Tarda varias veces su duración y puede superar el límite de tiempo de un comando normal. `proof`, `story` y `card` terminan en segundos.
- Revisa las pruebas abriendo los JPG con la herramienta de lectura de imágenes, no solo comprobando que existan.

## De la evidencia a la historia

1. Identifica el periodo, la fecha de corte, la zona horaria, la autoría, el alcance de lectura y el público. Reutiliza lo conocido. Si faltan datos importantes, agrupa las preguntas. Se puede empezar con el listado del builder sin abrir repositorios.
2. Trabaja en un directorio privado del encargo. Mantén separadas las fuentes, la tabla de comprobación y los materiales compartibles. Una solicitud de crear un video o un ZIP no autoriza publicarlo. Oculta por defecto nombres privados, correos, rutas, datos de clientes e importes que la persona no haya elegido mostrar.
3. Para Git, usuarios, horas, tokens, costos o ingresos consulta [references/evidence.md](references/evidence.md). Construye una fila por proyecto y una sección independiente para ideas. Distingue lo que muestran los registros, lo que declara la persona y lo que se estima. Conserva vacíos los datos desconocidos.
4. Revisa nombres y duplicados antes de sumar. Pide una decisión solo sobre los casos ambiguos que puedan cambiar la historia. Para cada proyecto pregunta únicamente por lo que falte y aporte valor, como el problema, rol, equipo, etapa, alcance real, ingresos, horas, aprendizaje y motivo para seguir o detenerse. Actualiza la base en cada ronda sin pedir que se repitan respuestas.
5. Elige un hilo narrativo respaldado por los datos. Un logro concreto, un experimento que generó otra herramienta o una hipótesis descartada pueden ser más reveladores que un ranking. No inventes citas. No incluyas motivaciones privadas ni instrucciones de producción como texto del video.

## Producción

Usa [references/render.md](references/render.md) y [references/example.json](references/example.json) para preparar un guion JSON nuevo que solo contenga información apta para la audiencia. Los datos del ejemplo son ficticios. Lleva al guion el nombre o alias elegido, el corte y los proyectos seleccionados. Agrupa por tema y resume qué hace cada uno en una línea. Si faltan registros de una métrica, omite la escena o muestra su cobertura. Mantén nombres y cifras consistentes entre salidas.

El programa local genera composiciones originales con tipografía animada, figuras tridimensionales y gráficos. El preset de video es vertical, sin pista de audio. Cada grupo de hasta cinco proyectos dura 6.5 segundos, con más de cinco segundos de lectura conjunta. Para otros tiempos o formatos ajusta una copia del generador en el directorio de trabajo.

Antes de entregar, compara los totales con la base. Inspecciona las pruebas a tamaño de teléfono, los cortes y el archivo final. Verifica que las tarjetas y el HTML no filtren información oculta. Devuelve enlaces a los archivos solicitados, aclara límites de cobertura y mantén el guion privado si no se pidió compartirlo.
