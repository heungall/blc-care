"use client";

import Link from "next/link";
import { useState } from "react";
import { useApiData } from "@/hooks/use-api-data";
import { MemberAvatar } from "@/components/member-avatar";
import { MemberCard } from "@/components/member-card";
import { MemberListSkeleton } from "@/components/skeletons";
import { MemberStatusBadge } from "@/components/status-badge";
import { useAuth } from "@/components/auth-provider";
import { PageHeader } from "@/components/page-header";
import { Button, EmptyState, ErrorState, Input, Select } from "@/components/ui";
import { api } from "@/lib/api";
import { sortCellsForDisplay } from "@/lib/cell-display";
import { memberStatusOptions } from "@/lib/member-display";
import type { MemberStatus } from "@/lib/types";

const pageSize = 20;
const statusOptions: Array<{ value: "all" | MemberStatus; label: string }> = [
  { value: "all", label: "전체 상태" },
  ...memberStatusOptions,
];

export default function MembersPage() {
  const { user, leaderMode } = useAuth();
  const [query, setQuery] = useState("");
  const [cellId, setCellId] = useState("all");
  const [status, setStatus] = useState<"all" | MemberStatus>("all");
  const [sort, setSort] = useState<"name_asc" | "name_desc">("name_asc");
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [page, setPage] = useState(1);
  const scope = leaderMode ? "leader" : "admin";
  const cellsState = useApiData(() => api.getCells(user, { scope }), [user.email, leaderMode]);
  const membersState = useApiData(() => api.getMembersList(user, {
    scope,
    keyword: query.trim() || undefined,
    cell_id: cellId === "all" ? undefined : cellId,
    status: status === "all" ? undefined : status,
    sort,
    page,
    page_size: pageSize,
  }), [user.email, leaderMode, query, cellId, status, sort, page]);
  const cells = sortCellsForDisplay(cellsState.data ?? []);
  const members = membersState.data?.items ?? [];
  const pagination = membersState.data?.pagination;
  const totalPages = pagination?.total_pages ?? 1;
  const total = pagination?.total ?? 0;
  const selectedFilters = [
    cellId !== "all" && (cells.find((cell) => cell.cell_id === cellId)?.cell_name ?? "선택한 셀"),
    status !== "all" && statusOptions.find((option) => option.value === status)?.label,
    sort === "name_desc" && "이름 내림차순",
  ].filter(Boolean).join(" · ");

  const resetPage = () => setPage(1);

  return (
    <>
      <PageHeader title="성도 목록" description={leaderMode ? "셀리더 모드에서는 배정된 셀 성도만 표시합니다." : "목록에서는 돌봄에 필요한 최소 정보만 표시합니다."} />
      <div className="mb-8 grid grid-cols-[minmax(0,1fr)_auto] gap-2 md:grid-cols-2 md:rounded-2xl md:border md:border-divider md:bg-surface md:p-4 xl:grid-cols-[1fr_220px_170px_170px]">
        <Input
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            resetPage();
          }}
          placeholder="이름 또는 별칭으로 검색"
          aria-label="성도 검색"
        />
        <Button
          type="button"
          variant="secondary"
          className="md:hidden"
          aria-expanded={filtersOpen}
          aria-controls="member-list-filters"
          onClick={() => setFiltersOpen(!filtersOpen)}
        >
          필터·정렬
        </Button>
        <div id="member-list-filters" className={`col-span-full gap-2 md:contents ${filtersOpen ? "grid" : "hidden"}`}>
          <Select
            value={cellId}
            onChange={(event) => {
              setCellId(event.target.value);
              resetPage();
            }}
            aria-label="셀 필터"
          >
            <option value="all">전체 셀</option>
            {cells.map((cell) => <option key={cell.cell_id} value={cell.cell_id}>{cell.cell_name}</option>)}
          </Select>
          <Select
            value={status}
            onChange={(event) => {
              setStatus(event.target.value as "all" | MemberStatus);
              resetPage();
            }}
            aria-label="상태 필터"
          >
            {statusOptions.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
          </Select>
          <Select
            value={sort}
            onChange={(event) => {
              setSort(event.target.value as "name_asc" | "name_desc");
              resetPage();
            }}
            aria-label="이름 정렬"
          >
            <option value="name_asc">이름 오름차순</option>
            <option value="name_desc">이름 내림차순</option>
          </Select>
        </div>
        {selectedFilters && !filtersOpen && (
          <p className="col-span-full text-xs text-muted md:hidden">적용 중 · {selectedFilters}</p>
        )}
      </div>
      {(cellsState.loading || membersState.loading) && <MemberListSkeleton />}
      {(cellsState.error || membersState.error) && <ErrorState onRetry={() => { void cellsState.reload(); void membersState.reload(); }}>{cellsState.error || membersState.error}</ErrorState>}
      {!cellsState.loading && !membersState.loading && !cellsState.error && !membersState.error && (
        members.length ? (
          <>
            <ul aria-label="성도 목록" className="divide-y divide-divider rounded-2xl border border-divider bg-surface md:hidden">
              {members.map((member) => <li key={member.member_id}><MemberCard member={member} /></li>)}
            </ul>
            <div className="hidden overflow-hidden rounded-2xl border border-divider bg-surface md:block">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-divider bg-canvas text-xs font-semibold uppercase tracking-wide text-muted">
                  <tr>
                    <th className="px-4 py-2">이름</th>
                    <th className="px-4 py-2">셀</th>
                    <th className="px-4 py-2">상태</th>
                    <th className="px-4 py-2">마지막 출석</th>
                    <th className="px-4 py-2">특이사항</th>
                    <th className="px-4 py-2 text-right">관리</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-divider/60">
                  {members.map((member) => (
                    <tr key={member.member_id} className="hover:bg-canvas">
                      <td className="px-4 py-2">
                        <div className="flex items-center gap-2">
                          <MemberAvatar name={member.display_name} />
                          <div className="min-w-0">
                            <div className="font-semibold text-ink">{member.display_name}</div>
                            {member.full_name !== member.display_name && <div className="truncate text-xs text-muted">{member.full_name}</div>}
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-2 text-muted">{member.current_cell_name ?? "미지정 셀"}</td>
                      <td className="px-4 py-2"><MemberStatusBadge status={member.status} /></td>
                      <td className="px-4 py-2 text-muted">{member.last_attendance_date ?? "기록 없음"}</td>
                      <td className="px-4 py-2 text-muted">{member.unresolved_note_count ? `${member.unresolved_note_count}건` : "없음"}</td>
                      <td className="px-4 py-2 text-right">
                        <Link href={`/members/${member.member_id}`} aria-label={`${member.display_name} 상세 보기`} className="focus-ring rounded-lg px-2 py-2 text-sm font-semibold text-accent hover:bg-canvas">
                          보기
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="mt-8 flex flex-col gap-2 rounded-2xl border border-divider bg-surface p-4 text-sm text-muted sm:flex-row sm:items-center sm:justify-between">
              <p>총 {total}명 · {page} / {totalPages}페이지</p>
              <div className="flex gap-2">
                <Button type="button" variant="secondary" disabled={page <= 1} onClick={() => setPage((value) => Math.max(1, value - 1))}>
                  이전
                </Button>
                <Button type="button" variant="secondary" disabled={page >= totalPages} onClick={() => setPage((value) => value + 1)}>
                  다음
                </Button>
              </div>
            </div>
          </>
        ) : <EmptyState>표시할 성도가 없습니다.</EmptyState>
      )}
    </>
  );
}
