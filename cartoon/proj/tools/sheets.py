import sys, subprocess, os, glob
from PIL import Image, ImageDraw
v=sys.argv[1]
os.makedirs(f'{v}_1fps',exist_ok=True); os.makedirs(f'{v}_all',exist_ok=True)
subprocess.run(['ffmpeg','-loglevel','error','-y','-i',f'src/{v}.mp4','-vf','fps=1,scale=243:432',f'{v}_1fps/s_%03d.jpg'],check=True)
subprocess.run(['ffmpeg','-loglevel','error','-y','-i',f'src/{v}.mp4','-vf','scale=152:270',f'{v}_all/f_%04d.jpg'],check=True)
fs=sorted(glob.glob(f'{v}_1fps/*.jpg'))
W,H=243,432
for k in range(0,len(fs),16):
    part=fs[k:k+16]; cols=8
    c=Image.new('RGB',(cols*W,2*(H+16)),'white'); d=ImageDraw.Draw(c)
    for i,f in enumerate(part):
        x=(i%cols)*W; y=(i//cols)*(H+16); c.paste(Image.open(f),(x,y+16)); d.text((x+3,y+2),f'{k+i}s',fill='black')
    c.save(f'{v}_sheet1fps_{k//16}.jpg',quality=85)
print(v,len(fs),len(glob.glob(f'{v}_all/*.jpg')))
