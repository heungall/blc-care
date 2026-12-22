"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { PochaVerseBodyEditor } from "@/components/pocha-verse-body-editor";
import { PochaVersePreview } from "@/components/pocha-verse-preview";

type Verse = { id: string; reference: string; verse: string };
type Draw = { id: string; verse_id: string; name: string; created_at: string; member_id: string | null };
type Candidate = { member_id: string; full_name: string; display_name: string; birth_date: string | null; cells: { cell_name: string } | null };
type Filter = "all" | "assigned" | "available";

export default function PochaAdmin() {
  const [year, setYear] = useState(2027);
  const [verses, setVerses] = useState<Verse[]>([]);
  const [draws, setDraws] = useState<Draw[]>([]);
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [filter, setFilter] = useState<Filter>("all");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [editing, setEditing] = useState<Verse | null>(null);
  const [editError, setEditError] = useState("");
  const requestId = useRef(0);
  const editInput = useRef<HTMLInputElement>(null);
  const editingId = editing?.id;
  useEffect(() => { if (editingId) editInput.current?.focus(); }, [editingId]);
  const load = useCallback(async () => {
    const id = ++requestId.current;
    setLoading(true);
    setVerses([]);
    setDraws([]);
    setCandidates([]);
    try {
      const response = await fetch(`/api/pocha/admin?year=${year}`, { cache: "no-store" });
      const data = await response.json();
      if (id !== requestId.current) return;
      if (!response.ok) { setMessage(data.error); return; }
      setVerses(data.verses);
      setDraws(data.draws);
      setCandidates(data.candidates);
    } catch {
      if (id === requestId.current) setMessage("목록을 불러오지 못했습니다.");
    } finally {
      if (id === requestId.current) setLoading(false);
    }
  }, [year]);
  useEffect(() => { const requests = requestId; void load(); return () => { requests.current++; }; }, [load]);
  const drawByVerse = useMemo(() => new Map(draws.map(draw => [draw.verse_id, draw])), [draws]);
  const visible = verses.filter(verse => filter === "all" || (filter === "assigned") === drawByVerse.has(verse.id))
    .sort((a, b) => Number(drawByVerse.has(b.id)) - Number(drawByVerse.has(a.id)));
  async function linkMember(drawId: string, memberId: string) {
    if (!memberId) return;
    setBusy(true);
    try {
      const response = await fetch("/api/pocha/admin", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ drawId, memberId }) });
      const data = await response.json();
      setMessage(response.ok ? "성도에게 말씀을 연결했습니다." : data.error);
      if (response.ok) await load();
    } catch { setMessage("성도를 연결하지 못했습니다."); }
    finally { setBusy(false); }
  }
  async function cancelDraw(draw: Draw, reference: string) {
    if (!window.confirm(`${draw.name}님에게 배정된 ${reference} 말씀을 취소할까요? 취소하면 성도 연결도 함께 삭제되고 다시 말씀을 뽑을 수 있습니다.`)) return;
    setBusy(true);
    try {
      const response = await fetch("/api/pocha/admin", { method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ drawId: draw.id, year }) });
      const data = await response.json();
      setMessage(response.ok ? "배정을 취소했습니다. 다시 말씀을 뽑을 수 있습니다." : data.error);
      if (response.ok) await load();
    } catch { setMessage("배정을 취소하지 못했습니다."); }
    finally { setBusy(false); }
  }
  async function saveVerse(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!editing) return;
    setBusy(true);
    setEditError("");
    try {
      const response = await fetch("/api/pocha/admin", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ verseId: editing.id, year, reference: editing.reference, verse: editing.verse }) });
      const data = await response.json();
      if (!response.ok) { setEditError(data.error); return; }
      setEditing(null);
      setMessage("말씀을 수정했습니다. 기존 배정은 유지됩니다.");
      await load();
    } catch { setEditError("말씀을 수정하지 못했습니다."); }
    finally { setBusy(false); }
  }
  async function deleteVerse() {
    if (!editing || drawByVerse.has(editing.id)) return;
    if (!window.confirm(`${year}년 ${editing.reference} 말씀을 삭제할까요? 삭제한 말씀은 복구할 수 없습니다.`)) return;
    setBusy(true);
    setEditError("");
    try {
      const response = await fetch("/api/pocha/admin", { method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ verseId: editing.id, year }) });
      const data = await response.json();
      if (!response.ok) { setEditError(data.error); return; }
      setEditing(null);
      setMessage("말씀을 삭제했습니다.");
      await load();
    } catch { setEditError("말씀을 삭제하지 못했습니다."); }
    finally { setBusy(false); }
  }
  async function upload(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    const form = new FormData(event.currentTarget);
    form.set("year", String(year));
    try {
      const response = await fetch("/api/pocha/admin", { method: "POST", body: form });
      const data = await response.json();
      setMessage(response.ok ? `${data.count}개 말씀을 확인했습니다. 기존 말씀은 유지됩니다.` : data.error);
      if (response.ok) await load();
    } catch { setMessage("등록하지 못했습니다. 다시 시도해 주세요."); }
    finally { setBusy(false); }
  }
  return <main className="mx-auto max-w-5xl space-y-6 pb-10">
    <header className="space-y-2">
      <p className="text-sm font-semibold text-accent">말씀 뽑기</p>
      <h1 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">한 해의 말씀을 준비해요</h1>
      <p className="text-sm leading-relaxed text-muted">말씀을 등록하고, 누구에게 배정되었는지 살펴보세요.</p>
    </header>

    <section className="rounded-2xl border border-warm-border bg-warm p-4 sm:p-6" aria-label="말씀 등록">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <label className="flex flex-col gap-2 text-sm font-semibold text-ink">연도
          <input className="focus-ring min-h-11 w-28 rounded-xl border border-divider bg-surface px-3 text-base" type="number" disabled={busy} min="2027" max="2099" value={year} onChange={e => { setEditing(null); setEditError(""); setYear(Number(e.target.value)); }}/>
        </label>
        <p className="text-sm text-muted">참여 주소 <a className="focus-ring ml-1 rounded font-semibold text-accent underline underline-offset-4" href={`/pick/${year}`}>{`/pick/${year}`}</a></p>
      </div>
      <form onSubmit={upload} className="mt-5 border-t border-warm-border pt-5">
        <h2 className="text-base font-semibold text-ink">엑셀로 말씀 등록</h2>
        <p className="mt-1 text-sm leading-relaxed text-muted">첫 번째 시트에 A열 인덱스, B열 장절, C열 말씀 본문을 넣어주세요. 기존 말씀은 유지됩니다.</p>
        <div className="mt-4 flex flex-col items-start gap-3 sm:flex-row sm:items-center">
          <input className="focus-ring max-w-full text-sm text-muted file:mr-3 file:rounded-lg file:border-0 file:bg-surface file:px-3 file:py-2 file:font-semibold file:text-ink" required name="file" type="file" accept=".xlsx"/>
          <button disabled={busy} className="focus-ring min-h-11 rounded-xl bg-accent px-5 py-2 text-sm font-semibold text-surface hover:bg-accent/90 disabled:opacity-50">{busy ? "처리 중" : "말씀 등록"}</button>
        </div>
      </form>
      <p role="status" className="mt-3 text-sm text-ink empty:hidden">{message}</p>
    </section>

    <section aria-labelledby="verse-list-title" className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div><h2 id="verse-list-title" className="text-xl font-bold text-ink">등록된 말씀</h2><p className="mt-1 text-sm text-muted">장절을 누르면 수정하면서 카드를 미리 볼 수 있어요. 파란 줄은 배정된 말씀이에요.</p></div>
        {!loading && <p className="text-sm font-medium text-muted">등록 {verses.length} · 배정 {draws.length} · 미배정 {verses.length - draws.length}</p>}
      </div>
      {editing && <form onSubmit={saveVerse} className="space-y-4 rounded-2xl border border-divider bg-surface p-4 sm:p-5" aria-label="말씀 수정">
        <h3 className="font-semibold text-ink">말씀 수정</h3>
        <p className="text-sm text-muted">수정해도 배정과 성도 연결은 유지됩니다.</p>
        <div className="grid items-start gap-5 md:grid-cols-2">
          <div className="min-w-0 space-y-4">
            <label className="block space-y-2 text-sm font-semibold text-ink"><span>말씀 장절</span><input ref={editInput} required maxLength={500} value={editing.reference} onChange={e => setEditing({ ...editing, reference: e.target.value })} className="focus-ring min-h-11 w-full rounded-xl border border-divider bg-surface px-3" /></label>
            <PochaVerseBodyEditor key={editing.id} value={editing.verse} disabled={busy} onChange={verse => setEditing({ ...editing, verse })} />
            {editError && <p role="alert" className="text-sm text-ink">{editError}</p>}
            <div className="flex flex-wrap gap-2"><button disabled={busy} className="focus-ring min-h-11 rounded-xl bg-accent px-4 text-sm font-semibold text-surface disabled:opacity-50">저장</button><button type="button" disabled={busy} onClick={() => setEditing(null)} className="focus-ring min-h-11 rounded-xl border border-divider px-4 text-sm text-ink disabled:opacity-50">취소</button>{!drawByVerse.has(editing.id) && <button type="button" disabled={busy} onClick={() => void deleteVerse()} className="focus-ring min-h-11 rounded-xl px-3 text-sm font-semibold text-muted underline underline-offset-4 hover:text-ink disabled:opacity-50">말씀 삭제</button>}</div>{drawByVerse.has(editing.id) && <p className="text-sm text-muted">삭제하려면 먼저 배정을 취소해 주세요.</p>}
          </div>
          <PochaVersePreview key={`${year}-${editing.id}`} year={year} verse={editing.verse} reference={editing.reference} />
        </div>
      </form>}
      {loading ? <p className="py-6 text-sm text-muted">목록을 불러오는 중입니다.</p> : <>
        <div className="flex flex-wrap gap-2" role="group" aria-label="배정 상태 필터">
          {([ ["all", "전체"], ["assigned", "배정됨"], ["available", "미배정"] ] as const).map(([value, label]) => <button key={value} type="button" aria-pressed={filter === value} onClick={() => setFilter(value)} className={`focus-ring min-h-10 rounded-full border px-4 py-2 text-sm font-semibold ${filter === value ? "border-accent bg-accent text-surface" : "border-divider bg-surface text-muted hover:border-accent hover:text-accent"}`}>{label}</button>)}
        </div>
        {visible.length === 0 ? <p className="rounded-2xl bg-warm px-4 py-8 text-center text-sm text-muted">{verses.length ? "해당하는 말씀이 없어요." : "아직 등록된 말씀이 없어요."}</p> : <div className="focus-ring overflow-x-auto rounded-2xl border border-divider bg-surface" role="region" aria-label="말씀 배정 목록" tabIndex={0}>
          <table className="w-full min-w-[440px] border-collapse text-left text-sm">
            <thead><tr className="bg-warm text-muted"><th scope="col" className="px-4 py-3 font-semibold">말씀</th><th scope="col" className="px-4 py-3 font-semibold">배정</th><th scope="col" className="px-4 py-3 font-semibold">성도 연결</th></tr></thead>
            <tbody>{visible.map(verse => {
              const draw = drawByVerse.get(verse.id);
              return <tr className={`border-t border-divider ${draw ? "bg-accent/10 text-ink" : "bg-surface text-ink"}`} key={verse.id}>
                <th scope="row" className="px-4 py-3 font-semibold"><button type="button" disabled={busy} onClick={() => { setEditError(""); setEditing(verse); }} aria-label={`${verse.reference} 수정`} title="말씀 수정" className="focus-ring inline-flex min-h-11 items-center gap-1 rounded text-left text-ink underline decoration-divider underline-offset-4 hover:text-accent disabled:opacity-50">{verse.reference}<svg aria-hidden="true" className="size-3 shrink-0 text-muted" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 20h9M16.5 3.5a2.12 2.12 0 0 1 3 3L9 17l-4 1 1-4Z"/></svg></button>{/[\r\n]/u.test(verse.verse) && <span className="ml-1 inline-block whitespace-nowrap rounded bg-warm px-1.5 py-0.5 text-xs font-normal text-muted" aria-label="본문에 지정한 줄바꿈 있음">줄바꿈</span>}</th>
                <td className="px-4 py-3">{draw ? <div className="flex flex-wrap items-center gap-2"><span>{draw.name} 배정</span><button type="button" disabled={busy} onClick={() => void cancelDraw(draw, verse.reference)} aria-label={`${draw.name} ${verse.reference} 배정 취소`} className="focus-ring min-h-11 rounded-lg border border-divider bg-surface px-3 text-xs font-semibold text-muted hover:border-accent hover:text-accent disabled:opacity-50">배정 취소</button></div> : <span className="text-muted">미배정</span>}</td>
                <td className="px-4 py-3">{!draw ? <span className="text-muted">—</span> : draw.member_id ? "연결됨" : <label className="block"><span className="sr-only">{verse.reference} 성도 선택</span><select className="focus-ring min-h-11 w-full max-w-64 rounded-xl border border-divider bg-surface p-2 text-ink" defaultValue="" disabled={busy} onChange={event => void linkMember(draw.id, event.target.value)}><option value="">{candidates.some(member => member.full_name.trim() === draw.name) ? "성도 선택" : "일치하는 성도 없음"}</option>{candidates.filter(member => member.full_name.trim() === draw.name).map(member => <option key={member.member_id} value={member.member_id}>{member.display_name} · {member.cells?.cell_name ?? "미지정 셀"} · {member.birth_date ?? "생년월일 없음"}</option>)}</select></label>}</td>
              </tr>;
            })}</tbody>
          </table>
        </div>}
      </>}
    </section>
  </main>;
}
