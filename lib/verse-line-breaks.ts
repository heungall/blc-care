// Conservative suggestions only: keep the wording and existing line breaks.
// Ambiguous Korean endings such as a bare "고" or "니" are not boundaries.
const clauseEnding = /(?:시니|으니|리니|하니|되니|이니|으며|하며|시며|되며|으므로|하므로|지만|거든|다면|지라도|더라도|하고|시고|되고|있고|없고|리라|로다|도다|노라|니다|이라|이요)$/u;
const connectives = new Set(["그리고", "그러나", "그러므로", "그리하여", "또한", "하지만", "오직"]);
const closingMarks = /[”’"'»」』)\]}]+$/u;
const openingMarks = /^[“‘"'«「『(\[{]+/u;

function splitLine(line: string): string {
  const parts = line.split(/([ \t]+)/u);
  let remaining = Array.from(line.replace(/[ \t]/gu, "")).length;
  let phraseLength = 0;
  return parts.map((part, index) => {
    if (index % 2 === 0) {
      const length = Array.from(part).length;
      remaining -= length;
      phraseLength += length;
      return part;
    }
    if (!parts[index - 1] || !parts[index + 1]) return part;
    const previous = parts[index - 1].replace(closingMarks, "");
    const next = parts[index + 1].replace(openingMarks, "");
    const sentenceEnd = /[.!?。！？;；]$/u.test(previous);
    const clauseEnd = /[,，]$/u.test(previous) ||
      (!connectives.has(previous) && clauseEnding.test(previous)) || connectives.has(next);
    if (sentenceEnd || (clauseEnd && phraseLength >= 6 && remaining >= 6)) {
      phraseLength = 0;
      return "\n";
    }
    return part;
  }).join("");
}

export function suggestVerseLineBreaks(text: string): string {
  // Process each existing line separately, preserving CRLF and blank lines too.
  return text.replace(/[^\r\n]+/gu, splitLine);
}
