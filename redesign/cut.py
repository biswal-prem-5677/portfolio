# portrait.png -> cut.webp (alpha). Subject = man + leather chair; backdrop removed.
from rembg import remove, new_session
from PIL import Image
im=Image.open('assets/portrait.png').convert('RGB')
s=new_session('isnet-general-use')
out=remove(im,session=s,alpha_matting=True,alpha_matting_foreground_threshold=235,alpha_matting_background_threshold=20,alpha_matting_erode_size=6,post_process_mask=False)
out.save('assets/cut.png')
for name,col in [('k-butter','#f3d98b'),('k-green','#10372a'),('k-red','#4a070c')]:
    bg=Image.new('RGBA',out.size,col);bg.alpha_composite(out);bg.convert('RGB').save(f'/tmp/claude-0/{name}.jpg',quality=92)

# the model ate part of the right chair wing: put it back along its traced outline
from PIL import ImageDraw, ImageFilter, ImageChops
poly=[(940,536),(1055,552),(1085,546),(1130,543),(1165,546),(1190,559),(1207,582),(1218,607),(1221,640),(1219,670),(1213,710),(1208,750),(1201,800),(1196,850),(1193,900),(1193,950),(1194,1000),(1196,1050),(1198,1100),(1150,1110),(1040,1000),(940,820)]
k=4;m=Image.new('L',(im.width*k,im.height*k),0);ImageDraw.Draw(m).polygon([(x*k,y*k) for x,y in poly],fill=255)
m=m.resize(im.size,Image.LANCZOS)
fg=out.copy();orig=im.convert('RGBA');orig.putalpha(m);fg.alpha_composite(orig)
fg.save('assets/cut.png')
for name,col in [('k-butter','#f3d98b'),('k-green','#10372a'),('k-red','#4a070c')]:
    bg=Image.new('RGBA',fg.size,col);bg.alpha_composite(fg);bg.convert('RGB').save(f'/tmp/claude-0/{name}.jpg',quality=92)
fg.save('assets/cut.webp',quality=86,method=6)
