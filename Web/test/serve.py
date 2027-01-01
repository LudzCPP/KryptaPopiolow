import sys,threading,http.server,functools,json
import os
W=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));P=os.path.dirname(W)
from playwright.sync_api import sync_playwright
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
http.server.ThreadingHTTPServer.allow_reuse_address=True
S=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory=W+'/site'));threading.Thread(target=S.serve_forever,daemon=True).start()
def route(r):
    u=r.request.url
    if 'jsdelivr' in u:return r.fulfill(path=W+'/node_modules/three/build/'+u.split('/')[-1],content_type='text/javascript')
    if 'googleapis' in u:return r.fulfill(body='@font-face{font-family:Cinzel;font-weight:700;src:url(https://fonts.gstatic.com/c.ttf)}@font-face{font-family:"Alegreya Sans";font-weight:700;src:url(https://fonts.gstatic.com/a.ttf)}',content_type='text/css')
    if u.endswith('c.ttf'):return r.fulfill(path=P+'/Assets/Resources/Fonts/Cinzel-Bold.ttf',headers={'access-control-allow-origin':'*'})
    if u.endswith('a.ttf'):return r.fulfill(path=P+'/Assets/Resources/Fonts/AlegreyaSans-Bold.ttf',headers={'access-control-allow-origin':'*'})
    return r.continue_()
def page(p,w,h,**k):
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);c=b.new_context(viewport={'width':w,'height':h},**k);g=c.new_page();g.route('**/*',route);g.errs=[]
    g.on('console',lambda m:g.errs.append(m.text) if m.type in('error','warning') and 'GPU stall' not in m.text else 0);g.on('pageerror',lambda e:g.errs.append(str(e)));g.goto(f'http://127.0.0.1:{S.server_port}/index.html');g.wait_for_function("window.krypta||document.getElementById('msg').textContent.startsWith('Nie')",timeout=60000);return g
