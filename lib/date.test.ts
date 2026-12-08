import { describe, expect, it } from "vitest";
import {
  addMonths,
  completeMonthsBetween,
  formatSeoulDateTime,
  getWeekRange,
  isDateWithin,
  parseDateString,
} from "@/lib/date";

describe("date helpers", () => {
  it("displays report updates in Seoul to the minute for Supabase and legacy timestamps", () => {
    const display = formatSeoulDateTime("2026-12-06T15:38:53.592391+00:00");
    expect(display).toBe("2026. 12. 7. 00:38");
    expect(formatSeoulDateTime("2026-12-07 00:38:53")).toBe(display);
    expect(formatSeoulDateTime("")).toBe("");
    expect(formatSeoulDateTime("invalid")).toBe("");
  });

  it("calculates a Sunday to Saturday week", () => {
    expect(getWeekRange("2026-06-12")).toEqual({
      week_start_date: "2026-06-07",
      week_end_date: "2026-06-13",
    });
    expect(getWeekRange("2026-06-14")).toEqual({
      week_start_date: "2026-06-14",
      week_end_date: "2026-06-20",
    });
  });

  it("clamps month addition at the end of a month", () => {
    expect(addMonths("2026-01-31", 1)).toBe("2026-02-28");
  });

  it("counts only complete months", () => {
    expect(completeMonthsBetween("2026-03-12", "2026-06-11")).toBe(2);
    expect(completeMonthsBetween("2026-03-12", "2026-06-12")).toBe(3);
  });

  it("checks inclusive date ranges and rejects invalid dates", () => {
    expect(isDateWithin("2026-06-08", "2026-06-08", "2026-06-14")).toBe(true);
    expect(() => parseDateString("2026-02-30")).toThrow();
  });
});
