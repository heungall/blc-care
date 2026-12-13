import { readFile } from "node:fs/promises";
import { join } from "node:path";
export async function GET(_request: Request, { params }: { params: Promise<{ year: string }> }) {
  const { year } = await params;
  if (!/^20\d{2}$/.test(year) || Number(year) < 2027) return new Response("Not found", { status: 404 });
  const html = await readFile(join(process.cwd(), "public/pocha/index.html"), "utf8");
  return new Response(html, { headers: { "Content-Type": "text/html; charset=utf-8" } });
}
