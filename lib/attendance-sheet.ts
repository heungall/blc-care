import type { AttendanceSheetData } from "@/lib/api";
import { getAttendanceStatusMarker, getAttendanceStatusShortLabel } from "@/lib/attendance";
import { sortCellsForDisplay } from "@/lib/cell-display";
import type { AttendanceStatus, Cell } from "@/lib/types";

type SheetMember = AttendanceSheetData["members"][number];
type SheetGroup = { cell_id: string | null; cell_name: string; members: SheetMember[] };

export function groupAttendanceMembers(members: readonly SheetMember[], cells: readonly Cell[]): SheetGroup[] {
  const orderedCells = sortCellsForDisplay(cells);
  const cellOrder = new Map(orderedCells.map((cell, index) => [cell.cell_id, index]));
  const cellNames = new Map(cells.map((cell) => [cell.cell_id, cell.cell_name]));
  const groups = new Map<string | null, SheetGroup>();
  for (const member of members) {
    const cellId = member.cell_id;
    let group = groups.get(cellId);
    if (!group) {
      group = {
        cell_id: cellId,
        cell_name: cellId === null ? "미배정" : cellNames.get(cellId) || member.cell_name || "셀 정보 없음",
        members: [],
      };
      groups.set(cellId, group);
    }
    group.members.push(member);
  }
  for (const group of groups.values()) {
    group.members.sort((a, b) => a.display_name.localeCompare(b.display_name, "ko") || a.member_id.localeCompare(b.member_id));
  }
  return [...groups.values()].sort((a, b) => {
    const aUnassigned = a.cell_id === null || a.cell_name.trim() === "미배정";
    const bUnassigned = b.cell_id === null || b.cell_name.trim() === "미배정";
    if (aUnassigned !== bUnassigned) return Number(aUnassigned) - Number(bUnassigned);
    const aOrder = cellOrder.get(a.cell_id ?? "") ?? Number.POSITIVE_INFINITY;
    const bOrder = cellOrder.get(b.cell_id ?? "") ?? Number.POSITIVE_INFINITY;
    if (aOrder !== bOrder) return aOrder - bOrder;
    return a.cell_name.localeCompare(b.cell_name, "ko") || (a.cell_id ?? "").localeCompare(b.cell_id ?? "");
  });
}

export function getAttendanceSheetMarker(status: AttendanceStatus) {
  return status === "excused" || status === "unknown"
    ? getAttendanceStatusShortLabel(status)
    : getAttendanceStatusMarker(status);
}
