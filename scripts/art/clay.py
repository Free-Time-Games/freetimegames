"""Clay figures: uv run --with playwright --with pillow python clay.py drawings.json OUTDIR [--size 320] [--poses 3] [--only a,b]
drawings.json is {"name": "<svg ...>"}. Each one becomes OUTDIR/name.webp, with its poses side by side."""
import asyncio,base64,io,json,os,sys
from playwright.async_api import async_playwright
from PIL import Image
a=sys.argv; opt=lambda k,d:a[a.index(k)+1] if k in a else d
src,out,size,poses=json.load(open(a[1],encoding="utf-8")),a[2],int(opt("--size","320")),int(opt("--poses","3")); only=opt("--only","")
if only: src={k:src[k] for k in only.split(",")}
here=os.path.dirname(os.path.abspath(__file__)); os.makedirs(out,exist_ok=True); todo=list(src.items())
fonts=os.path.join(here,"..","..","games","lib")
async def work(br):
    pg=await br.new_page(); pg.on("pageerror",lambda e:print("!!",str(e)[:200]))
    await pg.goto("file:///"+os.path.join(here,"clay.html").replace("\\","/")); await pg.evaluate("document.fonts.ready")
    while todo:
        k,svg=todo.pop(0)
        try:
            b=await pg.evaluate("""([svg,s,n])=>{const c=document.createElement('canvas');c.width=s*n;c.height=s;const g=c.getContext('2d');for(let i=0;i<n;i++)g.drawImage(CLAY(svg,s,i),i*s,0);return c.toDataURL('image/png').slice(22)}""",[svg,size,poses])
            Image.open(io.BytesIO(base64.b64decode(b))).save(os.path.join(out,k+".webp"),quality=84,method=5,alpha_quality=90)
        except Exception as e: print("FAILED",k,str(e)[:200])
async def main():
    async with async_playwright() as p:
        br=await p.chromium.launch(channel="chrome",headless=True); n=len(todo); await asyncio.gather(*[work(br) for _ in range(min(5,n))]); await br.close(); print("made",n)
asyncio.run(main())
