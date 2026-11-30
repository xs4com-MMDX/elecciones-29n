// Cloudflare Pages Function: registra una visita anónima en Workers KV (binding VISITAS).
// País, región y ciudad aproximados salen de la geolocalización de Cloudflare (request.cf).
// No guarda la IP ni usa cookies. Mismo formato que la función de Netlify.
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
const corta = (v, n) => String(v ?? "").slice(0, n);

function nombrePais(code) {
  if (!code) return "";
  try { return new Intl.DisplayNames(["es"], { type: "region" }).of(code) || code; } catch { return code; }
}

export async function onRequestPost({ request, env }) {
  const ua = request.headers.get("user-agent") || "";
  if (BOTS.test(ua)) return new Response(null, { status: 204 });
  if (!env.VISITAS) return new Response("Falta el espacio KV 'VISITAS'", { status: 500 });

  let body = {};
  try { body = await request.json(); } catch {}
  const cf = request.cf || {};
  const ahora = new Date();
  const host = new URL(request.url).hostname.replace(/^www\./, "");

  const visita = {
    t: ahora.toISOString(),
    pais: nombrePais(cf.country) || "Desconocido",
    cp: cf.country || "",
    region: cf.region || "",
    ciudad: cf.city || "",
    disp: dispositivo(ua),
    nav: navegador(ua),
    so: sistema(ua),
    ref: dominio(body.ref, host),
    pag: corta(body.path || "/", 80),
    idioma: corta(body.lang, 12),
  };

  const clave = `dia/${visita.t.slice(0, 10)}`;
  const lista = (await env.VISITAS.get(clave, "json")) || [];
  lista.push(visita);
  await env.VISITAS.put(clave, JSON.stringify(lista));
  return new Response(null, { status: 204 });
}

export const onRequest = () => new Response("Método no permitido", { status: 405 });
