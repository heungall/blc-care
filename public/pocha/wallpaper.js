const FAMILY = "Batang, 'AppleMyungjo', 'Noto Serif CJK KR', serif";
export function wrapText(ctx, text, width) {
 const lines=[];
 // Keep every character, including explicit newlines and spaces. Prefer word boundaries.
 for(const paragraph of text.split('\n')) {
  let line='';
  for(const token of paragraph.match(/\s+|\S+/gu)||[]) {
   if(line && ctx.measureText(line+token).width>width){lines.push(line);line='';}
   for(const char of Array.from(token)) {
    if(line && ctx.measureText(line+char).width>width){lines.push(line);line='';}
    line+=char;
   }
  }
  lines.push(line);
 }
 return lines;
}
function layout(ctx,data,size){
 ctx.font=`700 ${size}px ${FAMILY}`;
 const body=wrapText(ctx,data.verse,524).map(text=>({text,size,height:size*1.55,kind:'body'}));
 ctx.font=`700 ${size*.76}px ${FAMILY}`;
 const ref=wrapText(ctx,data.reference,524).map(text=>({text,size:size*.76,height:size*1.3,kind:'reference'}));
 return [...body,{text:'',size:0,height:16,kind:'gap'},...ref];
}
const total=rows=>rows.reduce((sum,row)=>sum+row.height,0);
export function planWallpaper(ctx,data){
 for(const template of [{name:'wallpaper',top:740,height:320},{name:'wallpaper-long',top:570,height:530}]){
  for(let size=42;size>=22;size--){
   const rows=layout(ctx,data,size);
   if(total(rows)<=template.height) return {template, pages:[rows],size};
  }
 }
 const template={name:'wallpaper-long',top:570,height:530};
 const rows=layout(ctx,data,24),pages=[];let page=[],height=0;
 for(const row of rows){
  if(height+row.height>template.height){pages.push(page);page=[];height=0;}
  page.push(row);height+=row.height;
 }
 if(page.length) pages.push(page);
 return {template,pages,size:24};
}
async function loadImage(src){
 // Revalidate replaced templates even when the filename stays the same.
 const response=await fetch(src,{cache:'no-store'});
 if(!response.ok) throw new Error('배경화면 이미지를 불러오지 못했어요.');
 const url=URL.createObjectURL(await response.blob());
 try{const img=new Image();img.src=url;await img.decode();return img;}
 finally{URL.revokeObjectURL(url);}
}
export async function generateWallpapers(data){
 await document.fonts.ready;
 const canvas=document.createElement('canvas');canvas.width=1800;canvas.height=2700;
 const ctx=canvas.getContext('2d');
 if(!ctx) throw new Error('이 브라우저에서는 이미지 생성이 지원되지 않아요. 말씀 전문을 복사해 주세요.');
 const plan=planWallpaper(ctx,data);
 const background=await loadImage(`/pocha/assets/${plan.template.name}.png`);
 const images=[];
 for(let index=0;index<plan.pages.length;index++){
  ctx.setTransform(1800/1024,0,0,2700/1536,0,0);
  ctx.drawImage(background,0,0,1024,1536);
  ctx.textAlign='center';ctx.textBaseline='top';ctx.fillStyle='#102A56';
  let y=plan.template.top+(plan.template.height-total(plan.pages[index]))/2;
  for(const row of plan.pages[index]){
   if(row.size){ctx.font=`700 ${row.size}px ${FAMILY}`;ctx.fillText(row.text,512,y);}
   y+=row.height;
  }
  if(plan.pages.length>1){ctx.font=`700 16px ${FAMILY}`;ctx.fillText(`${index+1} / ${plan.pages.length}`,512,1174);}
  ctx.textAlign='right';ctx.font=`400 12px ${FAMILY}`;ctx.fillText('엮은이 @moro_zzic',1005,1510);
  const blob=await new Promise((resolve,reject)=>canvas.toBlob(blob=>blob?resolve(blob):reject(new Error('이미지를 만들지 못했어요. 다시 시도해 주세요.')),'image/png'));
  images.push({blob,filename:`blhong-pocha-wallpaper-${index+1}.png`});
 }
 return {images,template:plan.template.name};
}
