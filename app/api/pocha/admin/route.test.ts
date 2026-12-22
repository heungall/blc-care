import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({ user: vi.fn(), from: vi.fn(), rpc: vi.fn() }));
vi.mock("@/lib/supabase/auth", () => ({ getCurrentAppUser: mocks.user }));
vi.mock("@/lib/supabase/server", () => ({ createSupabaseAdminClient: () => ({ from: mocks.from, rpc: mocks.rpc }) }));
import { GET, PATCH, DELETE, PUT } from "./route";

describe("말씀 관리 조회", () => {
  beforeEach(() => { mocks.user.mockReset(); mocks.from.mockReset(); mocks.rpc.mockReset(); });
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

describe("말씀 배정 취소", () => {
  const drawId = "5a89bbd2-b400-49ff-af65-630de84076bc";
  const request = (body: object) => new Request("http://localhost/api/pocha/admin", { method: "DELETE", body: JSON.stringify(body) });
  beforeEach(() => { mocks.user.mockReset(); mocks.rpc.mockReset(); });
  it("관리자가 아니면 취소할 수 없다", async () => {
    mocks.user.mockResolvedValue({ roles: ["cell_leader"] });
    expect((await DELETE(request({ year: 2027, drawId }))).status).toBe(403);
    expect(mocks.rpc).not.toHaveBeenCalled();
  });
  it("관리자가 선택한 연도의 배정을 취소한다", async () => {
    mocks.user.mockResolvedValue({ roles: ["admin"] });
    mocks.rpc.mockResolvedValue({ data: true, error: null });
    expect((await DELETE(request({ year: 2027, drawId }))).status).toBe(200);
    expect(mocks.rpc).toHaveBeenCalledWith("pocha_cancel_draw", { p_year: 2027, p_draw_id: drawId });
  });
  it("이미 취소된 배정은 충돌로 알린다", async () => {
    mocks.user.mockResolvedValue({ roles: ["admin"] });
    mocks.rpc.mockResolvedValue({ data: false, error: null });
    expect((await DELETE(request({ year: 2027, drawId }))).status).toBe(409);
  });
  it("잘못된 배정 정보는 거부한다", async () => {
    mocks.user.mockResolvedValue({ roles: ["admin"] });
    expect((await DELETE(request({ year: 2026, drawId }))).status).toBe(400);
    expect(mocks.rpc).not.toHaveBeenCalled();
  });
});

describe("말씀 수정", () => {
  const verseId = "5a89bbd2-b400-49ff-af65-630de84076bc";
  const request = (body: object) => new Request("http://localhost/api/pocha/admin", { method: "PUT", body: JSON.stringify(body) });
  const valid = { year: 2027, verseId, reference: " 시편 1:1 ", verse: " 수정한 말씀 " };
  beforeEach(() => { mocks.user.mockReset(); mocks.from.mockReset(); });
  it("관리자가 아니면 수정할 수 없다", async () => {
    mocks.user.mockResolvedValue({ roles: ["cell_leader"] });
    expect((await PUT(request(valid))).status).toBe(403);
    expect(mocks.from).not.toHaveBeenCalled();
  });
  it("장절과 본문을 같은 연도의 말씀 행에 수정한다", async () => {
    mocks.user.mockResolvedValue({ roles: ["admin"] });
    const maybeSingle = vi.fn().mockResolvedValue({ data: { id: verseId }, error: null });
    const select = vi.fn().mockReturnValue({ maybeSingle });
    const eqYear = vi.fn().mockReturnValue({ select });
    const eqId = vi.fn().mockReturnValue({ eq: eqYear });
    const update = vi.fn().mockReturnValue({ eq: eqId });
    mocks.from.mockReturnValue({ update });
    expect((await PUT(request(valid))).status).toBe(200);
    expect(update).toHaveBeenCalledWith({ reference: "시편 1:1", verse: "수정한 말씀" });
    expect(eqId).toHaveBeenCalledWith("id", verseId);
    expect(eqYear).toHaveBeenCalledWith("year", 2027);
    expect(mocks.from).toHaveBeenCalledWith("pocha_verses");
  });
  it("빈 본문을 거부한다", async () => {
    mocks.user.mockResolvedValue({ roles: ["admin"] });
    expect((await PUT(request({ ...valid, verse: " " }))).status).toBe(400);
    expect(mocks.from).not.toHaveBeenCalled();
  });
  it("같은 연도의 중복 본문을 거부한다", async () => {
    mocks.user.mockResolvedValue({ roles: ["admin"] });
    mocks.from.mockReturnValue({ update: () => ({ eq: () => ({ eq: () => ({ select: () => ({ maybeSingle: async () => ({ data: null, error: { code: "23505" } }) }) }) }) }) });
    expect((await PUT(request(valid))).status).toBe(409);
  });
});

describe("등록 말씀 삭제", () => {
  const verseId = "5a89bbd2-b400-49ff-af65-630de84076bc";
  const request = (body: object) => new Request("http://localhost/api/pocha/admin", { method: "DELETE", body: JSON.stringify(body) });
  beforeEach(() => { mocks.user.mockReset(); mocks.from.mockReset(); mocks.rpc.mockReset(); });
  function mockDelete(result: object) {
    const maybeSingle = vi.fn().mockResolvedValue(result);
    const select = vi.fn().mockReturnValue({ maybeSingle });
    const eqId = vi.fn().mockReturnValue({ select });
    const eqYear = vi.fn().mockReturnValue({ eq: eqId });
    mocks.from.mockReturnValue({ delete: () => ({ eq: eqYear }) });
    return { eqYear, eqId };
  }
  it("관리자가 아니면 삭제할 수 없다", async () => {
    mocks.user.mockResolvedValue({ roles: ["cell_leader"] });
    expect((await DELETE(request({ year: 2027, verseId }))).status).toBe(403);
    expect(mocks.from).not.toHaveBeenCalled();
  });
  it("선택한 연도의 미배정 말씀을 삭제한다", async () => {
    mocks.user.mockResolvedValue({ roles: ["admin"] });
    const { eqYear, eqId } = mockDelete({ data: { id: verseId }, error: null });
    expect((await DELETE(request({ year: 2027, verseId }))).status).toBe(200);
    expect(mocks.from).toHaveBeenCalledWith("pocha_verses");
    expect(eqYear).toHaveBeenCalledWith("year", 2027);
    expect(eqId).toHaveBeenCalledWith("id", verseId);
  });
  it("배정된 말씀은 외래 키 충돌로 삭제를 거부한다", async () => {
    mocks.user.mockResolvedValue({ roles: ["admin"] });
    mockDelete({ data: null, error: { code: "23503" } });
    const response = await DELETE(request({ year: 2027, verseId }));
    expect(response.status).toBe(409);
    expect((await response.json()).error).toContain("배정을 취소");
  });
  it("없는 말씀은 404를 반환한다", async () => {
    mocks.user.mockResolvedValue({ roles: ["admin"] });
    mockDelete({ data: null, error: null });
    expect((await DELETE(request({ year: 2027, verseId }))).status).toBe(404);
  });
  it("잘못된 정보와 모호한 요청은 거부한다", async () => {
    mocks.user.mockResolvedValue({ roles: ["admin"] });
    expect((await DELETE(request({ year: 2026, verseId }))).status).toBe(400);
    expect((await DELETE(request({ year: 2027, verseId: "bad" }))).status).toBe(400);
    expect((await DELETE(request({ year: 2027, verseId, drawId: verseId }))).status).toBe(400);
    expect(mocks.from).not.toHaveBeenCalled();
    expect(mocks.rpc).not.toHaveBeenCalled();
  });
});
