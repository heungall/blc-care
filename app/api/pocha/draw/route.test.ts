import { beforeEach, describe, expect, it, vi } from "vitest";
const mocks = vi.hoisted(() => ({ rpc: vi.fn() }));
vi.mock("@/lib/supabase/server", () => ({ createSupabaseAdminClient: () => ({ rpc: mocks.rpc }) }));
import { POST } from "./route";
const request = (body: object) => new Request("http://localhost/api/pocha/draw", { method: "POST", body: JSON.stringify(body) });
describe("말씀 뽑기", () => {
  beforeEach(() => mocks.rpc.mockReset());
  it("기존 다시 뽑기 요청을 거부한다", async () => {
    const response = await POST(request({ year: 2027, name: "테스트", redraw: true }));
    expect(response.status).toBe(403);
    expect(mocks.rpc).not.toHaveBeenCalled();
  });
  it("일반 요청은 기존 배정을 확인하거나 새 말씀을 뽑는다", async () => {
    mocks.rpc.mockResolvedValue({ data: { verse: "본문", reference: "예시" }, error: null });
    const response = await POST(request({ year: 2027, name: " 테스트 " }));
    expect(response.status).toBe(200);
    expect(mocks.rpc).toHaveBeenCalledWith("pocha_draw", { p_year: 2027, p_name: "테스트" });
  });
});
