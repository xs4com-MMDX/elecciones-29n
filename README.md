# Observatorio 29N

Web informativa sobre las elecciones generales del 29 de noviembre de 2026:

- **Encuestas**: evolución diaria por empresa, comparativa, sesgo de cada encuestadora y hemiciclo estimado.
- **Programas electorales**: 12 candidaturas comparadas en 14 temas.
- **Senado**: todas las candidaturas proclamadas y sus candidatos, por provincia.
- **Contador de visitas** anónimo, con panel de estadísticas protegido por contraseña en `/estadisticas/`.

## Estructura

```
public/                    Web que se publica (estática)
  index.html               Página principal (datos incluidos)
  estadisticas/index.html  Panel de visitas (pide contraseña)
  fonts/                   Tipografía Inter alojada en la propia web
  favicon.svg, robots.txt
netlify/functions/
  visita.mjs               Registra cada visita (POST /api/visita)
  estadisticas.mjs         Devuelve las estadísticas (POST /api/estadisticas)
netlify.toml               Configuración de Netlify
package.json               Dependencia @netlify/blobs (almacén de visitas)
```

## Publicar paso a paso

### 1. Crear el repositorio en GitHub
1. Entra en https://github.com con tu cuenta y pulsa **New** (botón verde) o ve a https://github.com/new.
2. *Repository name*: `elecciones-29n`. Elige **Private**. No marques «Add a README».
3. Pulsa **Create repository**.

### 2. Subir los archivos
**Opción A, desde el navegador (sin instalar nada):**
1. En la página del repositorio vacío, pulsa **uploading an existing file**.
2. Descomprime el ZIP en tu ordenador y arrastra **el contenido** de la carpeta `elecciones-29n` (las carpetas `public` y `netlify` y los archivos `netlify.toml`, `package.json`, `README.md` y `.gitignore`). No arrastres la carpeta entera, sino lo que hay dentro.
   - El archivo `.gitignore` está oculto. En Mac pulsa `Cmd + Mayús + .` en Finder para verlo; si no lo subes no pasa nada.
3. Escribe un mensaje (por ejemplo «Primera versión») y pulsa **Commit changes**.

**Opción B, con la terminal:**
```bash
cd elecciones-29n
git init
git add .
git commit -m "Primera versión"
git branch -M main
git remote add origin https://github.com/TU_USUARIO/elecciones-29n.git
git push -u origin main
```

### 3. Conectar Netlify con GitHub
1. Entra en https://app.netlify.com → **Add new project** → **Import an existing project** → **GitHub**.
2. Autoriza a Netlify (si te lo pide, dale acceso al repositorio `elecciones-29n`).
3. Elige el repositorio. Netlify leerá `netlify.toml`, así que deja los campos así:
   - *Branch to deploy*: `main`
   - *Build command*: vacío
   - *Publish directory*: `public`
   - *Functions directory*: `netlify/functions`
4. Pulsa **Deploy**. En uno o dos minutos tendrás una dirección del tipo `https://nombre-al-azar.netlify.app`.

### 4. Poner la contraseña de las estadísticas
1. En Netlify, abre el proyecto → **Project configuration** → **Environment variables** → **Add a variable**.
2. *Key*: `STATS_PASSWORD` · *Value*: la contraseña que quieras (larga). Marca que se aplique a **Functions**.
3. Ve a **Deploys** → **Trigger deploy** → **Deploy project** para que las funciones la lean.

### 5. Cambiar el nombre de la web (opcional)
**Project configuration** → **General** → **Change project name**, por ejemplo `observatorio-29n` → `https://observatorio-29n.netlify.app`.

### 6. Comprobar que todo funciona
1. Abre la web y navega un poco.
2. Abre `https://TU-WEB.netlify.app/estadisticas/`, escribe la contraseña y verás la visita con su ciudad aproximada.
3. Si algo falla: Netlify → **Logs** → **Functions** → `visita` o `estadisticas`.

## Actualizar la web más adelante
Sustituye `public/index.html` en GitHub (**Add file → Upload files**) y haz *commit*. Netlify vuelve a publicar solo.
Cada publicación consume créditos de Netlify en los planes por créditos: agrupa los cambios en un solo *commit*.

## Privacidad
El contador no usa cookies ni guarda la IP. Registra fecha y hora, país, región y ciudad aproximados (geolocalización de Netlify por la conexión), tipo de dispositivo, navegador, sistema, idioma y la web de procedencia. Los datos se guardan en Netlify Blobs, dentro de tu cuenta.
