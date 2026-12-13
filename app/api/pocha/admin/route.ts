import { getCurrentAppUser } from "@/lib/supabase/auth";
import { createSupabaseAdminClient } from "@/lib/supabase/server";
import readExcelFile from "read-excel-file/node";

async function authorized() { const user = await getCurrentAppUser(); return !!user?.roles.includes("admin"); }
function validYear(value: string | null) { const year = Number(value); return Number.isInteger(year) && year >= 2027 && year <= 2099 ? year : null; }
export async function GET(request: Request) {
  if (!await authorized()) return Response.json({ error: "관리자 권한이 필요합니다." }, { status: 403 });
  const year = validYear(new URL(request.url).searchParams.get("year"));
  if (!year) return Response.json({ error: "연도를 확인해 주세요." }, { status: 400 });
  const db = createSupabaseAdminClient();
  const [verses, draws] = await Promise.all([
    db.from("pocha_verses").select("id,reference,verse").eq("year", year),
    db.from("pocha_draws").select("name,created_at,pocha_verses(reference,verse)").eq("year", year).order("created_at", { ascending: false }).limit(5000),
  ]);
  if (verses.error || draws.error) return Response.json({ error: "내역을 불러오지 못했습니다." }, { status: 500 });
  return Response.json({ verses: verses.data, draws: draws.data }, { headers: { "Cache-Control": "no-store" } });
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
    if (!data || data.length > 5001) throw new Error("첫 시트를 확인해 주세요. 최대 5001행까지 가능합니다.");
    const rows: { year: number; reference: string; verse: string }[] = [];
    for (let i = 0; i < data.length; i++) {
      const [reference, verse] = data[i];
      if (!reference && !verse) continue;
      if (i === 0 && typeof reference === "string" && typeof verse === "string" && ["말씀", "장절", "성경 장절", "성경구절"].includes(reference.trim()) && ["본문", "실제 말씀 구절", "말씀 구절", "구절", "말씀 본문", "실제 말씀"].includes(verse.trim())) continue;
      if (typeof reference !== "string" || typeof verse !== "string" || !reference.trim() || !verse.trim() || reference.length > 500 || verse.length > 10000) throw new Error(`${i + 1}행의 A열 장절과 B열 본문을 확인해 주세요.`);
      rows.push({ year, reference: reference.trim(), verse: verse.trim() });
    }
    if (!rows.length) throw new Error("등록할 말씀이 없습니다.");
    const unique = [...new Map(rows.map(row => [row.verse, row])).values()];
    const { error } = await createSupabaseAdminClient().from("pocha_verses").upsert(unique, { onConflict: "year,verse", ignoreDuplicates: true });
    if (error) throw new Error("저장하지 못했습니다. 데이터베이스 설정을 확인해 주세요.");
    return Response.json({ count: unique.length });
  } catch (error) { return Response.json({ error: error instanceof Error ? error.message : "파일을 읽지 못했습니다." }, { status: 400 }); }
}
