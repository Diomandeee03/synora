"""CPU time to submit the same canvas sequence, not display FPS or GPU time."""
import os,sys,statistics
from pathlib import Path
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from threading import Thread
from functools import partial
from playwright.sync_api import sync_playwright
class Handler(SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM','/usr/bin/chromium'),args=['--no-sandbox'])
 for root in sys.argv[1:] or ['.']:
  server=ThreadingHTTPServer(('127.0.0.1',0),partial(Handler,directory=root))
  Thread(target=server.serve_forever,daemon=True).start()
  p=b.new_page(viewport={'width':390,'height':844},device_scale_factor=2,is_mobile=True,has_touch=True,locale='it-IT')
  p.goto('http://127.0.0.1:'+str(server.server_port)+'/')
  p.wait_for_function('Object.values(art).every(im=>im.complete && im.naturalWidth)')
  a=p.evaluate("""async()=>{
    lessonDone=true;highest=148;playerSeed=123;level=100;start();window.synoraNotice?.close()
    board=structuredClone(hintSolution);boardEl.replaceChildren();layout=null;render()
    await new Promise(r=>setTimeout(r,600))
    $('fire').click();bioRun.start-=bioRun.z.seen.length*240-300
    let t=performance.now(),a=[]
    for(let i=0;i<110;i++){
      cancelAnimationFrame(bioRAF)
      const before=performance.now();bioFrame(t+i*1.5)
      if(i>=10)a.push(performance.now()-before)
    }
    cancelAnimationFrame(bioRAF)
    return [bioCanvas.width,board.filter(Boolean).length,a]
  }""")
  x=a[2]
  print(root,b.version,'canvas',a[0],'cells',a[1],'n',len(x),'median ms',round(statistics.median(x),2),'p95 ms',round(sorted(x)[94],2),flush=True)
  p.close();server.shutdown();server.server_close()
 b.close()
