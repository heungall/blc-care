import { describe, expect, it } from "vitest";
import { sortCellsForDisplay } from "@/lib/cell-display";
import type { Cell } from "@/lib/types";

function cell(cell_id: string, cell_name: string, sort_order?: number): Cell {
  return { cell_id, cell_name, sort_order, active: true, created_at: "", updated_at: "" };
}

describe("cell display order", () => {
  it("puts the unassigned cell last even when its configured order is first", () => {
    const cells = [cell("none", "미배정", 0), cell("b", "샘플 B셀", 2), cell("a", "샘플 A셀", 1)];
    const sorted = sortCellsForDisplay(cells);
    expect(sorted.map((item) => item.cell_id)).toEqual(["a", "b", "none"]);
    expect(cells.map((item) => item.cell_id)).toEqual(["none", "b", "a"]);
    expect(sorted[2]).toBe(cells[0]);
  });

  it("uses names to break ties and puts missing orders after configured cells", () => {
    const cells = [cell("d", "샘플 D셀"), cell("b", "샘플 B셀", 1), cell("c", "샘플 C셀"), cell("a", "샘플 A셀", 1)];
    expect(sortCellsForDisplay(cells).map((item) => item.cell_id)).toEqual(["a", "b", "c", "d"]);
  });

  it("does not add cells outside the supplied scope", () => {
    expect(sortCellsForDisplay([])).toEqual([]);
    const assigned = cell("a", "샘플 A셀", 1);
    expect(sortCellsForDisplay([assigned])).toEqual([assigned]);
  });
});
