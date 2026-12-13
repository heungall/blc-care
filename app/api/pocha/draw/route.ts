import { createSupabaseAdminClient } from "@/lib/supabase/server";
export async function POST(request: Request) {
  try {
    if (Number(request.headers.get("content-length") || 0) > 2048) return Response.json({}, { status: 413 });
    const { year, name, redraw, requestId } = await request.json();
    if (!Number.isInteger(year) || year < 2027 || year > 2099 || typeof name !== "string" || !name.trim() || name.trim().length > 60) return Response.json({ error: { message: "이름과 연도를 확인해 주세요." } }, { status: 400 });
    if (redraw !== undefined && typeof redraw !== "boolean") return Response.json({ error: { message: "요청을 확인해 주세요." } }, { status: 400 });
    if (redraw && (typeof requestId !== "string" || !/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(requestId))) return Response.json({ error: { message: "요청을 확인해 주세요." } }, { status: 400 });
    const db = createSupabaseAdminClient();
    const { data, error } = redraw
      ? await db.rpc("pocha_redraw", { p_year: year, p_name: name.trim(), p_request_id: requestId })
      : await db.rpc("pocha_draw", { p_year: year, p_name: name.trim() });
    if (error) throw error;
    if (!data) return Response.json({ error: { message: redraw ? "다시 뽑을 말씀이 없어요. 기존 말씀은 그대로예요." : "준비된 말씀이 없거나 모두 배정되었어요." } }, { status: 409 });
    return Response.json(data, { headers: { "Cache-Control": "no-store" } });
  } catch { return Response.json({ error: { message: "말씀 배정에 실패했어요. 잠시 후 다시 시도해 주세요." } }, { status: 500 }); }
}
