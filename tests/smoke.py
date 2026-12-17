"""Serve the repository at 127.0.0.1:4212, then run with Playwright for Python."""
import os,sys
from playwright.sync_api import sync_playwright
def check(engine):
 with sync_playwright() as pw:
  kw=dict(executable_path=os.environ.get('CHROMIUM','/usr/bin/chromium'),args=['--no-sandbox']) if engine=='chromium' else {}
  b=getattr(pw,engine).launch(**kw)
  c=b.new_context(viewport={'width':390,'height':844},device_scale_factor=2,is_mobile=True,has_touch=True,locale='it-IT')
  p=c.new_page(); errors=[]
  p.on('pageerror',lambda e: errors.append(str(e)))
  p.set_default_timeout(10000)
  ev=p.evaluate; wait=p.wait_for_function;tap=lambda id:p.tap('#'+id)
  def piece(i):
   p.locator('#board button').nth(i).tap()
  def log(*a):print(engine,*a,flush=True)
  url='http://127.0.0.1:4212/'
  p.goto(url)
  assert ev('!lessonDone && $("continue").disabled')
  tap('menuSettings')
  for lang in ['de','es','fr','pt','en','it']:p.select_option('#lang',lang);assert ev('lang')==lang
  ev("""()=>{for(const id of ['volume','musicVolume']){$(id).value=id==='volume'?39:31;$(id).dispatchEvent(new Event('input'))}}""")
  tap('closeSettings');tap('learn')
  wait("Object.keys(wetBuffers).length===5 && audio.state==='running'")
  assert ev("!canPan && hintMove.from===5")
  piece(5);assert ev('trace(board).win && actions.length===1')
  tap('undo');assert ev('!trace(board).win')
  piece(5);p.reload();tap('learn')
  assert ev("actions.length===1 && trace(board).win && volume===39 && localStorage.synoraMusicVolume==='31'")
  log('touch, undo, reload, volumes, six languages, AudioContext & five samples OK')
  tap('fire');tap('home');p.wait_for_timeout(1450)
  assert ev('isPaused() && busy && !finished')
  tap('options');tap('closeSettings');tap('resume');wait('finished')
  assert ev('!$("result").hidden && !canPan')
  tap('advance')
  for k in range(2,8):
   assert ev('lessonStep')==k
   for n in range(70):
    h=ev('nextHint(board,hintSolution)')
    if not h:break
    piece(h['from'])
   assert ev('trace(board).win')
   tap('fire');wait('finished');tap('advance')
  assert ev('lessonDone && !$("continue").disabled')
  log('pause, settings, victory, all 7 tutorials by touch OK')
  tap('continue')
  for n in range(30):
   h=ev('nextHint(board,hintSolution)')
   if not h:break
   piece(h['from'])
  tap('fire'); wait('finished');tap('advance')
  assert ev('level===2 && highest===2 && best[1]>=1')
  p.reload();tap('continue');assert ev('level===2')
  ev('()=>{level=20;highest=20;start()}')
  piece(16);piece(11);assert ev('trace(board).win')
  tap('undo');assert ev('!trace(board).win && board[16].mobile')
  tap('fire');wait('!busy')
  assert ev('hintFailures===1')
  log('progression, record, mobile move, failure OK')
  ev('()=>{level=100;highest=100;playerSeed=123;start()}')
  assert ev('canPan && !$("centerView").hidden')
  tap('centerView');assert ev('cam.z>fitScale()')
  x=ev('cam.x')
  if engine=='chromium':
   session=c.new_cdp_session(p)
   for typ,pts in [('touchStart',[(135,350)]),('touchMove',[(210,350)]),('touchEnd',[])]:
    session.send('Input.dispatchTouchEvent',dict(type=typ,touchPoints=[dict(x=x,y=y) for x,y in pts]))
   assert ev('cam.x')>x and ev('actions.length')==0
  tap('centerView');assert ev('cam.z===fitScale()')
  ev('()=>{highest=201;menu()}');tap('select')
  assert ev('$("levels").lastChild.textContent==="200" && page===3 && $("levels").children.length===50')
  tap('back')
  log('dense camera, level cap OK')
  for w,h in [(320,568),(375,667),(430,932),(768,1024),(844,390)]:
   p.set_viewport_size(dict(width=w,height=h));p.wait_for_timeout(130)
   ev('()=>{level=20;start();sizeField()}')
   assert ev("""()=>{const r=$('fire').getBoundingClientRect();const b=fieldBounds();return r.bottom<=innerHeight+1&&r.top>0&&cam.y+cam.z*b.bottom<=viewport.clientHeight+1&&cam.x+cam.z*b.right<=viewport.clientWidth+1}""")
   ev('menu()')
  log('5 viewport bounds OK')
  if ev("'serviceWorker' in navigator"):
   ev("navigator.serviceWorker.ready.then(()=>true)")
   c.set_offline(True);p.reload();tap('learn');wait('!!art.arrow.naturalWidth');assert ev('board.length>0')
   c.set_offline(False);log('offline reload OK')
  else:log('offline SW unavailable')
  ev("()=>{localStorage.chainProgression=JSON.stringify({highest:127,legacyThrough:42,playerSeed:1234,curriculum:true,volume:0,lang:'fr'})}")
  p.reload();assert ev("highest===127 && !guided && playerSeed===1234 && volume===0 && lang==='fr' && legacyThrough===42")
  ev("localStorage.chainProgression='{'");p.reload();assert ev('highest===1')
  log('old and malformed saves, JS errors',errors)
  assert not errors
  b.close()
if __name__=='__main__':check(sys.argv[1] if len(sys.argv)>1 else 'chromium')
