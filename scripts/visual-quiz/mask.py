#!/usr/bin/env python3
"""Reusable offline redaction for logo and crest quizzes.

Coordinates are normalized to the ORIGINAL image bounds. A reviewed manifest
contains letter boxes and optional protected digit boxes. Publish only the
generated masked WebP, never render the unmasked image and an overlay in play.
The OCR command creates suggestions, NOT reviewed/publishable masks.
"""
import argparse, json, math, pathlib, subprocess, tempfile
from PIL import Image, ImageDraw

def box_px(box, size):
    if len(box)!=4 or not all(isinstance(v,(int,float)) and math.isfinite(v) for v in box):
        raise ValueError("Invalid box")
    x,y,w,h=box
    if min(x,y)<0 or min(w,h)<=0 or x+w>1.00001 or y+h>1.00001:
        raise ValueError(f"Out-of-bounds box {box}")
    W,H=size
    return x*W,y*H,(x+w)*W,(y+h)*H

def circle_for(bounds, padding):
    x0,y0,x1,y1=bounds
    return (x0+x1)/2,(y0+y1)/2,math.hypot(x1-x0,y1-y0)/2+padding

def overlaps(a,b):
    return max(a[0],b[0])<min(a[2],b[2]) and max(a[1],b[1])<min(a[3],b[3])

def render(source, specification, output, max_side=480):
    if specification.get("reviewed") is not True:
        raise ValueError("Mask must be reviewed before export")
    im=Image.open(source).convert("RGBA")
    # Keep exact original aspect ratio. Normalize coordinates after downscale.
    im.thumbnail((max_side,max_side),Image.Resampling.LANCZOS)
    original=im.copy()
    letters=[box_px(x["box"], im.size) for x in specification.get("letters",[])]
    digits=[box_px(x["box"], im.size) for x in specification.get("digits",[])]
    protected = digits + [box_px(x["box"], im.size) for x in specification.get("protectedText",[])]
    for a in letters:
        if any(overlaps(a,b) for b in protected):
            raise ValueError("Letter and protected text or digit boxes overlap; review manually.")
    draw=ImageDraw.Draw(im)
    for x,y,r in [circle_for(p,max(1,min(im.size)*.003)) for p in letters]:
        draw.ellipse((math.floor(x-r),math.floor(y-r),math.ceil(x+r),math.ceil(y+r)),fill=(0,0,0,255))
    # The circular masks may cross a numeral's bounding box. Restore only
    # verified numeral boxes, never letters. The originals are not served.
    for x0,y0,x1,y1 in protected:
        rect=(math.floor(x0),math.floor(y0),math.ceil(x1),math.ceil(y1))
        im.paste(original.crop(rect),rect[:2])
    # Keep the original silhouette and alpha channel; no black spill outside the crest.
    if not specification.get("allowTransparentLetterMasks", False):
        im.putalpha(original.getchannel("A"))
    # Standalone lettering on a transparent background needs opaque circles;
    # otherwise its glyph silhouettes remain legible. Opt in only after review.
    output.parent.mkdir(parents=True,exist_ok=True)
    im.save(output,format="WEBP",lossless=True,method=6)

def suggest(source):
    """OCR candidates on plain/light/dark composites. Manual review required."""
    im=Image.open(source).convert("RGBA")
    # Larger input helps OCR on small logo lettering; preserve proportions.
    factor=max(1,1000/max(im.size))
    im=im.resize((round(im.width*factor),round(im.height*factor)),Image.Resampling.LANCZOS)
    out={"reviewed":False,"letters":[],"digits":[]}
    with tempfile.TemporaryDirectory() as t:
        for bg in [(255,255,255,255),(0,0,0,255)]:
            base=Image.new("RGBA",im.size,bg);base.alpha_composite(im)
            p=pathlib.Path(t)/"input.png";base.convert("RGB").save(p)
            text=subprocess.run(["tesseract",str(p),"stdout","--psm","11","makebox"],capture_output=True,text=True,check=True).stdout
            for line in text.splitlines():
                parts=line.split()
                if len(parts)!=6:continue
                ch=parts[0]
                if not (ch.isalpha() or ch.isdigit()):continue
                x0,y0,x1,y1=map(int,parts[1:5])
                x0,y0,x1,y1=x0,im.height-y1,x1,im.height-y0
                if not (0<=x0<x1<=im.width and 0<=y0<y1<=im.height):continue
                box=[round(x0/im.width,5),round(y0/im.height,5),round((x1-x0)/im.width,5),round((y1-y0)/im.height,5)]
                bucket=out["letters" if ch.isalpha() else "digits"]
                if not any(x["char"]==ch and all(abs(a-b)<.02 for a,b in zip(x["box"],box)) for x in bucket):
                    bucket.append({"char":ch,"box":box})
    return out

def main():
    p=argparse.ArgumentParser(description=__doc__)
    sp=p.add_subparsers(dest="command",required=True)
    a=sp.add_parser("suggest");a.add_argument("image",type=pathlib.Path);a.add_argument("manifest",type=pathlib.Path)
    a=sp.add_parser("render");a.add_argument("image",type=pathlib.Path);a.add_argument("manifest",type=pathlib.Path);a.add_argument("output",type=pathlib.Path);a.add_argument("--max-side",type=int,default=480)
    a=p.parse_args()
    if a.command=="suggest":a.manifest.write_text(json.dumps(suggest(a.image),ensure_ascii=False,indent=2)+"\n")
    else:render(a.image,json.loads(a.manifest.read_text()),a.output,a.max_side)
if __name__=="__main__":main()

