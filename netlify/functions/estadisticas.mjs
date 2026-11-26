// Devuelve las estadísticas de visitas. Exige la contraseña guardada en la variable
// de entorno STATS_PASSWORD de Netlify (se envía en la cabecera x-password).
import { getStore } from "@netlify/blobs";
import { createHash, timingSafeEqual } from "node:crypto";

const json = (data, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" } });
const hash = (s) => createHash("sha256").update(String(s)).digest();

function ranking(lista, f) {
  const m = new Map();
  for (const v of lista) { const k = f(v) || "Desconocido"; m.set(k, (m.get(k) || 0) + 1); }
  return [...m.entries()].sort((a, b) => b[1] - a[1]).map(([k, n]) => ({ k, n }));
}

export default async (req) => {
  if (req.method !== "POST") return json({ error: "Método no permitido" }, 405);
  const clave = Netlify.env.get("STATS_PASSWORD");
  if (!clave) return json({ error: "Falta configurar la variable STATS_PASSWORD en Netlify." }, 500);
  const enviada = req.headers.get("x-password") || "";
  if (!timingSafeEqual(hash(enviada), hash(clave))) {
    await new Promise((r) => setTimeout(r, 800));
    return json({ error: "Contraseña incorrecta" }, 401);
  }

  const store = getStore({ name: "visitas", consistency: "strong" });
  const { blobs } = await store.list({ prefix: "dia/" });
  const claves = blobs.map((b) => b.key).sort();
  const ultimas90 = claves.slice(-90);

  let todas = [];
  const dias = [];
  for (const k of ultimas90) {
    const lista = (await store.get(k, { type: "json" })) || [];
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
};

export const config = { path: "/api/estadisticas" };
