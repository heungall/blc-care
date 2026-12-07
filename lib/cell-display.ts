import type { Cell } from "@/lib/types";

export function sortCellsForDisplay(cells: readonly Cell[]): Cell[] {
  return [...cells].sort((a, b) => {
    const unassignedOrder = Number(a.cell_name.trim() === "미배정") - Number(b.cell_name.trim() === "미배정");
    if (unassignedOrder) return unassignedOrder;
    const aOrder = a.sort_order ?? Number.POSITIVE_INFINITY;
    const bOrder = b.sort_order ?? Number.POSITIVE_INFINITY;
    if (aOrder !== bOrder) return aOrder - bOrder;
    return a.cell_name.localeCompare(b.cell_name, "ko");
  });
}
