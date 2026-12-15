import asyncio, wave, io, math, struct, mimetypes
from pathlib import Path
from urllib.parse import urlparse, unquote
from playwright.async_api import async_playwright
ROOT=Path(__file__).resolve().parent.parent

def make_wav():
    f=io.BytesIO()
    with wave.open(f,'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(16000)
        samples=[int(9000*math.sin(2*math.pi*440*t/16000)) for t in range(8000)]
        w.writeframes(struct.pack('<%dh'%len(samples),*samples))
    return f.getvalue()
WAV=make_wav()
async def run():
  async with async_playwright() as p:
    browser=await p.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage','--autoplay-policy=no-user-gesture-required'])
    page=await browser.new_page()
    errors=[]; console=[];traffic=[];fail_raad=[False]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.on('console',lambda m:console.append(m.text) if m.type=='error' else None)
    async def router(route):
      u=route.request.url
      traffic.append(u)
      parsed=urlparse(u)
      if parsed.hostname=='quran.test':
        name=unquote(parsed.path.lstrip('/')) or 'index.html'
        target=(ROOT/name).resolve()
        if not target.is_relative_to(ROOT) or not target.is_file():
          return await route.fulfill(status=404,body=b'not found')
        mime=mimetypes.guess_type(target.name)[0] or 'application/octet-stream'
        return await route.fulfill(status=200,content_type=mime,body=target.read_bytes())
      if parsed.hostname=='way2quran.com':
        import json
        names={'namiq-mustafa':'نامق مصطفى','ammar-al-obaidi':'عمار العبيدي','farman-shawani':'فرمان شواني','peshawa-qadir-al-kurdi':'بيشوا قادر الكردي','akram-al-alaqmi':'أكرم العلاقمي','raad-mohammad-al-kurdi':'رعد محمد الكردي','neama-al-hassan':'نعمة الحسان'}
        parts=parsed.path.strip('/').split('/')
        if 'reciters' in parts:
          idx=parts.index('reciters');slug=parts[idx+1] if idx+1<len(parts) else ''
          body={'status':'success','data':{'slug':slug,'nameAr':names.get(slug,'Unknown'),'photoUrl':None,'recitations':[{'slug':'hafs-an-asim','style':'murattal','surahs':list(range(1,115))}]}}
        elif 'audio' in parts:
          idx=parts.index('audio');slug=parts[idx+1];num=int(parts[idx+3]);
          body={'status':'success','data':{'url':f'https://media.way2quran.com/{slug}/hafs-an-asim/{num:03}.mp3','credit':{'text':'Way2Quran','url':'https://way2quran.com/ar/reciters/'+slug}}}
        else:body={'status':'fail','message':'Unknown'}
        return await route.fulfill(status=200,content_type='application/json',headers={'Access-Control-Allow-Origin':'*'},body=json.dumps(body).encode())
      if parsed.hostname=='mp3quran.net':
        import json
        body={'reciters':[{'id':88,'name':'نعمة الحسان','moshaf':[{'name':'حفص عن عاصم','server':'https://server8.mp3quran.net/namh/','surah_list':','.join(str(i) for i in range(1,115))}]},{'id':221,'name':'رعد محمد الكردي','moshaf':[{'name':'حفص عن عاصم','server':'https://server6.mp3quran.net/kurdi/','surah_list':','.join(str(i) for i in range(1,115))}]}]}
        return await route.fulfill(status=200,content_type='application/json',headers={'Access-Control-Allow-Origin':'*'},body=json.dumps(body).encode())
      if parsed.hostname=='server6.mp3quran.net' and fail_raad[0]:
        return await route.fulfill(status=404,content_type='text/plain',body=b'not found')
      if parsed.hostname in ['media.way2quran.com','server8.mp3quran.net','server6.mp3quran.net'] or parsed.hostname.endswith('.mp3quran.net'):
        return await route.fulfill(status=200,content_type='audio/wav',headers={'Accept-Ranges':'bytes','Access-Control-Allow-Origin':'*'},body=WAV)
      if parsed.hostname in ['cdn.islamic.network','everyayah.com']:
        return await route.fulfill(status=200,content_type='audio/wav',body=WAV)
      return await route.fulfill(status=404,body=b'not found')
    await page.route('**/*',router)
    try:
      import re
      html=(ROOT/'index.html').read_text()
      html=re.sub(r'<meta http-equiv="Content-Security-Policy"[^>]*>', '',html)
      scripts=re.findall(r'<script src="([^"]+)"></script>',html)
      html=re.sub(r'<script src="[^"]+"></script>', '',html)
      await page.set_content(html,wait_until='domcontentloaded',timeout=25000)
      await page.add_style_tag(content=(ROOT/'style.css').read_text())
      for path in scripts:
        await page.add_script_tag(content=(ROOT/path).read_text())

      print('PAGE',await page.title())
      print('INITIAL',(await page.locator('body').inner_text(timeout=10000))[:125])
      await page.locator('[data-go="listen"]').first.click()
      await page.wait_for_timeout(600)
      print('GALLERY',await page.locator('.reciter-card').count())
      # First choose limited reader via gallery name.
      for name,num in [('نامق مصطفى',46),('عمار العبيدي',50)]:
        card=page.locator('.reciter-card').filter(has_text=name)
        print('NAME',name,await card.count())
        await card.first.click()
        await page.wait_for_timeout(220)
        actual=await page.locator('#surahDialogGrid .surah-choice').count()
        print('SURAH COUNT',name,actual,'SEARCH HIDDEN',await page.locator('.surah-dialog-search').is_hidden())
        assert actual==num,(name,num,actual)
        await page.locator('#surahDialogGrid .surah-choice').first.click()
        await page.wait_for_timeout(1300)
        state=await page.evaluate('JSON.parse(Player.state())')
        print('PLAYBACK',name,state['status'],state['provider'],state['credit'])
        assert state['provider']=='way',state
      # Test direct MP3Quran.
      card=page.locator('.reciter-card').filter(has_text='نعمة الحسان')
      await card.first.click()
      await page.wait_for_timeout(100)
      assert await page.locator('#surahDialogGrid .surah-choice').count()==114
      await page.locator('#surahDialogGrid .surah-choice').first.click()
      await page.wait_for_timeout(700)
      state=await page.evaluate('JSON.parse(Player.state())')
      print('NEMA',state['status'],state['provider'],state['credit'])
      assert state['provider']=='mp3-static',state
      assert await page.locator('#quranNativeAudio').count()==1
      # Exercise the other Iraqi readers with simulated API responses.
      for name,provider in [('فرمان شواني','way'),('بيشوا قادر الكردي','way'),('أكرم العلاقمي','mp3-static'),('رعد محمد الكردي','mp3-static')]:
        card=page.locator('.reciter-card').filter(has_text=name)
        await card.first.click()
        await page.locator('#surahDialogGrid .surah-choice').first.click()
        await page.wait_for_timeout(350)
        state=await page.evaluate('JSON.parse(Player.state())')
        print('ADDITIONAL',name,state['provider'],state['status'])
        assert state['provider']==provider,state
      # Failure of the known MP3Quran server must try another *same-reader* provider.
      fail_raad[0]=True
      card=page.locator('.reciter-card').filter(has_text='رعد محمد الكردي')
      await card.first.click()
      await page.locator('#surahDialogGrid .surah-choice').first.click()
      await page.wait_for_timeout(900)
      state=await page.evaluate('JSON.parse(Player.state())')
      print('RAAD FAILOVER',state['provider'],state['status'],state['errorDetail'])
      assert state['provider']=='way',state
      # Check that a unavailable surah is disabled in the manual selector.
      await page.locator('#audioReciter').select_option(str(await page.evaluate("reciters.findIndex(r=>r[0]==='iq.namiq')")))
      disabled=await page.locator('#audioSurah option').nth(5).get_attribute('disabled')
      assert disabled is not None,'Unrecorded surah must be disabled'
      print('CSP ERRORS',[e for e in console if 'content security' in e.lower() or 'Refused to' in e][:8])
      print('PAGE ERRORS',errors[:6])
      await page.screenshot(path=str(ROOT/'tests'/'preview_v4.png'),full_page=True)
      assert not errors,errors[:2]
      assert not any('content security' in e.lower() or 'Refused to' in e for e in console),console[:5]
      print('PASS browser interactive audio + surah dialog + source + CSP (using mocked external hosts)')
    finally:await browser.close()

if __name__=='__main__':asyncio.run(run())
