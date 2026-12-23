import sys
from PIL import Image
a=[Image.open(f'/home/claude/ng117/sp/out/short{n}_fotos.jpg') for n in sys.argv[1:]]
W=max(i.width for i in a);w=Image.new('RGB',(W,sum(i.height for i in a)));y=0
for i in a: w.paste(i,(0,y));y+=i.height
k=1500/W;w.resize((1500,int(w.height*k))).save('/home/claude/ng117/sp/out/v.jpg',quality=85)
