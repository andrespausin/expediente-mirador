// Prueba de humo en un Chrome real con viewport de móvil: abre el juego y resuelve capítulos.
import puppeteer from "puppeteer-core";
import { mkdirSync } from "node:fs";

const URL = process.env.GAME_URL ?? "http://localhost:4173/";
const SHOTS = process.env.SHOTS ?? "/tmp/shots";
mkdirSync(SHOTS, { recursive: true });

const solutions = {
  "01-la-lista": "SELECT nombre, apellido, rol FROM personas WHERE rol <> 'Propietario' ORDER BY apellido",
  "02-quien-subio": "SELECT DISTINCT p.nombre, p.apellido FROM accesos a JOIN personas p ON p.id = a.persona_id JOIN lugares l ON l.id = a.lugar_id WHERE l.nombre = 'Despacho Ático' AND a.momento BETWEEN '2026-11-14 22:00:00' AND '2026-11-14 23:30:00' AND p.rol <> 'Propietario'",
};

const browser = await puppeteer.launch({ executablePath: "/usr/bin/google-chrome", headless: "new", args: ["--no-sandbox"] });
const page = await browser.newPage();
await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
const errors = [];
page.on("pageerror", (e) => errors.push(String(e)));
page.on("console", (m) => m.type() === "error" && errors.push(m.text()));

const fail = (message) => { console.error("FALLO:", message, errors); process.exitCode = 1; };

await page.goto(URL, { waitUntil: "networkidle0" });
await page.waitForSelector("h1");
await page.screenshot({ path: `${SHOTS}/01-home.png` });

for (const [id, sql] of Object.entries(solutions)) {
  await page.goto(`${URL}#/caso/${id}`, { waitUntil: "networkidle0" });
  await page.waitForSelector(".tab");
  await page.screenshot({ path: `${SHOTS}/${id}-mision.png` });
  await page.evaluate(() => [...document.querySelectorAll(".tab")].find((t) => t.textContent === "Consola").click());
  await page.$eval(".editor", (el, value) => { el.value = value; el.dispatchEvent(new Event("input")); }, sql);
  await page.evaluate(() => [...document.querySelectorAll("button")].find((b) => b.textContent === "Ejecutar").click());
  await page.waitForSelector("table.data");
  await page.screenshot({ path: `${SHOTS}/${id}-consola.png` });
  await page.evaluate(() => [...document.querySelectorAll("button")].find((b) => b.textContent === "Entregar informe").click());
  await page.waitForSelector(".stamp-ok", { timeout: 10000 }).catch(() => fail(`${id} no fue aceptado`));
  await page.screenshot({ path: `${SHOTS}/${id}-resuelto.png` });
}

// Un capítulo bloqueado no debe abrirse
await page.goto(`${URL}#/caso/05-llamadas`, { waitUntil: "networkidle0" });
const locked = await page.$eval("main", (m) => m.textContent.includes("bajo llave"));
if (!locked) fail("el capítulo 5 debería estar bloqueado");

// Consulta infinita: no debe congelar la página
await page.goto(`${URL}#/caso/01-la-lista`, { waitUntil: "networkidle0" });
await page.evaluate(() => [...document.querySelectorAll(".tab")].find((t) => t.textContent === "Consola").click());
await page.$eval(".editor", (el) => { el.value = "SELECT COUNT(*) FROM accesos a, accesos b, accesos c, accesos d, accesos e, accesos f"; el.dispatchEvent(new Event("input")); });
await page.evaluate(() => [...document.querySelectorAll("button")].find((b) => b.textContent === "Ejecutar").click());
await page.waitForFunction(() => document.querySelector(".result .note, .note-error, table.data"), { timeout: 15000 }).catch(() => fail("la consulta pesada colgó la página"));
await page.screenshot({ path: `${SHOTS}/heavy-query.png` });

// El esquema enseña filas sin tocar la consola
await page.goto(`${URL}#/caso/01-la-lista`, { waitUntil: "networkidle0" });
await page.evaluate(() => [...document.querySelectorAll(".tab")].find((t) => t.textContent === "Consola").click());
await page.$eval(".editor", (el) => { el.value = "SELECT 'mi consulta a medias'"; el.dispatchEvent(new Event("input")); });
await page.evaluate(() => [...document.querySelectorAll(".tab")].find((t) => t.textContent === "Esquema").click());
await page.evaluate(() => [...document.querySelectorAll("button")].find((b) => b.textContent === "Ver 5 filas").click());
await page.waitForFunction(() => document.querySelector(".table-card table.data"), { timeout: 8000 }).catch(() => fail("el esquema no mostró filas"));
const kept = await page.$eval(".editor", (el) => el.value);
if (kept !== "SELECT 'mi consulta a medias'") fail(`el esquema modificó la consola: ${kept}`);
await page.screenshot({ path: `${SHOTS}/schema-preview.png` });

