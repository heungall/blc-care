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
      <div className="mb-8 space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          <Select value={cellId} onChange={(e) => setCellId(e.target.value)} aria-label="셀 필터" className="max-w-[200px]">
            <option value="all">전체 셀</option>
            {cells.map((c) => <option key={c.cell_id} value={c.cell_id}>{c.cell_name}</option>)}
          </Select>
          <div className="flex min-w-0 items-center gap-2">
            <Button type="button" variant="secondary" onClick={() => setStartMonth(prevYM(startMonth))} aria-label="이전 달">◀</Button>
            <span className="min-w-0 text-center text-sm font-semibold sm:min-w-[180px]">{fmtYM(startMonth)} – {fmtYM(endMonth)}</span>
            <Button type="button" variant="secondary" onClick={() => setStartMonth(nextYM(startMonth))} aria-label="다음 달">▶</Button>
          </div>
        </div>

        {isAdmin && (
          <div className="flex flex-wrap items-center gap-2 rounded-xl border border-divider bg-surface p-4">
            <span className="text-sm font-semibold text-muted">출석 지정:</span>
            {attendanceStatusOptions.map((opt) => (
              <button
                key={opt.value}
                type="button"
                className={`focus-ring flex min-h-9 items-center justify-center rounded-full border px-2 text-sm font-bold ${paintStatus === opt.value ? "border-accent bg-accent/10 text-accent" : "border-divider bg-surface text-muted hover:border-accent"}`}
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
            {paintStatus && <span className="ml-2 text-xs text-accent">클릭 또는 드래그로 적용</span>}
            {saving && <span className="ml-2 text-xs text-muted">저장 중...</span>}
          </div>
        )}
      </div>

      {error && <p className="mb-4 rounded-xl border border-divider bg-canvas px-4 py-2 text-sm text-muted">{error}</p>}
      {loading && <LoadingState>출석 데이터를 불러오는 중입니다.</LoadingState>}
      {loadError && <ErrorState onRetry={() => { void cellsState.reload(); void sheetState.reload(); }}>{loadError}</ErrorState>}

      {!loading && !loadError && (
        members.length ? (
          <div aria-label="셀별 주간 출석부" role="region" tabIndex={0} className={`focus-ring overflow-x-auto rounded-2xl border border-divider bg-surface ${paintStatus ? "select-none" : ""}`}>
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-divider bg-canvas">
                  <th scope="col" rowSpan={2} className="sticky left-0 z-10 bg-canvas px-2 py-2 text-left text-xs font-semibold text-muted whitespace-nowrap sm:px-4">이름</th>
                  {monthGroups.map((mg) => (
                    <th key={mg.label} colSpan={mg.count} className="border-l border-divider px-2 py-2 text-center text-xs font-bold text-muted">
                      {mg.label}
                    </th>
                  ))}
                  <th scope="col" rowSpan={2} className="sticky right-0 z-10 border-l border-divider bg-canvas px-2 py-2 text-right text-xs font-semibold text-muted whitespace-nowrap sm:px-4">출석률</th>
                </tr>
                <tr className="border-b border-divider bg-canvas">
                  {weeks.map((w) => (
                    <th key={w} scope="col" className="px-2 py-2 text-center text-sm font-medium whitespace-nowrap text-ink tabular-nums"><time dateTime={w}>{weekLabel(w)}</time></th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {grouped.map(({ cell_id: groupId, cell_name: cellName, members: cellMembers }) => (
                  <Fragment key={groupId ?? "unassigned"}>
                    <tr>
                      <td colSpan={totalCols} className="border-t border-divider bg-canvas px-4 py-2 text-xs font-bold text-muted">
                        {cellName} <span className="ml-2 font-normal text-muted">{cellMembers.length}명</span>
                      </td>
                    </tr>
                    {cellMembers.map((m, idx) => {
                      const rate = calcRate(m, weeks);
                      const rowBackground = idx % 2 === 0 ? "bg-surface" : "bg-canvas";
                      return (
                        <tr key={m.member_id} className={rowBackground}>
                          <td className={`sticky left-0 z-10 px-2 py-2 text-sm font-semibold whitespace-nowrap sm:px-4 ${rowBackground}`}>
                            <span className="block max-w-[24vw] truncate sm:max-w-none" title={m.display_name}>{m.display_name}</span>
                          </td>
                          {weeks.map((w) => {
                            const s = m.attendance[w] as AttendanceStatus | undefined;
                            const isEditing = !paintStatus && editingCell?.memberId === m.member_id && editingCell?.week === w;
                            return (
                              <td key={w} className="relative px-2 py-2 text-center">
                                {isAdmin ? (
                                  <button
                                    type="button"
                                    className={`focus-ring inline-flex size-6 items-center justify-center rounded-full text-xs font-medium hover:bg-canvas disabled:opacity-50 ${paintStatus ? "cursor-crosshair" : ""}`}
                                    disabled={saving}
                                    onMouseDown={(e) => {
                                      if (!paintStatus) return;
                                      e.preventDefault();
                                      isDraggingRef.current = true;
                                      applyPaint(m.member_id, w);
                                    }}
                                    onMouseEnter={() => handleCellMouseEnter(m.member_id, w)}
                                    onClick={(event) => {
                                      if (!paintStatus) setEditingCell(isEditing ? null : { memberId: m.member_id, week: w });
                                      else if (event.detail === 0) void handleSingleSet(m.member_id, w, paintStatus);
                                    }}
                                    aria-expanded={paintStatus ? undefined : isEditing}
                                    title={s ? getAttendanceStatusLabel(s) : "기록 없음"}
                                    aria-label={`${m.display_name}, ${w}, ${s ? getAttendanceStatusLabel(s) : "기록 없음"}`}
                                  >
                                    {s ? (
                                      <AttendanceMarker status={s} />
                                    ) : (
                                      <span className="text-muted">–</span>
                                    )}
                                  </button>
                                ) : (
                                  s ? (
                                    <span className="inline-flex size-6 items-center justify-center text-xs font-medium text-muted" title={getAttendanceStatusLabel(s)}>
                                      <AttendanceMarker status={s} />
                                      <span className="sr-only">{getAttendanceStatusLabel(s)}</span>
                                    </span>
                                  ) : (
                                    <span className="text-muted"><span aria-hidden="true">–</span><span className="sr-only">기록 없음</span></span>
                                  )
                                )}
                                {isEditing && (
                                  <StatusPicker
                                    label={`${m.display_name} · ${weekLabel(w)}`}
                                    onSelect={(status) => void handleSingleSet(m.member_id, w, status)}
                                    onClose={() => setEditingCell(null)}
                                  />
                                )}
                              </td>
                            );
                          })}
                          <td className={`sticky right-0 z-10 border-l border-divider px-2 py-2 text-right text-sm tabular-nums sm:px-4 ${rowBackground} ${rate === null ? "text-muted" : "font-semibold text-ink"}`}>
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

      <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-muted">
        <Legend marker="✓" label="출석" present />
        <Legend marker="×" label="결석" />
        <Legend marker={getAttendanceSheetMarker("excused")} label="사유 결석" />
        <Legend marker={getAttendanceSheetMarker("unknown")} label="미확인" />
        <span>– 기록 없음</span>
      </div>
    </>
  );
}

function StatusPicker({ label, onSelect, onClose }: { label: string; onSelect: (s: AttendanceStatus) => void; onClose: () => void }) {
  return (
    <>
      <div className="fixed inset-0 z-40 max-md:bg-ink/20" onClick={onClose} />
      <div role="group" aria-label={`${label} 출석 상태`} onKeyDown={(event) => { if (event.key === "Escape") onClose(); }}
        className="fixed inset-x-4 top-1/2 z-50 mx-auto w-fit max-w-[calc(100%-2rem)] -translate-y-1/2 rounded-xl border border-divider bg-surface p-4 md:absolute md:inset-x-auto md:left-1/2 md:top-full md:mt-2 md:max-w-none md:-translate-x-1/2 md:translate-y-0 md:p-2">
        <p className="mb-2 text-left text-sm font-semibold md:hidden">{label}</p>
        <div className="flex flex-wrap gap-2 md:flex-nowrap">
          {attendanceStatusOptions.map((opt) => (
            <button
              key={opt.value}
              type="button"
              className="focus-ring flex min-h-11 items-center justify-center whitespace-nowrap rounded-full border border-divider px-2 text-xs font-bold text-muted hover:border-accent md:min-h-9"
              aria-label={`${opt.label} 지정`}
              title={opt.label}
              onClick={() => onSelect(opt.value)}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>
    </>
  );
}

function AttendanceMarker({ status }: { status: AttendanceStatus }) {
  return <span aria-hidden="true" className={`inline-flex size-5 items-center justify-center rounded-full text-xs font-bold ${status === "present" ? "border border-accent text-accent" : "text-muted"}`}>{getAttendanceSheetMarker(status)}</span>;
}

function Legend({ marker, label, present = false }: { marker: string; label: string; present?: boolean }) {
  return (
    <span className="flex items-center gap-2">
      {present ? <AttendanceMarker status="present" /> : <span className="inline-flex size-5 items-center justify-center font-bold text-muted">{marker}</span>}
      {label}
    </span>
  );
}

function calcRate(m: { attendance: Record<string, string> }, weeks: string[]): number | null {
  const recorded = weeks.filter((w) => m.attendance[w]);
  if (!recorded.length) return null;
  return Math.round(recorded.filter((w) => m.attendance[w] === "present").length / recorded.length * 100);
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
