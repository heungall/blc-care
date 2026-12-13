"use client";

import React, { useState } from "react";
import { Badge, Button, Card } from "@/components/ui";
import {
  attendanceStatusOptions,
  getAttendanceStatusLabel,
  getAttendanceStatusMarker,
  getAttendanceStatusTone,
} from "@/lib/attendance";
import type { AttendanceStatus, Member, WeeklyMemberRecord } from "@/lib/types";

const attendanceColors: Record<AttendanceStatus, string> = {
  present: "border-emerald-400 bg-emerald-100 text-emerald-950",
  absent: "border-red-400 bg-red-100 text-red-950",
  excused: "border-amber-400 bg-amber-100 text-amber-950",
  unknown: "border-slate-300 bg-slate-100 text-slate-700",
};

export function AttendanceOverview({
  members,
  records,
  onChange,
}: {
  members: Member[];
  records: WeeklyMemberRecord[];
  onChange: (memberId: string, status: AttendanceStatus) => void;
}) {
  const [inputMode, setInputMode] = useState<AttendanceStatus>("present");
  const getStatus = (memberId: string) =>
    records.find((record) => record.member_id === memberId)?.attendance_status ?? "unknown";
  const counts = attendanceStatusOptions.reduce<Record<AttendanceStatus, number>>(
    (result, option) => ({
      ...result,
      [option.value]: members.filter((member) => getStatus(member.member_id) === option.value).length,
    }),
    { present: 0, absent: 0, excused: 0, unknown: 0 },
  );

  return (
    <Card variant="input">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2 className="text-lg font-semibold">출결 한눈에 입력</h2>
          <p className="mt-1 text-sm text-muted">상태를 고른 뒤 명단에서 해당하는 사람들을 연속으로 선택합니다.</p>
        </div>
        <div className="flex flex-col gap-2 sm:flex-row">
          <Button
            type="button"
            variant="secondary"
            className="w-full sm:w-auto"
            onClick={() => members.forEach((member) => onChange(member.member_id, "present"))}
          >
            모두 출석
          </Button>
          <Button
            type="button"
            variant="secondary"
            className="w-full sm:w-auto"
            onClick={() => members.forEach((member) => {
              if (getStatus(member.member_id) === "unknown") onChange(member.member_id, "absent");
            })}
          >
            미선택 인원 결석 처리
          </Button>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap gap-2" aria-label="출결 현황">
        {attendanceStatusOptions.map((option) => (
          <Badge key={option.value} tone={getAttendanceStatusTone(option.value)}>
            {getAttendanceStatusMarker(option.value)} {getAttendanceStatusLabel(option.value)} {counts[option.value]}명
          </Badge>
        ))}
      </div>

      <div className="mt-5">
        <p className="text-sm font-semibold">입력할 상태</p>
        <div className="mt-2 grid grid-cols-4 gap-1.5 sm:gap-2" role="group" aria-label="출결 입력 상태 선택">
          {attendanceStatusOptions.map((option) => {
            const selected = inputMode === option.value;
            return (
              <button
                key={option.value}
                type="button"
                aria-pressed={selected}
                className={`focus-ring min-h-10 whitespace-nowrap rounded-xl border px-1 py-2 text-xs font-semibold hover:brightness-95 sm:px-3 sm:text-sm ${attendanceColors[option.value]} ${selected ? "ring-2 ring-current ring-offset-2" : ""}`}
                onClick={() => setInputMode(option.value)}
              >
                <span aria-hidden="true">{getAttendanceStatusMarker(option.value)} </span>
                {getAttendanceStatusLabel(option.value)}
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-4 grid grid-cols-3 gap-1.5 sm:grid-cols-4 lg:grid-cols-6" role="group" aria-label="출결 명단">
        {members.map((member) => {
          const status = getStatus(member.member_id);
          const statusLabel = getAttendanceStatusLabel(status);
          const inputModeLabel = getAttendanceStatusLabel(inputMode);
          return (
            <button
              key={member.member_id}
              type="button"
              className={`focus-ring flex min-h-10 min-w-0 items-center gap-1.5 rounded-lg border px-2 py-1.5 text-left hover:brightness-95 ${attendanceColors[status]}`}
              aria-label={`${member.display_name}, 현재 ${statusLabel}, ${inputModeLabel}으로 변경`}
              onClick={() => onChange(member.member_id, inputMode)}
              title={`${member.display_name} · ${statusLabel}`}
            >
              <span className="min-w-0 truncate text-xs font-semibold sm:text-sm">{member.display_name}</span>
            </button>
          );
        })}
      </div>

      {counts.unknown > 0 && (
        <p className="mt-4 text-sm font-semibold text-ink">
          아직 확인하지 않은 인원이 {counts.unknown}명 있습니다.
        </p>
      )}
    </Card>
  );
}
