"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { generatePrints, PRINT_YEAR } from "@/public/pocha/print.js";
import { generateWallpapers } from "@/public/pocha/wallpaper.js";

type Kind = "print" | "wallpaper";
type Props = { year: number; verse: string; reference: string };
type Preview = { key: string; images: { url: string; filename: string }[]; width: number; height: number; error: string };

export function PochaVersePreview({ year, verse, reference }: Props) {
  const [kind, setKind] = useState<Kind>(year === PRINT_YEAR ? "print" : "wallpaper");
  const [retry, setRetry] = useState(0);
  const [preview, setPreview] = useState<Preview>({ key: "", images: [], width: 0, height: 0, error: "" });
  const urls = useRef<string[]>([]);
  const key = JSON.stringify([year, verse, reference, kind, retry]);
  const hasContent = Boolean(verse.trim() && reference.trim());
  const updating = hasContent && preview.key !== key;

  useEffect(() => {
    let active = true;
    function clearUrls() {
      urls.current.forEach(url => URL.revokeObjectURL(url));
      urls.current = [];
    }
    if (!hasContent) {
      clearUrls();
      setPreview({ key, images: [], width: 0, height: 0, error: "" });
      return;
    }
    // Debounce typing, but use the full export renderer so wrapping is identical.
    const timer = window.setTimeout(async () => {
      try {
        const data = { verse, reference };
        const result = kind === "print" ? await generatePrints(data) : { ...await generateWallpapers(data), width: 1800, height: 2700 };
        if (!active) return;
        const images = result.images.map(image => ({ url: URL.createObjectURL(image.blob), filename: image.filename }));
        clearUrls();
        urls.current = images.map(image => image.url);
        setPreview({ key, images, width: result.width, height: result.height, error: "" });
      } catch (error) {
        if (!active) return;
        clearUrls();
        setPreview({ key, images: [], width: 0, height: 0, error: error instanceof Error ? error.message : "미리보기를 만들지 못했어요." });
      }
    }, 400);
    return () => { active = false; window.clearTimeout(timer); };
  }, [key, hasContent, kind, verse, reference]);

  useEffect(() => () => {
    urls.current.forEach(url => URL.revokeObjectURL(url));
    urls.current = [];
  }, []);

  return <section aria-label="말씀 카드 미리보기" className="min-w-0 space-y-3 rounded-2xl border border-warm-border bg-warm p-3 sm:p-4 md:sticky md:top-4">
    <div className="flex flex-wrap items-center justify-between gap-2">
      <h3 className="font-semibold text-ink">카드 미리보기</h3>
      <div role="group" aria-label="미리보기 종류" className="flex gap-1">
        {([["print", "출력용"], ["wallpaper", "저장용"]] as const).map(([value, label]) => <button key={value} type="button" aria-pressed={kind === value} disabled={value === "print" && year !== PRINT_YEAR} onClick={() => setKind(value)} className={`focus-ring min-h-11 rounded-xl border px-3 text-sm font-semibold disabled:opacity-40 ${kind === value ? "border-accent bg-accent text-surface" : "border-divider bg-surface text-ink"}`}>{label}</button>)}
      </div>
    </div>
    <p className="text-sm leading-relaxed text-muted">편집 중인 내용이 자동으로 반영돼요. 확인 후 저장해 주세요.</p>
    {year !== PRINT_YEAR && <p className="text-sm text-muted">출력용 미리보기는 {PRINT_YEAR}년 배경만 지원해요.</p>}
    <p role="status" className="text-sm text-muted">{!hasContent ? "장절과 본문을 입력하면 카드가 표시돼요." : updating ? "미리보기 갱신 중…" : preview.error ? "미리보기를 불러오지 못했어요." : `${preview.images.length}장 · ${preview.width} × ${preview.height}px`}</p>
    {preview.key === key && preview.error && <div className="space-y-2 text-sm text-ink"><p>{preview.error}</p><button type="button" onClick={() => setRetry(value => value + 1)} className="focus-ring min-h-11 rounded-xl border border-divider bg-surface px-3">미리보기 다시 시도</button></div>}
    <div aria-busy={updating} className={`space-y-4 ${updating ? "opacity-40" : ""}`}>
      {hasContent && preview.images.map((image, index) => <figure key={image.url} className="space-y-2">
        <Image unoptimized src={image.url} width={preview.width} height={preview.height} alt={`말씀 카드 미리보기 ${index + 1} / ${preview.images.length}`} className="mx-auto h-auto w-full max-w-sm rounded-lg" />
        <figcaption className="text-center text-sm text-muted">{index + 1} / {preview.images.length}{!updating && <> · <a href={image.url} target="_blank" rel="noopener" className="focus-ring rounded text-accent underline underline-offset-4">크게 보기</a></>}</figcaption>
      </figure>)}
    </div>
  </section>;
}
