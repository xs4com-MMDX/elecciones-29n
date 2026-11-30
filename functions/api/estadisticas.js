// Cloudflare Pages Function: devuelve las estadísticas de visitas guardadas en KV (binding VISITAS).
// Exige la contraseña de la variable de entorno STATS_PASSWORD (cabecera x-password).
const json = (data, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" } });

async function sha(s) { return new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(String(s)))); }
async function iguales(a, b) { const x = await sha(a), y = await sha(b); let d = 0; for (let i = 0; i < x.length; i++) d |= x[i] ^ y[i]; return d === 0; }

function ranking(lista, f) {
  const m = new Map();
  for (const v of lista) { const k = f(v) || "Desconocido"; m.set(k, (m.get(k) || 0) + 1); }
  return [...m.entries()].sort((a, b) => b[1] - a[1]).map(([k, n]) => ({ k, n }));
}

export async function onRequestPost({ request, env }) {
  const clave = env.STATS_PASSWORD;
  if (!clave) return json({ error: "Falta configurar la variable STATS_PASSWORD en Cloudflare." }, 500);
  if (!env.VISITAS) return json({ error: "Falta el espacio KV 'VISITAS' en Cloudflare." }, 500);
  if (!(await iguales(request.headers.get("x-password") || "", clave))) {
    await new Promise((r) => setTimeout(r, 800));
    return json({ error: "Contraseña incorrecta" }, 401);
  }
  const claves = [];
  let cursor;
  do { const r = await env.VISITAS.list({ prefix: "dia/", cursor }); claves.push(...r.keys.map((k) => k.name)); cursor = r.list_complete ? null : r.cursor; } while (cursor);
  claves.sort();
  const ultimas90 = claves.slice(-90);
  let todas = []; const dias = [];
  for (const k of ultimas90) {
    const lista = (await env.VISITAS.get(k, "json")) || [];
    dias.push({ dia: k.slice(4), n: lista.length });
    todas = todas.concat(lista);
  }
  const hoy = new Date().toISOString().slice(0, 10);
  return json({
    generado: new Date().toISOString(),
    dias_con_datos: claves.length,
    total: todas.length,
    hoy: dias.find((d) => d.dia === hoy)?.n || 0,
    dias,
    paises: ranking(todas, (v) => v.pais),
    ciudades: ranking(todas, (v) => [v.ciudad, v.region, v.pais].filter(Boolean).join(", ")),
    dispositivos: ranking(todas, (v) => v.disp),
    navegadores: ranking(todas, (v) => v.nav),
    sistemas: ranking(todas, (v) => v.so),
    procedencia: ranking(todas, (v) => v.ref || "Acceso directo"),
    ultimas: todas.slice(-200).reverse(),
  });
}

export const onRequest = () => json({ error: "Método no permitido" }, 405);
