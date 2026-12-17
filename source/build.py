import base64,io,subprocess,pathlib
from PIL import Image
R=pathlib.Path(__file__).parent
js=subprocess.run(['npx','esbuild',str(R/'src/app.js'),'--bundle','--minify','--format=iife','--log-level=warning'],cwd=R/'build',env={**__import__('os').environ,'NODE_PATH':str(R/'build/node_modules')},capture_output=True,text=True,check=True).stdout
fonts=''
for fam,f in [('Anybody Variable','anybody/files/anybody-latin-standard-normal'),('Instrument Sans Variable','instrument-sans/files/instrument-sans-latin-standard-normal')]:
    b=base64.b64encode((R/f'build/node_modules/@fontsource-variable/{f}.woff2').read_bytes()).decode()
    fonts+=f"@font-face{{font-family:'{fam}';font-weight:100 900;font-stretch:50% 150%;font-display:swap;src:url(data:font/woff2;base64,{b}) format('woff2')}}\n"
buf=io.BytesIO();Image.open(R/'assets/img3.jpg').save(buf,'JPEG',quality=86,optimize=True)
buf2=io.BytesIO();Image.open(R/'assets/img2.jpg').save(buf2,'JPEG',quality=86,optimize=True)
html=(R/'src/index.html').read_text().replace('/*PHOTO2*/','data:image/jpeg;base64,'+base64.b64encode(buf2.getvalue()).decode()).replace('/*FONTS*/',fonts).replace('/*CSS*/',(R/'src/style.css').read_text()).replace('/*PHOTO*/','data:image/jpeg;base64,'+base64.b64encode(buf.getvalue()).decode()).replace('/*JS*/',js.replace('</script','<\\/script'))
# share card, icon, résumé PDF, then the final page
from playwright.sync_api import sync_playwright
SITE=__import__('os').environ.get('SITE','https://biswal-prem-5677.github.io/portfolio/')  # e.g. SITE=https://name.github.io/portfolio/
icon="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' rx='16' fill='%231b140d'/%3E%3Cpath d='M18 46 32 18 48 38Z' fill='none' stroke='%23f2b84b' stroke-width='4'/%3E%3Ccircle cx='18' cy='46' r='7' fill='white'/%3E%3Ccircle cx='32' cy='18' r='7' fill='%23ff5a3a'/%3E%3Ccircle cx='48' cy='38' r='7' fill='white'/%3E%3C/svg%3E"
D=R.parent  # repository root, served by GitHub Pages
html=html.replace('/*ICON*/',icon).replace('/*SITE*/',SITE)
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-unsafe-swiftshader'])
    pg=b.new_page(reduced_motion='reduce');(D/'index.html').write_text(html);pg.goto((D/'index.html').as_uri());pg.wait_for_timeout(800)
    pg.evaluate("document.getElementById('rmail').textContent=['priyabratabiswal567','gmail.com'].join('@')")
    pg.emulate_media(media='print');pdf=pg.pdf(prefer_css_page_size=True)
    # the résumé is only embedded in the page; no loose PDF with the address is published
    pg.emulate_media(media='screen');pg.set_viewport_size({'width':1200,'height':630});pg.reload();pg.wait_for_timeout(2500)
    pg.add_style_tag(content='header,.skip,.hero-foot{display:none}.claim{padding-top:40px}');pg.wait_for_timeout(1500)
    pg.screenshot(path=str(D/'og.jpg'),type='jpeg',quality=90);b.close()
html=html.replace('/*RESUME*/',base64.b64encode(pdf).decode())
(D/'index.html').write_text(html);(D/'.nojekyll').write_text('')
(D/'404.html').write_text("<!doctype html><meta charset=utf-8><meta name=viewport content='width=device-width,initial-scale=1'><title>Page not found</title><body style='font:18px system-ui;background:#0e0a07;color:#f7f0e4;display:grid;place-items:center;min-height:90vh;text-align:center'><div><h1>That page does not exist</h1><p><a href='"+(SITE or './')+"'>Go to Priyabrata Biswal's portfolio</a></p></div>")
print(len(html))
