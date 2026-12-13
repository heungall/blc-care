import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { AttendanceOverview } from "@/components/attendance-overview";
import type { Member, WeeklyMemberRecord } from "@/lib/types";

describe("출결 입력 명단", () => {
  it("상태별 색을 적용하고 이름과 접근성 설명을 표시한다", () => {
    const members = ["출석자", "결석자", "사유자", "미확인자"].map((display_name, index) => ({ member_id: String(index), display_name })) as Member[];
    const records = ["present", "absent", "excused"].map((attendance_status, index) => ({ member_id: String(index), attendance_status })) as WeeklyMemberRecord[];
    const markup = renderToStaticMarkup(<AttendanceOverview members={members} records={records} onChange={() => {}} />);
    for (const color of ["bg-emerald-100", "bg-red-100", "bg-amber-100", "bg-slate-100"]) expect(markup).toContain(color);
    expect(markup).toContain("결석자, 현재 결석");
    expect(markup).toContain('aria-pressed="true"');
    expect(markup).not.toContain('text-[10px]');
  });
});
