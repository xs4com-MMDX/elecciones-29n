# Observatorio 29N

Web informativa sobre las elecciones generales del 29 de noviembre de 2026:

- **Encuestas**: evolución diaria por empresa, comparativa, sesgo de cada encuestadora y hemiciclo estimado.
- **Programas electorales**: 12 candidaturas comparadas en 14 temas.
- **Senado**: todas las candidaturas proclamadas y sus candidatos, por provincia.
- **Contador de visitas** anónimo, con panel de estadísticas protegido por contraseña en `/estadisticas/`.


## Despliegue en Cloudflare Pages

La web también funciona en Cloudflare Pages desde este repositorio:

- Build command: (vacío) · Build output directory: `public`
- Las funciones del contador están en `functions/api/` (equivalen a las de `netlify/functions/`).
- Crea un espacio de Workers KV y enlázalo al proyecto con el nombre de variable `VISITAS`.
- Añade la variable de entorno secreta `STATS_PASSWORD` (contraseña de `/estadisticas/`).
- Las cabeceras de seguridad están en `public/_headers`.
