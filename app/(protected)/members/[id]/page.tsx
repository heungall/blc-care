"use client";

import { useState } from "react";
import { useParams } from "next/navigation";
import { useAuth } from "@/components/auth-provider";
import { AttendanceStatusBadge } from "@/components/attendance-status-badge";
import { MemberAvatar } from "@/components/member-avatar";
import { MemberEditForm } from "@/components/member-edit-form";
import { PageHeader } from "@/components/page-header";
import { MemberStatusBadge } from "@/components/status-badge";
import { Badge, Button, Card, EmptyState, ErrorState, LinkButton, LoadingState } from "@/components/ui";
import { useApiData } from "@/hooks/use-api-data";
import { api } from "@/lib/api";
import type { BaptismStatus, BibleStudyStatus } from "@/lib/types";

const bibleStudyLabels: Record<BibleStudyStatus, string> = {
  unknown: "성경공부 미확인",
  not_started: "성경공부 시작 전",
  in_progress: "성경공부 진행 중",
  completed: "성경공부 완료",
};

const baptismLabels: Record<BaptismStatus, string> = {
  unknown: "세례 미확인",
  not_baptized: "미세례",
  baptized: "세례",
  infant_baptized: "유아세례",
  confirmation: "입교",
};

export default function MemberDetailPage() {
  const params = useParams<{ id: string }>();
  const { user, leaderMode } = useAuth();
  const [editing, setEditing] = useState(false);
  const scope = leaderMode ? "leader" : "admin";
  const state = useApiData(() => api.getMemberDetail(user, params.id, { scope }), [user.email, params.id, leaderMode]);
  const cellsState = useApiData(() => api.getCells(user, { scope }), [user.email, leaderMode]);

  if (state.loading) return <><PageHeader title="성도 상세" /><LoadingState /></>;
  if (state.error) return <><PageHeader title="성도 상세" /><ErrorState onRetry={() => void state.reload()}>{state.error}</ErrorState></>;
  if (!state.data) return <><PageHeader title="성도 상세" /><EmptyState>조회할 성도 정보가 없습니다.</EmptyState></>;

  const { member, history } = state.data;
  const lastAttendanceDate = history.records.find((record) => record.attendance_status === "present")?.report_date;
  const faithSummary = [
    member.bible_study_status ? bibleStudyLabels[member.bible_study_status] : null,
    member.baptism_status ? baptismLabels[member.baptism_status] : null,
  ].filter(Boolean).join(" · ");

  return (
    <>
      <header className="mb-4 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <MemberAvatar name={member.display_name} />
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">{member.display_name}</h1>
                <MemberStatusBadge status={member.status} />
              </div>
              <p className="text-sm text-muted">
                {member.full_name !== member.display_name && `${member.full_name} · `}
                {member.current_cell_name ?? "미지정 셀"}
              </p>
            </div>
          </div>
          <p className="mt-2 text-xs text-muted">민감 정보는 돌봄에 필요한 범위에서만 확인해주세요.</p>
        </div>
        {!editing && (
          <div className="flex gap-2">
            <LinkButton href="/members" variant="secondary">목록으로</LinkButton>
            <Button type="button" onClick={() => setEditing(true)}>정보 수정</Button>
          </div>
        )}
      </header>
      {editing ? (
        <>
          {cellsState.loading && <LoadingState>셀 목록을 불러오는 중입니다.</LoadingState>}
          {cellsState.error && <ErrorState onRetry={() => void cellsState.reload()}>{cellsState.error}</ErrorState>}
          {cellsState.data && (
            <MemberEditForm
              user={user}
              member={member}
              cells={cellsState.data}
              scope={scope}
              onCancel={() => setEditing(false)}
              onSaved={(updated) => {
                state.setData({ ...state.data!, member: updated });
                setEditing(false);
              }}
            />
          )}
        </>
      ) : (
        <div className="space-y-8">
          {!!state.data.yearly_verses?.length && <Card variant="sensitive" padding="compact"><h2 className="text-lg font-semibold">연도별 말씀</h2><div className="mt-2 divide-y divide-divider">{state.data.yearly_verses.map(item => <section key={item.year} className="py-3 first:pt-0 last:pb-0"><h3 className="font-semibold">{item.year}년 말씀</h3><p className="mt-2 whitespace-pre-wrap break-words">{item.verse}</p><p className="mt-2 text-sm font-semibold text-muted">{item.reference}</p></section>)}</div></Card>}
          <Card variant="sensitive">
            <dl className="grid grid-cols-[auto_minmax(0,1fr)] items-baseline gap-x-4 gap-y-2 sm:grid-cols-2 sm:items-start sm:gap-4 lg:grid-cols-3">
              <SummaryItem label="연락처">
                <span>{member.phone || "입력 없음"}</span>
                {member.phone && (
                  <a
                    href={`tel:${member.phone.replace(/[^\d+]/g, "")}`}
                    className="focus-ring inline-flex size-11 items-center justify-center rounded-full bg-canvas text-accent hover:bg-divider"
                    aria-label={`${member.display_name}에게 전화하기`}
                    title="전화하기"
                  >
                    <PhoneIcon />
                  </a>
                )}
              </SummaryItem>
              <SummaryItem label="직장 · 직업">{[member.workplace, member.occupation].filter(Boolean).join(" · ") || "입력 없음"}</SummaryItem>
              <SummaryItem label="등록일">{member.registration_date || "입력 없음"}</SummaryItem>
              <SummaryItem label="최근 출석">{lastAttendanceDate || "기록 없음"}</SummaryItem>
              <SummaryItem label="신앙 상태">{faithSummary || "입력 없음"}</SummaryItem>
            </dl>

            <details className="mt-4 border-t border-divider">
              <summary className="focus-ring cursor-pointer py-2 text-sm font-semibold text-muted">전체 정보 보기</summary>
              <dl className="grid gap-x-4 gap-y-4 border-t border-divider py-4 text-sm sm:grid-cols-2 lg:grid-cols-3">
                <Info label="본명" value={member.full_name} />
                <Info label="표시 이름" value={member.display_name} />
                <Info label="별칭" value={member.name_aliases.join(", ")} />
                <Info label="생년월일" value={member.birth_date} />
                <Info label="나이" value={member.age} />
                <Info label="첫 방문일" value={member.first_visit_date} />
                <Info label="주소" value={member.address} />
                <Info label="직책" value={member.job_title} />
                <Info label="신앙 시작 연도" value={member.faith_start_year} />
                <Info label="성경공부 상태" value={member.bible_study_status ? bibleStudyLabels[member.bible_study_status] : undefined} />
                <Info label="세례 상태" value={member.baptism_status ? baptismLabels[member.baptism_status] : undefined} />
                <Info label="가족 정보" value={member.family_info} />
                <Info label="관리 메모" value={member.memo} className="sm:col-span-2 lg:col-span-3" />
              </dl>
            </details>
          </Card>

          <div className="grid gap-8 lg:grid-cols-2">
            <Card variant="sensitive" padding="compact">
              <h2 className="text-lg font-semibold">최근 돌봄 기록</h2>
              <div className="mt-2 divide-y divide-divider/60">
                {history.records.length ? history.records.slice(0, 12).map((record) => {
                  const hasContent = record.sharing_summary || record.prayer_request || record.absence_reason;
                  return (
                    <div key={record.record_id} className="py-2 first:pt-0 last:pb-0">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <AttendanceStatusBadge status={record.attendance_status} />
                          <span className="text-xs font-medium text-muted">{record.week_start_date} 주차</span>
                        </div>
                        {record.report_date && <span className="text-xs text-muted">모임일 {record.report_date}</span>}
                      </div>
                      {hasContent && (
                        <details className="mt-2">
                          <summary className="focus-ring cursor-pointer py-2 text-sm font-semibold text-muted">
                            <span className="sr-only">{record.week_start_date} 주차 </span>기록 내용 보기
                          </summary>
                          <div className="mt-2 space-y-2">
                            {record.sharing_summary && <p className="text-base text-ink"><span className="mr-2 text-xs font-semibold text-muted">나눔</span>{record.sharing_summary}</p>}
                            {record.prayer_request && <p className="text-base text-ink"><span className="mr-2 text-xs font-semibold text-muted">기도</span>{record.prayer_request}</p>}
                            {record.absence_reason && <p className="text-base text-ink"><span className="mr-2 text-xs font-semibold text-muted">사유</span>{record.absence_reason}</p>}
                          </div>
                        </details>
                      )}
                    </div>
                  );
                }) : <p className="py-4 text-sm text-muted">아직 기록이 없습니다.</p>}
              </div>
            </Card>
            <Card variant="sensitive" padding="compact">
              <h2 className="text-lg font-semibold">특이사항</h2>
              <div className="mt-2 divide-y divide-divider/60">
                {history.notes.length ? history.notes.map((note) => (
                  <div key={note.note_id} className="py-2 first:pt-0 last:pb-0">
                    <div className="flex items-center justify-between gap-2">
                      <Badge tone={note.resolved ? "success" : "warning"}>{note.resolved ? "해결" : "확인 필요"}</Badge>
                      <span className="text-xs text-muted">{note.recorded_date}</span>
                    </div>
                    <p className="mt-2 text-base text-ink">{note.note}</p>
                    {note.resolved && note.resolved_date && <p className="mt-2 text-xs text-muted">해결일 {note.resolved_date}</p>}
                  </div>
                )) : <p className="py-4 text-sm text-muted">표시할 특이사항이 없습니다.</p>}
              </div>
            </Card>
          </div>
        </div>
      )}
    </>
  );
}

function SummaryItem({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="contents sm:block">
      <dt className="text-xs font-medium text-muted">{label}</dt>
      <dd className="flex flex-wrap items-center gap-2 text-sm font-semibold text-ink sm:mt-2">{children}</dd>
    </div>
  );
}

function Info({ label, value, className = "" }: { label: string; value?: string | number; className?: string }) {
  return <div className={className}><dt className="text-xs font-medium text-muted">{label}</dt><dd className="mt-2 whitespace-pre-wrap font-medium text-ink">{value || "입력 없음"}</dd></div>;
}

function PhoneIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d="M5 4h3l2 5-2 1a14 14 0 0 0 6 6l1-2 5 2v3a2 2 0 0 1-2 2C10 21 3 14 3 6a2 2 0 0 1 2-2Z" />
    </svg>
  );
}
