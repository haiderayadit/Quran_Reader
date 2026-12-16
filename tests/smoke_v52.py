import asyncio,mimetypes
from pathlib import Path
from playwright.async_api import async_playwright
R=Path(__file__).resolve().parent.parent
async def main():
 async with async_playwright() as p:
  b=await p.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox'])
  page=await b.new_page()
  errors=[]
  page.on('pageerror',lambda e:errors.append(str(e)))
  async def route(r):
   u=r.request.url
   if u.startswith('https://quran.test/'):
    from urllib.parse import urlparse,unquote
    path=unquote(urlparse(u).path).lstrip('/') or 'index.html'
    f=(R/path).resolve()
    if f.is_file() and f.is_relative_to(R):
     return await r.fulfill(status=200,body=f.read_bytes(),content_type=mimetypes.guess_type(f.name)[0] or 'text/plain')
   return await r.fulfill(status=404,body='offline')
  await page.route('**/*',route)
  import re
  html=(R/'index.html').read_text()
  scripts=[x.split('?')[0] for x in re.findall(r'<script src="([^"]+)"></script>',html)]
  html=re.sub(r'<meta http-equiv="Content-Security-Policy"[^>]*>','',html)
  html=re.sub(r'<script src="[^"]+"></script>','',html)
  await page.set_content(html,wait_until='domcontentloaded')
  await page.add_style_tag(content=(R/'style.css').read_text())
  for f in scripts: await page.add_script_tag(content=(R/f).read_text())
  await page.wait_for_timeout(800)
  print('VERSES',await page.locator('#verses .verse').count())
  print('FIRST', (await page.locator('#verses .verse').first.inner_text())[:100])
  print('ERRORS',errors[:5])
  await page.locator('#reciter').select_option(label='رعد محمد الكردي',force=True)
  print('READER',await page.locator('#audioReciter').input_value(),await page.locator('#reciter').input_value())
  await b.close()
asyncio.run(main())
