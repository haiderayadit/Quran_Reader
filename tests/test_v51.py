import asyncio, json, math, struct, tempfile, wave, io, os, re
from pathlib import Path
from urllib.parse import urlparse
from playwright.async_api import async_playwright
ROOT=Path(__file__).resolve().parent.parent

def make_wav():
 o=io.BytesIO()
 with wave.open(o,'wb') as w:
  w.setnchannels(1);w.setsampwidth(2);w.setframerate(16000)
  seq=[int(1800*math.sin(2*math.pi*440*i/16000)) for i in range(32000)]
  w.writeframes(struct.pack(f'<{len(seq)}h',*seq))
 return o.getvalue()
AUDIO=make_wav()

async def run():
 results=[]
 async with async_playwright() as p:
  browser=await p.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage','--autoplay-policy=no-user-gesture-required'])
  async def remote(route):
   url=route.request.url;parsed=urlparse(url)
   if parsed.hostname=='way2quran.com':
    path=parsed.path.split('/')
    if 'reciters' in path:
     slug=path[-1];person={'ammar-al-obaidi':'عمار العبيدي','farman-shawani':'فرمان شواني','peshawa-qadir-al-kurdi':'بيشوا قادر الكردي'}.get(slug,'رعد محمد الكردي')
     data={'status':'success','data':{'nameAr':person,'slug':slug,'photoUrl':None,'recitations':[{'slug':'hafs-an-asim','style':'murattal','surahs':list(range(1,115))}]}}
    else:
     slug=path[-3] if len(path)>=3 else 'ammar-al-obaidi'
     data={'status':'success','data':{'url':f'https://media.way2quran.com/{slug}/hafs-an-asim/003.mp3','credit':{'text':'Way2Quran'}}}
    return await route.fulfill(status=200,content_type='application/json',headers={'access-control-allow-origin':'*'},body=json.dumps(data).encode())
   if parsed.hostname=='api.mp3quran.net':
    if '/reciters' in parsed.path:body={'data':[{'code':'raad-mohammad-al-kurdi','name':'رعد محمد الكردي'}]}
    elif '/recitations?' in url:body={'data':[{'code':'raad-mohammad-al-kurdi/r1','style':'murattal'}]}
    else:body={'data':{'files':{'original':{'url':'https://cdn.mp3quran.net/audio/raad/r1/003.mp3'}}}}
    return await route.fulfill(status=200,content_type='application/json',headers={'access-control-allow-origin':'*'},body=json.dumps(body).encode())
   if parsed.hostname=='mp3quran.net':
    return await route.fulfill(status=200,content_type='application/json',headers={'access-control-allow-origin':'*'},body=json.dumps({'reciters':[]}).encode())
   if parsed.hostname.endswith('.mp3quran.net') or parsed.hostname in ['media.way2quran.com','cdn.islamic.network','everyayah.com']:
    return await route.fulfill(status=200,content_type='audio/wav',headers={'access-control-allow-origin':'*','accept-ranges':'bytes'},body=AUDIO)
   return await route.fulfill(status=404,body='mock unavailable')
  async def load(page,links=''):
   await page.route('https://**/*',remote)
   html=(ROOT/'index.html').read_text()
   scripts=re.findall(r'<script src="([^"]+)"></script>',html)
   html=re.sub(r'<meta http-equiv="Content-Security-Policy"[^>]*>', '',html)
   html=re.sub(r'<script src="[^"]+"></script>', '',html)
   await page.set_content(html,wait_until='domcontentloaded',timeout=25000)
   await page.add_style_tag(content=(ROOT/'style.css').read_text())
   for path in scripts:
    js=(ROOT/path).read_text()
    if path=='media-actions.js' and links:
     js=js.replace('new URLSearchParams(location.search)','new URLSearchParams('+json.dumps(links)+')')
    await page.add_script_tag(content=js)
   await page.wait_for_timeout(250)
  page=await browser.new_page(viewport={'width':1366,'height':1000},accept_downloads=True)
  errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
  await load(page)
  assert not errors,errors
  assert await page.locator('#quranNativeAudio').count()==1
  assert await page.locator('#archiveAudio').count()==0
  assert await page.locator('#mini').count()==0
  assert await page.locator('audio[controls]').count()==0
  results.append('One audio element, one transport and volume control; duplicate controls removed')
  assert await page.locator('.seasonal-settings').count()==0
  assert await page.locator('#seasonPreview').count()==0
  season=await page.evaluate('''() => {for(let year=2026;year<=2028;year++)for(let d=0;d<366;d++){const date=new Date(year,0,1+d);const p=QuranSeasons.hijriParts(date);if(p&&p.month===9&&p.day===1){QuranSeasons.refresh(date);return {season:document.documentElement.dataset.seasonTheme,visible:!document.getElementById('seasonBanner').hidden}}}return null}''')
  assert season and season['season']=='ramadan' and season['visible'],season
  await page.evaluate('QuranSeasons.refresh(new Date())')
  results.append('Automatic Ramadan accent, with no seasonal settings on screen')
  await page.locator('nav [data-go="listen"]').click()
  await page.locator('#audioReciter').select_option(label='عمار العبيدي')
  await page.locator('#audioSurah').select_option(value='2')
  await page.locator('#playSelection').click()
  await page.wait_for_timeout(2000)
  state=await page.evaluate('JSON.parse(Player.state())')
  print('AUDIO STATE',state['status'],state['provider'],state['errorDetail'])
  assert state['provider']=='way' and state['full'] and state['status'] in ('playing','finished'),state
  assert await page.locator('#duration').inner_text()!='0:00'
  results.append('Audio player loads selected full surah, updates duration (mock media)')
  await page.locator('#volumeSlider').fill('35')
  assert await page.evaluate('Math.round(document.querySelector("#quranNativeAudio").volume*100)')==35
  await page.locator('#volumeMute').click()
  assert await page.evaluate('document.querySelector("#quranNativeAudio").muted')
  await page.locator('#volumeMute').click()
  assert await page.evaluate('Math.round(document.querySelector("#quranNativeAudio").volume*100)')==35
  results.append('Volume slider, mute, and restore work on sole audio engine')
  with tempfile.NamedTemporaryFile(suffix='.wav',delete=False) as f:f.write(AUDIO);local=f.name
  try:
   await page.locator('#archiveFile').set_input_files(local)
   await page.wait_for_timeout(500)
   s=await page.evaluate('JSON.parse(Player.state())')
   assert s['local'] and s['status'] in ('playing','finished') and await page.locator('audio').count()==1,s
   results.append('Local uploaded recording uses the same player, not a new player')
  finally:os.unlink(local)
  await page.evaluate('Object.defineProperty(navigator,"share",{configurable:true,value:async d=>{window.__lastShare=d}})')
  await page.locator('#shareSurah').click()
  shared=await page.evaluate('window.__lastShare')
  assert 'surah=3' in shared['url'] and 'reciter=iq.ammar' in shared['url'],shared
  results.append('Share surah creates correct chapter and reciter link')
  await page.locator('nav [data-go="home"]').click()
  await page.locator('#dailyShare').click()
  shared=await page.evaluate('window.__lastShare')
  assert 'ayah=' in shared['url'] and 'آية اليوم' in shared['text'],shared
  results.append('Verse of the day shares actual verse and deep link')
  # Deep links: inject explicit query only in test (network URL navigation is sandbox-blocked).
  versePage=await browser.new_page()
  verbErr=[];versePage.on('pageerror',lambda e:verbErr.append(str(e)))
  await load(versePage,'surah=2&ayah=255')
  assert not verbErr,verbErr
  assert await versePage.locator('#reader').is_visible()
  assert await versePage.locator('#surah').input_value()=='1'
  assert await versePage.locator('#verses .verse.active').get_attribute('data-index')=='254'
  results.append('Shared-verse deep link shows Al-Baqarah verse 255')
  surahPage=await browser.new_page()
  srErr=[];surahPage.on('pageerror',lambda e:srErr.append(str(e)))
  await load(surahPage,'surah=3&reciter=iq.ammar')
  assert not srErr,srErr
  assert await surahPage.locator('#listen').is_visible()
  assert await surahPage.locator('#audioSurah').input_value()=='2'
  assert await surahPage.locator('#audioReciter').input_value()=='32'
  results.append('Shared surah deep link picks surah and exact reciter without autoplay')
  await page.locator('nav [data-go="listen"]').click()
  await page.locator('#audioReciter').select_option(label='رعد محمد الكردي')
  await page.locator('#audioSurah').select_option(value='0')
  async with page.expect_download(timeout=15000) as d:
   await page.locator('#download').click()
  saved=await d.value
  assert saved.suggested_filename.endswith('.mp3'),saved.suggested_filename
  results.append('Full surah MP3 downloadable when official audio provider permits CORS (mock media)')
  assert not errors,errors
  await page.screenshot(path=str(ROOT/'tests'/'v51-desktop.png'),full_page=True)
  mobile=await browser.new_page(viewport={'width':393,'height':852})
  mobileErrors=[];mobile.on('pageerror',lambda e:mobileErrors.append(str(e)))
  await load(mobile)
  await mobile.locator('nav [data-go="listen"]').click()
  assert await mobile.locator('#audioPlay').is_visible()
  await mobile.screenshot(path=str(ROOT/'tests'/'v51-mobile.png'),full_page=True)
  assert not mobileErrors,mobileErrors
  results.append('Mobile portrait screen: player visible, no JS exceptions')
  await browser.close()
 for i,r in enumerate(results,1):print(f'PASS {i}: {r}')
 print('PASS COUNT',len(results))
if __name__=='__main__':asyncio.run(run())
