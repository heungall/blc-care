"use client";

import { Fragment, useCallback, useEffect, useRef, useState } from "react";
import { useAuth } from "@/components/auth-provider";
import { PageHeader } from "@/components/page-header";
import { Button, EmptyState, ErrorState, LoadingState, Select } from "@/components/ui";
import { useApiData } from "@/hooks/use-api-data";
import { api, getApiErrorMessage } from "@/lib/api";
import { attendanceStatusOptions, getAttendanceStatusLabel } from "@/lib/attendance";
import { getAttendanceSheetMarker, groupAttendanceMembers } from "@/lib/attendance-sheet";
import { sortCellsForDisplay } from "@/lib/cell-display";
import { formatDateString, getTodayInTimeZone, parseDateString } from "@/lib/date";
import { hasRole } from "@/lib/permissions";
import type { AttendanceStatus } from "@/lib/types";

export default function AttendancePage() {
  const { user, leaderMode } = useAuth();
  const [cellId, setCellId] = useState("all");
  const currentYM = getTodayInTimeZone().slice(0, 7);
  const [startMonth, setStartMonth] = useState(prevYM(currentYM));
  const [editingCell, setEditingCell] = useState<{ memberId: string; week: string } | null>(null);
  const [paintStatus, setPaintStatus] = useState<AttendanceStatus | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const scope = leaderMode ? "leader" : "admin";
  const isAdmin = hasRole(user, "admin");

  const isDraggingRef = useRef(false);
  const pendingRef = useRef(new Map<string, { memberId: string; week: string }>());
  const paintStatusRef = useRef<AttendanceStatus | null>(null);
  useEffect(() => { paintStatusRef.current = paintStatus; }, [paintStatus]);

  const endMonth = nextYM(startMonth);
  const fromDate = `${startMonth}-01`;
  const toDate = lastDayOf(endMonth);
  const weeks = weeksInRange(fromDate, toDate);

  const monthGroups: Array<{ label: string; count: number }> = [];
  for (const w of weeks) {
    const d = parseDateString(w);
    const label = `${d.getUTCMonth() + 1}월`;
    const last = monthGroups[monthGroups.length - 1];
    if (last?.label === label) last.count++;
    else monthGroups.push({ label, count: 1 });
  }

  const cellsState = useApiData(() => api.getCells(user, { scope }), [user.email, leaderMode]);
  const sheetState = useApiData(() => api.getAttendanceSheet(user, {
    scope,
    cell_id: cellId === "all" ? undefined : cellId,
    from_date: fromDate,
    to_date: toDate,
  }), [user.email, leaderMode, cellId, fromDate, toDate]);

  const cells = sortCellsForDisplay(cellsState.data ?? []);
  const members = sheetState.data?.members ?? [];
  const grouped = groupAttendanceMembers(members, cells);

  const loading = cellsState.loading || sheetState.loading;
  const loadError = cellsState.error || sheetState.error;
  const totalCols = 1 + weeks.length + 1;

  const applyPaint = useCallback((memberId: string, week: string) => {
    if (!paintStatusRef.current) return;
    const key = `${memberId}:${week}`;
    pendingRef.current.set(key, { memberId, week });
    const status = paintStatusRef.current;
    sheetState.setData((current) => current ? {
      ...current,
      members: current.members.map((m) =>
        m.member_id === memberId ? { ...m, attendance: { ...m.attendance, [week]: status } } : m,
      ),
    } : current);
  }, [sheetState]);

  const flushPending = useCallback(async () => {
    const updates = [...pendingRef.current.values()];
    pendingRef.current.clear();
    const status = paintStatusRef.current;
    if (!updates.length || !status) return;
    setSaving(true);
    setError("");
    try {
      await api.setAttendanceRecordBatch(user, updates.map((u) => ({
        member_id: u.memberId, week_start_date: u.week, attendance_status: status,
      })));
    } catch (e) {
      setError(getApiErrorMessage(e));
      void sheetState.reload();
    } finally {
      setSaving(false);
    }
  }, [user, sheetState]);

  useEffect(() => {
    const onMouseUp = () => {
      if (!isDraggingRef.current) return;
      isDraggingRef.current = false;
      void flushPending();
    };
    window.addEventListener("mouseup", onMouseUp);
    return () => window.removeEventListener("mouseup", onMouseUp);
  }, [flushPending]);

  const handleCellMouseDown = (memberId: string, week: string) => {
    if (!paintStatus) {
      const isEditing = editingCell?.memberId === memberId && editingCell?.week === week;
      setEditingCell(isEditing ? null : { memberId, week });
      return;
    }
    isDraggingRef.current = true;
    applyPaint(memberId, week);
  };

  const handleCellMouseEnter = (memberId: string, week: string) => {
    if (!isDraggingRef.current || !paintStatus) return;
    applyPaint(memberId, week);
  };

  const handleSingleSet = async (memberId: string, week: string, status: AttendanceStatus) => {
    setSaving(true);
    setError("");
    try {
      await api.setAttendanceRecord(user, memberId, week, status);
      sheetState.setData((current) => current ? {
        ...current,
        members: current.members.map((m) =>
          m.member_id === memberId ? { ...m, attendance: { ...m.attendance, [week]: status } } : m,
        ),
      } : current);
    } catch (e) {
      setError(getApiErrorMessage(e));
    } finally {
      setSaving(false);
      setEditingCell(null);
    }
  };

  return (
    <>
      <PageHeader title="출석부" description="월별 출석 현황을 한눈에 확인하세요." />
      <div className="mb-5 flex flex-wrap items-center gap-3">
        <Select value={cellId} onChange={(e) => setCellId(e.target.value)} aria-label="셀 필터" className="max-w-[200px]">
          <option value="all">전체 셀</option>
          {cells.map((c) => <option key={c.cell_id} value={c.cell_id}>{c.cell_name}</option>)}
        </Select>
        <div className="flex items-center gap-2">
          <Button type="button" variant="secondary" onClick={() => setStartMonth(prevYM(startMonth))} aria-label="이전 달">◀</Button>
          <span className="min-w-[180px] text-center text-sm font-semibold">{fmtYM(startMonth)} – {fmtYM(endMonth)}</span>
          <Button type="button" variant="secondary" onClick={() => setStartMonth(nextYM(startMonth))} aria-label="다음 달">▶</Button>
        </div>
      </div>

      {isAdmin && (
        <div className="mb-4 flex flex-wrap items-center gap-2 rounded-xl border border-slate-200 bg-white p-3">
          <span className="text-sm font-semibold text-slate-600">출석 지정:</span>
          {attendanceStatusOptions.map((opt) => (
            <button
              key={opt.value}
              type="button"
              className={`focus-ring flex min-h-9 items-center justify-center rounded-full px-3 text-sm font-bold transition ${statusStyle(opt.value)} ${paintStatus === opt.value ? "ring-2 ring-blue-500 ring-offset-2" : "hover:ring-2 hover:ring-blue-300"}`}
              aria-label={`${opt.label} 지정`}
              aria-pressed={paintStatus === opt.value}
              title={`${opt.label} — 선택 후 셀을 클릭하거나 드래그하세요`}
              onClick={() => { setPaintStatus(paintStatus === opt.value ? null : opt.value); setEditingCell(null); }}
            >
              {opt.label}
            </button>
          ))}
          {paintStatus && (
            <Button type="button" variant="ghost" className="ml-2 text-xs" onClick={() => setPaintStatus(null)}>해제</Button>
          )}
          {paintStatus && <span className="ml-2 text-xs text-blue-600">클릭 또는 드래그로 적용</span>}
          {saving && <span className="ml-2 text-xs text-slate-400">저장 중...</span>}
        </div>
      )}

      {error && <p className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</p>}
      {loading && <LoadingState>출석 데이터를 불러오는 중입니다.</LoadingState>}
      {loadError && <ErrorState onRetry={() => { void cellsState.reload(); void sheetState.reload(); }}>{loadError}</ErrorState>}

      {!loading && !loadError && (
        members.length ? (
          <div className={`overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm ${paintStatus ? "select-none" : ""}`}>
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50">
                  <th rowSpan={2} className="sticky left-0 z-10 bg-slate-50 px-4 py-2 text-left text-xs font-semibold text-slate-500 whitespace-nowrap">이름</th>
                  {monthGroups.map((mg) => (
                    <th key={mg.label} colSpan={mg.count} className="border-l border-slate-200 px-2 py-1.5 text-center text-xs font-bold text-slate-700">
                      {mg.label}
                    </th>
                  ))}
                  <th rowSpan={2} className="border-l border-slate-200 px-3 py-2 text-center text-xs font-semibold text-slate-500 whitespace-nowrap">출석률</th>
                </tr>
                <tr className="border-b border-slate-300 bg-slate-50">
                  {weeks.map((w) => (
                    <th key={w} className="px-1.5 py-1.5 text-center text-[11px] font-medium text-slate-400 whitespace-nowrap">{weekLabel(w)}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {grouped.map(({ cell_id: groupId, cell_name: cellName, members: cellMembers }) => (
                  <Fragment key={groupId ?? "unassigned"}>
                    <tr>
                      <td colSpan={totalCols} className="border-l-4 border-l-blue-400 bg-blue-50/60 px-4 py-2 text-xs font-bold text-slate-700">
                        {cellName} <span className="ml-1 font-normal text-slate-400">{cellMembers.length}명</span>
                      </td>
                    </tr>
                    {cellMembers.map((m, idx) => {
                      const rate = calcRate(m, weeks);
                      return (
                        <tr key={m.member_id} className={idx % 2 === 0 ? "bg-white" : "bg-slate-50/40"}>
                          <td className="sticky left-0 z-10 px-4 py-1.5 text-[13px] font-semibold whitespace-nowrap" style={{ backgroundColor: idx % 2 === 0 ? "#fff" : "#f8fafc66" }}>
                            {m.display_name}
                          </td>
                          {weeks.map((w) => {
                            const s = m.attendance[w] as AttendanceStatus | undefined;
                            const isEditing = !paintStatus && editingCell?.memberId === m.member_id && editingCell?.week === w;
                            return (
                              <td key={w} className="relative px-1 py-1.5 text-center">
                                {isAdmin ? (
                                  <button
                                    type="button"
                                    className={`focus-ring inline-flex size-6 items-center justify-center rounded-full text-[11px] font-bold transition hover:ring-2 hover:ring-blue-300 disabled:opacity-50 ${paintStatus ? "cursor-crosshair" : ""}`}
                                    disabled={saving}
                                    onMouseDown={(e) => { e.preventDefault(); handleCellMouseDown(m.member_id, w); }}
                                    onMouseEnter={() => handleCellMouseEnter(m.member_id, w)}
                                    title={s ? getAttendanceStatusLabel(s) : "기록 없음"}
                                    aria-label={`${m.display_name}, ${w}, ${s ? getAttendanceStatusLabel(s) : "기록 없음"}`}
                                  >
                                    {s ? (
                                      <span className={`inline-flex size-6 items-center justify-center rounded-full ${statusStyle(s)}`}>
                                        {getAttendanceSheetMarker(s)}
                                      </span>
                                    ) : (
                                      <span className="text-slate-200">–</span>
                                    )}
                                  </button>
                                ) : (
                                  s ? (
                                    <span className={`inline-flex size-6 items-center justify-center rounded-full text-[11px] font-bold ${statusStyle(s)}`} title={getAttendanceStatusLabel(s)}>
                                      <span aria-hidden="true">{getAttendanceSheetMarker(s)}</span>
                                      <span className="sr-only">{getAttendanceStatusLabel(s)}</span>
                                    </span>
                                  ) : (
                                    <span className="text-slate-200">–</span>
                                  )
                                )}
                                {isEditing && (
                                  <StatusPicker
                                    onSelect={(status) => void handleSingleSet(m.member_id, w, status)}
                                    onClose={() => setEditingCell(null)}
                                  />
                                )}
                              </td>
                            );
                          })}
                          <td className={`border-l border-slate-100 px-3 py-1.5 text-center text-xs ${rateStyle(rate)}`}>
                            {rate !== null ? `${rate}%` : "–"}
                          </td>
                        </tr>
                      );
                    })}
                  </Fragment>
                ))}
              </tbody>
            </table>
          </div>
        ) : <EmptyState>표시할 출석 데이터가 없습니다.</EmptyState>
      )}

      <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-400">
        <Legend marker="✓" label="출석" className="bg-green-100 text-green-700" />
        <Legend marker="×" label="결석" className="bg-rose-100 text-rose-700" />
        <Legend marker={getAttendanceSheetMarker("excused")} label="사유 결석" className="bg-amber-100 text-amber-800" />
        <Legend marker={getAttendanceSheetMarker("unknown")} label="미확인" className="bg-slate-100 text-slate-600" />
        <span>– 기록 없음</span>
      </div>
    </>
  );
}

function StatusPicker({ onSelect, onClose }: { onSelect: (s: AttendanceStatus) => void; onClose: () => void }) {
  return (
    <>
      <div className="fixed inset-0 z-20" onClick={onClose} />
      <div className="absolute left-1/2 top-full z-30 mt-1 -translate-x-1/2 flex gap-1 rounded-xl border border-slate-200 bg-white p-1.5 shadow-lg">
        {attendanceStatusOptions.map((opt) => (
          <button
            key={opt.value}
            type="button"
            className={`focus-ring flex min-h-9 items-center justify-center whitespace-nowrap rounded-full px-2 text-xs font-bold transition hover:ring-2 hover:ring-blue-300 ${statusStyle(opt.value)}`}
            aria-label={`${opt.label} 지정`}
            title={opt.label}
            onClick={() => onSelect(opt.value)}
          >
            {opt.label}
          </button>
        ))}
      </div>
    </>
  );
}

function Legend({ marker, label, className }: { marker: string; label: string; className: string }) {
  return (
    <span className="flex items-center gap-1">
      <span className={`inline-flex size-4 items-center justify-center rounded-full text-[9px] font-bold ${className}`}>{marker}</span>
      {label}
    </span>
  );
}

function calcRate(m: { attendance: Record<string, string> }, weeks: string[]): number | null {
  const recorded = weeks.filter((w) => m.attendance[w]);
  if (!recorded.length) return null;
  return Math.round(recorded.filter((w) => m.attendance[w] === "present").length / recorded.length * 100);
}

function rateStyle(rate: number | null): string {
  if (rate === null) return "text-slate-300";
  if (rate >= 80) return "font-bold text-green-600";
  if (rate >= 50) return "font-bold text-amber-600";
  return "font-bold text-rose-600";
}

function statusStyle(s: AttendanceStatus): string {
  switch (s) {
    case "present": return "bg-green-100 text-green-700";
    case "absent": return "bg-rose-100 text-rose-700";
    case "excused": return "bg-amber-100 text-amber-800";
    default: return "bg-slate-100 text-slate-600";
  }
}

function prevYM(ym: string): string {
  const [y, m] = ym.split("-").map(Number);
  return m === 1 ? `${y - 1}-12` : `${y}-${String(m - 1).padStart(2, "0")}`;
}

function nextYM(ym: string): string {
  const [y, m] = ym.split("-").map(Number);
  return m === 12 ? `${y + 1}-01` : `${y}-${String(m + 1).padStart(2, "0")}`;
}

function fmtYM(ym: string): string {
  const [y, m] = ym.split("-").map(Number);
  return `${y}년 ${m}월`;
}

function lastDayOf(ym: string): string {
  const [y, m] = ym.split("-").map(Number);
  return formatDateString(new Date(Date.UTC(y, m, 0)));
}

function weeksInRange(from: string, to: string): string[] {
  const d = parseDateString(from);
  d.setUTCDate(d.getUTCDate() - d.getUTCDay());
  const end = parseDateString(to);
  const weeks: string[] = [];
  while (d <= end) {
    weeks.push(formatDateString(d));
    d.setUTCDate(d.getUTCDate() + 7);
  }
  return weeks;
}

function weekLabel(weekStart: string): string {
  const d = parseDateString(weekStart);
  return `${d.getUTCMonth() + 1}/${d.getUTCDate()}`;
}
