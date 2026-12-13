import { beforeEach, describe, expect, it, vi } from "vitest";
const mocks = vi.hoisted(() => ({ rpc: vi.fn() }));
vi.mock("@/lib/supabase/server", () => ({ createSupabaseAdminClient: () => ({ rpc: mocks.rpc }) }));
import { POST } from "./route";
const request = (body: object) => new Request("http://localhost/api/pocha/draw", { method: "POST", body: JSON.stringify(body) });
describe("말씀 다시 뽑기", () => {
  beforeEach(() => mocks.rpc.mockReset());
  it("재시도 식별자를 전달해 다시 배정한다", async () => {
    const requestId = "5a89bbd2-b400-49ff-af65-630de84076bc";
    mocks.rpc.mockResolvedValue({ data: { verse: "본문", reference: "예시" }, error: null });
    const response = await POST(request({ year: 2027, name: "테스트", redraw: true, requestId }));
    expect(response.status).toBe(200);
    expect(mocks.rpc).toHaveBeenCalledWith("pocha_redraw", { p_year: 2027, p_name: "테스트", p_request_id: requestId });
  });
  it("다른 말씀이 없으면 409를 반환한다", async () => {
    mocks.rpc.mockResolvedValue({ data: null, error: null });
    const response = await POST(request({ year: 2027, name: "테스트", redraw: true, requestId: "5a89bbd2-b400-49ff-af65-630de84076bc" }));
    expect(response.status).toBe(409);
    expect((await response.json()).error.message).toContain("기존 말씀");
  });
  it("식별자가 잘못되면 DB 요청을 하지 않는다", async () => {
    const response = await POST(request({ year: 2027, name: "테스트", redraw: true, requestId: "bad" }));
    expect(response.status).toBe(400);
    expect(mocks.rpc).not.toHaveBeenCalled();
  });
});
