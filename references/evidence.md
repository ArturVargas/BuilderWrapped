# Base de trabajo

## Git local

Con permiso de lectura sobre los repositorios y las identidades acordadas, guarda en privado un JSON como este. Las rutas relativas parten del directorio del JSON.

```json
{
  "start":"2025-01-01", "end":"2025-12-31", "timezone":"UTC",
  "author_emails":["builder@example.org"], "exclude_emails":[],
  "projects":[{"name":"Orilla","repositories":["./orilla","./orilla-api"]}]
}
```

Sustituye `SKILL` por la ruta absoluta de la carpeta de la skill y ejecuta con Python 3.9 o superior, Git y datos de zona horaria disponibles.

```sh
python3 "SKILL/scripts/activity.py" /ruta/privada/config.json /ruta/privada/actividad.json
```

El programa lee el historial local de HEAD, ramas y referencias remotas presentes. No hace fetch. Usa fecha de autor, límites inclusivos y coincidencia exacta del correo salvo mayúsculas. Incluye merges. Cuenta un SHA una vez en todo el inventario y lo asigna al primer proyecto que lo contiene. Revisa shared_already_counted cuando una plantilla o fork tenga historia común. Revisa shallow_history y la cobertura de ramas antes de llamar anual al dato. Los meses fuera del intervalo quedan nulos. No envíes archivos de configuración ni datos de autor al renderer.

Si el builder prefiere una fuente conectada, usa únicamente el alcance autorizado, pagina los resultados y cruza SHA con los datos locales. La autoría de un merge no demuestra quién abrió el PR. Separa contribuciones externas, proyectos propios y trabajos para clientes. Un repositorio puede albergar varios proyectos y varios repositorios pueden formar un producto.

## Tabla privada sugerida

Incluye nombre canónico, alias, periodo, fuente, inclusión, estado, problema, rol, hito, usuarios, unidad, volumen, moneda, ingresos por tipo, horas, fuente de horas, tokens por herramienta, costo, aprendizaje, nivel de certeza y restricciones para compartir. No supongas que un prototipo sin producción tuvo cero ingresos. Marca datos ausentes como nulos.

- **Personas.** Separa personas registradas, activas, comercios, pruebas, espectadores e interesados. No sumes poblaciones que podrían solaparse.
- **Dinero.** Volumen procesado, ventas, comisiones, pagos por desarrollo, premios, grants y gastos son categorías diferentes. Separa prueba de operación real. No cuentes dos veces ingresos indirectos ni una suscripción anual y su equivalente mensual. Indica si son pagos personales o del producto, la moneda y el periodo.
- **Horas.** Prioriza la estimación revisada por la persona. Si se usan eventos, agrupa intervalos de actividad humana, une solapes y reparte el tiempo simultáneo entre proyectos. Como referencia, compara ventanas centradas de 10, 20 y 30 minutos. Separa tiempo ahorrado, tiempo autónomo y tiempo trabajado. Reemplaza una estimación corregida en vez de sumarla.
- **IA.** Usa exportaciones o metadatos autorizados, sin copiar conversaciones ni credenciales. Verifica las definiciones de cada contador. Deduplica eventos y bifurcaciones, convierte acumulados en incrementos y revisa reinicios. Evita sumar caché y razonamiento dos veces. Muestra cobertura real. No conviertas tokens en factura ni repartas gastos entre proyectos sin una base explícita.
- **Tokens de Claude Code.** Solo con permiso explícito, lee los registros `~/.claude/projects/**/*.jsonl`, incluidos los de subagentes. Toma únicamente `timestamp`, `cwd`, `message.id`, `message.model` y `message.usage` de las entradas `assistant`, nunca el texto. Una misma respuesta suele ocupar varias líneas con el mismo `message.id`, así que cuenta cada id una sola vez con su última línea. Presenta por separado entrada, salida, escritura de caché y lectura de caché. Claude Code borra registros antiguos (30 días por defecto, según `cleanupPeriodDays`), por lo que casi nunca cubren un año. Indica la fecha del registro más antiguo y no extrapoles.
- **Control.** Calcula antes de redondear. Comprueba sumas por mes, herramienta y proyecto. Distingue un año parcial, muestras incompletas y cifras declaradas. No conviertas los ejemplos en datos reales.
