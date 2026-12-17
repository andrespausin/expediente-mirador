type Translation = readonly [pattern: RegExp, explain: (match: RegExpMatchArray) => string];

const TRANSLATIONS: readonly Translation[] = [
  [/no such table: (.+)/, (m) => `La tabla «${m[1]}» no existe. Revisa el esquema.`],
  [/no such column: (.+)/, (m) => `La columna «${m[1]}» no existe. ¿Está bien escrita? ¿Falta el alias de la tabla?`],
  [/ambiguous column name: (.+)/, (m) => `La columna «${m[1]}» es ambigua: existe en varias tablas. Antepón el alias, p. ej. p.${m[1]}.`],
  [/near "(.+?)": syntax error/, (m) => `Error de sintaxis cerca de «${m[1]}». Revisa comas, paréntesis y palabras clave.`],
  [/incomplete input/, () => "La consulta está incompleta: falta cerrar algún paréntesis, comilla o cláusula."],
  [/UNIQUE constraint failed: (.+)/, (m) => `Valor duplicado: ${m[1]} no admite repetidos (UNIQUE).`],
  [/NOT NULL constraint failed: (.+)/, (m) => `Dato obligatorio ausente: ${m[1]} no puede ser NULL.`],
  [/FOREIGN KEY constraint failed/, () => "Violación de clave foránea: apuntas a una fila que no existe (o la fila aún tiene dependientes)."],
  [/CHECK constraint failed/, () => "Se incumple una regla CHECK de la tabla."],
  [/attempt to write a readonly database/, () => "La base de pruebas es de solo lectura: aquí solo se consulta."],
];

export function explainSqlError(message: string): string {
  for (const [pattern, explain] of TRANSLATIONS) {
    const match = message.match(pattern);
    if (match) return explain(match);
  }
  return `SQLite dice: ${message}`;
}
