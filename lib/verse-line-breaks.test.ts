import { describe, expect, it } from "vitest";
import { suggestVerseLineBreaks } from "./verse-line-breaks";

describe("말씀 의미 단위 줄바꿈 제안", () => {
  it("연결 어미 뒤에서 구절을 나눈다", () => {
    expect(suggestVerseLineBreaks("여호와는 나의 목자시니 내게 부족함이 없으리로다"))
      .toBe("여호와는 나의 목자시니\n내게 부족함이 없으리로다");
    expect(suggestVerseLineBreaks("우리의 마음이 하나이니 함께 기쁨으로 걸어갑니다"))
      .toBe("우리의 마음이 하나이니\n함께 기쁨으로 걸어갑니다");
    expect(suggestVerseLineBreaks("서로를 격려하며 오늘의 걸음을 응원합니다."))
      .toBe("서로를 격려하며\n오늘의 걸음을 응원합니다.");
  });
  it("문장 부호와 닫는 따옴표를 앞 문장에 남긴다", () => {
    expect(suggestVerseLineBreaks('“서로를 격려하세요.” 함께 걸어요! 오늘도 기뻐해요.'))
      .toBe('“서로를 격려하세요.”\n함께 걸어요!\n오늘도 기뻐해요.');
  });
  it("연결어는 다음 구절에 붙이고 너무 짧은 구절은 나누지 않는다", () => {
    expect(suggestVerseLineBreaks("우리는 서로를 격려합니다 그러므로 함께 기쁘게 걸어갑니다"))
      .toBe("우리는 서로를 격려합니다\n그러므로 함께 기쁘게 걸어갑니다");
    expect(suggestVerseLineBreaks("믿음, 소망, 사랑")).toBe("믿음, 소망, 사랑");
  });
  it("명사나 단순 글자 수를 기준으로 임의로 나누지 않는다", () => {
    for (const text of ["어머니 그리고 창고 안의 바구니", "함께하는 모든 걸음을 진심으로 응원하는 마음을 전합니다", "아주긴단어".repeat(40)]) {
      expect(suggestVerseLineBreaks(text)).toBe(text);
    }
  });
  it("기존 줄과 빈 줄, 구분하지 않는 공백을 보존하며 반복 실행해도 같다", () => {
    const text = "  우리는  서로를 격려하며 함께 기쁘게 걸어갑니다\r\n\r\n마지막  줄\n";
    const result = suggestVerseLineBreaks(text);
    expect(result).toBe("  우리는  서로를 격려하며\n함께 기쁘게 걸어갑니다\r\n\r\n마지막  줄\n");
    expect(suggestVerseLineBreaks(result)).toBe(result);
    expect(result.replace(/\s/gu, "")).toBe(text.replace(/\s/gu, ""));
  });
  it("빈 입력과 최대 길이 본문도 원문 글자를 보존한다", () => {
    expect(suggestVerseLineBreaks("")).toBe("");
    expect(suggestVerseLineBreaks(" \n\t")).toBe(" \n\t");
    const text = "함께 기쁘게 걸으며 서로를 격려합니다. ".repeat(500).slice(0, 10000);
    const result = suggestVerseLineBreaks(text);
    expect(result.replace(/\s/gu, "")).toBe(text.replace(/\s/gu, ""));
    expect(result.length).toBeLessThanOrEqual(text.length);
    expect(suggestVerseLineBreaks(result)).toBe(result);
  });
});
