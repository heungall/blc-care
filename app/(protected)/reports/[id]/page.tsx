"use client";

import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { useAuth } from "@/components/auth-provider";
import { AttendanceStatusBadge } from "@/components/attendance-status-badge";
import { PageHeader } from "@/components/page-header";
import { ReportDetailSkeleton } from "@/components/skeletons";
import { ReportStatusBadge } from "@/components/status-badge";
import { Button, Card, EmptyState, ErrorState, LinkButton, Select, Textarea } from "@/components/ui";
import { useApiData } from "@/hooks/use-api-data";
import { api, getApiErrorMessage } from "@/lib/api";
import { attendanceStatusOptions } from "@/lib/attendance";
import { formatSeoulDateTime } from "@/lib/date";
import type { AttendanceStatus, WeeklyMemberRecord } from "@/lib/types";

type ReportMemberRecord = WeeklyMemberRecord & { member_display_name: string };

export default function ReportDetailPage() {
  const params = useParams<{ id: string }>();
  const { user, leaderMode } = useAuth();
  const scope = leaderMode ? "leader" : "admin";
  const state = useApiData(() => api.getReportDetail(user, params.id, { scope }), [user.email, params.id, leaderMode]);
  const [summary, setSummary] = useState("");
  const [records, setRecords] = useState<ReportMemberRecord[]>([]);
  const [message, setMessage] = useState("");
  const [saveError, setSaveError] = useState("");
  const [saving, setSaving] = useState(false);
  const [editing, setEditing] = useState(false);

  useEffect(() => {
    if (state.data) {
      setSummary(state.data.report.overall_summary ?? "");
      setRecords(state.data.records);
      setEditing(false);
    }
  }, [state.data]);

  if (state.loading) return <><PageHeader title="리포트 상세" /><ReportDetailSkeleton /></>;
  if (state.error) return <><PageHeader title="리포트 상세" /><ErrorState onRetry={() => void state.reload()}>{state.error}</ErrorState></>;
  if (!state.data) return <><PageHeader title="리포트 상세" /><EmptyState>조회할 수 있는 리포트가 없습니다.</EmptyState></>;

  const { report, can_edit: editable } = state.data;
  const updatedAt = formatSeoulDateTime(report.updated_at);
  const updateRecord = (memberId: string, patch: Partial<WeeklyMemberRecord>) => {
    setRecords((items) => items.map((record) => record.member_id === memberId ? { ...record, ...patch } : record));
  };
  const cancelEditing = () => {
    setSummary(report.overall_summary ?? "");
    setRecords(state.data!.records);
    setMessage("");
    setSaveError("");
    setEditing(false);
  };
  const save = async () => {
    setSaving(true);
    setMessage("");
    setSaveError("");
    try {
      const saved = await api.saveWeeklyReport(user, {
        report_id: report.report_id,
        cell_id: report.cell_id,
        week_start_date: report.week_start_date,
        report_date: report.report_date,
        overall_summary: summary,
        status: report.status === "submitted" ? "submitted" : "draft",
        records,
      }, { scope });
      state.setData(saved);
      setMessage("변경 내용을 저장했습니다.");
      setEditing(false);
    } catch (error) {
      setSaveError(getApiErrorMessage(error));
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <PageHeader
        title={`${report.cell_name} 리포트`}
        description={`${report.week_start_date} ~ ${report.week_end_date} · 작성자 ${report.leader_name}`}
        action={(
          <div className="flex gap-2">
            <LinkButton href="/reports" variant="secondary">목록으로</LinkButton>
            {editable && !editing && <Button type="button" onClick={() => { setMessage(""); setSaveError(""); setEditing(true); }}>수정하기</Button>}
          </div>
        )}
      />
      <Card variant={editing ? "input" : "sensitive"}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <ReportStatusBadge status={report.status} />
            <span className={`text-xs ${editing ? "text-accent" : "text-muted"}`}>{editing ? "수정 중" : editable ? "수정 가능" : "읽기 전용"}</span>
          </div>
          {updatedAt && <p className="whitespace-nowrap text-xs tabular-nums text-muted"><span className="sr-only sm:not-sr-only">마지막 </span>수정 {updatedAt}</p>}
        </div>
        {!editable && <p className="mt-4 border-t border-divider pt-4 text-sm text-ink">수정 가능 기간이 지났거나 잠긴 리포트입니다.</p>}
        {editing ? (
          <label className="mt-4 block text-sm font-semibold">전체 나눔 요약<Textarea className="mt-2 min-h-24" value={summary} onChange={(event) => setSummary(event.target.value)} /></label>
        ) : (
          <div className="mt-4">
            <h2 className="text-lg font-semibold">전체 나눔 요약</h2>
            <p className={`mt-2 whitespace-pre-wrap text-base ${report.overall_summary ? "text-ink" : "text-muted"}`}>
              {report.overall_summary || "작성된 전체 나눔 요약이 없습니다."}
            </p>
          </div>
        )}
      </Card>
      <section className="mt-8">
        <h2 className="text-lg font-semibold">인원별 기록</h2>
        {records.length ? (
          <ul className={`mt-2 divide-y divide-divider rounded-2xl border border-divider ${editing ? "bg-surface" : "bg-canvas/70"}`}>
            {records.map((record) => {
              const hasDetails = Boolean(record.absence_reason || record.sharing_summary || record.prayer_request || record.support_suggestion);
              return (
                <li key={record.record_id || record.member_id} className="p-4">
                  <div className="flex items-center justify-between gap-2"><h3 className="font-bold">{record.member_display_name}</h3><AttendanceStatusBadge status={record.attendance_status} /></div>
                  {editing ? (
                    <>
                      <label className="mt-4 block text-sm font-semibold">출석 상태<Select className="mt-2" value={record.attendance_status} onChange={(event) => updateRecord(record.member_id, { attendance_status: event.target.value as AttendanceStatus })}>{attendanceStatusOptions.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}</Select></label>
                      <label className="mt-4 block text-sm font-semibold">개인 나눔 요약<Textarea className="mt-2 min-h-20" value={record.sharing_summary ?? ""} onChange={(event) => updateRecord(record.member_id, { sharing_summary: event.target.value })} /></label>
                      <label className="mt-4 block text-sm font-semibold">기도제목<Textarea className="mt-2 min-h-20" value={record.prayer_request ?? ""} onChange={(event) => updateRecord(record.member_id, { prayer_request: event.target.value })} /></label>
                      <label className="mt-4 block text-sm font-semibold">지원 제안<Textarea className="mt-2 min-h-20" value={record.support_suggestion ?? ""} onChange={(event) => updateRecord(record.member_id, { support_suggestion: event.target.value })} /></label>
                    </>
                  ) : hasDetails && (
                    <div className="mt-4 grid gap-4 sm:grid-cols-2">
                      {record.absence_reason && <RecordSummary label="결석 사유" value={record.absence_reason} />}
                      {record.sharing_summary && <RecordSummary label="개인 나눔 요약" value={record.sharing_summary} />}
                      {record.prayer_request && <RecordSummary label="기도제목" value={record.prayer_request} />}
                      {record.support_suggestion && <RecordSummary label="지원 제안" value={record.support_suggestion} />}
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        ) : <div className="mt-2"><EmptyState>기록된 인원이 없습니다.</EmptyState></div>}
      </section>
      {message && !editing && <p className="mt-4 rounded-xl bg-canvas px-4 py-2 text-sm font-semibold text-muted">{message}</p>}
      {editing && <div className="sticky bottom-16 mt-8 flex flex-col gap-2 rounded-2xl border border-divider bg-surface/95 p-4 sm:flex-row sm:justify-end lg:bottom-4">{saveError && <p className="mr-auto self-center text-sm font-semibold text-muted">{saveError}</p>}<Button type="button" variant="secondary" onClick={cancelEditing} disabled={saving}>취소</Button><Button type="button" onClick={() => void save()} disabled={saving}>{saving ? "저장 중" : "변경 내용 저장"}</Button></div>}
    </>
  );
}

function RecordSummary({ label, value }: { label: string; value: string }) {
  return (
    <div className="border-t border-divider pt-2">
      <p className="text-xs font-semibold text-muted">{label}</p>
      <p className="mt-2 whitespace-pre-wrap text-base text-ink">{value}</p>
    </div>
  );
}
