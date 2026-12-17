# contact sheet of the still lifes on the page colours: python3 sheet.py out.png name...
import sys,pathlib
from PIL import Image,ImageDraw
R=pathlib.Path(__file__).parent
out,names=sys.argv[1],sys.argv[2:]
bgs=[(74,5,11),(244,217,133),(247,247,245),(20,11,10)]
cell=440;cols=min(4,len(names))
rows=(len(names)+cols-1)//cols
S=Image.new('RGB',(cols*cell,rows*cell),(128,128,128))
for i,n in enumerate(names):
    im=Image.open(R/f'assets/obj/{n}.webp').convert('RGBA');im.thumbnail((cell-24,cell-24))
    tile=Image.new('RGBA',(cell,cell),bgs[(i)%len(bgs)]+(255,))
    tile.alpha_composite(im,((cell-im.width)//2,(cell-im.height)//2))
    S.paste(tile.convert('RGB'),((i%cols)*cell,(i//cols)*cell))
    ImageDraw.Draw(S).text(((i%cols)*cell+8,(i//cols)*cell+8),n,fill=(128,128,128))
S.save(out)
