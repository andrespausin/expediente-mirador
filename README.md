# Expediente Mirador

Juego de misterio para aprender **SQL** y **modelado de datos**: resuelve el asesinato de Julián Ferrer en el Gran Hotel Mirador escribiendo consultas contra el archivo policial.

- **10 capítulos** con dificultad creciente: `SELECT/WHERE` → `JOIN` → `GROUP BY/HAVING` → `LEFT JOIN` → `NOT EXISTS` → `LIKE/CASE` → auto-`JOIN` → CTE y funciones de ventana → consulta final.
- **Academia de modelado** (5 niveles): tablas, claves foráneas, N:M, normalización, `UNIQUE`/`CHECK`/`ON DELETE CASCADE`. Cada diseño se valida intentando insertar datos buenos y malos.
- **Tres modos**: Aprendiz, Detective y Comisario (pistas con coste, multiplicador de puntos).
- **Anti-trampas**: cada respuesta se prueba también contra una base «gemela» con datos distintos; escribir los resultados a mano se detecta.
- **Todo en el navegador**: SQLite (sql.js, WebAssembly) dentro de un Web Worker, sin servidor. Una consulta que tarda más de 4 s se cancela sin congelar la página.
- **Móvil primero**: layout responsive, atajos de SQL para teclado táctil y progreso guardado en `localStorage`.

## Desarrollo

```bash
npm install
npm run dev        # servidor local
npm test           # 177 tests (Vitest)
npm run build      # typecheck + build estático en dist/
node e2e/smoke.mjs # prueba de humo en Chrome móvil (requiere `npm run preview` y google-chrome)
```

## Cómo está hecho (Clean Code + TDD)

Desarrollado con TDD (rojo → verde → refactor) siguiendo los principios de *Clean Code* de Robert C. Martin: funciones pequeñas, nombres que revelan intención, una responsabilidad por módulo y dependencias hacia dentro.

```
src/domain/   reglas puras: guardia SQL, comparación de resultados, puntuación, progreso
src/engine/   puerto SqlEngine + adaptador sql.js + WorkerEngine (timeout)
src/game/     evaluadores (consultas y modelado), pizarra, inspección de esquema
src/content/  caso, capítulos y niveles de la academia (datos, no lógica)
src/ui/       pantallas y componentes (TypeScript sin framework)
tests/        integridad de la historia: cada capítulo es resoluble y no «hardcodeable»
```

## Despliegue

Es un sitio estático (`dist/`). La rama `gh-pages` contiene la última build lista para **GitHub Pages**
(Settings → Pages → *Deploy from a branch* → `gh-pages` / `(root)`), y el proyecto también se puede importar tal cual en Vercel o Netlify (framework: Vite).
