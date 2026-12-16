// The subset of ICU MessageFormat used by the Flutter translations:
// {name} and {n, plural, =0{…} =1{…} one{…} other{…}} (branches may contain {name}).

type Params = Record<string, string | number>;

/** Index of the brace closing the one at `open`. */
function closing(s: string, open: number): number {
  let depth = 0;
  for (let i = open; i < s.length; i++) {
    if (s[i] === "{") depth++;
    else if (s[i] === "}" && --depth === 0) return i;
  }
  return s.length;
}

function plural(options: string, value: number, lang: string): string {
  const branches: Record<string, string> = {};
  let i = 0;
  while (i < options.length) {
    const open = options.indexOf("{", i);
    if (open < 0) break;
    const end = closing(options, open);
    branches[options.slice(i, open).trim()] = options.slice(open + 1, end);
    i = end + 1;
  }
  return branches[`=${value}`] ?? branches[new Intl.PluralRules(lang).select(value)] ?? branches.other ?? "";
}

export function formatMessage(message: string, params: Params | undefined, lang: string): string {
  let out = "";
  let i = 0;
  while (i < message.length) {
    const open = message.indexOf("{", i);
    if (open < 0) return out + message.slice(i);
    out += message.slice(i, open);
    const end = closing(message, open);
    const inner = message.slice(open + 1, end);
    const match = /^\s*(\w+)\s*,\s*plural\s*,([\s\S]*)$/.exec(inner);
    out += match
      ? formatMessage(plural(match[2], Number(params?.[match[1]] ?? 0), lang), params, lang)
      : String(params?.[inner.trim()] ?? "");
    i = end + 1;
  }
  return out;
}
