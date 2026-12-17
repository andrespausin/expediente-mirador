export type GuardVerdict = { allowed: true } | { allowed: false; reason: string };

const ALLOWED: GuardVerdict = { allowed: true };
const refuse = (reason: string): GuardVerdict => ({ allowed: false, reason });

const READ_KEYWORDS = new Set(["SELECT", "WITH"]);
const SANDBOX_KEYWORDS = new Set([
  "CREATE", "INSERT", "UPDATE", "DELETE", "DROP", "ALTER", "REPLACE", "SELECT", "WITH",
]);
const QUOTES = new Set(["'", '"', "`"]);

/** Splits a script into statements, dropping comments and honouring quoted text. */
export function splitStatements(script: string): string[] {
  const statements: string[] = [];
  let current = "";
  let index = 0;

  const flush = () => {
    if (current.trim() !== "") statements.push(current.trim());
    current = "";
  };

  while (index < script.length) {
    const char = script[index];
    const next = script[index + 1];

    if (char === "-" && next === "-") {
      index = skipUntil(script, index, "\n");
    } else if (char === "/" && next === "*") {
      index = skipUntil(script, index + 2, "*/") + 2;
      current += " ";
    } else if (QUOTES.has(char)) {
      const end = findClosingQuote(script, index);
      current += script.slice(index, end + 1);
      index = end + 1;
    } else if (char === ";") {
      flush();
      index += 1;
    } else {
      current += char;
      index += 1;
    }
  }
  flush();
  return statements;
}

function skipUntil(text: string, from: number, terminator: string): number {
  const found = text.indexOf(terminator, from);
  return found === -1 ? text.length : found;
}

function findClosingQuote(text: string, openIndex: number): number {
  const quote = text[openIndex];
  let index = openIndex + 1;
  while (index < text.length) {
    if (text[index] === quote) {
      if (text[index + 1] === quote) index += 2; // escaped quote ('')
      else return index;
    } else {
      index += 1;
    }
  }
  return text.length - 1;
}

function firstKeyword(statement: string): string {
  return (statement.match(/^[A-Za-z]+/)?.[0] ?? "").toUpperCase();
}

function usesExtensionLoading(statement: string): boolean {
  return /load_extension\s*\(/i.test(statement);
}

/** The investigation console only reads: exactly one SELECT / WITH statement. */
export function checkInvestigationQuery(sql: string): GuardVerdict {
  const statements = splitStatements(sql);
  if (statements.length === 0) return refuse("Escribe una consulta antes de ejecutarla.");
  if (statements.length > 1) return refuse("Ejecuta una sola consulta cada vez.");
  if (!READ_KEYWORDS.has(firstKeyword(statements[0]))) {
    return refuse("En la comisaría solo se consulta: empieza con SELECT (o WITH). Las pruebas no se tocan.");
  }
  if (usesExtensionLoading(statements[0])) return refuse("Esa función no está permitida.");
  return ALLOWED;
}

/** The modelling workshop may create and fill tables, but never escape the sandbox. */
export function checkSandboxScript(script: string): GuardVerdict {
  const statements = splitStatements(script);
  if (statements.length === 0) return refuse("Escribe alguna sentencia SQL.");
  for (const statement of statements) {
    if (usesExtensionLoading(statement)) return refuse("Esa función no está permitida.");
    if (!SANDBOX_KEYWORDS.has(firstKeyword(statement))) {
      return refuse("En el taller solo puedes usar CREATE, INSERT, UPDATE, DELETE, ALTER, DROP y SELECT.");
    }
  }
  return ALLOWED;
}
