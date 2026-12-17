from playwright.sync_api import sync_playwright
import wave,json,tempfile
folder=tempfile.TemporaryDirectory()
from pathlib import Path
p=sync_playwright().start()
b=p.chromium.launch(args=['--enable-unsafe-swiftshader','--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream'])
a=b.new_page(accept_downloads=True)
a.set_default_timeout(12000)
errors=[]
a.on("pageerror",lambda e: errors.append(e))
a.on("console",lambda m: print(m.text[:160]) if m.type=='error' else None)
a.goto('http://127.0.0.1:8080/')
a.wait_for_selector('#open:enabled')
a.wait_for_selector('#environment',state='attached')
a.wait_for_timeout(600)
a.screenshot(path='prueba-inicio.png')
d=json.load(open('pilotaje/estimulos.json'))
files=[]
for k in ['ambiente']+['Q'+str(i+1) for i in range(9)]+[o['id']+'_'+s for o in d['orders'] for s in ['pedido','cambio']]:
 f=folder.name+'/'+k+'.wav';files.append(f)
 with wave.open(f,'wb') as w:
  w.setparams((1,2,16000,0,'NONE','NONE'));w.writeframes(b'\0\0'*1200)
a.set_input_files('#files',files)
a.click('summary');a.check('#consent');a.click('#open')
for i in range(18):
 print(i,a.inner_text('#statusLine'),flush=True)
 a.click('#start');a.wait_for_selector('#menu')
 if i==1:a.screenshot(path='prueba-carta.png')
 if a.locator('#grid button').first.is_enabled():
  for j in [0,1,1,3]:a.locator('#grid button').nth(j).click()
 a.click('#confirm');a.wait_for_selector('#ready')
a.click('#review');a.check('#choices input[value="0"]');a.fill('#first','0.001');a.select_option('#answer','no_contesta');a.click('#form button:first-of-type')
a.wait_for_selector('#ready')
def download():
 with a.expect_download() as e:a.click('#export')
 return Path(e.value.path()).read_bytes()
v=download()
a.reload();a.click('#open');assert v==download()
assert len(v.splitlines())==19
print('18 filas recuperadas')
a.click('#review');assert a.locator('audio').count()==1
assert not errors,errors
print("OK")
b.close()
