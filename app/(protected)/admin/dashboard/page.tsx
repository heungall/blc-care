"use client";

import { useState } from "react";
import Link from "next/link";
import { AdminGuard } from "@/components/admin-guard";
import { useAuth } from "@/components/auth-provider";
import { PageHeader } from "@/components/page-header";
import { AdminDashboardSkeleton } from "@/components/skeletons";
import { Card, ErrorState, LinkButton } from "@/components/ui";
import { useApiData } from "@/hooks/use-api-data";
import { api } from "@/lib/api";
import { sortCellsForDisplay } from "@/lib/cell-display";

const summaryLinkClass = "focus-ring inline-flex min-h-11 items-center text-sm font-semibold text-accent hover:underline";

export default function AdminDashboardPage() {
  const { user } = useAuth();
  const state = useApiData(async () => {
    const [members, reports, newcomers, cells] = await Promise.all([
      api.getMembers(user),
      api.getReports(user),
      api.getNewcomers(user),
      api.getCells(user),
    ]);
    return { members, reports, newcomers, cells };
  }, [user.email]);
  const data = state.data;
  const [expandedCells, setExpandedCells] = useState<Set<string>>(new Set());

  const toggleCell = (cellId: string) => {
    setExpandedCells((current) => {
      const next = new Set(current);
      if (next.has(cellId)) next.delete(cellId);
      else next.add(cellId);
      return next;
    });
  };

  return (
    <AdminGuard>
      <PageHeader title="Admin 대시보드" description="전체 돌봄 현황과 필요한 관리 항목을 확인하세요." action={<LinkButton href="/dashboard" variant="secondary">셀리더 화면</LinkButton>} />
      {state.loading && <AdminDashboardSkeleton />}
      {state.error && <ErrorState onRetry={() => void state.reload()}>{state.error}</ErrorState>}
      {data && (
        <>
          <Card variant="summary" className="grid gap-4 lg:grid-cols-2 lg:gap-8">
            <div>
              <div className="flex items-baseline justify-between gap-2">
                <h2 className="text-lg font-semibold">전체 성도</h2>
                <p className="text-right text-2xl font-bold tabular-nums sm:text-3xl">{data.members.length}명</p>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-x-4">
                <Link href="/members" className={summaryLinkClass}>성도 목록 보기</Link>
                <p className="text-sm text-muted">활동 성도 {data.members.filter((member) => member.status === "active").length}명</p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4 border-t border-divider pt-4 lg:gap-8 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-8">
              <Metric
                label="신규 새신자"
                value={`${data.newcomers.filter((item) => item.status === "new").length}명`}
                href="/admin/newcomers"
                linkLabel="새신자 관리"
              />
              <Metric
                label="제출 리포트"
                value={`${data.reports.filter((report) => report.status === "submitted").length}건`}
                href="/reports"
                linkLabel="리포트 목록 보기"
              />
            </div>
          </Card>
          <Card className="mt-8">
            <div className="flex items-center justify-between gap-2"><h2 className="text-lg font-semibold">셀별 인원</h2><span className="text-xs text-muted">전체 {data.cells.length}개 셀</span></div>
            <div className="mt-2 divide-y divide-divider/60">
              {sortCellsForDisplay(data.cells).map((cell) => {
                const cellMembers = data.members.filter((member) => member.current_cell_id === cell.cell_id);
                const expanded = expandedCells.has(cell.cell_id);
                return (
                  <div key={cell.cell_id}>
                    <button
                      type="button"
                      aria-expanded={expanded}
                      className="focus-ring flex w-full items-center justify-between rounded-xl px-4 py-2 hover:bg-canvas"
                      onClick={() => toggleCell(cell.cell_id)}
                    >
                      <span className="font-semibold">{cell.cell_name}</span>
                      <span className="text-sm text-muted">{cellMembers.length}명 {expanded ? "▲" : "▼"}</span>
                    </button>
                    {expanded && (
                      <div className="mb-2 mx-4 divide-y divide-divider/60 border-t border-divider">
                        {cellMembers.length ? cellMembers.map((member) => (
                          <Link
                            key={member.member_id}
                            href={`/members/${member.member_id}`}
                            className="focus-ring flex items-center justify-between px-4 py-2 text-sm hover:bg-canvas"
                          >
                            <span className="font-semibold text-muted">{member.display_name}</span>
                            <span className="text-xs text-muted">{member.last_attendance_date ? `최근 ${member.last_attendance_date}` : "출석 기록 없음"}</span>
                          </Link>
                        )) : (
                          <p className="px-4 py-4 text-center text-sm text-muted">소속 셀원이 없습니다.</p>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </Card>
        </>
      )}
    </AdminGuard>
  );
}

function Metric({ label, value, href, linkLabel }: { label: string; value: string; href: string; linkLabel: string }) {
  return (
    <div>
      <div className="flex flex-wrap items-baseline justify-between gap-x-2">
        <p className="text-sm text-muted">{label}</p>
        <p className="ml-auto text-right text-lg font-semibold tabular-nums">{value}</p>
      </div>
      <Link href={href} className={summaryLinkClass}>{linkLabel}</Link>
    </div>
  );
}
