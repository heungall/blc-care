import Link from "next/link";
import { MemberAvatar } from "@/components/member-avatar";
import { MemberStatusBadge } from "@/components/status-badge";
import type { MemberView } from "@/lib/types";

export function MemberCard({ member }: { member: MemberView }) {
  return (
    <Link href={`/members/${member.member_id}`} className="focus-ring flex items-center gap-2 rounded-xl px-4 py-2 hover:bg-canvas">
      <MemberAvatar name={member.display_name} />
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center justify-between gap-x-2">
          <h2 className="text-sm font-semibold text-ink">{member.display_name}</h2>
          <MemberStatusBadge status={member.status} />
        </div>
        <p className="text-xs text-muted">{member.current_cell_name ?? "미지정 셀"} · 마지막 출석 {member.last_attendance_date ?? "기록 없음"}</p>
        {member.unresolved_note_count > 0 && <p className="mt-2 text-xs font-medium text-muted">미해결 메모 {member.unresolved_note_count}건</p>}
      </div>
    </Link>
  );
}
