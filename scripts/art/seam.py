"""Joins the ground pictures for Word Wilds into repeating squares: uv run --with pillow --with numpy python seam.py RAWDIR OUTDIR
Each picture is 5.5 tiles wide. The extra 1.5 tiles are faded over the opposite edge, which leaves a 4 tile repeat."""
import sys,glob,os,numpy as np
from PIL import Image
for f in glob.glob(os.path.join(sys.argv[1],"g-*.webp")):
    a=np.asarray(Image.open(f).convert("RGB")).astype(float); n=a.shape[0]; t=round(n*4/5.5); e=n-t; name=os.path.basename(f)[2:-5]
    if name=="p": o=a[e//2:e//2+t,e//2:e//2+t] # paving already lines up
    else:
        w=np.linspace(0,1,e); w=w*w*(3-2*w); o=a[:t].copy(); o[:e]=a[t:]*(1-w)[:,None,None]+a[:e]*w[:,None,None]; b=o[:,:t].copy(); b[:,:e]=o[:,t:]*(1-w)[None,:,None]+o[:,:e]*w[None,:,None]; o=b
    Image.fromarray(o.clip(0,255).astype("uint8")).resize((512,512),Image.LANCZOS).save(os.path.join(sys.argv[2],"g-"+name+".webp"),quality=86,method=6)
