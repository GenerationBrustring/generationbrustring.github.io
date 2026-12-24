# Install the verified Generation Brustring static release, if present.
from pathlib import Path
import hashlib
import io
import shutil
import subprocess
import sys
import tarfile

release = Path("tools/.release-v38")
if release.is_dir():
    parts = sorted(release.glob("part-*"))
    assert len(parts) == 21, "Incomplete release"
    archive = b"".join(p.read_bytes() for p in parts)
    assert hashlib.sha256(archive).hexdigest() == "78a32bb1180c61b68c8dd1f1adbc9a3b7c2d61373df27a24e033124615040e33", "Release checksum mismatch"
    paths = []
    with tarfile.open(fileobj=io.BytesIO(archive), mode="r:gz") as bundle:
        for member in bundle.getmembers():
            path = Path(member.name)
            assert not path.is_absolute() and ".." not in path.parts, "Unsafe release path"
            if member.isdir():
                path.mkdir(parents=True, exist_ok=True)
            elif member.isfile():
                path.parent.mkdir(parents=True, exist_ok=True)
                with bundle.extractfile(member) as source, path.open("wb") as target:
                    shutil.copyfileobj(source, target)
                paths.append(str(path))
            else:
                raise RuntimeError("Unexpected release entry")
    assert len(paths) == 188 and "index.html" in paths, "Incomplete website"
    Path(".nojekyll").touch()
    Path("navigation-version.txt").write_text("v38 – 2027-06-27\n", encoding="utf-8")
    shutil.rmtree(release)
    subprocess.run(["git","add","-A","--",*paths,".nojekyll","navigation-version.txt",str(release)],check=True)
    print("Installed and staged the checked 188-file static release.")
    sys.exit(0)

# The old HTML-patching workflow is obsolete once the split-file release exists.
if Path("autosync-initial-2027-06-27.json").exists():
    print("Current static website already installed.")
    sys.exit(0)

# Legacy fallback for older monolithic versions:

from pathlib import Path
import re
p=Path("index.html")
s=p.read_text(encoding="utf-8")
NEW_MEDIA='// Remove only a solid, edge-connected backdrop. Preserve existing alpha and enclosed artwork.\nfunction stripExterior(p,w,h,protect){\n const count=w*h,corners=[0,w-1,(h-1)*w,count-1];\n // Native transparent artwork needs no background removal.\n for(let i=3;i<p.length;i+=4)if(p[i]<24)return false;\n const distance=(i,j)=>Math.max(Math.abs(p[i*4]-p[j*4]),Math.abs(p[i*4+1]-p[j*4+1]),Math.abs(p[i*4+2]-p[j*4+2]));\n const sample=corners.find(i=>corners.filter(j=>distance(i,j)<=12).length>=3);\n if(sample===undefined)return false;\n const bg=[p[sample*4],p[sample*4+1],p[sample*4+2]];\n const seen=new Uint8Array(count),queue=new Int32Array(count);let head=0,tail=0;\n const enqueue=i=>{\n  if(seen[i])return;seen[i]=1;\n  if(protect?.(i%w,Math.floor(i/w),w,h))return;\n  const j=i*4;\n  if(Math.max(Math.abs(p[j]-bg[0]),Math.abs(p[j+1]-bg[1]),Math.abs(p[j+2]-bg[2]))>32)return;\n  queue[tail++]=i;\n };\n for(let x=0;x<w;x++){enqueue(x);enqueue((h-1)*w+x);}\n for(let y=0;y<h;y++){enqueue(y*w);enqueue(y*w+w-1);}\n while(head<tail){\n  const i=queue[head++],x=i%w,y=Math.floor(i/w);\n  if(x>0)enqueue(i-1);if(x+1<w)enqueue(i+1);if(y>0)enqueue(i-w);if(y+1<h)enqueue(i+w);\n }\n // Avoid making a genuinely monochrome or nearly empty file disappear.\n if(!tail||tail>count*.98)return false;\n for(let i=0;i<tail;i++)p[queue[i]*4+3]=0;\n return true;\n}\nroot.GB_stripCrestExterior=stripExterior;\nfunction crestBounds(p,w,h){\n let left=w,right=-1,top=h,bottom=-1;\n for(let y=0;y<h;y++)for(let x=0;x<w;x++){\n  if(p[(y*w+x)*4+3]<24)continue;\n  left=Math.min(left,x);right=Math.max(right,x);top=Math.min(top,y);bottom=Math.max(bottom,y);\n }\n if(right<left||bottom<top)return [0,0,w,h];\n left=Math.max(0,left-1);top=Math.max(0,top-1);right=Math.min(w-1,right+1);bottom=Math.min(h-1,bottom+1);\n return [left,top,right-left+1,bottom-top+1];\n}\nroot.GB_crestBounds=crestBounds;\nasync function normalizedLogo(src){\n if(cropped.has(src))return cropped.get(src);\n const work=new Promise(resolve=>{\n  const img=new Image();\n  img.onload=()=>{try{\n   const scale=Math.min(1,768/Math.max(img.naturalWidth,img.naturalHeight)),w=Math.max(1,Math.round(img.naturalWidth*scale)),h=Math.max(1,Math.round(img.naturalHeight*scale));\n   const can=document.createElement("canvas");can.width=w;can.height=h;const ctx=can.getContext("2d",{willReadFrequently:true});ctx.drawImage(img,0,0,w,h);\n   const pixels=ctx.getImageData(0,0,w,h);\n   // The supplied Leipzig artwork has open shield sides; retain the white shield body.\n   const protect=(src===root.GB_PUBLIC_MEDIA["Medien/Wappen/91013387.png"]||/Medien\\/Wappen\\/91013387\\.png$/.test(src))?(x,y,w,h)=>{\n    const a=x/w,b=y/h;return b>=.245&&b<=.756&&a>=.244&&a<=.756&&(b<=.59||Math.pow((a-.5)/.256,2)+Math.pow((b-.59)/.166,2)<=1);\n   }:null;\n   const changed=stripExterior(pixels.data,w,h,protect);\n   if(changed)ctx.putImageData(pixels,0,0);\n   const [x,y,cw,ch]=crestBounds(pixels.data,w,h);\n   if(!changed&&x===0&&y===0&&cw===w&&ch===h){resolve(src);return;}\n   const out=document.createElement("canvas");out.width=cw;out.height=ch;out.getContext("2d").drawImage(can,x,y,cw,ch,0,0,cw,ch);resolve(out.toDataURL("image/png"));\n  }catch{resolve(src);}};\n  img.onerror=()=>resolve(src);img.src=src;\n });\n cropped.set(src,work);return work;\n}\n'
old_start="// Crop transparent or white exterior margins"
new_start="// Remove only a solid, edge-connected backdrop."
if old_start in s:
    a=s.index(old_start)
    b=s.index("function insert(",a)
    s=s[:a]+NEW_MEDIA+s[b:]
elif new_start not in s:
    raise RuntimeError("Unexpected crest renderer")
marker='<script src="public-data.js"></script>'
if marker not in s:
    anchor='window.GB_asset=p=>window.GB_PUBLIC_MEDIA[p]||p;\n</script>'
    if anchor not in s: raise RuntimeError("Unexpected public data bootstrap")
    s=s.replace(anchor,anchor+marker,1)
nav='<script src="home-navigation.js?v=1"></script>'
if nav not in s:
    if s.count("</body>")!=1: raise RuntimeError("Unexpected public HTML")
    s=s.replace("</body>",nav+"</body>",1)
p.write_text(s,encoding="utf-8")
