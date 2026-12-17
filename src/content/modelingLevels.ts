import type { ModelingLevel } from "../game/modelingLevel";

const REPORTS_SETUP = `
CREATE TABLE informe_plano (
  id INTEGER PRIMARY KEY,
  detective_nombre TEXT,
  detective_placa  TEXT,
  caso_titulo      TEXT,
  resumen          TEXT
);
INSERT INTO informe_plano (detective_nombre, detective_placa, caso_titulo, resumen) VALUES
  ('Aguilar', 'P-101', 'Hotel Mirador',   'Escena del ático acordonada'),
  ('Aguilar', 'P-101', 'Hotel Mirador',   'Interrogatorio al personal'),
  ('Aguilar', 'P-101', 'Hotel Mirador',   'Revisión de accesos'),
  ('Aguilar', 'P-101', 'Puerto Alba',     'Contenedor sospechoso'),
  ('Beltrán', 'P-205', 'Hotel Mirador',   'Análisis de llamadas'),
  ('Beltrán', 'P-205', 'Robo del museo',  'Cámaras de la sala 3'),
  ('Cortés',  'P-330', 'Robo del museo',  'Huellas en la vitrina'),
  ('Cortés',  'P-330', 'Puerto Alba',     'Registro de matrículas');
`;

export const MODELING_LEVELS: readonly ModelingLevel[] = [
  {
    id: "m1-primera-tabla",
    number: 1,
    title: "Tu primera tabla",
    concept: "CREATE TABLE · tipos · PRIMARY KEY · NOT NULL",
    lesson: [
      { kind: "text", text: "Modelar datos es decidir qué tablas existen, qué columnas tiene cada una y qué reglas deben cumplir los datos. Una buena tabla describe una sola cosa: una prueba, una persona, un caso." },
      { kind: "code", sql: "CREATE TABLE sospechosos (\n  id       INTEGER PRIMARY KEY,\n  nombre   TEXT NOT NULL,\n  edad     INTEGER,\n  altura_m REAL\n);" },
      { kind: "text", text: "PRIMARY KEY identifica de forma única cada fila. NOT NULL obliga a rellenar el campo. Los tipos básicos de SQLite son INTEGER, REAL y TEXT; las fechas se guardan como TEXT con formato AAAA-MM-DD." },
    ],
    mission:
      "La comisaría necesita archivar las pruebas halladas. Crea la tabla pruebas con: id (INTEGER, clave primaria), descripcion (TEXT, obligatoria) y fecha_hallazgo (TEXT, opcional).",
    starter: "-- Crea la tabla pruebas\nCREATE TABLE pruebas (\n  \n);",
    setupSql: "",
    checks: [
      { kind: "table", table: "pruebas" },
      { kind: "column", table: "pruebas", column: "id", type: "INTEGER" },
      { kind: "primaryKey", table: "pruebas", columns: ["id"] },
      { kind: "column", table: "pruebas", column: "descripcion", type: "TEXT", notNull: true },
      { kind: "column", table: "pruebas", column: "fecha_hallazgo", type: "TEXT" },
      { kind: "behavior", description: "Una prueba sin descripción se rechaza", script: "INSERT INTO pruebas (fecha_hallazgo) VALUES ('2026-11-14')", expect: "fails" },
      { kind: "behavior", description: "Una prueba completa se acepta", script: "INSERT INTO pruebas (descripcion, fecha_hallazgo) VALUES ('Copa rota', '2026-11-14')", expect: "succeeds" },
    ],
    referenceSolution: "CREATE TABLE pruebas (\n  id INTEGER PRIMARY KEY,\n  descripcion TEXT NOT NULL,\n  fecha_hallazgo TEXT\n);",
    hints: [
      "Una columna se declara así: nombre TIPO restricciones, separadas por comas.",
      "id INTEGER PRIMARY KEY, descripcion TEXT NOT NULL, y fecha_hallazgo TEXT sin restricciones.",
      "CREATE TABLE pruebas (id INTEGER PRIMARY KEY, descripcion TEXT NOT NULL, fecha_hallazgo TEXT);",
    ],
    debrief: "Fíjate en cómo las pruebas de comportamiento comprobaron tu tabla: intentaron insertar datos malos y buenos. Una tabla bien modelada rechaza por sí sola los datos inválidos.",
  },
  {
    id: "m2-uno-a-muchos",
    number: 2,
    title: "Casos y pruebas",
    concept: "Relación 1:N · FOREIGN KEY",
    lesson: [
      { kind: "text", text: "Un caso tiene muchas pruebas, pero cada prueba pertenece a un solo caso: es una relación uno a muchos (1:N). Se modela guardando en la tabla «muchos» una clave foránea que apunta a la clave primaria de la tabla «uno»." },
      { kind: "code", sql: "CREATE TABLE autores (id INTEGER PRIMARY KEY, nombre TEXT NOT NULL);\nCREATE TABLE libros (\n  id INTEGER PRIMARY KEY,\n  autor_id INTEGER NOT NULL REFERENCES autores(id),\n  titulo TEXT NOT NULL\n);" },
      { kind: "text", text: "REFERENCES garantiza integridad referencial: no puedes crear un libro de un autor que no existe. NOT NULL en la clave foránea significa que cada libro debe tener autor." },
    ],
    mission:
      "Crea dos tablas. casos: id (INTEGER, clave primaria) y titulo (TEXT, obligatorio). pruebas: id (INTEGER, clave primaria), caso_id (INTEGER, obligatorio, referencia a casos(id)) y descripcion (TEXT, obligatoria).",
    starter: "CREATE TABLE casos (\n  \n);\n\nCREATE TABLE pruebas (\n  \n);",
    setupSql: "",
    checks: [
      { kind: "table", table: "casos" },
      { kind: "primaryKey", table: "casos", columns: ["id"] },
      { kind: "column", table: "casos", column: "titulo", type: "TEXT", notNull: true },
      { kind: "table", table: "pruebas" },
      { kind: "primaryKey", table: "pruebas", columns: ["id"] },
      { kind: "column", table: "pruebas", column: "caso_id", type: "INTEGER", notNull: true },
      { kind: "foreignKey", table: "pruebas", column: "caso_id", refTable: "casos", refColumn: "id" },
      { kind: "column", table: "pruebas", column: "descripcion", type: "TEXT", notNull: true },
      { kind: "behavior", description: "Una prueba de un caso inexistente se rechaza", script: "INSERT INTO pruebas (caso_id, descripcion) VALUES (99, 'Copa')", expect: "fails" },
      { kind: "behavior", description: "Una prueba sin caso se rechaza", script: "INSERT INTO casos (titulo) VALUES ('Mirador'); INSERT INTO pruebas (descripcion) VALUES ('Copa')", expect: "fails" },
      { kind: "behavior", description: "Una prueba de un caso existente se acepta", script: "INSERT INTO casos (titulo) VALUES ('Mirador'); INSERT INTO pruebas (caso_id, descripcion) VALUES (1, 'Copa')", expect: "succeeds" },
    ],
    referenceSolution:
      "CREATE TABLE casos (\n  id INTEGER PRIMARY KEY,\n  titulo TEXT NOT NULL\n);\nCREATE TABLE pruebas (\n  id INTEGER PRIMARY KEY,\n  caso_id INTEGER NOT NULL REFERENCES casos(id),\n  descripcion TEXT NOT NULL\n);",
    hints: [
      "Crea primero casos: la tabla «uno» debe existir antes de ser referenciada.",
      "En pruebas, la columna caso_id lleva REFERENCES casos(id) tras el tipo.",
      "caso_id INTEGER NOT NULL REFERENCES casos(id)",
    ],
    debrief: "La clave foránea vive siempre en el lado «muchos». Si la pusieras en casos, un caso solo podría tener una prueba. En SQLite hay que activar las claves foráneas con PRAGMA foreign_keys = ON; en el taller ya lo hemos hecho por ti.",
  },
  {
    id: "m3-muchos-a-muchos",
    number: 3,
    title: "Detectives en varios casos",
    concept: "Relación N:M · tabla intermedia · clave compuesta",
    lesson: [
      { kind: "text", text: "Un detective trabaja en varios casos y un caso tiene varios detectives: relación muchos a muchos (N:M). No se puede guardar en una columna; hace falta una tabla intermedia con dos claves foráneas." },
      { kind: "code", sql: "CREATE TABLE inscripciones (\n  alumno_id INTEGER NOT NULL REFERENCES alumnos(id),\n  curso_id  INTEGER NOT NULL REFERENCES cursos(id),\n  PRIMARY KEY (alumno_id, curso_id)\n);" },
      { kind: "text", text: "La clave primaria compuesta evita que el mismo alumno se inscriba dos veces en el mismo curso, pero permite que se inscriba en otros cursos." },
    ],
    mission:
      "La tabla casos ya existe (con los casos 1 y 2). Crea detectives (id INTEGER clave primaria, nombre TEXT obligatorio) y asignaciones con detective_id y caso_id, ambos INTEGER obligatorios, claves foráneas hacia detectives(id) y casos(id), y clave primaria compuesta (detective_id, caso_id).",
    starter: "CREATE TABLE detectives (\n  \n);\n\nCREATE TABLE asignaciones (\n  \n);",
    setupSql: "CREATE TABLE casos (id INTEGER PRIMARY KEY, titulo TEXT NOT NULL);\nINSERT INTO casos (titulo) VALUES ('Hotel Mirador'), ('Puerto Alba');",
    checks: [
      { kind: "table", table: "detectives" },
      { kind: "primaryKey", table: "detectives", columns: ["id"] },
      { kind: "column", table: "detectives", column: "nombre", type: "TEXT", notNull: true },
      { kind: "table", table: "asignaciones" },
      { kind: "foreignKey", table: "asignaciones", column: "detective_id", refTable: "detectives", refColumn: "id" },
      { kind: "foreignKey", table: "asignaciones", column: "caso_id", refTable: "casos", refColumn: "id" },
      { kind: "primaryKey", table: "asignaciones", columns: ["detective_id", "caso_id"] },
      { kind: "behavior", description: "Un detective puede trabajar en dos casos", script: "INSERT INTO detectives (nombre) VALUES ('Aguilar'); INSERT INTO asignaciones (detective_id, caso_id) VALUES (1, 1); INSERT INTO asignaciones (detective_id, caso_id) VALUES (1, 2)", expect: "succeeds" },
      { kind: "behavior", description: "No se puede asignar dos veces el mismo detective al mismo caso", script: "INSERT INTO detectives (nombre) VALUES ('Aguilar'); INSERT INTO asignaciones (detective_id, caso_id) VALUES (1, 1); INSERT INTO asignaciones (detective_id, caso_id) VALUES (1, 1)", expect: "fails" },
      { kind: "behavior", description: "No se puede asignar un detective inexistente", script: "INSERT INTO asignaciones (detective_id, caso_id) VALUES (42, 1)", expect: "fails" },
    ],
    referenceSolution:
      "CREATE TABLE detectives (\n  id INTEGER PRIMARY KEY,\n  nombre TEXT NOT NULL\n);\nCREATE TABLE asignaciones (\n  detective_id INTEGER NOT NULL REFERENCES detectives(id),\n  caso_id INTEGER NOT NULL REFERENCES casos(id),\n  PRIMARY KEY (detective_id, caso_id)\n);",
    hints: [
      "La tabla intermedia no necesita id propio: su clave son las dos columnas juntas.",
      "Declara cada columna con su REFERENCES y añade al final una línea PRIMARY KEY (columna1, columna2).",
      "PRIMARY KEY (detective_id, caso_id)",
    ],
    debrief: "Con una clave compuesta el propio diseño impide duplicados. Es mejor que una regla escrita en el código de la aplicación: la base de datos protege la integridad aunque falle quien la usa.",
  },
  {
    id: "m4-normalizar",
    number: 4,
    title: "Normalizar el caos",
    concept: "Normalización · INSERT … SELECT",
    lesson: [
      { kind: "text", text: "Cuando una hoja de cálculo repite los mismos datos fila tras fila (el nombre y la placa de un detective en cada informe), aparecen anomalías: si cambia la placa hay que corregirla en muchos sitios y es fácil olvidar alguno. Normalizar es separar cada concepto en su propia tabla." },
      { kind: "code", sql: "INSERT INTO clientes (nombre, email)\nSELECT DISTINCT cliente_nombre, cliente_email\nFROM ventas_planas;\n\nINSERT INTO ventas (cliente_id, importe)\nSELECT c.id, v.importe\nFROM ventas_planas v\nJOIN clientes c ON c.email = v.cliente_email;" },
      { kind: "text", text: "INSERT … SELECT migra datos de una tabla a otra. Primero migra las tablas «uno» (clientes), después las «muchos» (ventas), que necesitan los ids ya generados." },
    ],
    mission:
      "Existe la tabla informe_plano con los informes de los detectives, repitiendo nombre y placa en cada fila. Crea detectives (id INTEGER clave primaria, nombre TEXT obligatorio, placa TEXT obligatoria y única) e informes (id INTEGER clave primaria, detective_id INTEGER obligatorio referenciando detectives(id), caso_titulo TEXT obligatorio, resumen TEXT). Migra los datos: cada detective una sola vez y todos los informes enlazados al detective correcto.",
    starter: "-- 1) Crea las dos tablas nuevas\n\n-- 2) Migra los detectives (sin repetir)\n\n-- 3) Migra los informes enlazándolos por la placa\n",
    setupSql: REPORTS_SETUP,
    checks: [
      { kind: "table", table: "detectives" },
      { kind: "column", table: "detectives", column: "placa", type: "TEXT", notNull: true },
      { kind: "unique", table: "detectives", columns: ["placa"] },
      { kind: "table", table: "informes" },
      { kind: "foreignKey", table: "informes", column: "detective_id", refTable: "detectives", refColumn: "id" },
      { kind: "column", table: "informes", column: "caso_titulo", type: "TEXT", notNull: true },
      { kind: "query", description: "Hay exactamente 3 detectives, sin repetir", sql: "SELECT COUNT(*) FROM detectives", expect: [[3]] },
      { kind: "query", description: "Se migraron los 8 informes", sql: "SELECT COUNT(*) FROM informes", expect: [[8]] },
      { kind: "query", description: "Cada informe está enlazado a su detective", sql: "SELECT d.placa, COUNT(*) FROM informes i JOIN detectives d ON d.id = i.detective_id GROUP BY d.placa ORDER BY d.placa", expect: [["P-101", 4], ["P-205", 2], ["P-330", 2]] },
    ],
    referenceSolution: `CREATE TABLE detectives (
  id INTEGER PRIMARY KEY,
  nombre TEXT NOT NULL,
  placa TEXT NOT NULL UNIQUE
);
CREATE TABLE informes (
  id INTEGER PRIMARY KEY,
  detective_id INTEGER NOT NULL REFERENCES detectives(id),
  caso_titulo TEXT NOT NULL,
  resumen TEXT
);
INSERT INTO detectives (nombre, placa)
SELECT DISTINCT detective_nombre, detective_placa FROM informe_plano;
INSERT INTO informes (detective_id, caso_titulo, resumen)
SELECT d.id, f.caso_titulo, f.resumen
FROM informe_plano f
JOIN detectives d ON d.placa = f.detective_placa;`,
    hints: [
      "Orden de trabajo: crear tablas, migrar detectives (DISTINCT), migrar informes con un JOIN.",
      "Para enlazar cada informe con su detective usa la placa: JOIN detectives d ON d.placa = f.detective_placa.",
      "INSERT INTO detectives (nombre, placa) SELECT DISTINCT detective_nombre, detective_placa FROM informe_plano;",
    ],
    debrief: "Ahora cambiar una placa es tocar una sola fila. Esa es la esencia de la normalización: cada dato vive en un único lugar. Los informes referencian al detective por id, no copian sus datos.",
  },
  {
    id: "m5-integridad",
    number: 5,
    title: "Integridad total",
    concept: "UNIQUE · CHECK · ON DELETE CASCADE",
    lesson: [
      { kind: "text", text: "Además de claves, una tabla puede imponer reglas: UNIQUE (sin repetidos), CHECK (condición que cada fila debe cumplir) y acciones al borrar o modificar filas relacionadas." },
      { kind: "code", sql: "CREATE TABLE lotes (\n  id INTEGER PRIMARY KEY,\n  codigo TEXT NOT NULL UNIQUE,\n  peso_kg REAL CHECK (peso_kg > 0)\n);\n\nCREATE TABLE cajas (\n  id INTEGER PRIMARY KEY,\n  lote_id INTEGER NOT NULL\n    REFERENCES lotes(id) ON DELETE CASCADE\n);" },
      { kind: "text", text: "ON DELETE CASCADE borra automáticamente las filas hijas cuando se borra la fila padre. Sin ella, SQLite impide borrar un padre que aún tiene hijos." },
    ],
    mission:
      "Diseña un archivo robusto. casos: id (INTEGER clave primaria) y titulo (TEXT obligatorio y único). pruebas: id (INTEGER clave primaria), caso_id (INTEGER obligatorio, referencia a casos(id) con ON DELETE CASCADE), codigo (TEXT obligatorio y único) y peso_gramos (REAL, debe ser mayor que 0).",
    starter: "CREATE TABLE casos (\n  \n);\n\nCREATE TABLE pruebas (\n  \n);",
    setupSql: "",
    checks: [
      { kind: "table", table: "casos" },
      { kind: "unique", table: "casos", columns: ["titulo"] },
      { kind: "table", table: "pruebas" },
      { kind: "unique", table: "pruebas", columns: ["codigo"] },
      { kind: "foreignKey", table: "pruebas", column: "caso_id", refTable: "casos", refColumn: "id", onDelete: "CASCADE" },
      { kind: "behavior", description: "Un peso negativo se rechaza (CHECK)", script: "INSERT INTO casos (titulo) VALUES ('Mirador'); INSERT INTO pruebas (caso_id, codigo, peso_gramos) VALUES (1, 'A-1', -3)", expect: "fails" },
      { kind: "behavior", description: "Un código repetido se rechaza (UNIQUE)", script: "INSERT INTO casos (titulo) VALUES ('Mirador'); INSERT INTO pruebas (caso_id, codigo, peso_gramos) VALUES (1, 'A-1', 5); INSERT INTO pruebas (caso_id, codigo, peso_gramos) VALUES (1, 'A-1', 7)", expect: "fails" },
      { kind: "behavior", description: "Borrar un caso borra sus pruebas (CASCADE)", script: "INSERT INTO casos (titulo) VALUES ('Mirador'); INSERT INTO pruebas (caso_id, codigo, peso_gramos) VALUES (1, 'A-1', 5); DELETE FROM casos WHERE id = 1; INSERT INTO casos (titulo) VALUES ('Puerto'); INSERT INTO pruebas (caso_id, codigo, peso_gramos) VALUES (1, 'A-1', 5)", expect: "succeeds" },
      { kind: "behavior", description: "Una prueba válida se acepta", script: "INSERT INTO casos (titulo) VALUES ('Mirador'); INSERT INTO pruebas (caso_id, codigo, peso_gramos) VALUES (1, 'A-1', 12.5)", expect: "succeeds" },
    ],
    referenceSolution:
      "CREATE TABLE casos (\n  id INTEGER PRIMARY KEY,\n  titulo TEXT NOT NULL UNIQUE\n);\nCREATE TABLE pruebas (\n  id INTEGER PRIMARY KEY,\n  caso_id INTEGER NOT NULL REFERENCES casos(id) ON DELETE CASCADE,\n  codigo TEXT NOT NULL UNIQUE,\n  peso_gramos REAL CHECK (peso_gramos > 0)\n);",
    hints: [
      "Cada regla es una palabra clave en la definición de la columna: UNIQUE, CHECK (...), ON DELETE CASCADE.",
      "CHECK va entre paréntesis y usa el nombre de la columna: CHECK (peso_gramos > 0). ON DELETE CASCADE va justo después de REFERENCES casos(id).",
      "codigo TEXT NOT NULL UNIQUE, peso_gramos REAL CHECK (peso_gramos > 0), caso_id INTEGER NOT NULL REFERENCES casos(id) ON DELETE CASCADE",
    ],
    debrief: "Has diseñado un esquema que se defiende solo: ya no depende de que cada programa que escriba datos se acuerde de validarlos. Con ON DELETE CASCADE conviene ser prudente: borrar un caso borra todo su archivo.",
  },
];
