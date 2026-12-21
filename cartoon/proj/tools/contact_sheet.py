import sys,glob,re
from PIL import Image,ImageDraw
pre=sys.argv[1]; out=sys.argv[2]
fs=sorted(glob.glob(pre+'*.jpg'),key=lambda f:int(re.findall(r'(\d+)\.jpg',f)[0]))
ims=[Image.open(f) for f in fs]; w,h=ims[0].size; cols=int(sys.argv[3]) if len(sys.argv)>3 else 7
rows=(len(ims)+cols-1)//cols; c=Image.new('RGB',(cols*w,rows*(h+14)),'white'); d=ImageDraw.Draw(c)
for i,(f,im) in enumerate(zip(fs,ims)):
    x=(i%cols)*w; y=(i//cols)*(h+14); c.paste(im,(x,y+14)); d.text((x+3,y+1),'%.2fs'%(int(re.findall(r'(\d+)\.jpg',f)[0])/60),fill='black')
c.save(out,quality=88); print(c.size)
