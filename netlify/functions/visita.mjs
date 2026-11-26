// Registra una visita anónima: país, región y ciudad aproximados (geolocalización de Netlify),
// dispositivo, navegador, sistema y web de procedencia. No guarda la IP ni usa cookies.
import { getStore } from "@netlify/blobs";

const BOTS = /bot|crawl|spider|slurp|preview|lighthouse|headless|monitor|facebookexternalhit|whatsapp|telegram/i;

function navegador(ua) {
  if (/Edg\//.test(ua)) return "Edge";
  if (/OPR\/|Opera/.test(ua)) return "Opera";
  if (/SamsungBrowser/.test(ua)) return "Samsung Internet";
  if (/Firefox\//.test(ua)) return "Firefox";
  if (/Chrome\//.test(ua)) return "Chrome";
  if (/Safari\//.test(ua)) return "Safari";
  return "Otro";
}
function sistema(ua) {
  if (/iPhone|iPad|iPod/.test(ua)) return "iOS";
  if (/Android/.test(ua)) return "Android";
  if (/Windows/.test(ua)) return "Windows";
  if (/Mac OS X|Macintosh/.test(ua)) return "macOS";
  if (/Linux/.test(ua)) return "Linux";
  return "Otro";
}
function dispositivo(ua) {
  if (/iPad|Tablet/i.test(ua)) return "Tableta";
  if (/Mobi|Android|iPhone/i.test(ua)) return "Móvil";
  return "Ordenador";
}
function dominio(ref, host) {
  try {
    if (!ref) return "";
    const h = new URL(ref).hostname.replace(/^www\./, "");
    return h === host ? "" : h;
  } catch { return ""; }
}
// Nombre del país en español a partir del código ISO (Netlify lo da en inglés)
function nombrePais(c) {
  if (!c) return "";
  try { if (c.code) return new Intl.DisplayNames(["es"], { type: "region" }).of(c.code); } catch {}
  return c.name || "";
}
const corta = (v, n) => String(v ?? "").slice(0, n);

export default async (req, context) => {
  if (req.method !== "POST") return new Response("Método no permitido", { status: 405 });
  const ua = req.headers.get("user-agent") || "";
  if (BOTS.test(ua)) return new Response(null, { status: 204 });

  let body = {};
  try { body = await req.json(); } catch {}
  const g = context.geo || {};
  const ahora = new Date();
  const host = new URL(req.url).hostname.replace(/^www\./, "");

  const visita = {
    t: ahora.toISOString(),
    pais: nombrePais(g.country) || "Desconocido",
    cp: g.country?.code || "",
    region: g.subdivision?.name || "",
    ciudad: g.city || "",
    disp: dispositivo(ua),
    nav: navegador(ua),
    so: sistema(ua),
    ref: dominio(body.ref, host),
    pag: corta(body.path || "/", 80),
    idioma: corta(body.lang, 12),
  };

  const store = getStore({ name: "visitas", consistency: "strong" });
  const clave = `dia/${visita.t.slice(0, 10)}`;
  const lista = (await store.get(clave, { type: "json" })) || [];
  lista.push(visita);
  await store.setJSON(clave, lista);
  return new Response(null, { status: 204 });
};

export const config = { path: "/api/visita" };
