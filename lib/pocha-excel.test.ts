import { describe, expect, it } from "vitest";
import { parsePochaExcelRows } from "@/lib/pocha-excel";

describe("말씀 엑셀", () => {
  it("인덱스를 건너뛰고 B열 장절과 C열 본문을 읽는다", () => {
    expect(parsePochaExcelRows([["인덱스", "말씀", "말씀 구절"], [1, "예시 1:1", "예시 본문"], [2, "예시 1:2", "다른 본문"]], 2027)).toEqual([
      { year: 2027, reference: "예시 1:1", verse: "예시 본문" },
      { year: 2027, reference: "예시 1:2", verse: "다른 본문" },
    ]);
  });
  it("머리글 없이 읽고 중복 본문을 하나로 처리한다", () => {
    expect(parsePochaExcelRows([[1, "예시 1:1", "본문"], [2, "예시 1:2", "본문"]], 2028)).toHaveLength(1);
  });
  it("장절 또는 본문이 없으면 해당 행의 오류를 알린다", () => {
    expect(() => parsePochaExcelRows([["인덱스", "말씀", "말씀 구절"], [1, "예시 1:1", null]], 2027)).toThrow("2행의 B열");
  });
});
