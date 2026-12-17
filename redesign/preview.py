# cover-only preview in three colourways
import base64,pathlib,subprocess,os,sys
S=pathlib.Path(os.environ.get('SCRATCH','/tmp/claude-0'))
R=pathlib.Path(__file__).parent;nm=R/'build/node_modules'
def font(fam,f,style='normal'):
    b=base64.b64encode((nm/f'@fontsource-variable/{f}.woff2').read_bytes()).decode()
    return f"@font-face{{font-family:'{fam}';font-style:{style};font-weight:100 900;font-stretch:62% 125%;font-display:swap;src:url(data:font/woff2;base64,{b}) format('woff2')}}\n"
fonts=font('Bodoni Moda Variable','bodoni-moda/files/bodoni-moda-latin-standard-normal')+font('Bodoni Moda Variable','bodoni-moda/files/bodoni-moda-latin-standard-italic','italic')+font('Archivo Variable','archivo/files/archivo-latin-standard-normal')
(S/'c.js').write_text("import {cover} from '"+str(R/'src/cover.js')+"';cover();")
js=subprocess.run(['npx','esbuild',str(S/'c.js'),'--bundle','--format=iife'],cwd=R/'build',capture_output=True,text=True,check=True).stdout
base=":root{--pad:clamp(16px,3.4vw,56px);--disp:'Bodoni Moda Variable',Didot,serif;--text:'Archivo Variable',Arial,sans-serif}*{box-sizing:border-box;margin:0;padding:0}.sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}button{cursor:pointer}"
html="<!doctype html><meta charset=utf-8><meta name=viewport content='width=device-width,initial-scale=1'><style>"+fonts+base+(R/'src/cover.css').read_text()+"</style>"+(R/'src/cover.html').read_text().replace('/*CUT*/','data:image/webp;base64,'+base64.b64encode((R/'assets/cut.webp').read_bytes()).decode())+"<script>"+js+"</script>"
(S/'cover.html').write_text(html)
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch()
    for way in ['cherry','butter','green']:
        for n,w,h in [('lap',1440,900),('phone',390,844)]:
            if len(sys.argv)>1 and way!=sys.argv[1]: continue
            g=b.new_page(viewport={'width':w,'height':h});errs=[];g.on('pageerror',lambda e:errs.append(str(e)))
            g.goto((S/'cover.html').as_uri());g.evaluate(f"document.documentElement.dataset.way='{way}'");g.wait_for_timeout(900);g.screenshot(path=str(S/f'cv-{way}-{n}.png'))
            if errs: print(errs)
            g.close()
    b.close()

from PIL import Image
rows=[]
for way in ['cherry','butter','green']:
    a,b=S/f'cv-{way}-lap.png',S/f'cv-{way}-phone.png'
    if not a.exists(): continue
    a=Image.open(a).convert('RGB');b=Image.open(b).convert('RGB');b=b.resize((round(b.width*a.height/b.height),a.height),Image.LANCZOS)
    r=Image.new('RGB',(a.width+b.width+24,a.height),'white');r.paste(a,(0,0));r.paste(b,(a.width+24,0));rows.append(r)
sheet=Image.new('RGB',(rows[0].width,sum(r.height for r in rows)+24*(len(rows)-1)),'white');y=0
for r in rows: sheet.paste(r,(0,y));y+=r.height+24
sheet.save(S/'covers.png')
