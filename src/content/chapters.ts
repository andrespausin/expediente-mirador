import type { Chapter } from "../game/chapter";

const NIGHT_START = "'2026-11-14 22:00:00'";
const BEFORE_BODY = "'2026-11-14 23:30:00'";

export const CHAPTERS: readonly Chapter[] = [
  {
    id: "01-la-lista",
    number: 1,
    title: "La lista de invitados",
    concept: "SELECT · FROM · WHERE · ORDER BY",
    lesson: [
      { kind: "text", text: "Una base de datos guarda la información en tablas: filas (registros) y columnas (atributos). Con SELECT eliges columnas, con FROM la tabla y con WHERE filtras las filas que cumplen una condición." },
      { kind: "code", sql: "SELECT nombre, edad\nFROM clientes\nWHERE edad >= 18 AND ciudad = 'Alba'\nORDER BY edad DESC;" },
      { kind: "text", text: "El texto va entre comillas simples y es sensible a mayúsculas en las comparaciones con =. <> significa «distinto de». ORDER BY ordena el resultado: ASC (por defecto) o DESC." },
    ],
    mission:
      "El inspector necesita la lista de personas del hotel esa noche, sin la víctima (Julián, que es el único con rol 'Propietario'). Devuelve nombre, apellido y rol, ordenados por apellido de la A a la Z.",
    solution: "SELECT nombre, apellido, rol FROM personas WHERE rol <> 'Propietario' ORDER BY apellido",
    ordered: true,
    variantPatch: "INSERT INTO personas (id, nombre, apellido, rol, edad) VALUES (12, 'Hugo', 'Beltrán', 'Huésped', 33)",
    hints: [
      "Todo lo que necesitas está en la tabla personas. Pulsa su nombre en el esquema para ver filas de ejemplo.",
      "Tres columnas en el SELECT, un WHERE que excluya el rol 'Propietario' y un ORDER BY por apellido.",
      "SELECT nombre, apellido, rol FROM personas WHERE rol <> '…' ORDER BY …",
    ],
    debrief:
      "Has usado las cuatro cláusulas base. Recuerda el orden lógico en que SQLite las lee: FROM → WHERE → SELECT → ORDER BY. Por eso un alias definido en el SELECT sí se puede usar en el ORDER BY, pero no en el WHERE.",
    finding: {
      headline: "Diez nombres sobre la mesa",
      story: "La lista queda fijada: diez personas con acceso al hotel esa noche. El inspector Aguilar escribe en la pizarra: «Alguien de esta lista mató a Julián Ferrer. Averigüemos quién.»",
      updates: [],
    },
  },
  {
    id: "02-quien-subio",
    number: 2,
    title: "¿Quién subió al ático?",
    concept: "JOIN · BETWEEN · DISTINCT",
    lesson: [
      { kind: "text", text: "Los datos viven repartidos: accesos guarda ids, no nombres. Un JOIN une tablas emparejando una clave (el id) con la columna que la referencia." },
      { kind: "code", sql: "SELECT c.nombre, p.total\nFROM pedidos AS p\nJOIN clientes AS c ON c.id = p.cliente_id\nWHERE p.fecha BETWEEN '2026-01-01' AND '2026-01-31';" },
      { kind: "text", text: "Los alias (AS) acortan nombres y evitan ambigüedades. DISTINCT elimina filas repetidas: útil cuando una persona aparece varias veces en el registro." },
    ],
    mission:
      "Cada vez que alguien pasa su tarjeta se guarda un registro en accesos. Lista (nombre, apellido, sin repetir) de quienes pasaron la tarjeta en el 'Despacho Ático' entre las 22:00 y las 23:30 del 2026-11-14, excluyendo a la víctima. Las fechas se guardan como texto 'AAAA-MM-DD HH:MM:SS'.",
    solution: `SELECT DISTINCT p.nombre, p.apellido
FROM accesos a
JOIN personas p ON p.id = a.persona_id
JOIN lugares l ON l.id = a.lugar_id
WHERE l.nombre = 'Despacho Ático'
  AND a.momento BETWEEN ${NIGHT_START} AND ${BEFORE_BODY}
  AND p.rol <> 'Propietario'
ORDER BY p.id`,
    ordered: false,
    variantPatch: "INSERT INTO accesos (persona_id, lugar_id, momento) VALUES (9, 6, '2026-11-14 23:00:00')",
    bonus: { label: "Resuelto con JOIN explícito", pattern: /\bJOIN\b/i },
    hints: [
      "Necesitas tres tablas: accesos (quién y cuándo), personas (el nombre) y lugares (el nombre del sitio).",
      "accesos.persona_id → personas.id y accesos.lugar_id → lugares.id. Filtra por nombre de lugar y por rango de momento con BETWEEN.",
      "SELECT DISTINCT p.nombre, p.apellido FROM accesos a JOIN personas p ON … JOIN lugares l ON … WHERE l.nombre = '…' AND a.momento BETWEEN '…' AND '…' AND …",
    ],
    debrief:
      "Tres tablas, dos JOIN. Fíjate en que Rodrigo pasó dos veces, de ahí el DISTINCT. Y que la víspera (13 de noviembre) también hay accesos: sin filtrar por fecha completa habrías mezclado días distintos.",
    finding: {
      headline: "Tres personas en el ático",
      story: "Marina, Rodrigo y Tomás pasaron su tarjeta en el ático antes de que se hallara el cuerpo. Pero ¿es toda la historia? Un registro solo dice qué tarjeta se usó, no quién la tenía en la mano.",
      updates: [
        { suspectId: "marina", status: "sospechoso", note: "Pasó su tarjeta en el ático a las 22:55." },
        { suspectId: "rodrigo", status: "sospechoso", note: "Entró en el ático esa noche." },
        { suspectId: "tomas", status: "sospechoso", note: "Su tarjeta abrió el ático a las 23:12." },
      ],
    },
  },
  {
    id: "03-visitas-repetidas",
    number: 3,
    title: "Visitas repetidas",
    concept: "GROUP BY · COUNT · MAX · HAVING",
    lesson: [
      { kind: "text", text: "GROUP BY agrupa filas que comparten un valor y te deja resumirlas con funciones de agregación: COUNT, SUM, AVG, MIN y MAX." },
      { kind: "code", sql: "SELECT ciudad, COUNT(*) AS clientes, MAX(edad) AS mayor\nFROM clientes\nGROUP BY ciudad\nHAVING COUNT(*) > 3;" },
      { kind: "text", text: "WHERE filtra filas antes de agrupar; HAVING filtra grupos después. Para decidir cuál usar pregúntate: ¿hablo de filas sueltas o del resultado de un grupo?" },
    ],
    mission:
      "Interesa quién volvió al ático más de una vez. Para el mismo tramo (22:00 a 23:30 del 14 de noviembre) devuelve nombre, apellido, visitas (cuántas veces pasó la tarjeta) y ultima_visita (el momento más reciente), solo de quienes pasaron más de una vez.",
    solution: `SELECT p.nombre, p.apellido, COUNT(*) AS visitas, MAX(a.momento) AS ultima_visita
FROM accesos a
JOIN personas p ON p.id = a.persona_id
JOIN lugares l ON l.id = a.lugar_id
WHERE l.nombre = 'Despacho Ático'
  AND a.momento BETWEEN ${NIGHT_START} AND ${BEFORE_BODY}
GROUP BY p.id
HAVING COUNT(*) > 1`,
    ordered: false,
    variantPatch: "INSERT INTO accesos (persona_id, lugar_id, momento) VALUES (2, 6, '2026-11-14 23:15:00')",
    bonus: { label: "Filtrado de grupos con HAVING", pattern: /\bHAVING\b/i },
    hints: [
      "Parte de la consulta anterior, pero ahora en lugar de DISTINCT vas a agrupar por persona.",
      "COUNT(*) cuenta filas del grupo y MAX(a.momento) da el último. La condición sobre el recuento va en HAVING, no en WHERE.",
      "… GROUP BY p.id HAVING COUNT(*) > 1",
    ],
    debrief:
      "Los accesos de Dante al ático ocurrieron antes de las 22:00, así que el filtro horario lo dejó fuera. Si hubieras puesto la condición COUNT(*) > 1 en el WHERE, SQLite habría dado error: las agregaciones no existen todavía cuando se filtran filas.",
    finding: {
      headline: "Rodrigo volvió",
      story: "Rodrigo subió dos veces: a las 22:40 y a las 23:05. Dice que Julián estaba vivo y furioso en su segunda visita. Si miente o dice la verdad, aún no lo sabemos.",
      updates: [
        { suspectId: "rodrigo", status: "sospechoso", note: "Dos visitas al ático: 22:40 y 23:05." },
        { suspectId: "marina", status: "sospechoso", note: "Una sola visita, a las 22:55." },
      ],
    },
  },
  {
    id: "04-sigue-el-dinero",
    number: 4,
    title: "Sigue el dinero",
    concept: "SUM · LEFT JOIN · HAVING · ORDER BY",
    lesson: [
      { kind: "text", text: "INNER JOIN solo devuelve filas con pareja en ambas tablas. LEFT JOIN conserva todas las filas de la tabla izquierda y rellena con NULL cuando no hay pareja." },
      { kind: "code", sql: "SELECT t.nombre, d.nombre AS jefe\nFROM trabajadores t\nLEFT JOIN trabajadores d ON d.id = t.jefe_id;" },
      { kind: "text", text: "Aquí algunas empresas no tienen propietario registrado (propietario_id es NULL). Con un JOIN normal desaparecerían del resultado." },
    ],
    mission:
      "Contabilidad ha pagado transferencias a varias empresas. Devuelve, para las que suman más de 50.000 en total, el nombre de la empresa (empresa), el apellido de su propietario si lo hay (propietario) y el total recibido (total). Ordena de mayor a menor total.",
    solution: `SELECT e.nombre AS empresa, p.apellido AS propietario, SUM(t.importe) AS total
FROM empresas e
JOIN transferencias t ON t.empresa_id = e.id
LEFT JOIN personas p ON p.id = e.propietario_id
GROUP BY e.id
HAVING SUM(t.importe) > 50000
ORDER BY total DESC`,
    ordered: true,
    variantPatch: "INSERT INTO transferencias (empresa_id, importe, fecha, concepto) VALUES (5, 50000, '2026-10-02', 'Limpieza especial')",
    bonus: { label: "Propietarios opcionales con LEFT JOIN", pattern: /\bLEFT\s+JOIN\b/i },
    hints: [
      "Tres tablas: empresas, transferencias (sus importes) y personas (el propietario).",
      "Si unes personas con INNER JOIN perderás las empresas sin propietario. Usa LEFT JOIN para esa tabla.",
      "… FROM empresas e JOIN transferencias t ON … LEFT JOIN personas p ON … GROUP BY e.id HAVING SUM(…) > 50000 ORDER BY total DESC",
    ],
    debrief:
      "Un INNER JOIN con personas habría eliminado a Bodegas del Sur y Suministros Levante. Una empresa llama la atención: 154.000 € a «Consultoría Aurora SL» como «consultoría estratégica», sin facturas de detalle. Y su propietaria tiene apellido Vidal.",
    finding: {
      headline: "154.000 € a una consultora fantasma",
      story: "Consultoría Aurora SL, propiedad de Elena Vidal, ha cobrado 154.000 € en cuatro pagos del hotel. Inversiones Roca, de Dante, cobró 70.000 € pero con un contrato de dividendos que lo justifica.",
      updates: [
        { suspectId: "elena", status: "sospechoso", note: "Su empresa Aurora cobró 154.000 € del hotel." },
        { suspectId: "dante", status: "sospechoso", note: "Inversiones Roca cobró 70.000 € con contrato." },
      ],
    },
  },
  {
    id: "05-llamadas",
    number: 5,
    title: "Registro de llamadas",
    concept: "Alias de tabla · JOIN sobre claves distintas",
    lesson: [
      { kind: "text", text: "Una tabla puede referenciar a otra varias veces: llamadas tiene emisor_id y receptor_id, y ambos apuntan a personas. Puedes unir personas dos veces con alias distintos." },
      { kind: "code", sql: "SELECT e.nombre AS emisor, r.nombre AS receptor\nFROM mensajes m\nJOIN personas e ON e.id = m.emisor_id\nJOIN personas r ON r.id = m.receptor_id;" },
      { kind: "text", text: "Aquí solo necesitas el nombre del emisor, pero conviene que reconozcas el patrón: mismo JOIN, distinto alias, distinta columna de enlace." },
    ],
    mission:
      "¿Quién llamó a Julián esa noche? Devuelve nombre y apellido del emisor, momento y duracion_seg de las llamadas recibidas por la víctima (id 1) entre las 22:00 y las 23:30 del 14 de noviembre, solo llamadas atendidas (duración mayor que 0), en orden cronológico.",
    solution: `SELECT p.nombre, p.apellido, l.momento, l.duracion_seg
FROM llamadas l
JOIN personas p ON p.id = l.emisor_id
WHERE l.receptor_id = 1
  AND l.duracion_seg > 0
  AND l.momento BETWEEN ${NIGHT_START} AND ${BEFORE_BODY}
ORDER BY l.momento`,
    ordered: true,
    variantPatch: "INSERT INTO llamadas (emisor_id, receptor_id, momento, duracion_seg) VALUES (11, 1, '2026-11-14 22:30:00', 60)",
    hints: [
      "Solo necesitas llamadas y personas (para el nombre del emisor).",
      "El emisor es quien se une con personas: JOIN personas p ON p.id = l.emisor_id. El receptor se filtra directamente por id.",
      "SELECT p.nombre, p.apellido, l.momento, l.duracion_seg FROM llamadas l JOIN personas p ON … WHERE l.receptor_id = … AND l.duracion_seg > 0 AND l.momento BETWEEN … ORDER BY …",
    ],
    debrief:
      "Elena llamó dos veces: a las 22:48 (2 min 20 s) y a las 23:06 (15 segundos). Una llamada tan corta es una comprobación: ¿sigue ahí? Irene también llamó, pero no obtuvo respuesta y por eso no aparece.",
    finding: {
      headline: "Dos llamadas de la contable",
      story: "Elena Vidal llamó a Julián dos veces. La segunda, a las 23:06, duró apenas 15 segundos. Poco antes de la hora estimada de la muerte (entre las 23:10 y las 23:25).",
      updates: [
        { suspectId: "elena", status: "sospechoso", note: "Llamó a Julián a las 22:48 y a las 23:06 (15 s)." },
        { suspectId: "marina", status: "sospechoso", note: "Llamó 30 s a las 22:52 y subió a las 22:55." },
      ],
    },
  },
  {
    id: "06-sin-coartada",
    number: 6,
    title: "Sin coartada",
    concept: "NOT EXISTS · subconsultas correlacionadas",
    lesson: [
      { kind: "text", text: "A veces la pregunta es por lo que NO ocurrió: «clientes sin pedidos». Se resuelve con una subconsulta correlacionada: para cada fila de fuera, se pregunta si existe (o no) alguna fila relacionada dentro." },
      { kind: "code", sql: "SELECT c.nombre\nFROM clientes c\nWHERE NOT EXISTS (\n  SELECT 1 FROM pedidos p\n  WHERE p.cliente_id = c.id\n);" },
      { kind: "text", text: "También se puede con LEFT JOIN … WHERE columna IS NULL, o con NOT IN, pero cuidado: NOT IN falla si la subconsulta devuelve algún NULL. NOT EXISTS es la opción más segura." },
    ],
    mission:
      "Las tarjetas dejan huella: quien estaba en el hotel pasó por algún sitio. Devuelve nombre y apellido de las personas que NO tienen ningún acceso registrado entre las 22:30 y las 23:30 del 14 de noviembre (el tramo del crimen).",
    solution: `SELECT p.nombre, p.apellido
FROM personas p
WHERE NOT EXISTS (
  SELECT 1 FROM accesos a
  WHERE a.persona_id = p.id
    AND a.momento BETWEEN '2026-11-14 22:30:00' AND ${BEFORE_BODY}
)
ORDER BY p.id`,
    ordered: false,
    variantPatch: "INSERT INTO accesos (persona_id, lugar_id, momento) VALUES (10, 1, '2026-11-14 23:00:00')",
    bonus: { label: "Resuelto con NOT EXISTS", pattern: /\bNOT\s+EXISTS\b/i },
    hints: [
      "Parte de personas y excluye a las que aparecen en accesos dentro del tramo horario.",
      "Subconsulta correlacionada: SELECT 1 FROM accesos a WHERE a.persona_id = p.id AND a.momento BETWEEN … Envuélvela en NOT EXISTS.",
      "SELECT p.nombre, p.apellido FROM personas p WHERE NOT EXISTS (SELECT 1 FROM accesos a WHERE a.persona_id = p.id AND a.momento BETWEEN '…' AND '…')",
    ],
    debrief:
      "Solo dos personas no pasaron ninguna tarjeta durante el crimen: Elena e Irene. Con LEFT JOIN … IS NULL habrías llegado al mismo sitio. Lo importante es el cambio de mentalidad: buscar la ausencia de datos también es una pista.",
    finding: {
      headline: "Dos personas fuera del radar",
      story: "Todos los demás tienen un rastro electrónico en el tramo del crimen. Elena Vidal e Irene Solís no. Elena dijo que estaba «en contabilidad cerrando balances», pero su tarjeta no entró en Contabilidad en toda la noche.",
      updates: [
        { suspectId: "elena", status: "sospechoso", note: "Ningún acceso entre las 22:30 y las 23:30." },
        { suspectId: "irene", status: "sospechoso", note: "Tampoco tiene accesos en ese tramo." },
        { suspectId: "carla", status: "descartado", note: "Cocina a las 22:50 y a las 23:20." },
        { suspectId: "lucia", status: "descartado", note: "Vestíbulo a las 22:45 y a las 23:20." },
        { suspectId: "gaspar", status: "descartado", note: "Bar Mirador a las 22:40 y a las 23:10." },
        { suspectId: "valeria", status: "descartado", note: "Salón Cristal a las 22:50 y a las 23:15." },
        { suspectId: "dante", status: "descartado", note: "Bar Mirador a las 23:00 y 23:25, avalado por el camarero." },
      ],
    },
  },
  {
    id: "07-testimonios",
    number: 7,
    title: "Lo que dicen los testigos",
    concept: "LIKE · LOWER · CASE",
    lesson: [
      { kind: "text", text: "LIKE busca patrones en texto: % significa «cualquier cosa» y _ «un carácter». En SQLite, LIKE ignora mayúsculas y minúsculas para letras ASCII." },
      { kind: "code", sql: "SELECT titulo,\n  CASE\n    WHEN titulo LIKE '%guerra%' THEN 'bélico'\n    WHEN titulo LIKE '%amor%'   THEN 'romance'\n    ELSE 'otros'\n  END AS genero\nFROM libros\nWHERE titulo LIKE '%guerra%' OR titulo LIKE '%amor%';" },
      { kind: "text", text: "CASE WHEN … THEN … ELSE … END permite crear una columna calculada con lógica condicional: un if dentro de la consulta." },
    ],
    mission:
      "Revisa las declaraciones de los testigos. Devuelve nombre y apellido de quienes mencionan la palabra «ascensor» o la palabra «garaje» (sin tilde) y una columna tema con 'ascensor' o 'garaje' según cuál mencionan. Ninguna declaración nombra ambas. Ordena por apellido.",
    solution: `SELECT p.nombre, p.apellido,
  CASE WHEN LOWER(t.declaracion) LIKE '%ascensor%' THEN 'ascensor' ELSE 'garaje' END AS tema
FROM testimonios t
JOIN personas p ON p.id = t.persona_id
WHERE t.declaracion LIKE '%ascensor%' OR t.declaracion LIKE '%garaje%'
ORDER BY p.apellido`,
    ordered: true,
    variantPatch: "INSERT INTO testimonios (persona_id, declaracion) VALUES (9, 'Vi luces encendidas en el garaje.')",
    bonus: { label: "Columna calculada con CASE", pattern: /\bCASE\b/i },
    hints: [
      "La tabla testimonios tiene la declaración y el persona_id del testigo.",
      "WHERE declaracion LIKE '%ascensor%' OR declaracion LIKE '%garaje%'. El tema lo calculas con CASE.",
      "SELECT p.nombre, p.apellido, CASE WHEN … LIKE '%ascensor%' THEN 'ascensor' ELSE '…' END AS tema FROM testimonios t JOIN personas p ON … WHERE … ORDER BY p.apellido",
    ],
    debrief:
      "Tres testimonios clave: Lucía vio a alguien con gorra subir en el ascensor privado a las 23:10; Tomás jura que estaba en el garaje y que su tarjeta no sale de su cartera; Irene vio entrar un utilitario gris al garaje a las 22:40.",
    finding: {
      headline: "Una gorra, un ascensor y un utilitario gris",
      story: "Alguien con gorra subió por el ascensor privado a las 23:10. Tomás afirma que estaba en el garaje y que nadie le dio permiso para subir al ático. Irene, que fumaba fuera, vio entrar un utilitario gris.",
      updates: [
        { suspectId: "tomas", status: "sospechoso", note: "Asegura que estaba en el garaje a las 23:12." },
        { suspectId: "irene", status: "sospechoso", note: "Testigo de un utilitario gris, pero sin coartada propia." },
      ],
    },
  },
  {
    id: "08-viaje-imposible",
    number: 8,
    title: "El viaje imposible",
    concept: "Auto-JOIN · fechas · diferencias de tiempo",
    lesson: [
      { kind: "text", text: "Un auto-JOIN une una tabla consigo misma para comparar filas entre sí: pares de eventos de la misma persona, por ejemplo." },
      { kind: "code", sql: "SELECT a.id, b.id,\n  CAST(strftime('%s', b.hora) AS INTEGER)\n  - CAST(strftime('%s', a.hora) AS INTEGER) AS segundos\nFROM fichajes a\nJOIN fichajes b\n  ON b.empleado_id = a.empleado_id\n AND b.hora > a.hora;" },
      { kind: "text", text: "strftime('%s', fecha) convierte un texto de fecha en segundos desde 1970, y restar dos de esos valores da la diferencia en segundos. La condición b.hora > a.hora evita comparar cada par dos veces." },
    ],
    mission:
      "Una tarjeta no puede estar en dos plantas a la vez. Encuentra pares de accesos de la misma persona en lugares con al menos 8 plantas de diferencia (valor absoluto) y menos de 60 segundos entre sí. Devuelve nombre, apellido, lugar_origen (el primero en el tiempo), lugar_destino y segundos entre ambos.",
    solution: `SELECT p.nombre, p.apellido, la.nombre AS lugar_origen, lb.nombre AS lugar_destino,
  CAST(strftime('%s', b.momento) AS INTEGER) - CAST(strftime('%s', a.momento) AS INTEGER) AS segundos
FROM accesos a
JOIN accesos b ON b.persona_id = a.persona_id AND b.momento > a.momento
JOIN lugares la ON la.id = a.lugar_id
JOIN lugares lb ON lb.id = b.lugar_id
JOIN personas p ON p.id = a.persona_id
WHERE ABS(la.planta - lb.planta) >= 8
  AND CAST(strftime('%s', b.momento) AS INTEGER) - CAST(strftime('%s', a.momento) AS INTEGER) < 60`,
    ordered: false,
    variantPatch:
      "INSERT INTO accesos (persona_id, lugar_id, momento) VALUES (2, 6, '2026-11-14 23:50:00'), (2, 1, '2026-11-14 23:50:30')",
    hints: [
      "Une accesos con accesos (a y b) por persona_id, y exige b.momento > a.momento.",
      "Cada acceso necesita su lugar: une lugares dos veces (la para a, lb para b). ABS(la.planta - lb.planta) >= 8.",
      "… FROM accesos a JOIN accesos b ON b.persona_id = a.persona_id AND b.momento > a.momento JOIN lugares la ON … JOIN lugares lb ON … JOIN personas p ON … WHERE ABS(…) >= 8 AND (strftime('%s', b.momento) - strftime('%s', a.momento)) < 60",
    ],
    debrief:
      "Solo hay un par imposible. La tarjeta de Tomás Ibarra abrió el ático (planta 12) a las 23:12:05 y volvió a leerse en el garaje (planta −2) 35 segundos después. Alguien tiene una copia de su tarjeta: la persona del ático no era Tomás.",
    finding: {
      headline: "La tarjeta de Tomás está clonada",
      story: "La misma tarjeta abrió el ático y, 35 segundos después, el garaje, catorce plantas más abajo. Tomás Ibarra estaba en el garaje; quien subió al ático usó una copia. Quien subió es el asesino.",
      updates: [
        { suspectId: "tomas", status: "descartado", note: "Su tarjeta fue clonada: él estaba en el garaje." },
      ],
    },
  },
  {
    id: "09-matriculas",
    number: 9,
    title: "Coches en el garaje",
    concept: "CTE (WITH) · ROW_NUMBER() OVER · PARTITION BY",
    lesson: [
      { kind: "text", text: "Una CTE (WITH nombre AS (…)) es una consulta con nombre que puedes usar a continuación, como si fuera una tabla temporal. Divide un problema grande en pasos legibles." },
      { kind: "code", sql: "WITH ordenadas AS (\n  SELECT cliente_id, importe,\n    ROW_NUMBER() OVER (\n      PARTITION BY cliente_id\n      ORDER BY fecha DESC\n    ) AS orden\n  FROM pedidos\n)\nSELECT * FROM ordenadas WHERE orden = 1;" },
      { kind: "text", text: "Las funciones de ventana como ROW_NUMBER() OVER numeran filas dentro de cada grupo (PARTITION BY) según un orden, sin colapsarlas como hace GROUP BY. Aquí devuelve el último pedido de cada cliente." },
    ],
    mission:
      "Las cámaras del garaje leen matrículas al entrar y salir. Devuelve nombre, apellido, matricula y color de los vehículos que estaban DENTRO del garaje a las 23:30 del 14 de noviembre: aquellos cuya última lectura hasta esa hora es una 'entrada'. Ordénalos por matrícula.",
    solution: `WITH ultima_lectura AS (
  SELECT matricula, sentido,
    ROW_NUMBER() OVER (PARTITION BY matricula ORDER BY momento DESC) AS orden
  FROM lecturas_matricula
  WHERE momento <= ${BEFORE_BODY}
)
SELECT p.nombre, p.apellido, v.matricula, v.color
FROM ultima_lectura u
JOIN vehiculos v ON v.matricula = u.matricula
JOIN personas p ON p.id = v.persona_id
WHERE u.orden = 1 AND u.sentido = 'entrada'
ORDER BY v.matricula`,
    ordered: true,
    variantPatch: "INSERT INTO lecturas_matricula (matricula, sentido, momento) VALUES ('DRC-0007', 'salida', '2026-11-14 23:00:00')",
    bonus: { label: "Función de ventana con OVER", pattern: /\bOVER\s*\(/i },
    hints: [
      "Para cada matrícula solo cuenta su lectura más reciente hasta las 23:30. Esa es la «última lectura».",
      "ROW_NUMBER() OVER (PARTITION BY matricula ORDER BY momento DESC) numera 1 a la más reciente. Quédate con orden = 1 y sentido = 'entrada'.",
      "WITH ultima_lectura AS (SELECT matricula, sentido, ROW_NUMBER() OVER (…) AS orden FROM lecturas_matricula WHERE momento <= '…') SELECT … FROM ultima_lectura u JOIN vehiculos v ON … JOIN personas p ON … WHERE u.orden = 1 AND …",
    ],
    debrief:
      "Cuatro coches seguían dentro: un Mercedes negro, un Seat gris, un Audi azul y un Volvo blanco. El otro utilitario gris, el Renault de Valeria, salió a las 22:30. El único gris dentro del garaje a esa hora es de Elena Vidal, y entró a las 22:41, tal como contó Irene.",
    finding: {
      headline: "El utilitario gris es de Elena",
      story: "El Seat gris de Elena Vidal entró en el garaje a las 22:41 y no salió hasta las 23:33, justo después del crimen. Cuadra con el testimonio de Irene, que queda descartada. Elena no tiene coartada, tiene motivo económico y tenía su coche en el garaje.",
      updates: [
        { suspectId: "elena", status: "clave", note: "Su Seat gris entró a las 22:41 y salió a las 23:33." },
        { suspectId: "irene", status: "descartado", note: "Su testimonio coincide con las cámaras." },
      ],
    },
  },
  {
    id: "10-el-culpable",
    number: 10,
    title: "El culpable",
    concept: "CTEs encadenadas · EXISTS · agregaciones",
    lesson: [
      { kind: "text", text: "Último caso: ya conoces todas las piezas. Para resolverlo de una vez, descompón el problema en CTEs, una por pista, y únelas al final. Cada CTE debe poder ejecutarse y comprobarse por separado." },
      { kind: "code", sql: "WITH pista_a AS (SELECT …),\n     pista_b AS (SELECT …),\n     pista_c AS (SELECT …)\nSELECT p.nombre\nFROM personas p\nJOIN pista_a a ON a.persona_id = p.id\nJOIN pista_b b ON b.persona_id = p.id\nJOIN pista_c c ON c.persona_id = p.id;" },
      { kind: "text", text: "Una persona que cumple todas las pistas aparece en todas las CTEs. Si falla una sola, desaparece al hacer el JOIN: así de simple. Ahora demuestra tu caso." },
    ],
    mission:
      "Acusa con datos. Encuentra a la persona que cumple las cuatro condiciones: (1) sin accesos entre 22:30 y 23:30; (2) propietaria de una empresa cuyas transferencias suman más de 100.000; (3) llamó a Julián al menos 2 veces (llamadas atendidas) entre 22:00 y 23:30; (4) su vehículo estaba dentro del garaje a las 23:30 (última lectura = entrada). Devuelve nombre, apellido, total (dinero recibido), llamadas y matricula.",
    solution: `WITH sin_alibi AS (
  SELECT p.id FROM personas p
  WHERE NOT EXISTS (
    SELECT 1 FROM accesos a
    WHERE a.persona_id = p.id
      AND a.momento BETWEEN '2026-11-14 22:30:00' AND ${BEFORE_BODY}
  )
),
dinero AS (
  SELECT e.propietario_id AS persona_id, SUM(t.importe) AS total
  FROM empresas e JOIN transferencias t ON t.empresa_id = e.id
  WHERE e.propietario_id IS NOT NULL
  GROUP BY e.propietario_id
  HAVING SUM(t.importe) > 100000
),
llamadas_clave AS (
  SELECT emisor_id AS persona_id, COUNT(*) AS llamadas
  FROM llamadas
  WHERE receptor_id = 1 AND duracion_seg > 0
    AND momento BETWEEN ${NIGHT_START} AND ${BEFORE_BODY}
  GROUP BY emisor_id
  HAVING COUNT(*) >= 2
),
ultima AS (
  SELECT matricula, sentido,
    ROW_NUMBER() OVER (PARTITION BY matricula ORDER BY momento DESC) AS orden
  FROM lecturas_matricula
  WHERE momento <= ${BEFORE_BODY}
),
coche_dentro AS (
  SELECT v.persona_id, v.matricula
  FROM vehiculos v
  JOIN ultima u ON u.matricula = v.matricula AND u.orden = 1 AND u.sentido = 'entrada'
)
SELECT p.nombre, p.apellido, d.total, c.llamadas, v.matricula
FROM personas p
JOIN sin_alibi s ON s.id = p.id
JOIN dinero d ON d.persona_id = p.id
JOIN llamadas_clave c ON c.persona_id = p.id
JOIN coche_dentro v ON v.persona_id = p.id`,
    ordered: false,
    variantPatch: "UPDATE llamadas SET duracion_seg = 0 WHERE emisor_id = 4 AND momento = '2026-11-14 23:06:00'",
    bonus: { label: "Dividido en CTEs", pattern: /\bWITH\b/i },
    hints: [
      "Resuelve cada condición como una consulta independiente (una CTE) y comprueba que da lo esperado antes de unirlas.",
      "(1) NOT EXISTS sobre accesos. (2) empresas + transferencias, GROUP BY propietario, HAVING SUM > 100000. (3) llamadas agrupadas por emisor con HAVING COUNT(*) >= 2. (4) ROW_NUMBER sobre lecturas_matricula + vehiculos.",
      "WITH sin_alibi AS (…), dinero AS (…), llamadas_clave AS (…), coche_dentro AS (…) SELECT p.nombre, p.apellido, d.total, c.llamadas, v.matricula FROM personas p JOIN sin_alibi … JOIN dinero … JOIN llamadas_clave … JOIN coche_dentro …",
    ],
    debrief:
      "Una sola persona satisface las cuatro condiciones: Elena Vidal. Dante tenía dinero, pero tenía coartada. Irene no tenía coartada, pero tampoco motivo. Rodrigo y Marina subieron al ático, pero ninguno cumple las otras tres pruebas. Solo Elena une medios, motivo y oportunidad.",
    finding: {
      headline: "Elena Vidal",
      story: "Sin coartada, 154.000 € en una empresa propia, dos llamadas para asegurarse de que Julián seguía en su despacho y un utilitario gris en el garaje. Con la tarjeta clonada de Tomás, subió, y no hay otra explicación para los datos. Es hora de acusar.",
      updates: [
        { suspectId: "elena", status: "clave", note: "Cumple las cuatro pruebas." },
        { suspectId: "rodrigo", status: "descartado", note: "A las 23:09 ya estaba en el vestíbulo y no cumple las otras pruebas." },
        { suspectId: "marina", status: "descartado", note: "Estaba en la terraza a las 23:20 y no cumple las otras pruebas." },
      ],
    },
  },
];
