import { describe, expect, it } from "vitest";
import type { AttendanceSheetData } from "@/lib/api";
import { getAttendanceSheetMarker, groupAttendanceMembers } from "@/lib/attendance-sheet";
import type { Cell } from "@/lib/types";

function cell(cell_id: string, cell_name: string, sort_order: number): Cell {
  return { cell_id, cell_name, sort_order, active: true, created_at: "", updated_at: "" };
}

function member(member_id: string, cell_id: string | null, display_name = "홍길동", cell_name = ""): AttendanceSheetData["members"][number] {
  return { member_id, cell_id, display_name, cell_name, attendance: { "2026-12-06": "excused" } };
}

describe("attendance sheet groups", () => {
  it("uses configured cell order and puts named and empty assignments last without losing attendance", () => {
    const cells = [cell("none", "미배정", 0), cell("a", "샘플 A셀", 2), cell("b", "샘플 B셀", 1)];
    const members = [member("empty", null), member("a1", "a"), member("none1", "none"), member("b1", "b")];
    const groups = groupAttendanceMembers(members, cells);
    expect(groups.map((group) => group.cell_id)).toEqual(["b", "a", "none", null]);
    expect(groups[3].cell_name).toBe("미배정");
    expect(members.map((item) => item.member_id)).toEqual(["empty", "a1", "none1", "b1"]);
    expect(groups.flatMap((group) => group.members)).toHaveLength(members.length);
    for (const item of groups.flatMap((group) => group.members)) {
      expect(item).toBe(members.find((original) => original.member_id === item.member_id));
      expect(item.attendance["2026-12-06"]).toBe("excused");
    }
  });

  it("keeps cells with the same name separate and sorts names within each cell", () => {
    const cells = [cell("a", "샘플 셀", 1), cell("b", "샘플 셀", 2)];
    const groups = groupAttendanceMembers([member("a2", "a", "박영희"), member("b1", "b"), member("a1", "a", "김철수")], cells);
    expect(groups.map((group) => group.cell_id)).toEqual(["a", "b"]);
    expect(groups[0].members.map((item) => item.member_id)).toEqual(["a1", "a2"]);
  });

  it("retains a member whose cell metadata is missing and does not add members for empty cells", () => {
    const cells = [cell("empty", "샘플 빈 셀", 1), cell("none", "미배정", 0)];
    const groups = groupAttendanceMembers([member("none1", "none"), member("orphan", "missing", "홍길동", "샘플 이전 셀")], cells);
    expect(groups.map((group) => group.cell_id)).toEqual(["missing", "none"]);
    expect(groups[0].cell_name).toBe("샘플 이전 셀");
    expect(groupAttendanceMembers([], cells)).toEqual([]);
  });
});

describe("attendance sheet symbols", () => {
  it("uses readable short labels while retaining every attendance state", () => {
    expect(["present", "absent", "excused", "unknown"].map((status) => getAttendanceSheetMarker(status as "present" | "absent" | "excused" | "unknown")))
      .toEqual(["✓", "×", "사", "미"]);
  });
});
