"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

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
  const requestId = useRef(0);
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
  const visible = verses.filter(verse => filter === "all" || (filter === "assigned") === drawByVerse.has(verse.id));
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
  return <main className="space-y-6 p-4">
    <h1 className="text-2xl font-bold">말씀 뽑기 관리</h1>
    <label>연도 <input className="ml-2 rounded border p-2" type="number" disabled={busy} min="2027" max="2099" value={year} onChange={e => setYear(Number(e.target.value))}/></label>
    <p>참여 주소 <a className="underline" href={`/pick/${year}`}>{`/pick/${year}`}</a></p>
    <form onSubmit={upload} className="space-y-3">
      <p>엑셀 첫 번째 시트의 A열에 인덱스, B열에 말씀(장절), C열에 말씀 구절(본문)을 입력해 주세요. 기존 말씀은 유지됩니다.</p>
      <input required name="file" type="file" accept=".xlsx"/>
      <button disabled={busy} className="rounded bg-blue-800 px-4 py-2 text-white">말씀 등록</button>
    </form>
    <p role="status">{message}</p>
    <section aria-labelledby="verse-list-title" className="space-y-4">
      <h2 id="verse-list-title" className="text-xl font-bold">등록된 말씀</h2>
      {loading ? <p>목록을 불러오는 중입니다.</p> : <>
        <p>등록 {verses.length}개 · 배정 {draws.length}개 · 미배정 {verses.length - draws.length}개</p>
        <div className="flex flex-wrap gap-2" role="group" aria-label="배정 상태 필터">
          {([ ["all", "전체"], ["assigned", "배정됨"], ["available", "미배정"] ] as const).map(([value, label]) => <button key={value} type="button" aria-pressed={filter === value} onClick={() => setFilter(value)} className={`rounded border px-3 py-2 ${filter === value ? "border-blue-800 bg-blue-800 text-white" : "border-slate-300 bg-white text-slate-900"}`}>{label}</button>)}
        </div>
        {visible.length === 0 ? <p>{verses.length ? "해당하는 말씀이 없습니다." : "등록된 말씀이 없습니다."}</p> : <div className="overflow-x-auto" role="region" aria-label="말씀 배정 목록" tabIndex={0}>
          <table className="w-full min-w-[440px] border-collapse text-left text-sm">
            <thead><tr className="bg-slate-100"><th scope="col" className="border border-slate-300 px-3 py-2">말씀</th><th scope="col" className="border border-slate-300 px-3 py-2">배정</th><th scope="col" className="border border-slate-300 px-3 py-2">성도 연결</th></tr></thead>
            <tbody>{visible.map(verse => {
              const draw = drawByVerse.get(verse.id);
              return <tr className={draw ? "bg-blue-100 text-blue-950" : "bg-white text-slate-900"} key={verse.id}>
                <th scope="row" className="border border-slate-300 px-3 py-2 font-semibold">{verse.reference}</th>
                <td className="border border-slate-300 px-3 py-2">{draw ? `${draw.name} 배정` : "미배정"}</td>
                <td className="border border-slate-300 px-3 py-2">{!draw ? "—" : draw.member_id ? "연결됨" : <label className="block"><span className="sr-only">{verse.reference} 성도 선택</span><select className="w-full max-w-64 rounded border border-slate-400 bg-white p-2 text-slate-900" defaultValue="" disabled={busy} onChange={event => void linkMember(draw.id, event.target.value)}><option value="">{candidates.some(member => member.full_name.trim() === draw.name) ? "성도 선택" : "일치하는 성도 없음"}</option>{candidates.filter(member => member.full_name.trim() === draw.name).map(member => <option key={member.member_id} value={member.member_id}>{member.display_name} · {member.cells?.cell_name ?? "미지정 셀"} · {member.birth_date ?? "생년월일 없음"}</option>)}</select></label>}</td>
              </tr>;
            })}</tbody>
          </table>
        </div>}
      </>}
    </section>
  </main>;
}
