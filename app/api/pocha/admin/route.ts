import { getCurrentAppUser } from "@/lib/supabase/auth";
import { createSupabaseAdminClient } from "@/lib/supabase/server";
import readExcelFile from "read-excel-file/node";
import { parsePochaExcelRows } from "@/lib/pocha-excel";

async function authorized() { const user = await getCurrentAppUser(); return !!user?.roles.includes("admin"); }
function validYear(value: string | null) { const year = Number(value); return Number.isInteger(year) && year >= 2027 && year <= 2099 ? year : null; }
export async function GET(request: Request) {
  if (!await authorized()) return Response.json({ error: "관리자 권한이 필요합니다." }, { status: 403 });
  const year = validYear(new URL(request.url).searchParams.get("year"));
  if (!year) return Response.json({ error: "연도를 확인해 주세요." }, { status: 400 });
  const db = createSupabaseAdminClient();
  const verses: { id: string; reference: string; verse: string }[] = [];
  const draws: { id: string; verse_id: string; name: string; created_at: string; member_id: string | null }[] = [];
  const pageSize = 1000;
  for (let offset = 0;; offset += pageSize) {
    const result = await db.from("pocha_verses").select("id,reference,verse").eq("year", year).order("id").range(offset, offset + pageSize - 1);
    if (result.error) return Response.json({ error: "말씀을 불러오지 못했습니다." }, { status: 500 });
    verses.push(...(result.data ?? []));
    if ((result.data?.length ?? 0) < pageSize) break;
  }
  for (let offset = 0;; offset += pageSize) {
    const result = await db.from("pocha_draws").select("id,verse_id,name,created_at,member_id").eq("year", year).order("id").range(offset, offset + pageSize - 1);
    if (result.error) return Response.json({ error: "배정 내역을 불러오지 못했습니다." }, { status: 500 });
    draws.push(...(result.data ?? []));
    if ((result.data?.length ?? 0) < pageSize) break;
  }
  const unresolvedNames = new Set(draws.filter(draw => !draw.member_id).map(draw => draw.name));
  const candidates: { member_id: string; full_name: string; display_name: string; birth_date: string | null; cells: { cell_name: string } | null }[] = [];
  if (unresolvedNames.size) {
    for (let offset = 0;; offset += pageSize) {
      const result = await db.from("members").select("member_id,full_name,display_name,birth_date,cells:current_cell_id(cell_name)").order("member_id").range(offset, offset + pageSize - 1);
      if (result.error) return Response.json({ error: "성도 후보를 불러오지 못했습니다." }, { status: 500 });
      const page = (result.data ?? []) as unknown as typeof candidates;
      candidates.push(...page.filter(member => unresolvedNames.has(member.full_name.trim())));
      if (page.length < pageSize) break;
    }
  }
  return Response.json({ verses, draws, candidates }, { headers: { "Cache-Control": "no-store" } });
}
export async function POST(request: Request) {
  if (!await authorized()) return Response.json({ error: "관리자 권한이 필요합니다." }, { status: 403 });
  try {
    const form = await request.formData();
    const year = validYear(String(form.get("year") || ""));
    const file = form.get("file");
    if (!year || !(file instanceof File) || !file.name.toLowerCase().endsWith(".xlsx") || file.size > 2_000_000) return Response.json({ error: "연도와 2MB 이하의 xlsx 파일을 확인해 주세요." }, { status: 400 });
    const workbook = await readExcelFile(Buffer.from(await file.arrayBuffer()), { trim: false });
    const data = workbook[0]?.data;
    if (!data) throw new Error("첫 시트를 확인해 주세요.");
    const unique = parsePochaExcelRows(data, year);
    const { error } = await createSupabaseAdminClient().from("pocha_verses").upsert(unique, { onConflict: "year,verse", ignoreDuplicates: true });
    if (error) throw new Error("저장하지 못했습니다. 데이터베이스 설정을 확인해 주세요.");
    return Response.json({ count: unique.length });
  } catch (error) { return Response.json({ error: error instanceof Error ? error.message : "파일을 읽지 못했습니다." }, { status: 400 }); }
}

