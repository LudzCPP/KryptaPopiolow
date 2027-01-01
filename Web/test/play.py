from serve import *
BOT='''(secs,god)=>{const {game:g,K,E}=krypta,U=E.U,I=K.K_InputHub,C=K.K_CameraRig,V=U.Vector3;window.kryptaStop=true;let stats={depth:0,kinds:{},t:0,wins:0,runs:0,maxUpd:0,ended:0};const flat=(a,b)=>new V(a.x-b.x,0,a.z-b.z);let think=0,skip=new Set(),stuck=0;
const root=g.gameObject.transform.kids.find(t=>t.gameObject.name==='Interfejs');
const go=(b)=>{g.Room.Flood(b);const d=g.Room.PathDir(g.Player.Pos,b,.36);g.Room.Flood(g.Player.Pos);return d};const t0=performance.now();
for(let f=0;f<secs*30;f++){const p=g.Player;I.AttackHeld=false;let mv=new V();
 if(g.State===0||g.State===4){if(g.State===4&&!g.Ui.PanelOpen){}else{if(g.State===4){stats.ended++;if(K.K_Save.Meta.wins>stats.wins)stats.wins=K.K_Save.Meta.wins}if(!g.transition){K.K_Save.Meta.weapon=stats.runs%4;K.K_Save.Meta.weapons.fill(true);g.NewRun();stats.runs++}}}
 else if(g.State===2){think-=1/30;if(think<=0){think=.4;g.Ui.Pick&&g.Ui.Pick(Math.floor(Math.random()*3));if(g.State===2)g.Resume()}}
 else if(g.State===1){if(god)p.Hp=Math.max(p.Hp,p.MaxHp*.7);const k=g.Run.act*7+g.Run.step;stats.depth=Math.max(stats.depth,k);stats.kinds[g.Run.room.kind]=1;const e=g.Nearest(p.Pos,60,null);
  if(e){const d=flat(e.Pos,p.Pos),m=d.magnitude;if(m>(p.Weapon.ranged?5:1.7))mv=go(e.Pos);I.AttackHeld=m<(p.Weapon.ranged?9:3.4);const r=Math.random;if(r()<.1)I.PressSkill();if(r()<.08)I.PressSpell();if(r()<.03)I.PressDash();if(p.Rage>=100)I.PressUlt()}
  else if(g.Cleared){const q=g.Room.Props.filter(x=>!x.used&&!skip.has(x)&&(x.price===0||x.price<=g.Run.gold)).sort((a,b)=>flat(a.pos,p.Pos).magnitude-flat(b.pos,p.Pos).magnitude)[0];if(q){if(flat(q.pos,p.Pos).magnitude>1.2)mv=go(q.pos);else{I.PressUse();if(++stuck>200){skip.add(q);stuck=0}}}else{const d=g.Room.Doors.filter(x=>x.open);if(d.length)mv=go(d[(g.Run.seed+k)%d.length].pos)}}}
 I.Stick=new U.Vector2(V.Dot(mv,C.Right),V.Dot(mv,C.Up));U.Time.unscaledDeltaTime=1/30;U.Time.unscaledTime+=1/30;const a=performance.now();E.update();if(f%40===0){E.render(g,844,390);E.drawUi(root)}else{const b=performance.now()-a;stats.maxUpd=Math.max(stats.maxUpd,b)}
 if(Number.isNaN(p&&p.Pos.x))throw new Error('NaN')}
stats.msPerFrame=(performance.now()-t0)/(secs*30);window.kryptaStop=false;return stats}'''
with sync_playwright() as p:
    g=page(p,844,390);g.set_default_timeout(0)
    for i in range(3):print(g.evaluate('(a)=>('+BOT+')(a,true)',900));print(g.errs[:4]);g.errs.clear()
    g.wait_for_timeout(300);d=g.evaluate("[krypta.game.Run.act,krypta.game.Run.step,krypta.game.Run.boons.length,krypta.game.Run.gold,krypta.game.State]");g.screenshot(path='/tmp/w3.png');g.reload();g.wait_for_function('window.krypta');g.wait_for_timeout(1500);print('przed',d,'po',g.evaluate("[krypta.K.K_Save.Run.active,krypta.K.K_Save.Run.act,krypta.K.K_Save.Run.step,krypta.K.K_Save.Run.boons.length,krypta.K.K_Save.Meta.wins]"));g.screenshot(path='/tmp/w4.png')
    print(g.evaluate("krypta.K.K_Save.Run.active&&(krypta.game.ContinueRun(),1)"));g.wait_for_timeout(5000);print(g.errs[:3],g.evaluate("[krypta.game.State,krypta.game.Player.Hp]"));g.screenshot(path='/tmp/w5.png')
    # telefon pionowo, dotyk
    g=page(p,390,760,has_touch=True,is_mobile=True,device_scale_factor=2);g.wait_for_timeout(1000);c=g.context.new_cdp_session(g)
    def T(kind,*pts):c.send('Input.dispatchTouchEvent',{'type':kind,'touchPoints':[{'x':x,'y':y,'id':i} for i,x,y in pts]})
    S=lambda x,y:(390-y,x)  # punkt sceny (od góry) -> ekran
    def tap(x,y):a=S(x,y);T('touchStart',(1,*a));g.wait_for_timeout(60);T('touchEnd');g.wait_for_timeout(600)
    k=760/1920;H=1080*k # wysokosc sceny 390 wymusza k
    k=min(760/1920,390/1080);tap(110*k+100*k,390/2-(90)*k);g.screenshot(path='/tmp/w6.png');print('ekran broni',g.evaluate("[krypta.game.State,krypta.game.Ui.PanelOpen]"))
    # Wyrusz
    W=760;sc=W/k;cw=sc;x=(cw/2+250)*k;y=390-(30+54)*k;tap(x,y);g.wait_for_timeout(1500);print('po Wyrusz',g.evaluate("krypta.game.State"))
    a=g.evaluate("krypta.game.Player.Pos.$c()");j=S(100,290);T('touchStart',(1,*j));g.wait_for_timeout(80);j2=S(150,250);T('touchMove',(1,*j2));g.wait_for_timeout(400);at=S(W-190*k,390-190*k);T('touchStart',(1,*j2),(2,*at));g.wait_for_timeout(500);print('kij',g.evaluate("[krypta.K.K_InputHub.Stick.x,krypta.K.K_InputHub.Stick.y,krypta.K.K_InputHub.AttackHeld]"));g.screenshot(path='/tmp/w7.png');T('touchEnd');g.wait_for_timeout(200);print('ruch',a,g.evaluate("[krypta.game.Player.Pos,krypta.K.K_InputHub.Stick,krypta.K.K_InputHub.AttackHeld]"));print(g.errs[:4])
