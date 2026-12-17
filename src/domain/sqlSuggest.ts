/** Decides what to offer next while someone builds a query by tapping, so one panel replaces any tabs. */
export interface Names {
  tables: ReadonlySet<string>;
  columns: ReadonlySet<string>;
}

export interface Suggestion {
  /** Keywords and operators likely to come next. */
  keywords: string[];
  /** Which schema names to list below them. */
  fields: "columns" | "tables" | "none";
  /** Short note when the player must type something themselves. */
  hint?: string;
}

const CLAUSES = new Set(["SELECT", "FROM", "JOIN", "ON", "WHERE", "GROUP", "HAVING", "ORDER", "LIMIT"]);
const OPERATORS = new Set(["=", "<>", "!=", ">", "<", ">=", "<="]);
const COMPARISONS = ["=", "<>", ">", "<", ">=", "<=", "LIKE", "BETWEEN", "IS NULL"];
const AFTER_FROM = ["WHERE", "JOIN", "LEFT JOIN", "GROUP BY", "ORDER BY", "LIMIT"];
const VALUE_HINT = "Elige otra columna o toca ⌨ para escribir el valor.";

const tokenize = (text: string): string[] => text.match(/[A-Za-z_][A-Za-z0-9_]*|\d+(?:\.\d+)?|<>|>=|<=|!=|\S/g) ?? [];

const currentClause = (upper: string[]): string | undefined => [...upper].reverse().find((token) => CLAUSES.has(token));

export function suggestNext(rawBefore: string, names: Names): Suggestion {
  const before = rawBefore.replace(/--[^\n]*/g, "");
  const quotes = (before.match(/'/g) ?? []).length;
  if (quotes % 2 === 1) return { keywords: [], fields: "none" };

  const tokens = tokenize(before);
  if (tokens.length === 0) return { keywords: ["SELECT", "WITH"], fields: "none" };

  const upper = tokens.map((token) => token.toUpperCase());
  const last = tokens[tokens.length - 1];
  const lastUpper = upper[upper.length - 1];
  const clause = currentClause(upper);

  if (lastUpper === "LIMIT") return { keywords: [], fields: "none", hint: "Toca ⌨ para escribir el número." };

  if (lastUpper === "SELECT" || lastUpper === "DISTINCT" || (last === "," && clause === "SELECT")) {
    return { keywords: ["*", "COUNT(*)", "DISTINCT", "SUM()", "AVG()", "MAX()", "MIN()"], fields: "columns" };
  }
  if (lastUpper === "FROM" || lastUpper === "JOIN" || (last === "," && (clause === "FROM" || clause === "JOIN"))) {
    return { keywords: [], fields: "tables" };
  }
  if (["WHERE", "AND", "OR", "NOT", "HAVING"].includes(lastUpper)) {
    return { keywords: lastUpper === "HAVING" ? ["COUNT(*)"] : ["NOT", "EXISTS"], fields: "columns" };
  }
  if (lastUpper === "ON" || lastUpper === "BY" || last === "(" || (last === "," && (clause === "GROUP" || clause === "ORDER"))) {
    return { keywords: [], fields: "columns" };
  }
  if (OPERATORS.has(last) || lastUpper === "LIKE") return { keywords: [], fields: "columns", hint: VALUE_HINT };
  if (lastUpper === "ASC" || lastUpper === "DESC") return { keywords: ["LIMIT"], fields: "columns" };
  if (last === "'" || /^\d/.test(last)) {
    return { keywords: ["AND", "OR", "GROUP BY", "ORDER BY", "LIMIT"], fields: "none" };
  }

  const isIdentifier = /^[A-Za-z_]/.test(last);
  if (isIdentifier && names.tables.has(last.toLowerCase())) {
    return { keywords: clause === "JOIN" ? ["ON", ...AFTER_FROM] : AFTER_FROM, fields: "none" };
  }
  if (isIdentifier || last === ")" || last === "*") {
    switch (clause) {
      case "SELECT":
        return { keywords: ["FROM"], fields: last === "*" ? "none" : "columns" };
      case "ON": {
        const onIndex = upper.lastIndexOf("ON");
        const complete = tokens.slice(onIndex + 1).some((token) => OPERATORS.has(token));
        return { keywords: complete ? ["JOIN", "LEFT JOIN", "WHERE", "AND", "GROUP BY", "ORDER BY", "LIMIT"] : ["="], fields: "none" };
      }
      case "WHERE":
      case "HAVING": {
        const start = Math.max(upper.lastIndexOf("WHERE"), upper.lastIndexOf("HAVING"), upper.lastIndexOf("AND"), upper.lastIndexOf("OR"));
        const compared = upper.slice(start + 1).some((token) => OPERATORS.has(token) || token === "LIKE" || token === "BETWEEN");
        return { keywords: compared ? ["AND", "OR", "GROUP BY", "ORDER BY", "LIMIT"] : COMPARISONS, fields: "none" };
      }
      case "GROUP":
        return { keywords: ["HAVING", "ORDER BY", "LIMIT"], fields: "columns" };
      case "ORDER":
        return { keywords: ["ASC", "DESC", "LIMIT"], fields: "columns" };
      default:
        break;
    }
  }
  return { keywords: [], fields: "none" };
}
