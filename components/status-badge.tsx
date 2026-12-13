import React from "react";
import { Badge } from "@/components/ui";
import { memberStatusLabels } from "@/lib/member-display";
import type {
  AbsenceAlertStatus,
  MemberStatus,
  NewcomerStatus,
  ReportStatus,
} from "@/lib/types";

export function MemberStatusBadge({ status }: { status: MemberStatus }) {
  const config = {
    active: ["success", "✓"],
    dormant: ["warning", "!"],
    left: ["danger", "×"],
    archived: ["neutral", "-"],
  } as const;
  const [tone, marker] = config[status];
  return <Badge tone={tone} marker={marker} srLabel="성도 상태">{memberStatusLabels[status]}</Badge>;
}

export function ReportStatusBadge({ status }: { status: ReportStatus }) {
  const config = {
    draft: ["작성 중", "warning", "!"],
    submitted: ["제출 완료", "primary", "✓"],
    locked: ["잠김", "neutral", null],
  } as const;
  const [label, tone, marker] = config[status];
  return <Badge tone={tone} marker={marker ?? undefined} srLabel="리포트 상태">{label}</Badge>;
}

export function NewcomerStatusBadge({ status }: { status: NewcomerStatus }) {
  const config = {
    new: ["신규", "neutral", "+"],
    contacted: ["연락 완료", "warning", "!"],
    converted: ["성도 전환 완료", "success", "✓"],
    archived: ["보관", "neutral", "-"],
  } as const;
  const [label, tone, marker] = config[status];
  return <Badge tone={tone} marker={marker} srLabel="새신자 상태">{label}</Badge>;
}

export function AbsenceStatusBadge({ status }: { status: AbsenceAlertStatus }) {
  const config = {
    open: ["미확인", "warning", "!"],
    checked: ["확인 완료", "neutral", "•"],
    resolved: ["해결 완료", "success", "✓"],
  } as const;
  const [label, tone, marker] = config[status];
  return <Badge tone={tone} marker={marker} srLabel="장기결석 상태">{label}</Badge>;
}
