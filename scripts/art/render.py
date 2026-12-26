"""Camp Kanga art studio: renders pictures for the games.
   uv run --no-project --python 3.13 --with playwright --with pillow python scripts/art/render.py chess/key chess/logo
   uv run ... render.py --list            shows every picture it can make
   Add --draft for a quick, grainy test saved to the folder given by --out."""
import sys,os,io,base64,asyncio,threading,functools,http.server,time,fnmatch
from playwright.async_api import async_playwright
from PIL import Image
ROOT=os.path.abspath(os.path.join(os.path.dirname(__file__),"..",".."))
args=sys.argv[1:]; draft="--draft" in args; out=os.path.join(ROOT,"games","art")
if "--out" in args: i=args.index("--out"); out=args[i+1]; del args[i:i+2]
names=[a for a in args if not a.startswith("--")]
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
    def end_headers(self): self.send_header("Cache-Control","no-store"); super().end_headers()
class SV(http.server.ThreadingHTTPServer): request_queue_size=128
srv=SV(("127.0.0.1",0),functools.partial(H,directory=ROOT)); threading.Thread(target=srv.serve_forever,daemon=True).start()
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(channel="chrome",headless=True,args=["--use-angle=d3d11","--enable-gpu","--ignore-gpu-blocklist"])
        async def page():
            g=await b.new_page(); g.on("pageerror",lambda e:print("  error:",str(e)[:400])); g.on("console",lambda m:print("  ",m.text[:300]) if m.type in("error","log") else None)
            await g.goto(f"http://127.0.0.1:{srv.server_port}/scripts/art/studio.html"+("?draft" if draft else "")); return g
        g=await page(); every=await g.evaluate("Object.keys(JOBS)")
        if "--list" in args: print("\n".join(every)); await b.close(); return
        todo=[j for j in every if any(fnmatch.fnmatch(j,n) for n in names)]; q=asyncio.Queue(); [q.put_nowait(j) for j in todo]
        async def work(pg):
            while not q.empty():
                j=q.get_nowait(); t=time.time()
                try: d=await pg.evaluate("n=>runJob(n)",j)
                except Exception as e: print("  FAILED",j,str(e)[:500]); continue
                if d.startswith('data:mesh'):  # a model for a live 3D game
                    f=os.path.join(out,*j.split('/'))+'.mesh'; os.makedirs(os.path.dirname(f),exist_ok=True); open(f,'wb').write(base64.b64decode(d.split(',')[1])); print(f"{j} {os.path.getsize(f)//1024} KB {time.time()-t:.1f}s",flush=True); continue
                im=Image.open(io.BytesIO(base64.b64decode(d.split(",")[1]))); f=os.path.join(out,*j.split("/"))+".webp"; os.makedirs(os.path.dirname(f),exist_ok=True)
                solid=im.mode!="RGBA" or im.getextrema()[3][0]==255
                (im.convert("RGB") if solid else im).save(f,quality=84 if solid else 88,method=6,alpha_quality=95)
                if j.endswith("/key"):  # a tiny blurred copy fills the screen behind the game and shows while the big picture loads
                    from PIL import ImageFilter,ImageEnhance
                    im.convert("RGB").resize((320,180)).filter(ImageFilter.GaussianBlur(7)).point(lambda v:int(v*.55)).save(os.path.join(os.path.dirname(f),"bg.webp"),quality=80,method=6)
                print(f"{j} {im.size} {os.path.getsize(f)//1024} KB {time.time()-t:.1f}s",flush=True)
        await asyncio.gather(*[work(x) for x in ([g] if len(todo)<2 else [g,await page()])]); await b.close()
asyncio.run(main())
