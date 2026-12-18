"""Generate reproducible frames of the installed game engine, without editing any pixels."""
import os,sys
from pathlib import Path
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from threading import Thread
from functools import partial
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parent.parent
out=Path(sys.argv[1]) if len(sys.argv)>1 else root/'build'/'screens'
out.mkdir(parents=True,exist_ok=True)
class Handler(SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
server=ThreadingHTTPServer(('127.0.0.1',0),partial(Handler,directory=str(root)))
Thread(target=server.serve_forever,daemon=True).start()
url='http://127.0.0.1:'+str(server.server_port)+'/'
with sync_playwright() as pw:
 for engine in ['chromium','webkit']:
  kw=dict(executable_path=os.environ.get('CHROMIUM','/usr/bin/chromium'),args=['--no-sandbox']) if engine=='chromium' else {}
  b=getattr(pw,engine).launch(**kw)
  p=b.new_page(viewport={'width':390,'height':844},device_scale_factor=2,is_mobile=True,has_touch=True,locale='it-IT')
  p.set_default_timeout(12000)
  errors=[]
  p.on('pageerror',lambda e: errors.append(str(e)))
  p.goto(url)
  ev=p.evaluate
  def snap(name,ms=650):
   p.wait_for_timeout(ms)
   p.wait_for_function('''()=>getComputedStyle(document.querySelector('main > section:not([hidden])')).opacity==='1' && (game.hidden || (bioCanvas.width>250 && getComputedStyle(bioCanvas).opacity==='1' && art.arrow.naturalWidth))''')
   p.wait_for_timeout(175)
   p.screenshot(path=str(out/(engine+'-'+name+'.png')))
  def level(i):
   ev('i=>{level=i;start()}',i)
   p.wait_for_function('bioCanvas.width>250 && layout && art.arrow.naturalWidth>0')
  def solve():
   for _ in range(150):
    h=ev('nextHint(board,hintSolution)')
    if not h:break
    for i in [h['from']]+([h['to']] if 'to' in h else []):
     ev('i=>boardEl.children[i].click()',i)
   assert ev('trace(board).win')
   p.wait_for_timeout(330)
   p.tap('#fire');p.wait_for_function('finished')
  print(engine,b.version,flush=True)
  snap('home',1300)
  p.tap('#menuSettings');snap('settings');p.tap('#closeSettings')
  p.tap('#learn');snap('first',1100)
  p.locator('#board button').nth(5).tap();p.tap('#fire');p.wait_for_function('finished')
  snap('success')
  ev('()=>{menu();lessonDone=true;highest=148;playerSeed=123;save();saveLesson();translate()}')
  p.tap('#select');snap('levels');ev('menu()')
  for i in ([3,10,20,25,48,100,147] if engine=='chromium' else [10,48,100]):
   level(i)
   if i==10:p.wait_for_function('vortexReady()')
   if i==20:p.locator('#board button').nth(16).tap()
   snap(str(i),950)
   if i==48:
    solve();snap('network',860)
   if i==100:
    p.tap('#centerView');snap('zoom')
    ev('centerCamera()')
    solve();snap('challenge',1200)
    assert ev('cam.z===fitScale()&&!canPan')
   if i==147:p.tap('#home');snap('pause')
  print(engine,'errors',errors,flush=True)
  assert not errors
  b.close()
server.shutdown()
