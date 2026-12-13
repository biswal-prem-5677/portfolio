import asyncio,subprocess,time,json,re
from playwright.async_api import async_playwright
srv=subprocess.Popen(['python3','-m','http.server','8765','-d','.'],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1)
def ok(c,m): print(('PASS ' if c else 'FAIL ')+m)
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-gl=swiftshader','--enable-unsafe-swiftshader'])
    for name,w,h in [('desktop',1440,900),('phone',360,780)]:
      print('---',name)
      ctx=await b.new_context(viewport={'width':w,'height':h},reduced_motion='reduce',accept_downloads=True)
      pg=await ctx.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
      mode={'ok':True};sent=[]
      async def fs(route):
        sent.append(route.request.post_data_json)
        await route.fulfill(status=200 if mode['ok'] else 500,content_type='application/json',headers={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'*'},body=json.dumps({'success':'true' if mode['ok'] else 'false'}))
      await ctx.route('https://formsubmit.co/**',fs)
      await pg.goto('http://localhost:8765/');await pg.wait_for_timeout(1500)
      ids=['graphrag','vani','proctor','claims','site','visionx','vidcraft','neuro','vrag','tiger','anomaly'];good=0
      for i,pid in enumerate(ids):
        await pg.locator('#plist button').nth(i).click();await pg.locator('#pcase').click();await pg.wait_for_timeout(150)
        good+= await pg.evaluate("id=>document.querySelector('#case').open&&location.hash==='#case/'+id&&document.querySelectorAll('#cflow li').length>2&&document.querySelectorAll('#climits li').length>0",pid)
        if pid=='claims': await pg.screenshot(path=f'/tmp/claude-0/e-{name}-case.png')
        await pg.locator('#cclose').click();await pg.wait_for_timeout(200)
      ok(good==11,f'case studies open with content and URL: {good}/11')
      await pg.locator('#pcase').click();await pg.go_back();await pg.wait_for_timeout(300);ok(not await pg.evaluate("document.querySelector('#case').open"),'browser Back closes case')
      await pg.goto('http://localhost:8765/#case/neuro');await pg.reload();await pg.wait_for_timeout(1200);ok(await pg.inner_text('#ctitle')=='NeuroSync','shared link opens that case')
      await pg.locator('#cnext').click();ok(await pg.inner_text('#ctitle')=='Offline Vision RAG','next project')
      await pg.keyboard.press('Escape');await pg.wait_for_timeout(300);ok(not await pg.evaluate("document.querySelector('#case').open"),'Escape closes')
      await pg.locator('#send').click();ok('name' in await pg.inner_text('#fstatus') and not sent,'empty form blocked')
      await pg.fill('[name=name]','Test Person');await pg.fill('[name=email]','bad');await pg.locator('#send').click();ok('valid email' in await pg.inner_text('#fstatus'),'bad email blocked')
      await pg.fill('[name=email]','test@example.com');await pg.fill('[name=message]','short');await pg.locator('#send').click();ok('sentence' in await pg.inner_text('#fstatus'),'short message blocked')
      await pg.fill('[name=message]','We have an internship opening to discuss.');await pg.reload();await pg.wait_for_timeout(900);ok(await pg.input_value('[name=name]')=='Test Person','draft survives reload')
      mode['ok']=False;await pg.locator('#send').click();await pg.wait_for_timeout(600);ok(await pg.locator('#fallback').is_visible() and await pg.input_value('[name=name]')=='Test Person','failed send keeps text, offers fallback')
      await pg.locator('#contact').screenshot(path=f'/tmp/claude-0/e-{name}-form.png')
      mode['ok']=True;await pg.locator('#send').click();await pg.wait_for_timeout(600);ok('Message sent' in await pg.inner_text('#fstatus') and await pg.input_value('[name=name]')=='','successful send (mocked)')
      async with pg.expect_download() as d: await pg.locator('#contact [data-resume]').click()
      dl=await d.value;path=await dl.path();ok(open(path,'rb').read(4)==b'%PDF','résumé downloads: '+dl.suggested_filename)
      vis=await pg.evaluate("document.body.innerText");ok('gmail.com' not in vis,'email not visible on page')
      bad=await pg.evaluate("[...document.querySelectorAll('a[href^=\"#\"]')].filter(a=>a.hash.length>1&&!document.querySelector(a.hash)).map(a=>a.hash)");ok(not bad,'in-page links resolve')
      ok(await pg.evaluate("document.documentElement.scrollWidth<=innerWidth"),'no sideways scroll')
      ok(not errs,f'no script errors {errs[:3]}');await ctx.close()
    print('--- external links');pg=await b.new_page();await pg.goto('http://localhost:8765/')
    links=await pg.evaluate("[...document.querySelectorAll('a[href^=http]')].map(a=>a.href)")
    src=open('source/src/data.js').read();repos=['https://github.com/biswal-prem-5677/'+x for x in re.findall(r"repo:G\+'([^']+)'",src)]
    for r in repos: ok(subprocess.run(['git','ls-remote',r+'.git','HEAD'],capture_output=True,env={'GIT_TERMINAL_PROMPT':'0','PATH':'/usr/bin:/bin','HTTPS_PROXY':__import__('os').environ.get('HTTPS_PROXY',''),'GIT_SSL_CAINFO':'/root/.ccr/ca-bundle.crt'}).returncode==0,'repo exists '+r.split('/')[-1])
    await b.close()
try: asyncio.run(main())
finally: srv.terminate()
