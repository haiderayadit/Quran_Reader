import re
from pathlib import Path
from playwright.sync_api import sync_playwright
p=Path(__file__).resolve().parent.parent
html=(p/'index.html').read_text()
html=re.sub(r'<meta\s+http-equiv="Content-Security-Policy"[^>]*>', '',html,flags=re.I)
html=re.sub(r'<script\s+src="[^"]+"\s*>\s*</script>','',html,flags=re.I)
html=html.replace('<link rel="stylesheet" href="style.css">', '<style>'+(p/'style.css').read_text()+'</style>')
scripts=['quran.js','surah-names.js','icons.js','catalog.js','web-player.js','reader.js','features.js','ambient.js','archive.js','gallery.js','scroll-top.js','site-meta.js']
with sync_playwright() as w:
 browser=w.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage'])
 page=browser.new_page(viewport={'width':920,'height':850})
 errors=[]
 page.on('pageerror',lambda error:errors.append(str(error)))
 page.set_content(html,wait_until='domcontentloaded',timeout=15000)
 page.evaluate('''() => {window.fetch=async (u)=>{if(String(u).includes('namiq-audio.json'))return {ok:true,json:async()=>({reciter:'iq.namiq',tracks:[]})};throw Error('No network in UI smoke test')}}''')
 for name in scripts:
  try:page.add_script_tag(content=(p/name).read_text())
  except Exception as e:print('Script fail',name,str(e)[:220]);raise
 page.wait_for_timeout(900)
 print('pageerrors:',errors[:7]); print('group count',page.locator('.reciter-country').count())
 print('card count',page.locator('.reciter-card').count())
 item=page.locator('.reciter-card').filter(has_text='نامق مصطفى')
 print('Namiq count',item.count())
 item.evaluate("e => e.click()")
 page.wait_for_timeout(400)
 print('dialog open',page.locator('#surahDialog').is_visible(),'surah buttons',page.locator('.surah-choice').count())
 print('message:',page.locator('.reciter-unavailable').inner_text()[:170])
 page.screenshot(path=str(p/'tests'/'preview_v42.png'))
 browser.close()
