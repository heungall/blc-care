"use client";

import { useId, useState } from "react";
import { suggestVerseLineBreaks } from "@/lib/verse-line-breaks";

type Props = { value: string; onChange: (value: string) => void; disabled?: boolean };

export function PochaVerseBodyEditor({ value, onChange, disabled }: Props) {
  const id = useId();
  const [undo, setUndo] = useState<{ before: string; after: string } | null>(null);
  const [notice, setNotice] = useState("");

  function suggest() {
    const next = suggestVerseLineBreaks(value);
    if (next === value) {
      setNotice("추가로 나눌 위치를 찾지 못했어요. 필요한 곳에 Enter로 줄을 나눠 주세요.");
      return;
    }
    setUndo({ before: value, after: next });
    onChange(next);
    setNotice("줄바꿈을 제안했어요. 어색한 곳을 직접 고친 뒤 저장해 주세요.");
  }

  return <div className="space-y-2">
    <div className="flex flex-wrap items-center justify-between gap-2">
      <label htmlFor={id} className="text-sm font-semibold text-ink">말씀 본문</label>
      <div className="flex flex-wrap gap-2">
        <button type="button" disabled={disabled || !value.trim()} onClick={suggest} className="focus-ring min-h-11 rounded-xl border border-divider px-3 text-sm font-semibold text-accent disabled:opacity-50">의미 단위 줄바꿈</button>
        {undo && value === undo.after && <button type="button" disabled={disabled} onClick={() => { onChange(undo.before); setUndo(null); setNotice("자동 줄바꿈 전으로 되돌렸어요."); }} className="focus-ring min-h-11 rounded-xl border border-divider px-3 text-sm text-ink disabled:opacity-50">줄바꿈 되돌리기</button>}
      </div>
    </div>
    <textarea id={id} required maxLength={10000} rows={8} disabled={disabled} value={value} aria-describedby={`${id}-help ${id}-status`} onChange={event => { onChange(event.target.value); setUndo(null); setNotice(""); }} className="focus-ring w-full rounded-xl border border-divider bg-surface p-3 text-base leading-relaxed text-ink disabled:opacity-50" />
    <p id={`${id}-help`} className="text-sm leading-relaxed text-muted">Enter로 넣은 줄바꿈은 목록에 표시돼요. 자동으로 나눈 줄도 직접 조정할 수 있어요. 저장하면 말씀 화면과 이미지에 반영되며, 출력 공간보다 긴 줄은 더 나뉠 수 있어요.</p>
    <p id={`${id}-status`} role="status" className="text-sm text-ink empty:hidden">{notice}</p>
  </div>;
}
