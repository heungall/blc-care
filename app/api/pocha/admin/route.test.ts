import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({ user: vi.fn(), from: vi.fn() }));
vi.mock("@/lib/supabase/auth", () => ({ getCurrentAppUser: mocks.user }));
vi.mock("@/lib/supabase/server", () => ({ createSupabaseAdminClient: () => ({ from: mocks.from }) }));
import { GET, PATCH } from "./route";

describe("말씀 관리 조회", () => {
  beforeEach(() => { mocks.user.mockReset(); mocks.from.mockReset(); });
  it("관리자가 아니면 목록을 반환하지 않는다", async () => {
    mocks.user.mockResolvedValue({ roles: ["cell_leader"] });
    const response = await GET(new Request("http://localhost/api/pocha/admin?year=2027"));
    expect(response.status).toBe(403);
    expect(mocks.from).not.toHaveBeenCalled();
  });
  it("관리자가 아닌 사용자는 성도를 연결할 수 없다", async () => {
    mocks.user.mockResolvedValue({ roles: ["cell_leader"] });
    const response = await PATCH(new Request("http://localhost/api/pocha/admin", { method: "PATCH", body: "{}" }));
    expect(response.status).toBe(403);
    expect(mocks.from).not.toHaveBeenCalled();
  });
  it("1000개가 넘는 말씀과 배정을 이어서 가져온다", async () => {
    mocks.user.mockResolvedValue({ roles: ["admin"] });
    const calls: string[] = [];
    mocks.from.mockImplementation((table: string) => ({ select: () => ({ eq: () => ({ order: () => ({ range: async (start: number) => {
      calls.push(`${table}:${start}`);
      return { data: start === 0 ? Array.from({ length: 1000 }, (_, id) => ({ id, member_id: "linked" })) : [{ id: 1000, member_id: "linked" }], error: null };
    } }) }) }) }));
    const response = await GET(new Request("http://localhost/api/pocha/admin?year=2027"));
    const data = await response.json();
    expect(data.verses).toHaveLength(1001);
    expect(data.draws).toHaveLength(1001);
    expect(calls).toEqual(["pocha_verses:0", "pocha_verses:1000", "pocha_draws:0", "pocha_draws:1000"]);
  });
});
