import type { MemberStatus } from "@/lib/types";

export const memberStatusLabels: Record<MemberStatus, string> = {
  active: "활동",
  dormant: "장기결석",
  archived: "보관",
  left: "타교",
};

export const memberStatusOptions = (["active", "dormant", "archived", "left"] satisfies MemberStatus[])
  .map((value) => ({ value, label: memberStatusLabels[value] }));

export function getMemberInitial(name: string) {
  return Array.from(name.trim())[0] ?? "?";
}