export async function PATCH(request: Request) {
  if (!await authorized()) return Response.json({ error: "관리자 권한이 필요합니다." }, { status: 403 });
  try {
    const { drawId, memberId } = await request.json();
    const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    if (typeof drawId !== "string" || !uuid.test(drawId) || typeof memberId !== "string" || !uuid.test(memberId)) return Response.json({ error: "성도를 선택해 주세요." }, { status: 400 });
    const db = createSupabaseAdminClient();
    const { data: draw, error: drawError } = await db.from("pocha_draws").select("id,name,member_id").eq("id", drawId).single();
    const { data: member, error: memberError } = await db.from("members").select("member_id,full_name").eq("member_id", memberId).single();
    if (drawError || memberError || !draw || !member || draw.name !== member.full_name.trim()) return Response.json({ error: "같은 이름의 성도를 확인해 주세요." }, { status: 400 });
    const { data, error } = await db.from("pocha_draws").update({ member_id: memberId }).eq("id", drawId).is("member_id", null).select("id").maybeSingle();
    if (error || !data) return Response.json({ error: "이미 연결된 배정이 있거나 연결할 수 없습니다. 목록을 새로고침해 주세요." }, { status: 409 });
    return Response.json({ ok: true });
  } catch { return Response.json({ error: "성도를 연결하지 못했습니다." }, { status: 500 }); }
}

export async function DELETE(request: Request) {
  if (!await authorized()) return Response.json({ error: "관리자 권한이 필요합니다." }, { status: 403 });
  try {
    const { drawId, verseId, year } = await request.json();
    const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    if (!Number.isInteger(year) || year < 2027 || year > 2099 || (drawId !== undefined && verseId !== undefined)) return Response.json({ error: "삭제 정보를 확인해 주세요." }, { status: 400 });
    if (verseId !== undefined) {
      if (typeof verseId !== "string" || !uuid.test(verseId)) return Response.json({ error: "말씀 정보를 확인해 주세요." }, { status: 400 });
      const { data, error } = await createSupabaseAdminClient().from("pocha_verses").delete().eq("year", year).eq("id", verseId).select("id").maybeSingle();
      if (error?.code === "23503") return Response.json({ error: "이미 배정된 말씀입니다. 배정을 취소한 후 삭제해 주세요." }, { status: 409 });
      if (error) return Response.json({ error: "말씀을 삭제하지 못했습니다." }, { status: 500 });
      if (!data) return Response.json({ error: "말씀을 찾을 수 없습니다. 목록을 새로고침해 주세요." }, { status: 404 });
      return Response.json({ ok: true });
    }
    if (typeof drawId !== "string" || !uuid.test(drawId)) return Response.json({ error: "배정 정보를 확인해 주세요." }, { status: 400 });
    const { data, error } = await createSupabaseAdminClient().rpc("pocha_cancel_draw", { p_year: year, p_draw_id: drawId });
    if (error) return Response.json({ error: "배정을 취소하지 못했습니다." }, { status: 500 });
    if (!data) return Response.json({ error: "이미 취소되었거나 배정을 찾을 수 없습니다. 목록을 새로고침해 주세요." }, { status: 409 });
    return Response.json({ ok: true });
  } catch { return Response.json({ error: "요청을 처리하지 못했습니다." }, { status: 500 }); }
}

export async function PUT(request: Request) {
  if (!await authorized()) return Response.json({ error: "관리자 권한이 필요합니다." }, { status: 403 });
  try {
    const { verseId, year, reference, verse } = await request.json();
    const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    if (typeof verseId !== "string" || !uuid.test(verseId) || !Number.isInteger(year) || year < 2027 || year > 2099 ||
        typeof reference !== "string" || !reference.trim() || Array.from(reference.trim()).length > 500 ||
        typeof verse !== "string" || !verse.trim() || Array.from(verse.trim()).length > 10000) {
      return Response.json({ error: "장절과 말씀 본문을 확인해 주세요." }, { status: 400 });
    }
    const { data, error } = await createSupabaseAdminClient().from("pocha_verses")
      .update({ reference: reference.trim(), verse: verse.trim() }).eq("id", verseId).eq("year", year).select("id").maybeSingle();
    if (error?.code === "23505") return Response.json({ error: "같은 연도에 이미 등록된 말씀 본문입니다." }, { status: 409 });
    if (error) return Response.json({ error: "말씀을 수정하지 못했습니다." }, { status: 500 });
    if (!data) return Response.json({ error: "말씀을 찾을 수 없습니다. 목록을 새로고침해 주세요." }, { status: 404 });
    return Response.json({ ok: true });
  } catch { return Response.json({ error: "말씀을 수정하지 못했습니다." }, { status: 500 }); }
}
