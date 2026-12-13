export type PochaExcelRow = { year: number; reference: string; verse: string };

export function parsePochaExcelRows(data: unknown[][], year: number): PochaExcelRow[] {
  if (data.length > 5001) throw new Error("첫 시트는 최대 5001행까지 가능합니다.");
  const rows: PochaExcelRow[] = [];
  let first = true;
  for (let i = 0; i < data.length; i++) {
    const [, reference, verse] = data[i];
    if ((reference == null || reference === "") && (verse == null || verse === "")) continue;
    if (first && typeof reference === "string" && typeof verse === "string" &&
      ["말씀", "장절", "성경 장절", "성경구절"].includes(reference.trim()) &&
      ["본문", "실제 말씀 구절", "말씀 구절", "구절", "말씀 본문", "실제 말씀"].includes(verse.trim())) {
      first = false;
      continue;
    }
    first = false;
    if (typeof reference !== "string" || typeof verse !== "string" || !reference.trim() || !verse.trim() || reference.length > 500 || verse.length > 10000) {
      throw new Error(`${i + 1}행의 B열 말씀(장절)과 C열 말씀 구절(본문)을 확인해 주세요.`);
    }
    rows.push({ year, reference: reference.trim(), verse: verse.trim() });
  }
  if (!rows.length) throw new Error("등록할 말씀이 없습니다.");
  return [...new Map(rows.map(row => [row.verse, row])).values()];
}