// Atajos de tablas y columnas, y modo manual
await page.goto(`${URL}#/caso/01-la-lista`, { waitUntil: "networkidle0" });
await page.evaluate(() => [...document.querySelectorAll(".tab")].find((t) => t.textContent === "Consola").click());
await page.$eval(".editor", (el) => { el.value = ""; el.dispatchEvent(new Event("input")); });
const click = (sel, text) => page.evaluate((s, t) => [...document.querySelectorAll(s)].find((b) => b.textContent === t).click(), sel, text);
await click(".chip", "SELECT");
await click(".chip-tab", "Columnas");
await click(".chip", "nombre");
await click(".chip", "apellido");
await click(".chip-tab", "SQL");
await click(".chip", "FROM");
await click(".chip-tab", "Tablas");
await click(".chip", "personas");
const built = await page.$eval(".editor", (el) => el.value.trim());
if (built !== "SELECT nombre, apellido FROM personas") fail(`atajos: se esperaba 'SELECT nombre, apellido FROM personas' y salió '${built}'`);
if ((await page.$eval(".editor", (el) => el.getAttribute("inputmode"))) !== "none") fail("con atajos el teclado del móvil no debería abrirse (inputmode=none)");
await click(".chip-tab", "⌫");
if ((await page.$eval(".editor", (el) => el.value.trim())) !== "SELECT nombre, apellido FROM") fail("⌫ debería borrar la última palabra");
await page.screenshot({ path: `${SHOTS}/chips-columns.png` });
await click(".assist-toggle", "⌨ Modo manual: escribir todo a mano");
if (await page.$eval(".chips-panel", (el) => !el.hidden)) fail("el modo manual debería ocultar los atajos");
if ((await page.$eval(".editor", (el) => el.getAttribute("inputmode"))) !== "text") fail("en modo manual el teclado debe estar disponible");
await page.reload({ waitUntil: "networkidle0" });
await page.evaluate(() => [...document.querySelectorAll(".tab")].find((t) => t.textContent === "Consola").click());
if (await page.$eval(".chips-panel", (el) => !el.hidden)) fail("el modo manual no se recordó");
await page.screenshot({ path: `${SHOTS}/manual-mode.png` });
await click(".assist-toggle", "⌨ Modo manual activado · mostrar atajos");

// La app recarga al cambiar de partida: esperamos a que la página nueva esté montada.
const afterReload = async (action) => {
  await page.evaluate(() => { window.__antes = true; });
  await page.evaluate(action);
  await page.waitForFunction(() => !window.__antes && document.querySelector(".score strong"), { timeout: 15000 });
};

// Partidas: crear una nueva, comprobar que arranca de cero y volver a la anterior
await page.goto(`${URL}#/partidas`, { waitUntil: "networkidle0" });
await page.waitForSelector(".text-input");
const slotNames = async () => page.$$eval("#contenido .card h3", (els) => els.map((e) => e.textContent));
const before = await slotNames();
if (!before.includes("Partida 1")) fail(`debería existir 'Partida 1', hay: ${before}`);
await page.$eval(".text-input", (el) => { el.value = "Con Ana"; el.dispatchEvent(new Event("input")); });
await afterReload(() => { setTimeout(() => [...document.querySelectorAll("button")].find((b) => b.textContent === "Empezar partida nueva").click(), 0); });
const freshScore = await page.$eval(".score strong", (el) => el.textContent);
if (freshScore !== "0") fail(`la partida nueva debería empezar en 0 puntos y tiene ${freshScore}`);
await page.goto(`${URL}#/partidas`, { waitUntil: "networkidle0" });
await page.screenshot({ path: `${SHOTS}/slots.png` });
await afterReload(() => { const card = [...document.querySelectorAll("#contenido .card")].find((c) => c.querySelector("h3")?.textContent === "Partida 1"); setTimeout(() => [...card.querySelectorAll("button")].find((b) => b.textContent === "Jugar esta partida").click(), 0); });
const backScore = await page.$eval(".score strong", (el) => el.textContent);
if (backScore === "0") fail("al volver a 'Partida 1' debería recuperar sus puntos");
// Empezar de cero en la partida activa (dos toques)
await page.goto(`${URL}#/partidas`, { waitUntil: "networkidle0" });
await page.evaluate(() => [...document.querySelectorAll("#contenido .card")].find((c) => c.querySelector("h3")?.textContent === "Partida 1").querySelectorAll("button")[1].click());
await afterReload(() => { setTimeout(() => [...document.querySelectorAll("#contenido .card")].find((c) => c.querySelector("h3")?.textContent === "Partida 1").querySelectorAll("button")[1].click(), 0); });
const resetScore = await page.$eval(".score strong", (el) => el.textContent);
if (resetScore !== "0") fail(`empezar de cero debería dejar 0 puntos y deja ${resetScore}`);

// Academia
await page.goto(`${URL}#/academia/m1-primera-tabla`, { waitUntil: "networkidle0" });
await page.evaluate(() => [...document.querySelectorAll(".tab")].find((t) => t.textContent === "Taller").click());
await page.$eval(".editor", (el) => { el.value = "CREATE TABLE pruebas (id INTEGER PRIMARY KEY, descripcion TEXT NOT NULL, fecha_hallazgo TEXT);"; el.dispatchEvent(new Event("input")); });
await page.evaluate(() => [...document.querySelectorAll("button")].find((b) => b.textContent === "Comprobar diseño").click());
await page.waitForSelector(".checks", { timeout: 10000 }).catch(() => fail("la academia no respondió"));
await page.screenshot({ path: `${SHOTS}/academia-m1.png` });

await page.goto(`${URL}#/pizarra`, { waitUntil: "networkidle0" });
await page.screenshot({ path: `${SHOTS}/pizarra.png`, fullPage: true });

await browser.close();
console.log(errors.length ? `Errores de consola: ${JSON.stringify(errors)}` : "OK sin errores de consola");
