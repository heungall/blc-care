import {wrapText} from './wallpaper.js';

export const PRINT_YEAR = 2027;
const FONT = 'PochaPrint';
let fontPromise;

function loadFont() {
 if (!fontPromise) {
  fontPromise = new FontFace(FONT, 'url(/pocha/fonts/PretendardVariable.woff2)', {weight:'100 900'}).load()
   .then(font => { document.fonts.add(font); })
   .catch(() => { fontPromise = undefined; throw new Error('출력용 고딕체를 불러오지 못했어요. 연결을 확인하고 다시 시도해 주세요.'); });
 }
 return fontPromise;
}

export function printDimensions(width, height) {
 if (!(width > 0 && height > 0)) throw new Error('출력용 배경 크기를 확인할 수 없어요.');
 const scale = 3600 / Math.max(width, height);
 return {width:Math.round(width * scale), height:Math.round(height * scale)};
}

const totalHeight = rows => rows.reduce((sum, row) => sum + row.height, 0);

// Keep type inside the blank plaque, clear of the heading and church name.
export function planPrint(ctx, data, width, height) {
 const box = {x:width * .17, y:height * .34, width:width * .66, height:height * .44};
 const maxSize = Math.round(width * .056), minSize = Math.round(width * .03);
 function layout(size) {
  ctx.font = `600 ${size}px ${FONT}`;
  const body = wrapText(ctx, data.verse, box.width).map(text => ({text, size, weight:600, height:size * 1.6, kind:'body'}));
  const refSize = Math.round(size * .72);
  ctx.font = `700 ${refSize}px ${FONT}`;
  const reference = wrapText(ctx, data.reference, box.width).map(text => ({text, size:refSize, weight:700, height:refSize * 1.6, kind:'reference'}));
  return [...body, {text:'', size:0, height:size * .8, kind:'gap'}, ...reference];
 }
 // Prefer the editor's intentional lines before falling back to wrapping.
 if (data.verse.includes('\n')) {
  const lines = data.verse.split('\n');
  for (let size = maxSize; size >= minSize; size--) {
   ctx.font = `600 ${size}px ${FONT}`;
   if (lines.some(line => ctx.measureText(line).width > box.width)) continue;
   const rows = layout(size);
   if (totalHeight(rows) <= box.height) return {box, pages:[rows], size};
  }
 }
 for (let size = maxSize; size >= minSize; size--) {
  const rows = layout(size);
  if (totalHeight(rows) <= box.height) return {box, pages:[rows], size};
 }
 const pages = [];
 let page = [], used = 0;
 for (const row of layout(minSize)) {
  if (used + row.height > box.height && page.length) { pages.push(page); page = []; used = 0; }
  page.push(row); used += row.height;
 }
 if (page.length) pages.push(page);
 return {box, pages, size:minSize};
}

export async function generatePrints(data) {
 const background = new Image();
 background.src = `/pocha/assets/print-${PRINT_YEAR}.png`;
 await Promise.all([
  loadFont(),
  background.decode().catch(() => { throw new Error('출력용 배경을 불러오지 못했어요. 연결을 확인하고 다시 시도해 주세요.'); }),
 ]);
 const {width, height} = printDimensions(background.naturalWidth, background.naturalHeight);
 const canvas = document.createElement('canvas');
 canvas.width = width; canvas.height = height;
 const ctx = canvas.getContext('2d');
 if (!ctx) throw new Error('이 브라우저에서는 이미지 생성이 지원되지 않아요. 말씀 전문을 복사해 주세요.');
 const plan = planPrint(ctx, data, width, height);
 const images = [];
 try {
  for (let index = 0; index < plan.pages.length; index++) {
   ctx.clearRect(0, 0, width, height);
   ctx.drawImage(background, 0, 0, width, height);
   ctx.fillStyle = '#204f73'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
   let y = plan.box.y + (plan.box.height - totalHeight(plan.pages[index])) / 2;
   for (const row of plan.pages[index]) {
    if (row.size) {
     ctx.font = `${row.weight} ${row.size}px ${FONT}`;
     ctx.fillText(row.text, width / 2, y + row.height / 2);
    }
    y += row.height;
   }
   if (plan.pages.length > 1) {
    ctx.font = `600 ${Math.round(width * .018)}px ${FONT}`;
    ctx.fillText(`${index + 1} / ${plan.pages.length}`, width / 2, height * .80);
   }
   const blob = await new Promise((resolve, reject) => canvas.toBlob(
    blob => blob ? resolve(blob) : reject(new Error('출력용 이미지를 만들지 못했어요. 다시 시도해 주세요.')), 'image/png'));
   images.push({blob, filename:`blhong-verse-${PRINT_YEAR}-print-${index + 1}.png`});
  }
 } finally { canvas.width = 0; canvas.height = 0; }
 return {images, width, height};
}
