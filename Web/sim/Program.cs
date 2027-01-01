using System;using System.Collections.Generic;using System.Linq;using System.Reflection;using System.Text;using System.Text.Json;using Krypta;using UnityEngine;using UnityEngine.UI;using R=System.Random;
public static class Program{
public static HashSet<string> Warn=new();static Game g;static R rnd=new R(5);
static void Frame(float dt){Time.unscaledDeltaTime=dt;Time.unscaledTime+=dt;foreach(var m in Sim.Scripts.ToArray())if(!m.dead&&m.gameObject.activeInHierarchy)GameObject.Call(m,"Update");Sim.Flush();}
static void Boot(int seed){UnityEngine.Random.InitState(seed);Sim.All.Clear();Sim.Scripts.Clear();Sim.Doomed.Clear();typeof(Game).GetMethod("Boot",BindingFlags.Static|BindingFlags.NonPublic).Invoke(null,null);g=Game.I;}
static float react,sidestep;static Vector3 door;static float think;static int strafe=1;static float stuck;static Vector3 lastP;
static void Bot(float dt,float skill){
 var p=g.Player;if(g.State==State.Choice){InputHub.Stick=Vector2.zero;think-=dt;if(think<=0){think=.5f;g.Ui.Pick?.Invoke(rnd.Next(3));if(g.State==State.Choice)g.Resume();}return;}
 if(g.State!=State.Playing)return;InputHub.AttackHeld=false;Vector3 mv=Vector3.zero;react-=dt;
 if(p.Hp<p.MaxHp*.35f&&g.Run.potions>0)InputHub.PressPotion();
 var e=g.Nearest(p.Pos,60);bool danger=false;Vector3 away=Vector3.zero;
 foreach(var o in g.Hazards.Omens)if(!o.friendly&&g.Hazards.Inside(o,p.Pos,p.Radius+.3f)&&o.t>.22f){danger=true;away=o.line?new Vector3(o.dir.z,0,-o.dir.x)*(Vector3.Dot(p.Pos-o.pos,new Vector3(o.dir.z,0,-o.dir.x))>=0?1:-1):Actor.Flat(p.Pos-o.pos).normalized;if(away==Vector3.zero)away=Vector3.right;}
 foreach(var s in g.Hazards.Shots)if(!s.friendly){var d=Actor.Flat(p.Pos-s.pos);if(d.magnitude<2.6f&&Vector3.Dot(d.normalized,s.vel.normalized)>.86f){danger=true;away=new Vector3(s.vel.z,0,-s.vel.x).normalized;}}
 foreach(var s in g.Hazards.Grounds)if(!s.friendly&&Actor.Flat(p.Pos-s.pos).magnitude<s.radius+.3f){mv=Actor.Flat(p.Pos-s.pos).normalized;if(mv==Vector3.zero)mv=Vector3.right;}
 if(danger&&react<=0){react=.25f;if(rnd.NextDouble()<skill){sidestep=.3f;door=away;if(p.Dashes>0&&rnd.NextDouble()<.7)InputHub.PressDash();}}
 if(sidestep>0){sidestep-=dt;mv=door;}
 else if(e!=null){var to=p.To(e);float want=p.Weapon.ranged?5.5f:1.5f+e.Radius*.6f;if(to.magnitude>want+.5f)mv=g.Room.PathDir2(p.Pos,e.Pos);else if(p.Weapon.ranged&&to.magnitude<3.5f)mv=-to.normalized;InputHub.AttackHeld=to.magnitude<(p.Weapon.ranged?9:3.4f);if(to.magnitude<3.5f&&rnd.NextDouble()<dt*2.5){InputHub.PressSkill();}if(to.magnitude<4&&rnd.NextDouble()<dt*2)InputHub.PressSpell();if(p.Rage>=100&&to.magnitude<4)InputHub.PressUlt();}
 else if(g.Cleared){Prop pr=null;float bd=1e9f;foreach(var x in g.Room.Props)if(!x.used&&(x.price==0||x.price<=g.Run.gold)&&x.label!="skip"){float d=Actor.Flat(x.pos-p.Pos).magnitude;if(d<bd){bd=d;pr=x;}}
  if(pr!=null){if(bd>1.2f)mv=g.Room.PathDir2(p.Pos,pr.pos);else{InputHub.PressUse();stuck+=dt;if(stuck>6){pr.label="skip";stuck=0;}}}
  else{Door dd=null;foreach(var d in g.Room.Doors)if(d.open){int h=(g.Run.seed+g.Run.Depth*31)&0x7fff;dd=g.Room.Doors[h%g.Room.Doors.Count];}if(dd!=null)mv=g.Room.PathDir2(p.Pos,dd.pos);}}
 InputHub.Stick=new Vector2(Vector3.Dot(mv,CameraRig.Right),Vector3.Dot(mv,CameraRig.Up));}
static Vector3 PathDir2(this Room r,Vector3 a,Vector3 b){r.Flood(b);var d=r.PathDir(a,b,.36f);r.Flood(g.Player.Pos);return d;}
static void Fresh(int lvl,int weapon){Save.Meta=new MetaData();Save.Meta.tutorialDone=true;Save.Meta.weapons[weapon]=true;Save.Meta.weapon=weapon;for(int i=0;i<MetaShop.All.Length;i++)Save.Meta.upgrades[i]=Math.Min(MetaShop.All[i].max,lvl);Save.Run=new RunData();Save.WriteMeta();Save.WriteRun();}
public static void Main(string[] a){
 System.IO.Directory.CreateDirectory("/tmp/krypta");
 if(a[0]=="shots"){Shots();return;}
 if(a[0]=="fuzz"){Fuzz(int.Parse(a[1]));return;}
 int n=int.Parse(a[1]);float skill=float.Parse(a[2]);int lvl=int.Parse(a[3]);
 for(int w=0;w<4;w++){var depth=new List<int>();var times=new List<float>();int wins=0;var ends=new Dictionary<string,int>();var dmg=new float[21];var tm=new float[21];var cnt=new int[21];int souls=0;
 for(int i=0;i<n;i++){Fresh(lvl,w);Boot(i*17+w);g.NewRun();float t=0,idle=0;int last=-1;float hp0=0,t0=0;
  try{while(t<5400){Bot(1/30f,skill);Frame(1/30f);t+=1/30f;
   if(g.State==State.Playing&&g.Run.Depth!=last){if(last>=0&&last<21){dmg[last]+=g.Run.damageTaken-hp0;tm[last]+=t-t0;cnt[last]++;}last=g.Run.Depth;hp0=g.Run.damageTaken;t0=t;idle=0;}
   idle+=1/30f;if(idle>400){Console.WriteLine($"UTKNAL w{w} i{i} gleb {last} pokoj {(RoomKind)g.Run.room.kind} cleared {g.Cleared} wrog {string.Join(",",g.Enemies.Select(x=>x.Def.id+x.Hp+x.Pos+x.Alive))} gracz {g.Player.Pos} props {string.Join(",",g.Room.Props.Select(x=>x.label+x.used+x.pos))} stan {g.State}");break;}
   if(g.State==State.Ended&&g.Ui.PanelOpen)break;}}
  catch(Exception ex){Console.WriteLine($"WYJATEK w{w} i{i} d{last}: {(ex.InnerException??ex)}");return;}
  bool win=Save.Meta.wins>0;if(win)wins++;depth.Add(g.Run.Depth);times.Add(g.Run.time);souls+=g.Run.soulsEarned;if(!win){var k=((RoomKind)g.Run.room.kind).ToString()+g.Run.Depth;ends[k]=ends.GetValueOrDefault(k)+1;}}
 Console.WriteLine($"{Weapons.All[w].id,-8} wygrane {wins}/{n} sr.glebokosc {depth.Average():0.0} czas {times.Average()/60:0.0} min dusze {souls/n} konce: {string.Join(" ",ends.OrderByDescending(x=>x.Value).Take(6).Select(x=>x.Key+"x"+x.Value))}");
 if(a.Length>4)Console.WriteLine("  obr/pokoj "+string.Join(" ",Enumerable.Range(0,21).Select(d=>cnt[d]==0?"-":(dmg[d]/cnt[d]).ToString("0")))+"\n  sek "+string.Join(" ",Enumerable.Range(0,21).Select(d=>cnt[d]==0?"-":(tm[d]/cnt[d]).ToString("0"))));}
 Console.WriteLine("Ostrzezenia: "+string.Join("; ",Warn));Console.WriteLine("Dzwieki: "+string.Join(" ",AudioSource.Log.Select(x=>x.Key+x.Value)));}
// ---- zrzuty ----
static Dictionary<int,object> meshes=new();
static void Dump(string file){meshes.Clear();var inst=new List<object>();foreach(var o in Sim.All){if(o.dead||!o.activeInHierarchy)continue;var r=o.GetComponent<MeshRenderer>();if(r is null)continue;var m=o.GetComponent<MeshFilter>().sharedMesh;if(m.v.Count==0)continue;
  if(!meshes.ContainsKey(m.id))meshes[m.id]=new{v=m.v.SelectMany(q=>new[]{q.x,q.y,q.z}),n=m.n.SelectMany(q=>new[]{q.x,q.y,q.z}),c=m.uv.Select(q=>(int)(q.y*8)*8+(int)(q.x*8)),t=m.tris};
  var tr=o.transform;var p=tr.position;var x=tr.TransformPoint(Vector3.right)-p;var y=tr.TransformPoint(Vector3.up)-p;var z=tr.TransformPoint(Vector3.forward)-p;
  inst.Add(new{m=m.id,x=new[]{x.x,x.y,x.z,y.x,y.y,y.z,z.x,z.y,z.z,p.x,p.y,p.z},k=r.mats.Select(q=>q.kind),c=r.mats.Select(q=>new[]{q.color.r,q.color.g,q.color.b}),tint=r.hasTint?new[]{r.tint.r,r.tint.g,r.tint.b,r.tint.a}:null,s=r.shadowCastingMode==UnityEngine.Rendering.ShadowCastingMode.On});}
 float[] C(Color c)=>new[]{c.r,c.g,c.b,c.a};var ui=new List<object>();var root=Sim.All.First(o=>o.name=="Interfejs"&&!o.dead).transform;
 void Walk(Transform t,float al){if(!t.gameObject.activeSelf)return;var cg=t.gameObject.GetComponent<CanvasGroup>();if(!(cg is null))al*=cg.alpha;if(al<.01f)return;var rt=(RectTransform)t;var rc=rt.World(out float sc);
  if(t.gameObject.GetComponent<Image>()is Image i&&i.color.a>0)ui.Add(new{k="i",x=rc.x,y=rc.y,w=rc.width,h=rc.height,s=i.sprite?.name,c=C(i.color),a=al,ty=i.type.ToString(),f=i.fillAmount,fm=i.fillMethod.ToString(),pa=i.preserveAspect,sc});
  if(t.gameObject.GetComponent<Text>()is Text x&&x.text!="")ui.Add(new{k="t",x=rc.x,y=rc.y,w=rc.width,h=rc.height,t=x.text,c=C(x.color),a=al,fs=x.fontSize*sc,fn=x.font.name,al=x.alignment.ToString()});
  foreach(var q in t.kids)Walk(q,al);}
 Walk(root,1);var cm=g.Cam;var ct=cm.Cam.transform;object L(Light l)=>new{p=new[]{l.transform.position.x,l.transform.position.y,l.transform.position.z},d=new[]{l.transform.forward.x,l.transform.forward.y,l.transform.forward.z},c=C(l.color),i=l.intensity,r=l.range};
 System.IO.File.WriteAllText("/tmp/shots/"+file+".json",JsonSerializer.Serialize(new{pal=P.Colors.Select(C),meshes,inst,ui,w=Screen.width,h=Screen.height,cw=Screen.CW,ch=Screen.CH,cam=new{p=new[]{ct.position.x,ct.position.y,ct.position.z},f=new[]{ct.forward.x,ct.forward.y,ct.forward.z},u=new[]{ct.up.x,ct.up.y,ct.up.z},fov=cm.Cam.fieldOfView},sun=L(cm.Sun),torch=L(cm.Torch),burst=L(cm.Burst),sky=C(RenderSettings.ambientSkyColor),mid=C(RenderSettings.ambientEquatorColor),low=C(RenderSettings.ambientGroundColor),fog=C(RenderSettings.fogColor)}));Console.WriteLine(file+" inst "+inst.Count+" ui "+ui.Count);}
static void Run(float s,float skill=1,bool god=true){for(float t=0;t<s;t+=1/60f){if(god&&g.Player!=null&&g.State==State.Playing)g.Player.Hp=Math.Max(g.Player.Hp,g.Player.MaxHp*.6f);Bot(1/60f,skill);Frame(1/60f);}}
static void Goto(int act,int step,RoomKind k,Reward rw=Reward.Boon,int school=0){g.Run.act=act;g.Run.step=step;g.Run.room=new DoorData{kind=(int)k,reward=(int)rw,school=school};g.Resume();typeof(Game).GetMethod("EnterRoom",BindingFlags.Instance|BindingFlags.NonPublic).Invoke(g,null);}
static void UiCall(string n,params object[] a)=>typeof(Ui).GetMethod(n,BindingFlags.Instance|BindingFlags.NonPublic|BindingFlags.Public).Invoke(g.Ui,a);
static void Fuzz(int secs){Fresh(1,0);Save.Meta.souls=3000;Save.Meta.maxCurse=3;Save.WriteMeta();Boot(9);int clicks=0,boots=0,runs=0;var seen=new Dictionary<string,int>();bool god=false;
 for(int i=0;i<secs*30;i++){if(i%9000==0)god=!god;if(god&&g.State==State.Playing)g.Player.Hp=g.Player.MaxHp;
  if(g.State==State.Playing&&rnd.Next(900)!=0)Bot(1/30f,.7f);else if(rnd.Next(5)==0){var bs=Sim.Scripts.OfType<Button>().Where(b=>!b.dead&&b.interactable&&b.gameObject.activeInHierarchy).ToList();if(bs.Count>0){var b=bs[rnd.Next(bs.Count)];clicks++;var t=b.transform.kids.Select(k=>k.gameObject.GetComponent<Text>()).FirstOrDefault(x=>!(x is null))?.text??"(ikona)";seen[t]=seen.GetValueOrDefault(t)+1;b.onClick.Invoke();}}
  if(rnd.Next(2500)==0){typeof(Game).GetMethod("Back",BindingFlags.Instance|BindingFlags.NonPublic).Invoke(g,null);}
  if(rnd.Next(6000)==0&&g.State==State.Playing){int gold=g.Run.gold,b=g.Run.boons.Count,d=g.Run.Depth;Save.WriteRun();Save.WriteMeta();Boot(i);boots++;if(!Save.Run.active||Save.Run.gold!=gold||Save.Run.boons.Count!=b||Save.Run.Depth!=d)throw new Exception("zapis niezgodny");g.ContinueRun();}
  Frame(1/30f);if(g.Player!=null&&float.IsNaN(g.Player.Pos.x))throw new Exception("NaN");}
 Console.WriteLine($"klikniec {clicks} restartow {boots} wypraw {Save.Meta.runs} zwyciestw {Save.Meta.wins} dusze {Save.Meta.souls} obiektow {Sim.All.Count} klatwa {Save.Meta.maxCurse}\n"+string.Join(" | ",seen.OrderByDescending(x=>x.Value).Take(60).Select(x=>x.Key+" "+x.Value))+"\n"+string.Join(";",Warn));}
static void Zoo(){string[][] k={new[]{"hero_sword","hero_axe","hero_daggers","hero_staff","skeleton","archer","ghoul"},new[]{"cultist","bomber","brute","ghost","shaman","hound"},new[]{"king","mother","lord"}};Fresh(0,0);Boot(3);g.NewRun();Run(.5f);for(int z=0;z<3;z++){Goto(z,1,RoomKind.Rest);var w=g.Room.Root;for(int i=0;i<k[z].Length;i++){float sc=z==2?1.9f:k[z][i]=="brute"?1.45f:1;var r=new Rig(w,k[z][i],sc);float off=(i-(k[z].Length-1)/2f)*(z==2?2.6f:1.55f);var at=CameraRig.Right*off;var f=Quaternion.Euler(0,-20,0)*-CameraRig.Up;for(int q=0;q<20;q++){r.Speed=.0f;if(i%2==0){r.Pose=Pose.Swing;r.PoseHit=.5f;r.PoseT=.45f;}r.Tick(1/60f,at,f);}}
 g.Player.Pos=new Vector3(30,0,30);g.Player.Rig.Root.gameObject.SetActive(false);var ct=g.Cam.Cam.transform;ct.rotation=Quaternion.Euler(22,45,0);ct.position=Vector3.up*(z==2?1.6f:.9f)-ct.rotation*Vector3.forward*(z==2?10:8.6f);g.Cam.Torch.transform.position=ct.position*.4f+Vector3.up*2;typeof(Ui).GetField("hud",BindingFlags.Instance|BindingFlags.NonPublic).GetValue(g.Ui).GetType();Dump("zoo"+z);}}
static void Shots(){Zoo();System.IO.Directory.CreateDirectory("/tmp/shots");Fresh(1,0);Save.Meta.souls=137;Save.Meta.maxCurse=2;Save.WriteMeta();Boot(3);for(int i=0;i<60;i++)Frame(1/60f);Dump("01_tytul");
 UiCall("ShowWeapons");for(int i=0;i<30;i++)Frame(1/60f);Dump("02_bronie");UiCall("ShowMeta");for(int i=0;i<30;i++)Frame(1/60f);Dump("03_oltarz");
 g.NewRun();Run(1);g.Run.spell=1;g.Player.Refresh();Run(4.3f,0);Dump("04_walka");Run(1.1f,0);Dump("05_walka2");
 Goto(0,3,RoomKind.Elite);Run(12f);g.OfferBoons(School.Fire,Rarity.Common,new Prop());for(int i=0;i<30;i++)Frame(1/60f);Dump("06_dary");g.Resume();
 foreach(var o in Boons.Roll(new R(4),g.Run,School.Count,.1f,14))Boons.Take(g.Run,o);g.Player.Refresh();for(int i=0;i<3;i++){Gear q;do q=Loot.Roll(new R(rnd.Next()),8,.3f,1);while(q.slot!=i);g.Run.gear.Add(q);}g.Run.gold=310;g.Player.Refresh();
 Goto(0,6,RoomKind.Boss);Run(5.2f);Dump("07_boss1");Goto(1,2,RoomKind.Combat,Reward.Gear);Run(4f);Dump("08_akt2");Goto(1,3,RoomKind.Shop);for(int i=0;i<90;i++)Frame(1/60f);Dump("09_sklep");
 Goto(1,6,RoomKind.Boss);Run(7f);Dump("10_boss2");Goto(2,3,RoomKind.Combat);Run(4.5f);Dump("11_akt3");Goto(2,6,RoomKind.Boss);Run(6.4f);Dump("12_boss3");
 g.Pause();for(int i=0;i<30;i++)Frame(1/60f);Dump("13_pauza");g.Resume();Goto(1,3,RoomKind.Treasure);var gear=Loot.Roll(new R(2),9,.2f,3);UiCall("ShowGear",gear,new Prop());for(int i=0;i<30;i++)Frame(1/60f);Dump("14_lup");g.Resume();UiCall("ShowSettings",(Action)(()=>{}));for(int i=0;i<30;i++)Frame(1/60f);Dump("15_ustawienia");
 Goto(0,2,RoomKind.Combat,Reward.Gold);g.Player.Hp=1;typeof(Game).GetMethod("ClearedRoom",BindingFlags.Instance|BindingFlags.NonPublic).Invoke(g,null);for(int i=0;i<100;i++)Frame(1/60f);Dump("16_drzwi");
}}
