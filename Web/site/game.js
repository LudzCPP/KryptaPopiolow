// Wygenerowano ze skryptów C# gry Krypta Popiołów. Zmiany wprowadza się w C#.
export function load(U,$b,$eq,$as,$throw){
class K_Actor{
constructor(game){this.Pos=new U.Vector3();this.Facing=U.Vector3.forward;this.Knock=new U.Vector3();this.Radius=0.4;this.Hp=0;this.MaxHp=0;this.Rig=null;this.Alive=true;this.BurnTime=0;this.BurnDps=0;this.BleedTime=0;this.BleedDps=0;this.ChillTime=0;this.FreezeTime=0;this.FreezeLock=0;this.StunTime=0;this.Chill=0;this.statusTick=0;this.g=null;{(this.g=game);}}
static Flat(v){(v.y=0);
return v.$c();}
To(o){return K_Actor.Flat(U.Vector3.op_Subtraction(o.Pos,this.Pos));}
Dist(o){return this.To(o).magnitude;}
get Girth(){return U.Mathf.Min(this.Radius,0.45);}
get Frozen(){return (this.FreezeTime>0);}
get Slow(){return ((this.Frozen||(this.StunTime>0))?0:(1-(0.1*U.Mathf.Min(this.Chill,4))));}
TurnTo(dir,degPerSec,dt){(dir.y=0);
if((dir.sqrMagnitude<0.0001)){return;}
(this.Facing=U.Vector3.RotateTowards(this.Facing,dir.normalized,((degPerSec*0.0174533)*dt),0));
(this.Facing.y=0);
this.Facing.Normalize();}
}
class K_Rig{
constructor(host,kind,scale){this.Root=null;this.body=null;this.head=null;this.armL=null;this.armR=null;this.legL=null;this.legR=null;this.weapon=null;this.tail=null;this.parts=[];this.normal=[];this.hip=0;this.restWeapon=0;this.floats=false;this.beast=false;this.kind=null;this.phase=0;this.flash=0;this.hurt=0;this.recoil=0;this.frozen=false;this.look=0;this.Pose=0;this.PoseT=0;this.PoseHit=0.4;this.Mirror=false;this.Speed=0;this.Rise=0;this.Death=(-1);this.Scale=1;this.LeanDir=new U.Vector3();this.flashOne=null;this.frozenOne=null;{(this.kind=kind);
(this.Scale=scale);
(this.Root=new U.GameObject(("Postać "+(kind??"")),[]).transform);
this.Root.SetParent(host,false);
(this.Root.localScale=U.Vector3.op_Multiply(U.Vector3.one,scale));
(this.floats=((((kind==="ghost")||(kind==="mother"))||(kind==="cultist"))||(kind==="shaman")));
(this.beast=(kind==="hound"));
(this.hip=(this.beast?0.62:(this.floats?0.72:0.7)));
(this.body=this.Node("body",this.Root,new U.Vector3(0,this.hip,0),((r)=>(...a)=>r.Body(...a))(this)));
(this.head=this.Node("head",this.body,(this.beast?new U.Vector3(0,0.12,0.62):new U.Vector3(0,((kind==="brute")?0.62:0.66),0.02)),((r)=>(...a)=>r.Head(...a))(this)));
let sh=((kind==="brute")?0.46:0.33);
if(this.beast){(this.legL=this.Node("legA",this.Root,new U.Vector3((-0.2),this.hip,0.38),((r)=>(...a)=>r.Leg(...a))(this)));
(this.legR=this.Node("legB",this.Root,new U.Vector3(0.2,this.hip,0.38),((r)=>(...a)=>r.Leg(...a))(this)));
(this.armL=this.Node("legC",this.Root,new U.Vector3((-0.2),this.hip,(-0.38)),((r)=>(...a)=>r.Leg(...a))(this)));
(this.armR=this.Node("legD",this.Root,new U.Vector3(0.2,this.hip,(-0.38)),((r)=>(...a)=>r.Leg(...a))(this)));}else {(this.armL=this.Node("armL",this.body,new U.Vector3(-(sh),0.5,0),((b)=>{this.Arm(b,false);
return;})));
(this.armR=this.Node("armR",this.body,new U.Vector3(sh,0.5,0),((b)=>{this.Arm(b,true);
return;})));
if(!(this.floats)){(this.legL=this.Node("legL",this.Root,new U.Vector3((-0.15),this.hip,0),((r)=>(...a)=>r.Leg(...a))(this)));
(this.legR=this.Node("legR",this.Root,new U.Vector3(0.15,this.hip,0),((r)=>(...a)=>r.Leg(...a))(this)));}
(this.weapon=this.Node("weapon",this.armR,new U.Vector3(0,(-0.5),0.02),((r)=>(...a)=>r.Weapon(...a))(this)));}
if($b.String_StartsWith(kind,"hero")){(this.tail=this.Node("cape",this.body,new U.Vector3(0,0.56,(-0.17)),((b)=>{b.C(26).At(0,(-0.42),(-0.05),6,0,0).Box(0,0,0,0.62,0.9,0.05,0.62).C(27).Box(0,(-0.4),0,0.64,0.1,0.06,1);
return;})));}
(this.restWeapon=((kind==="archer")?0:((((kind==="hero_staff")||(kind==="cultist"))||(kind==="shaman"))?20:(((kind==="hero_axe")||(kind==="brute"))?(-125):(-70)))));}}
get WeaponTip(){return (!$eq(this.weapon,null)?this.weapon.TransformPoint(new U.Vector3(0,(-0.9),0)):U.Vector3.op_Addition(this.Root.position,U.Vector3.up));}
Node(name,parent,pos,build){let mesh=K_Art.Mesh(((("rig."+(this.kind??""))+".")+(name??"")),build);
let r=K_Art.Part(name,parent,mesh,pos,true);
$b.List_Add(this.parts,r);
$b.List_Add(this.normal,K_Art.Mats(mesh));
return r.transform;}
Body(b){switch(this.kind){case "skeleton":case "archer":{b.C(1).Box(0,0.02,0,0.34,0.16,0.2,1).Box(0,0.22,0,0.09,0.3,0.09,1).C(2).Box(0,0.3,0.02,0.38,0.06,0.24,1).C(1).Box(0,0.4,0.02,0.44,0.07,0.26,1).Box(0,0.51,0.01,0.46,0.08,0.24,1);
if((this.kind==="skeleton")){b.C(4).Box(0.33,0.55,0,0.22,0.12,0.26,0.7).C(5).Box(0,(-0.12),0,0.36,0.2,0.22,1.1);}else {b.C(51).Box(0,0.42,(-0.02),0.5,0.36,0.27,0.75).C(5).At(0.14,0.35,(-0.2),0,0,20).Box(0,0,0,0.13,0.5,0.12,1).C(1).Box(0,0.32,0,0.08,0.14,0.08,1).Origin();}
break;}
case "king":{b.C(1).Box(0,0.02,0,0.38,0.18,0.24,1).Box(0,0.22,0,0.12,0.3,0.12,1).C(4).Box(0,0.42,0,0.62,0.36,0.38,1.12).C(7).Box(0,0.25,0,0.6,0.05,0.4,1).Box((-0.4),0.6,0,0.3,0.12,0.36,0.6).Box(0.4,0.6,0,0.3,0.12,0.36,0.6).C(31).Box(0,0.05,(-0.26),0.66,1.1,0.06,0.85).Box(0,(-0.16),0.12,0.24,0.4,0.05,1).Glow(true).C(36).Box(0,0.45,0.2,0.12,0.12,0.05,1).Glow(false);
break;}
case "ghoul":{b.At(0,0.02,0,18,0,0).C(30).Box(0,0.02,0,0.32,0.2,0.24,1).Box(0,0.3,0,0.48,0.42,0.32,0.9).C(2);
for(let i=0;(i<3);(i++)){b.Box(0,(0.14+(i*0.16)),(-0.18),0.06,0.08,0.1,1);}
b.Origin();
break;}
case "brute":{b.C(33).Box(0,0.1,0.02,0.72,0.42,0.56,1.1).Box(0,0.44,0,0.8,0.34,0.52,0.72).C(5).Box(0,0.02,0.27,0.5,0.6,0.08,0.75).Box(0,(-0.1),0,0.78,0.1,0.6,1).C(40).Box(0.08,0.04,0.32,0.18,0.16,0.02,1).C(4).Box((-0.44),0.56,0,0.32,0.16,0.4,0.6);
break;}
case "bomber":{b.C(30).Ball(0,0.26,0,0.4,8,1).Glow(true).C(34).Ball(0.18,0.36,0.25,0.13,6,1).Ball((-0.2),0.18,0.26,0.1,6,1).Ball(0.05,0.42,(-0.26),0.14,6,1).Glow(false);
break;}
case "ghost":{b.C(47).Prism(0,0.36,0,7,0.34,0.22,0.44,0).Prism(0,(-0.08),(-0.05),7,0.16,0.34,0.44,0).Prism(0,(-0.42),(-0.14),6,0.02,0.16,0.26,0).Glow(true).C(36).Ball(0,0.36,0.16,0.1,6,1).Glow(false);
break;}
case "cultist":case "shaman":{let r=((this.kind==="cultist")?31:52),d=((this.kind==="cultist")?32:5);
b.C(r).Prism(0,(-0.32),0,8,0.42,0.24,0.72,0).Prism(0,0.28,0,8,0.25,0.29,0.5,0).C(d).Prism(0,0.03,0,8,0.27,0.27,0.09,0).Box(0,(-0.3),0.3,0.16,0.6,0.08,0.8);
if((this.kind==="shaman")){b.C(1).Box(0,0.46,0.24,0.4,0.06,0.06,1).Box((-0.12),0.36,0.27,0.05,0.16,0.05,1).Box(0.12,0.36,0.27,0.05,0.16,0.05,1);}
break;}
case "mother":{b.C(27).Prism(0,(-0.3),0,9,0.62,0.26,0.8,0).C(40).Prism(0,(-0.62),0,9,0.7,0.6,0.14,0).C(29).Prism(0,0.3,0,8,0.22,0.3,0.5,0).C(27).Box(0,0.4,0,0.56,0.26,0.36,0.85).Glow(true).C(41).Ball(0,0.4,0.2,0.09,6,1).Glow(false).C(27).At((-0.4),0.5,(-0.25),0,0,40).Box(0,0.3,0,0.1,0.9,0.05,0.2).At(0.4,0.5,(-0.25),0,0,(-40)).Box(0,0.3,0,0.1,0.9,0.05,0.2).Origin();
break;}
case "lord":{b.C(28).Box(0,0.02,0,0.44,0.22,0.3,1).Box(0,0.38,0,0.64,0.5,0.42,1.12).Glow(true).C(34).Box(0,0.4,0.225,0.08,0.36,0.04,1).Box(0.13,0.44,0.22,0.18,0.05,0.04,1).Box((-0.13),0.34,0.22,0.18,0.05,0.04,1).Glow(false).C(4).Box((-0.44),0.62,0,0.34,0.2,0.42,0.5).Box(0.44,0.62,0,0.34,0.2,0.42,0.5).C(28).Box(0,0.02,(-0.27),0.7,1.2,0.07,0.8);
break;}
case "hound":{b.C(50).Box(0,0,0.05,0.42,0.4,0.95,0.85).Box(0,0.05,0.42,0.5,0.46,0.36,0.8).Glow(true).C(49).Box(0,0.21,0.05,0.08,0.08,0.8,1).Glow(false).C(50).At(0,0.12,(-0.5),(-50),0,0).Box(0,0,(-0.18),0.09,0.09,0.42,1).Origin();
break;}
default:{b.C(5).Box(0,0.02,0,0.36,0.2,0.24,1).C(4).Box(0,0.34,0,0.42,0.46,0.28,1.16).C(3).Box(0,0.42,0.13,0.3,0.26,0.06,0.85).C(7).Box(0,0.11,0,0.4,0.06,0.28,1).C(3).Box((-0.33),0.56,0,0.24,0.15,0.3,0.65).Box(0.33,0.56,0,0.24,0.15,0.3,0.65).C(26).Box(0,0.6,(-0.02),0.44,0.12,0.32,1).Box(0,(-0.18),0.1,0.2,0.34,0.05,1).Box(0,(-0.18),(-0.1),0.24,0.34,0.05,1);
break;}}}
Head(b){const Skull=(eye)=>{b.C(1).Box(0,0.2,0,0.3,0.26,0.3,0.85).Box(0,0.05,0.04,0.2,0.1,0.2,1).C(0).Box((-0.07),0.18,0.145,0.085,0.09,0.04,1).Box(0.07,0.18,0.145,0.085,0.09,0.04,1).Glow(true).C(eye).Box((-0.07),0.18,0.16,0.045,0.045,0.03,1).Box(0.07,0.18,0.16,0.045,0.045,0.03,1).Glow(false);
return;};
const Hood=(c,eye)=>{b.C(c).Prism(0,0.2,(-0.02),7,0.25,0.13,0.38,0).Box(0,0.36,(-0.1),0.2,0.14,0.24,0.3).C(0).Box(0,0.16,0.15,0.24,0.24,0.12,0.8).Glow(true).C(eye).Box((-0.055),0.18,0.215,0.055,0.03,0.02,1).Box(0.055,0.18,0.215,0.055,0.03,0.02,1).Glow(false);
return;};
switch(this.kind){case "skeleton":{Skull(34);
b.C(4).Box(0,0.32,(-0.01),0.34,0.1,0.34,0.75);
break;}
case "archer":{Skull(44);
b.C(51).Box(0,0.28,(-0.05),0.36,0.2,0.34,0.6);
break;}
case "king":{Skull(37);
b.C(7).Prism(0,0.36,0,8,0.19,0.21,0.09,0);
for(let i=0;(i<6);(i++)){let a=((i*3.141593)/3);
b.Prism((U.Mathf.Cos(a)*0.19),0.48,(U.Mathf.Sin(a)*0.19),4,0.045,0,0.18,0);}
break;}
case "ghoul":{b.C(30).Box(0,0.1,0.1,0.28,0.26,0.32,0.8).Box(0,(-0.02),0.18,0.2,0.08,0.2,1).C(1).Box(0,0.03,0.27,0.17,0.05,0.03,1).Glow(true).C(46).Box((-0.08),0.14,0.255,0.05,0.04,0.03,1).Box(0.08,0.14,0.255,0.05,0.04,0.03,1).Glow(false);
break;}
case "brute":{b.C(52).Box(0,0.12,0.06,0.32,0.32,0.32,0.8).C(0).Box(0,0.13,0.22,0.24,0.06,0.03,1).Glow(true).C(46).Box((-0.06),0.13,0.235,0.04,0.03,0.02,1).Box(0.06,0.13,0.235,0.04,0.03,0.02,1).Glow(false);
break;}
case "bomber":{b.C(30).Box(0,0.08,0.05,0.24,0.2,0.24,0.8).Glow(true).C(35).Box((-0.06),0.1,0.165,0.05,0.05,0.02,1).Box(0.06,0.1,0.165,0.05,0.05,0.02,1).Glow(false);
break;}
case "ghost":{Hood(47,37);
break;}
case "cultist":{Hood(31,43);
break;}
case "shaman":{Skull(44);
b.C(2).At((-0.16),0.32,0,0,0,35).Prism(0,0.16,0,5,0.05,0,0.4,0).At(0.16,0.32,0,0,0,(-35)).Prism(0,0.16,0,5,0.05,0,0.4,0).Origin().C(52).Box(0,0.24,(-0.1),0.38,0.3,0.24,0.7);
break;}
case "mother":{b.C(29).Box(0,0.16,0.02,0.26,0.3,0.26,0.85).C(27).Box(0,0.26,(-0.06),0.34,0.24,0.28,0.7).Box(0,(-0.05),(-0.15),0.36,0.6,0.1,0.8).Glow(true).C(41).Box((-0.06),0.16,0.15,0.06,0.03,0.02,1).Box(0.06,0.16,0.15,0.06,0.03,0.02,1).Glow(false).C(7);
for(let i=(-2);(i<=2);(i++)){b.At((i*0.09),0.38,0,0,0,(-(i)*16)).Prism(0,0.12,0,4,0.03,0,(0.3-(U.Mathf.Abs(i)*0.05)),0);}
b.Origin();
break;}
case "lord":{b.C(28).Box(0,0.16,0,0.32,0.34,0.32,0.8).C(4).Box(0,0.3,0.02,0.36,0.1,0.36,1).Glow(true).C(35).Box(0,0.17,0.15,0.22,0.045,0.04,1).C(34).Prism(0,0.5,(-0.03),6,0.12,0,0.36,0).Prism(0.1,0.42,(-0.02),5,0.07,0,0.24,0).Prism((-0.1),0.42,(-0.02),5,0.07,0,0.24,0).Glow(false).C(2).At((-0.18),0.3,0,0,0,50).Prism(0,0.2,0,5,0.06,0,0.44,0).At(0.18,0.3,0,0,0,(-50)).Prism(0,0.2,0,5,0.06,0,0.44,0).Origin();
break;}
case "hound":{b.C(50).Box(0,0.06,0.08,0.3,0.28,0.32,0.85).Box(0,0,0.32,0.2,0.16,0.26,0.85).C(2).At((-0.12),0.2,0,(-30),0,0).Prism(0,0.08,0,4,0.05,0,0.24,0).At(0.12,0.2,0,(-30),0,0).Prism(0,0.08,0,4,0.05,0,0.24,0).Origin().Glow(true).C(35).Box((-0.09),0.1,0.245,0.06,0.05,0.03,1).Box(0.09,0.1,0.245,0.06,0.05,0.03,1).C(49).Box(0,(-0.03),0.455,0.12,0.04,0.02,1).Glow(false);
break;}
default:{Hood(26,35);
break;}}}
Arm(b,right){switch(this.kind){case "skeleton":case "archer":case "king":{b.C(1).Box(0,(-0.12),0,0.08,0.26,0.08,1).C(2).Box(0,(-0.36),0,0.07,0.24,0.07,1).C(1).Box(0,(-0.5),0,0.11,0.1,0.11,1);
if(((this.kind==="archer")&&!(right))){b.C(6).At(0,(-0.52),0.02,0,0,0).Box(0,0.03,0.06,0.05,0.05,0.4,1).Box(0,(-0.03),0.36,0.05,0.05,0.28,1).Box(0,(-0.03),(-0.24),0.05,0.05,0.28,1).Origin();}
break;}
case "ghoul":{b.C(30).Box(0,(-0.16),0.02,0.13,0.34,0.13,1).Box(0,(-0.44),0.06,0.11,0.32,0.11,1).C(1);
for(let i=(-1);(i<=1);(i++)){b.Prism((i*0.045),(-0.66),0.08,4,0,0.025,0.16,0);}
break;}
case "brute":{b.C(33).Box(0,(-0.16),0,0.27,0.4,0.28,1.1).Box(0,(-0.44),0.02,0.24,0.28,0.24,1).C(5).Box(0,(-0.42),0.02,0.27,0.12,0.27,1);
break;}
case "bomber":{b.C(30).Box(0,(-0.18),0,0.09,0.4,0.09,1);
break;}
case "ghost":{b.C(47).Box(0,(-0.2),0.02,0.12,0.46,0.12,0.8).C(37).Box(0,(-0.46),0.04,0.09,0.12,0.08,1);
break;}
case "cultist":{b.C(31).Prism(0,(-0.2),0,6,0.13,0.08,0.46,0).C(29).Box(0,(-0.46),0,0.08,0.1,0.08,1);
break;}
case "shaman":{b.C(52).Prism(0,(-0.2),0,6,0.12,0.08,0.42,0).C(1).Box(0,(-0.46),0,0.09,0.12,0.09,1);
break;}
case "mother":{b.C(29).Box(0,(-0.24),0,0.09,0.52,0.09,1).C(40);
for(let i=(-1);(i<=1);(i++)){b.Prism((i*0.04),(-0.6),0.02,4,0,0.02,0.24,0);}
break;}
case "lord":{b.C(28).Box(0,(-0.18),0,0.19,0.4,0.2,1).C(4).Box(0,(-0.42),0,0.21,0.24,0.22,1).Glow(true).C(34).Box(0,(-0.3),0.09,0.12,0.04,0.04,1).Glow(false);
break;}
default:{b.C(5).Box(0,(-0.16),0,0.13,0.3,0.14,1).C(3).Box(0,(-0.36),0,0.15,0.2,0.16,0.9).C(5).Box(0,(-0.49),0,0.12,0.1,0.12,1);
if((!(right)&&(this.kind==="hero_daggers"))){K_Rig.Blade(b,0.55,0.07,43,(-0.5));}
break;}}}
Leg(b){switch(this.kind){case "skeleton":case "archer":case "king":{b.C(1).Box(0,(-0.18),0,0.09,0.34,0.09,1).C(2).Box(0,(-0.48),0,0.08,0.3,0.08,1).C(((this.kind==="archer")?1:4)).Box(0,(-0.64),0.05,0.13,0.11,0.24,1);
break;}
case "ghoul":case "bomber":{b.C(30).Box(0,(-0.2),0.04,0.15,0.36,0.16,1).Box(0,(-0.48),0,0.11,0.3,0.11,1).Box(0,(-0.65),0.06,0.14,0.09,0.26,1);
break;}
case "brute":{b.C(5).Box(0,(-0.2),0,0.27,0.4,0.3,1).C(33).Box(0,(-0.48),0,0.22,0.24,0.24,1).C(5).Box(0,(-0.63),0.04,0.26,0.13,0.36,1);
break;}
case "hound":{b.C(50).Box(0,(-0.16),0,0.14,0.36,0.18,1).Box(0,(-0.42),0.03,0.1,0.3,0.1,1).C(0).Box(0,(-0.57),0.07,0.14,0.09,0.2,1);
break;}
case "lord":{b.C(28).Box(0,(-0.2),0,0.21,0.38,0.23,1).C(4).Box(0,(-0.46),0.01,0.2,0.28,0.22,1).Box(0,(-0.63),0.06,0.22,0.13,0.34,1);
break;}
default:{b.C(28).Box(0,(-0.17),0,0.17,0.36,0.18,1).C(5).Box(0,(-0.48),0.01,0.16,0.3,0.18,1).Box(0,(-0.63),0.06,0.17,0.13,0.29,1);
break;}}}
static Blade(b,len,w,edge,y){b.C(5).Box(0,y,0,0.05,0.16,0.05,1).C(7).Box(0,(y-0.09),0,0.05,0.05,(w*2.6),1).C(3).Box(0,((y-0.12)-(len/2)),0,0.035,len,(w*1.5),1).Glow(true).C(edge).Box(0,((y-0.12)-(len/2)),0,0.045,(len*0.86),(w*0.35),1).Glow(false).C(3).At(0,((y-0.12)-len),0,180,0,0).Prism(0,0.07,0,4,w,0,0.16,0).Origin();}
Weapon(b){switch(this.kind){case "hero_axe":{b.C(6).Prism(0,(-0.35),0,6,0.035,0.035,1.3,0).C(3).Box(0,(-0.85),0.2,0.06,0.46,0.3,0.7).Box(0,(-0.85),(-0.13),0.05,0.2,0.16,1).Glow(true).C(34).Box(0,(-0.85),0.37,0.03,0.42,0.05,1).Glow(false);
break;}
case "hero_daggers":{K_Rig.Blade(b,0.55,0.07,43,0);
break;}
case "hero_staff":{b.C(6).Prism(0,(-0.05),0,6,0.035,0.035,1.6,0).C(7).Prism(0,(-0.8),0,6,0.09,0.05,0.12,0).Glow(true).C(43).Ball(0,(-0.96),0,0.13,7,1).Glow(false);
break;}
case "skeleton":{b.C(5).Box(0,0,0,0.05,0.16,0.05,1).C(53).Box(0,(-0.08),0,0.05,0.04,0.2,1).C(4).Box(0,(-0.42),0,0.035,0.66,0.1,0.6);
break;}
case "king":{b.C(7).Box(0,(-0.06),0,0.07,0.06,0.42,1).C(5).Box(0,0.06,0,0.06,0.24,0.06,1).C(3).Box(0,(-0.62),0,0.05,1.1,0.2,1.3).Glow(true).C(36).Box(0,(-0.62),0,0.065,0.95,0.05,1).Glow(false);
break;}
case "brute":{b.C(6).Box(0,0,0,0.07,0.3,0.07,1).C(3).Box(0,(-0.42),0.08,0.05,0.62,0.34,1).C(40).Box(0,(-0.42),0.25,0.06,0.56,0.05,1);
break;}
case "lord":{b.C(28).Box(0,0.05,0,0.07,0.3,0.07,1).Box(0,(-0.1),0,0.09,0.08,0.44,1).Glow(true).C(34).Box(0,(-0.68),0,0.05,1.12,0.2,1.2).C(35).Box(0,(-0.68),0,0.065,1,0.07,1).Glow(false);
break;}
case "cultist":{b.C(6).Prism(0,(-0.02),0,5,0.03,0.03,1.3,0).Glow(true).C(43).Ball(0,(-0.72),0,0.1,6,1).Glow(false);
break;}
case "shaman":{b.C(6).Prism(0,(-0.02),0,5,0.03,0.03,1.4,0).C(1).Box(0,(-0.76),0,0.18,0.2,0.18,0.8).Glow(true).C(44).Box((-0.05),(-0.76),0.09,0.04,0.04,0.03,1).Box(0.05,(-0.76),0.09,0.04,0.04,0.03,1).Glow(false);
break;}
default:{b.C(0).Box(0,0,0,0.01,0.01,0.01,1);
break;}}}
Flash(dir){(this.flash=0.09);
(this.hurt=1);
(this.LeanDir=dir.$c());}
Kick(){(this.recoil=1);}
Frozen(on){(this.frozen=on);}
Materials(){let want=((this.flash>0)?1:(this.frozen?2:0));
if((want===this.look)){return;}
(this.look=want);
for(let i=0;(i<this.parts.length);(i++)){let n=this.normal[i].length;
(this.parts[i].sharedMaterials=((want===0)?this.normal[i]:((want===1)?((n>1)?K_Art.FlashPair:(this.flashOne??(this.flashOne=[K_Art.Flash]))):((n>1)?K_Art.FrozenPair:(this.frozenOne??(this.frozenOne=[K_Art.Frozen]))))));}}
static Smooth(t){(t=U.Mathf.Clamp01(t));
return ((t*t)*(3-(2*t)));}
Tick(dt,pos,facing){(this.flash=(this.flash-dt));
(this.hurt=U.Mathf.MoveTowards(this.hurt,0,(dt*5)));
(this.recoil=U.Mathf.MoveTowards(this.recoil,0,(dt*6)));
this.Materials();
if(this.frozen){(dt=0);}
(this.phase=(this.phase+(dt*((this.Speed>0.05)?(3.5+(this.Speed*7.5)):1.9))));
let s=U.Mathf.Sin(this.phase),move=U.Mathf.Clamp01(this.Speed);
let bob=(this.floats?(U.Mathf.Sin((this.phase*0.6))*0.07):((move>0.05)?((U.Mathf.Abs(U.Mathf.Cos(this.phase))*0.07)*move):(U.Mathf.Sin(this.phase)*0.018)));
let yaw=((facing.sqrMagnitude>0.001)?U.Quaternion.LookRotation(facing):this.Root.rotation);
if((this.Death>=0)){(this.Death=(this.Death+dt));
let k=K_Rig.Smooth((this.Death/0.35)),sink=U.Mathf.Max(0,(this.Death-0.75));
(this.Root.position=U.Vector3.op_Addition(pos,U.Vector3.op_Multiply(U.Vector3.up,(((0.12*k)*this.Scale)-(sink*1.4)))));
(this.Root.rotation=U.Quaternion.op_Multiply(yaw,U.Quaternion.Euler(((-86)*k),0,0)));
return;}
(this.Root.position=U.Vector3.op_Addition(pos,U.Vector3.op_Multiply(U.Vector3.up,((this.Rise*this.Scale)*1.7))));
(this.Root.rotation=yaw.$c());
let lean=U.Vector3.zero;
if((this.hurt>0)){let l=this.Root.InverseTransformDirection(this.LeanDir);
(lean=U.Vector3.op_Multiply(U.Vector3.op_Multiply(new U.Vector3(l.z,0,-(l.x)),this.hurt),22));}
let legSwing=((s*38)*move),armSwing=((s*26)*move),bx=(move*9),by=((s*5)*move);
let aR=new U.Vector3((8-armSwing),0,7),aL=new U.Vector3((8+armSwing),0,(-7));
let wx=this.restWeapon;
let hop=0;
if((this.kind==="ghoul")){(aR=new U.Vector3(((-28)-armSwing),0,4));
(aL=new U.Vector3(((-28)+armSwing),0,(-4)));}
if((this.kind==="bomber")){(aR=new U.Vector3(((-150)+(s*20)),0,12));
(aL=new U.Vector3(((-150)-(s*20)),0,(-12)));}
if((this.kind==="ghost")){(aR=new U.Vector3(((-55)+(s*8)),0,8));
(aL=new U.Vector3(((-55)-(s*8)),0,(-8)));}
if((this.kind==="archer")){(aL=new U.Vector3(((-20)+armSwing),0,(-7)));}
let wind=K_Rig.Smooth((this.PoseT/U.Mathf.Max(0.01,this.PoseHit))),strike=((this.PoseT<this.PoseHit)?0:K_Rig.Smooth(((this.PoseT-this.PoseHit)/0.22))),rest=K_Rig.Smooth(((this.PoseT-0.72)/0.28)),w=(U.Mathf.Max(wind,strike)*(1-rest));
let side=(this.Mirror?(-1):1);
switch(this.Pose){case 1:{{let y=U.Mathf.Lerp((85*side),((-95)*side),strike);
(aR=U.Vector3.Lerp(aR,new U.Vector3((-86),y,0),w));
(aL=U.Vector3.Lerp(aL,new U.Vector3(30,0,(-35)),w));
(wx=U.Mathf.Lerp(wx,0,w));
(by=U.Mathf.Lerp(by,U.Mathf.Lerp((38*side),((-34)*side),strike),w));
(bx=(bx+((10*strike)*(1-rest))));
break;}}
case 2:{{let x=U.Mathf.Lerp((-195),(-48),strike);
(aR=U.Vector3.Lerp(aR,new U.Vector3(x,(-8),0),w));
(aL=U.Vector3.Lerp(aL,new U.Vector3(x,8,0),(w*0.85)));
(wx=U.Mathf.Lerp(wx,(-8),w));
(bx=U.Mathf.Lerp(bx,U.Mathf.Lerp((-14),30,strike),w));
break;}}
case 3:{(aR=U.Vector3.Lerp(aR,new U.Vector3((-88),0,0),w));
(wx=U.Mathf.Lerp(wx,0,w));
(by=U.Mathf.Lerp(by,U.Mathf.Lerp(40,(-22),strike),w));
(bx=(bx+((16*strike)*(1-rest))));
if((this.kind==="ghoul")){(aL=aR.$c());}
break;}
case 4:{(aR=U.Vector3.Lerp(aR,new U.Vector3(U.Mathf.Lerp((-165),(-80),strike),0,10),w));
(aL=U.Vector3.Lerp(aL,new U.Vector3(U.Mathf.Lerp((-150),(-80),strike),0,(-10)),w));
(bx=U.Mathf.Lerp(bx,U.Mathf.Lerp((-12),12,strike),w));
break;}
case 5:{(aL=U.Vector3.Lerp(aL,new U.Vector3((-90),0,0),w));
(aR=U.Vector3.Lerp(aR,new U.Vector3((-90),U.Mathf.Lerp((-30),30,wind),0),w));
(by=U.Mathf.Lerp(by,(-30),w));
break;}
case 6:{(aR=new U.Vector3((-88),78,0));
(aL=new U.Vector3((-80),(-70),0));
(wx=0);
(this.Root.rotation=U.Quaternion.op_Multiply(yaw,U.Quaternion.Euler(0,((this.PoseT*360)*4),0)));
break;}
case 7:{(hop=((strike>0)?(U.Mathf.Sin((U.Mathf.Clamp01(((this.PoseT-this.PoseHit)/(1-this.PoseHit)))*3.141593))*0.55):((-0.12)*wind)));
(aR=U.Vector3.Lerp(aR,new U.Vector3((-130),0,12),w));
(aL=U.Vector3.Lerp(aL,new U.Vector3((-130),0,(-12)),w));
(bx=U.Mathf.Lerp(bx,38,(strike*(1-rest))));
break;}}
(this.body.localPosition=new U.Vector3(0,((this.hip+bob)+hop),0));
(this.body.localRotation=U.Quaternion.Euler(((lean.x+(bx*(this.beast?0.2:1)))-(this.recoil*6)),(this.beast?0:by),lean.z));
(this.head.localRotation=U.Quaternion.Euler((-(bx)*0.6),(-(by)*0.7),0));
if(this.beast){let g=((s*34)*move);
(this.legL.localRotation=U.Quaternion.Euler(g,0,0));
(this.legR.localRotation=U.Quaternion.Euler(-(g),0,0));
(this.armL.localRotation=U.Quaternion.Euler(-(g),0,0));
(this.armR.localRotation=U.Quaternion.Euler(g,0,0));
return;}
(this.armR.localRotation=U.Quaternion.Euler(aR));
(this.armL.localRotation=U.Quaternion.Euler(aL));
if(!$eq(this.weapon,null)){(this.weapon.localRotation=U.Quaternion.Euler(wx,0,0));}
if(!$eq(this.legL,null)){(this.legL.localRotation=U.Quaternion.Euler(legSwing,0,0));
(this.legR.localRotation=U.Quaternion.Euler(-(legSwing),0,0));
(this.legL.localPosition=new U.Vector3((-0.15),(this.hip+hop),0));
(this.legR.localPosition=new U.Vector3(0.15,(this.hip+hop),0));}
if(!$eq(this.tail,null)){(this.tail.localRotation=U.Quaternion.Euler(((8+(move*34))+(s*5)),0,(s*3)));}}
Destroy(){if(!$eq(this.Root,null)){U.Object.Destroy(this.Root.gameObject);}}
}
class K_Art{
constructor(){}
static Init(){$b.Dictionary_Clear(K_Art.meshes);
$b.Dictionary_Clear(K_Art.sprites);
(K_Art.block=new U.MaterialPropertyBlock());
K_P.Init();
(K_Art.Lit=K_Art.Load("KryptaLit","Universal Render Pipeline/Simple Lit"));
(K_Art.Glow=K_Art.Load("KryptaGlow","Universal Render Pipeline/Unlit"));
(K_Art.Fade=K_Art.Load("KryptaFade","Universal Render Pipeline/Unlit"));
K_Art.Glow.SetColor(K_Art.BaseColor,new U.Color(1.22,1.22,1.22,1));
(K_Art.Flash=new U.Material(K_Art.Glow));
K_Art.Flash.SetTexture("_BaseMap",null);
K_Art.Flash.SetColor(K_Art.BaseColor,new U.Color(1.15,1.08,1,1));
(K_Art.Frozen=new U.Material(K_Art.Lit));
K_Art.Frozen.SetColor(K_Art.BaseColor,new U.Color(0.7,1.1,1.45,1));
(K_Art.LitGlow=[K_Art.Lit,K_Art.Glow]);
(K_Art.FlashPair=[K_Art.Flash,K_Art.Flash]);
(K_Art.FrozenPair=[K_Art.Frozen,K_Art.Glow]);
(K_Art.Title=U.Resources.Load(U.Font,"Fonts/Cinzel-Bold"));
(K_Art.Body=U.Resources.Load(U.Font,"Fonts/AlegreyaSans-Bold"));
let fallback=(($eq(K_Art.Title,null)||$eq(K_Art.Body,null))?U.Resources.GetBuiltinResource(U.Font,"LegacyRuntime.ttf"):null);
if($eq(K_Art.Title,null)){(K_Art.Title=fallback);}
if($eq(K_Art.Body,null)){(K_Art.Body=fallback);}}
static Load(name,shader){let source=U.Resources.Load(U.Material,("Materials/"+(name??"")));
let mat=(!$eq(source,null)?new U.Material(source):new U.Material(U.Shader.Find(shader)));
mat.SetTexture("_BaseMap",K_P.Texture);
return mat;}
static Mesh(key,build){let mesh;if(($b.Dictionary_TryGetValue(K_Art.meshes,key,{get v(){return mesh},set v($){mesh=$}})&&!$eq(mesh,null))){return mesh;}
let b=new K_MeshBuilder();
build(b);
return ($b.set(K_Art.meshes,key,b.Build(key)));}
static Part(name,parent,mesh,pos,shadow){let go=new U.GameObject(name,[]);
go.transform.SetParent(parent,false);
(go.transform.localPosition=pos.$c());
(go.AddComponent(U.MeshFilter).sharedMesh=mesh);
let r=go.AddComponent(U.MeshRenderer);
(r.sharedMaterials=K_Art.Mats(mesh));
(r.shadowCastingMode=(shadow?1:0));
return r;}
static Mats(mesh){if((mesh.subMeshCount>1)){return K_Art.LitGlow;}
if(((K_Art.single===null)||!$eq(K_Art.single[0],K_Art.Lit))){(K_Art.single=[K_Art.Lit]);}
return K_Art.single;}
static Tint(r,c){K_Art.block.SetColor(K_Art.BaseColor,c);
r.SetPropertyBlock(K_Art.block);}
static Icon(id){let s;if(($b.Dictionary_TryGetValue(K_Art.sprites,id,{get v(){return s},set v($){s=$}})&&!$eq(s,null))){return s;}
let tex=U.Resources.Load(U.Texture2D,("Icons/"+(id??"")));
if($eq(tex,null)){U.Debug.LogWarning(("Brak ikony: "+(id??"")));
return null;}
let border=($b.String_StartsWith(id,"panel")?new U.Vector4(28,28,28,28):U.Vector4.zero);
(s=U.Sprite.Create(tex,new U.Rect(0,0,tex.width,tex.height),new U.Vector2(0.5,0.5),100,0,0,border));
return ($b.set(K_Art.sprites,id,s));}
}
class K_CameraRig{
constructor(host){this.Cam=null;this.Sun=null;this.Torch=null;this.Burst=null;this.t=null;this.focus=new U.Vector3();this.shake=0;this.zoom=1;this.zoomTarget=1;this.orbit=0;this.burstLife=0;this.bloom=null;this.vignette=null;this.grade=null;this.hurt=0;{for(const c of U.Camera.allCameras){c.gameObject.SetActive(false);}
let go=new U.GameObject("Kamera",[]);
go.transform.SetParent(host,false);
(go.tag="MainCamera");
(this.t=go.transform);
(this.Cam=go.AddComponent(U.Camera));
(this.Cam.fieldOfView=32);
(this.Cam.nearClipPlane=3);
(this.Cam.farClipPlane=70);
(this.Cam.clearFlags=0);
(this.Cam.backgroundColor=K_P.FromHex("08070C"));
(this.Cam.allowHDR=true);
go.AddComponent(U.AudioListener);
let extra=U.CameraExtensions.GetUniversalAdditionalCameraData(this.Cam);
(extra.renderPostProcessing=true);
(this.Sun=K_CameraRig.MakeLight(host,"Księżyc",0,K_P.FromHex("BFCBFF"),1.05));
(this.Sun.transform.rotation=U.Quaternion.Euler(52,5,0));
(this.Sun.shadows=1);
(this.Sun.shadowStrength=0.75);
(this.Torch=K_CameraRig.MakeLight(host,"Pochodnia",1,K_P.FromHex("FFB46B"),9));
(this.Torch.range=8.5);
(this.Burst=K_CameraRig.MakeLight(host,"Błysk",1,U.Color.white,0));
(this.Burst.range=7);
let vol=new U.GameObject("Postprocessing",[]).AddComponent(U.Volume);
vol.transform.SetParent(host,false);
(vol.isGlobal=true);
let profile=U.ScriptableObject.CreateInstance(U.VolumeProfile);
(vol.profile=profile);
(this.bloom=profile.Add(U.Bloom,true));
this.bloom.threshold.Override(1.05);
this.bloom.intensity.Override(0.55);
this.bloom.scatter.Override(0.6);
(this.vignette=profile.Add(U.Vignette,true));
this.vignette.intensity.Override(0.28);
this.vignette.smoothness.Override(0.45);
this.vignette.color.Override(U.Color.black);
(this.grade=profile.Add(U.ColorAdjustments,true));
this.grade.postExposure.Override(0.15);
this.grade.contrast.Override(10);
this.grade.saturation.Override(8);
let tone=profile.Add(U.Tonemapping,true);
tone.mode.Override(0);}}
static MakeLight(host,name,type,c,power){let go=new U.GameObject(name,[]);
go.transform.SetParent(host,false);
let l=go.AddComponent(U.Light);
(l.type=type);
(l.color=c.$c());
(l.intensity=power);
(l.shadows=0);
return l;}
SetMood(act){let sun=["C3CFF2","F6CDBB","D2C4F4"],sky=["4A5068","5C4A4E","504A6C"],mid=["343745","3C3136","373148"],low=["221E22","261A1A","1E1828"],fog=["0C0E18","160A0D","100A20"];
(this.Sun.color=K_P.FromHex(sun[act]));
(U.RenderSettings.ambientMode=0);
(U.RenderSettings.ambientSkyColor=K_P.FromHex(sky[act]));
(U.RenderSettings.ambientEquatorColor=K_P.FromHex(mid[act]));
(U.RenderSettings.ambientGroundColor=K_P.FromHex(low[act]));
(U.RenderSettings.fog=true);
(U.RenderSettings.fogMode=0);
(U.RenderSettings.fogColor=K_P.FromHex(fog[act]));
(U.RenderSettings.fogStartDistance=27);
(U.RenderSettings.fogEndDistance=52);
(this.Cam.backgroundColor=K_P.FromHex(fog[act]));}
Shake(power){(this.shake=U.Mathf.Min(1,U.Mathf.Max(this.shake,power)));}
Hurt(){(this.hurt=1);}
Zoom(z){(this.zoomTarget=z);}
Snap(p){(this.focus=p.$c());
(this.shake=0);}
Flash(p,color,power){(this.Burst.transform.position=U.Vector3.op_Addition(p,U.Vector3.op_Multiply(U.Vector3.up,1.2)));
(this.Burst.color=K_P.Colors[color].$c());
(this.Burst.intensity=power);
(this.burstLife=power);}
Tick(dt,target,room,title){if(((room!==null)&&!(title))){(target.x=U.Mathf.Clamp(target.x,((-(room.W)/2)+5),((room.W/2)-4)));
(target.z=U.Mathf.Clamp(target.z,((-(room.H)/2)+5),((room.H/2)-4)));}
(this.focus=U.Vector3.Lerp(this.focus,target,(1-U.Mathf.Exp(((-6)*dt)))));
(this.zoom=U.Mathf.Lerp(this.zoom,this.zoomTarget,(1-U.Mathf.Exp(((-3)*dt)))));
(this.shake=U.Mathf.MoveTowards(this.shake,0,(dt*2.4)));
(this.hurt=U.Mathf.MoveTowards(this.hurt,0,(dt*2)));
let s=(((this.shake*this.shake)*0.6)*K_Save.Meta.shake),now=(U.Time.unscaledTime*28);
let off=U.Vector3.op_Multiply(new U.Vector3((U.Mathf.PerlinNoise(now,0)-0.5),(U.Mathf.PerlinNoise(0,now)-0.5),(U.Mathf.PerlinNoise(now,now)-0.5)),(s*2));
(this.orbit=(title?(this.orbit+(dt*5)):0));
let rot=U.Quaternion.Euler((title?16:50),(45+(U.Mathf.Sin((this.orbit*0.03))*(title?25:0))),0);
let dist=(title?9:(21*this.zoom));
(this.t.rotation=rot.$c());
(this.t.position=U.Vector3.op_Addition(U.Vector3.op_Subtraction(U.Vector3.op_Addition(U.Vector3.op_Subtraction(this.focus,U.Vector3.op_Multiply(U.Quaternion.rot(rot,U.Vector3.right),(title?1.9:0))),U.Vector3.op_Multiply(U.Vector3.up,(title?1.1:0.6))),U.Vector3.op_Multiply(U.Quaternion.rot(rot,U.Vector3.forward),dist)),off));
(this.Torch.transform.position=U.Vector3.op_Addition(target,new U.Vector3(0,2.6,0)));
(this.burstLife=U.Mathf.MoveTowards(this.burstLife,0,(dt*60)));
(this.Burst.intensity=this.burstLife);
(this.vignette.intensity.value=(0.28+(this.hurt*0.22)));
(this.vignette.color.value=U.Color.Lerp(U.Color.black,K_P.Colors[40],this.hurt));}
}
class K_Fx{
constructor(host){this.bits=[];this.sweeps=[];this.free=[];this.mesh=null;this.root=null;this.v=[];this.u=[];this.tri=[];{(this.root=new U.GameObject("Efekty",[]).transform);
this.root.SetParent(host,false);
(this.mesh=(()=>{const $o0=new U.Mesh();($o0.name="Czasteczki");return $o0})());
this.mesh.MarkDynamic();
let go=new U.GameObject("Czasteczki",[]);
go.transform.SetParent(this.root,false);
(go.AddComponent(U.MeshFilter).sharedMesh=this.mesh);
let r=go.AddComponent(U.MeshRenderer);
(r.sharedMaterial=K_Art.Glow);
(r.shadowCastingMode=0);}}
Clear(){$b.List_Clear(this.bits);
this.mesh.Clear();
for(const s of this.sweeps){s.r.gameObject.SetActive(false);
$b.Stack_Push(this.free,s);}
$b.List_Clear(this.sweeps);}
Bits(p,color,count,speed,life,size,gravity,up){if((K_Save.Meta.quality===0)){(count=Math.trunc((count+1)/2));}
for(let i=0;((i<count)&&(this.bits.length<420));(i++)){let d=U.Random.insideUnitSphere;
(d.y=(U.Mathf.Abs(d.y)*up));
let l=(life*U.Random.Range(0.6,1.2));
$b.List_Add(this.bits,(()=>{const $o1=new K_Fx_Bit();($o1.pos=U.Vector3.op_Addition(p,U.Vector3.op_Multiply(d,0.2)));($o1.vel=U.Vector3.op_Multiply(d,speed));($o1.life=l);($o1.max=l);($o1.size=(size*U.Random.Range(0.6,1.3)));($o1.gravity=gravity);($o1.color=color);return $o1})());}}
Mote(p,vel,color,life,size){if((this.bits.length<420)){$b.List_Add(this.bits,(()=>{const $o2=new K_Fx_Bit();($o2.pos=p.$c());($o2.vel=vel.$c());($o2.life=life);($o2.max=life);($o2.size=size);($o2.gravity=0);($o2.color=color);return $o2})());}}
Get(m,p,q,c,life){let s=null;
if((this.free.length>0)){(s=$b.Stack_Pop(this.free));
s.r.gameObject.SetActive(true);
(s.r.GetComponent(U.MeshFilter).sharedMesh=m);}else {(s=(()=>{const $o3=new K_Fx_Sweep();($o3.r=K_Art.Part("Smuga",this.root,m,p,false));return $o3})());
(s.r.sharedMaterials=[K_Art.Fade]);}
(s.r.transform.position=p.$c());
(s.r.transform.rotation=q.$c());
(s.t=0);
(s.max=life);
(s.color=c.$c());
(s.spin=0);
(s.from=(s.to=U.Vector3.one));
$b.List_Add(this.sweeps,s);
K_Fx.Paint(s);
return s;}
Slash(p,dir,range,arc,color,mirror,power){let a=(U.Mathf.RoundToInt((U.Mathf.Clamp(arc,30,360)/15))*15);
let m=K_Art.Mesh(("luk"+a),((b)=>{b.C(45).Arc(0.5,1,a,U.Mathf.Max(4,Math.trunc(a/15)));
return;}));
let q=U.Quaternion.op_Multiply(U.Quaternion.LookRotation(dir),U.Quaternion.Euler(0,(mirror?35:(-35)),(mirror?8:(-8))));
let col=U.Color.op_Multiply(K_P.Colors[color],(1.15*power));
(col.a=0.9);
let s=this.Get(m,U.Vector3.op_Addition(p,U.Vector3.op_Multiply(U.Vector3.up,0.85)),q,col,0.17);
(s.spin=(mirror?(-420):420));
(s.from=U.Vector3.op_Multiply(U.Vector3.one,(range*0.8)));
(s.to=U.Vector3.op_Multiply(U.Vector3.one,(range*1.08)));}
Ring(p,radius,color,life,thickness){let k=U.Mathf.RoundToInt((thickness*100));
let m=K_Art.Mesh(("krag"+k),((b)=>{b.C(45).Arc((1-thickness),1,360,36);
return;}));
let col=U.Color.op_Multiply(K_P.Colors[color],1.15);
(col.a=0.85);
let s=this.Get(m,U.Vector3.op_Addition(p,U.Vector3.op_Multiply(U.Vector3.up,0.08)),U.Quaternion.identity,col,life);
(s.from=U.Vector3.op_Multiply(U.Vector3.one,(radius*0.15)));
(s.to=U.Vector3.op_Multiply(U.Vector3.one,radius));}
Line(a,b,color,width,life){let d=U.Vector3.op_Subtraction(b,a);
if((d.sqrMagnitude<0.01)){return;}
let m=K_Art.Mesh("linia",((x)=>{x.C(45).FlatRect(1,0,1);
return;}));
let col=U.Color.op_Multiply(K_P.Colors[color],1.25);
(col.a=1);
let s=this.Get(m,a,U.Quaternion.LookRotation(d),col,life);
(s.from=new U.Vector3(width,1,d.magnitude));
(s.to=new U.Vector3((width*0.2),1,d.magnitude));}
Lightning(a,b,color){let prev=a.$c();
let n=4;
for(let i=1;(i<=n);(i++)){let p=U.Vector3.Lerp(a,b,(i/n));
if((i<n)){(p=U.Vector3.op_Addition(p,U.Vector3.op_Multiply(U.Random.insideUnitSphere,0.35)));}
this.Line(prev,p,color,0.14,0.16);
(prev=p.$c());}}
static Paint(s){let k=((s.max<=0)?1:(s.t/s.max));
(s.r.transform.localScale=U.Vector3.Lerp(s.from,s.to,(1-(((1-k)*(1-k))*(1-k)))));
let c=s.color.$c();
(c.a=(c.a*(1-(k*k))));
K_Art.Tint(s.r,c);}
Tick(dt,cam){for(let i=(this.sweeps.length-1);(i>=0);(i--)){let s=this.sweeps[i];
(s.t=(s.t+dt));
if((s.t>=s.max)){s.r.gameObject.SetActive(false);
$b.Stack_Push(this.free,s);
$b.List_RemoveAt(this.sweeps,i);
continue;}
if((s.spin!==0)){s.r.transform.Rotate(0,(s.spin*dt),0,1);}
K_Fx.Paint(s);}
$b.List_Clear(this.v);
$b.List_Clear(this.u);
$b.List_Clear(this.tri);
let right=cam.transform.right,upv=cam.transform.up;
for(let i=(this.bits.length-1);(i>=0);(i--)){let b=this.bits[i].$c();
(b.life=(b.life-dt));
if((b.life<=0)){((this.bits[i]=this.bits[(this.bits.length-1)].$c()));
$b.List_RemoveAt(this.bits,(this.bits.length-1));
continue;}
(b.vel.y=(b.vel.y-(b.gravity*dt)));
(b.pos=U.Vector3.op_Addition(b.pos,U.Vector3.op_Multiply(b.vel,dt)));
if((b.pos.y<0.05)){(b.pos.y=0.05);
(b.vel.y=(b.vel.y*(-0.35)));
(b.vel.x=(b.vel.x*0.6));
(b.vel.z=(b.vel.z*0.6));}
((this.bits[i]=b.$c()));
let s=(b.size*U.Mathf.Min(1,((b.life/b.max)*1.6)));
let n=this.v.length;
let uv=K_P.UV(b.color);
$b.List_Add(this.v,U.Vector3.op_Subtraction(b.pos,U.Vector3.op_Multiply(right,s)));
$b.List_Add(this.v,U.Vector3.op_Addition(b.pos,U.Vector3.op_Multiply(upv,s)));
$b.List_Add(this.v,U.Vector3.op_Addition(b.pos,U.Vector3.op_Multiply(right,s)));
$b.List_Add(this.v,U.Vector3.op_Subtraction(b.pos,U.Vector3.op_Multiply(upv,s)));
$b.List_Add(this.u,uv);
$b.List_Add(this.u,uv);
$b.List_Add(this.u,uv);
$b.List_Add(this.u,uv);
$b.List_Add(this.tri,n);
$b.List_Add(this.tri,(n+1));
$b.List_Add(this.tri,(n+2));
$b.List_Add(this.tri,n);
$b.List_Add(this.tri,(n+2));
$b.List_Add(this.tri,(n+3));}
this.mesh.Clear();
this.mesh.SetVertices(this.v);
this.mesh.SetUVs(0,this.u);
this.mesh.SetTriangles(this.tri,0,false,0);
(this.mesh.bounds=new U.Bounds(U.Vector3.zero,U.Vector3.op_Multiply(U.Vector3.one,80)));}
}
class K_Fx_Sweep{
constructor(){this.r=null;this.t=0;this.max=0;this.color=new U.Color();this.from=new U.Vector3();this.to=new U.Vector3();this.spin=0;}
}
class K_InputHub{
constructor(){}
static PressDash(){(K_InputHub.dash=0.22);}
static PressSkill(){(K_InputHub.skill=0.22);}
static PressSpell(){(K_InputHub.spell=0.22);}
static PressUlt(){(K_InputHub.ult=0.22);}
static PressPotion(){(K_InputHub.potion=0.12);}
static PressUse(){(K_InputHub.use=0.12);}
static TakeDash(){return K_InputHub.Take({get v(){return K_InputHub.dash},set v($){K_InputHub.dash=$}});}
static TakeSkill(){return K_InputHub.Take({get v(){return K_InputHub.skill},set v($){K_InputHub.skill=$}});}
static TakeSpell(){return K_InputHub.Take({get v(){return K_InputHub.spell},set v($){K_InputHub.spell=$}});}
static TakeUlt(){return K_InputHub.Take({get v(){return K_InputHub.ult},set v($){K_InputHub.ult=$}});}
static TakePotion(){return K_InputHub.Take({get v(){return K_InputHub.potion},set v($){K_InputHub.potion=$}});}
static TakeUse(){return K_InputHub.Take({get v(){return K_InputHub.use},set v($){K_InputHub.use=$}});}
static Take(t){if((t.v<=0)){return false;}
(t.v=0);
return true;}
static Clear(){(K_InputHub.Stick=U.Vector2.zero);
(K_InputHub.AttackHeld=false);
(K_InputHub.Move=U.Vector2.zero);
(K_InputHub.Attack=false);
(K_InputHub.dash=(K_InputHub.skill=(K_InputHub.spell=(K_InputHub.ult=(K_InputHub.potion=(K_InputHub.use=0))))));}
static BackPressed(){return ((U.Keyboard.current!==null)&&U.Keyboard.current.escapeKey.wasPressedThisFrame);}
static Tick(dt){(K_InputHub.dash=(K_InputHub.dash-dt));
(K_InputHub.skill=(K_InputHub.skill-dt));
(K_InputHub.spell=(K_InputHub.spell-dt));
(K_InputHub.ult=(K_InputHub.ult-dt));
(K_InputHub.potion=(K_InputHub.potion-dt));
(K_InputHub.use=(K_InputHub.use-dt));
let v=K_InputHub.Stick.$c();
let attack=K_InputHub.AttackHeld;
let k=U.Keyboard.current;
if((k!==null)){let w=U.Vector2.zero;
if((k.wKey.isPressed||k.upArrowKey.isPressed)){(w.y=(w.y+1));}
if((k.sKey.isPressed||k.downArrowKey.isPressed)){(w.y=(w.y-1));}
if((k.dKey.isPressed||k.rightArrowKey.isPressed)){(w.x=(w.x+1));}
if((k.aKey.isPressed||k.leftArrowKey.isPressed)){(w.x=(w.x-1));}
if(U.Vector2.op_Inequality(w,U.Vector2.zero)){(v=w.normalized);}
if(k.jKey.isPressed){(attack=true);}
if(k.spaceKey.wasPressedThisFrame){K_InputHub.PressDash();}
if(k.kKey.wasPressedThisFrame){K_InputHub.PressSkill();}
if(k.lKey.wasPressedThisFrame){K_InputHub.PressSpell();}
if(k.iKey.wasPressedThisFrame){K_InputHub.PressUlt();}
if(k.qKey.wasPressedThisFrame){K_InputHub.PressPotion();}
if(k.eKey.wasPressedThisFrame){K_InputHub.PressUse();}}
(K_InputHub.Move=U.Vector2.ClampMagnitude(v,1));
(K_InputHub.Attack=attack);}
}
class K_Lang{
constructor(){}
static get En(){return ((K_Save.Meta.lang===0)?(U.Application.systemLanguage!==27):(K_Save.Meta.lang===2));}
static T(pl){let s;if((!(K_Lang.En)||$b.String_IsNullOrEmpty(pl))){return pl;}
if((K_Lang.map===null)){(K_Lang.map=new Map());
for(let i=0;(i<K_Lang.Pairs.length);(i=(i+2))){($b.set(K_Lang.map,K_Lang.Pairs[i],K_Lang.Pairs[(i+1)]));}}
return ($b.Dictionary_TryGetValue(K_Lang.map,pl,{get v(){return s},set v($){s=$}})?s:pl);}
static F(pl,a,b,c){return $b.String_Replace($b.String_Replace($b.String_Replace(K_Lang.T(pl),"{0}",a),"{1}",b),"{2}",c);}
static Dec(s){return (K_Lang.En?$b.String_Replace(s,",","."):$b.String_Replace(s,".",","));}
static Gear(name){let whole=K_Lang.T(name);
if((!(K_Lang.En)||(whole!==name))){return whole;}
let i=$b.String_IndexOf(name," ");
return ((i<0)?name:(((K_Lang.T($b.String_Substring(name,0,i))??"")+" ")+(K_Lang.T($b.String_Substring(name,(i+1)))??"")));}
}
class K_MeshBuilder{
constructor(){this.verts=[];this.normals=[];this.uvs=[];this.lit=[];this.glowTris=[];this.m=U.Matrix4x4.identity;this.glow=false;this.uv=new U.Vector2();}
C(color){(this.uv=K_P.UV(color));
return this;}
Glow(on){(this.glow=on);
return this;}
At(x,y,z,rx,ry,rz){(this.m=U.Matrix4x4.TRS(new U.Vector3(x,y,z),U.Quaternion.Euler(rx,ry,rz),U.Vector3.one));
return this;}
Origin(){(this.m=U.Matrix4x4.identity);
return this;}
Tri(a,b,c,inside){(a=this.m.MultiplyPoint3x4(a));
(b=this.m.MultiplyPoint3x4(b));
(c=this.m.MultiplyPoint3x4(c));
(inside=this.m.MultiplyPoint3x4(inside));
let n=U.Vector3.Cross(U.Vector3.op_Subtraction(b,a),U.Vector3.op_Subtraction(c,a));
if((n.sqrMagnitude<0)){return;}
if((U.Vector3.Dot(n,U.Vector3.op_Subtraction(U.Vector3.op_Division(U.Vector3.op_Addition(U.Vector3.op_Addition(a,b),c),3),inside))<0)){let t=b.$c();
(b=c.$c());
(c=t.$c());
(n=U.Vector3.op_UnaryNegation(n));}
n.Normalize();
let i=this.verts.length;
$b.List_Add(this.verts,a);
$b.List_Add(this.verts,b);
$b.List_Add(this.verts,c);
for(let k=0;(k<3);(k++)){$b.List_Add(this.normals,n);
$b.List_Add(this.uvs,this.uv);}
let list=(this.glow?this.glowTris:this.lit);
$b.List_Add(list,i);
$b.List_Add(list,(i+1));
$b.List_Add(list,(i+2));}
Quad(a,b,c,d,inside){this.Tri(a,b,c,inside);
this.Tri(a,c,d,inside);}
Box(x,y,z,w,h,d,taper){let c=new U.Vector3(x,y,z);
let hx=(w/2),hy=(h/2),hz=(d/2),tx=(hx*taper),tz=(hz*taper);
let b0=U.Vector3.op_Addition(c,new U.Vector3(-(hx),-(hy),-(hz)));
let b1=U.Vector3.op_Addition(c,new U.Vector3(hx,-(hy),-(hz)));
let b2=U.Vector3.op_Addition(c,new U.Vector3(hx,-(hy),hz));
let b3=U.Vector3.op_Addition(c,new U.Vector3(-(hx),-(hy),hz));
let t0=U.Vector3.op_Addition(c,new U.Vector3(-(tx),hy,-(tz)));
let t1=U.Vector3.op_Addition(c,new U.Vector3(tx,hy,-(tz)));
let t2=U.Vector3.op_Addition(c,new U.Vector3(tx,hy,tz));
let t3=U.Vector3.op_Addition(c,new U.Vector3(-(tx),hy,tz));
this.Quad(b0,b1,b2,b3,c);
this.Quad(t0,t1,t2,t3,c);
this.Quad(b0,b1,t1,t0,c);
this.Quad(b1,b2,t2,t1,c);
this.Quad(b2,b3,t3,t2,c);
this.Quad(b3,b0,t0,t3,c);
return this;}
Prism(x,y,z,n,r0,r1,h,turn){let c=new U.Vector3(x,y,z);
let lo=U.Vector3.op_Addition(c,U.Vector3.op_Multiply(U.Vector3.down,(h/2))),hi=U.Vector3.op_Addition(c,U.Vector3.op_Multiply(U.Vector3.up,(h/2)));
for(let i=0;(i<n);(i++)){let a=((((i+turn)*3.141593)*2)/n),b=(((((i+1)+turn)*3.141593)*2)/n);
let da=new U.Vector3(U.Mathf.Cos(a),0,U.Mathf.Sin(a));
let db=new U.Vector3(U.Mathf.Cos(b),0,U.Mathf.Sin(b));
this.Quad(U.Vector3.op_Addition(lo,U.Vector3.op_Multiply(da,r0)),U.Vector3.op_Addition(lo,U.Vector3.op_Multiply(db,r0)),U.Vector3.op_Addition(hi,U.Vector3.op_Multiply(db,r1)),U.Vector3.op_Addition(hi,U.Vector3.op_Multiply(da,r1)),c);
this.Tri(lo,U.Vector3.op_Addition(lo,U.Vector3.op_Multiply(da,r0)),U.Vector3.op_Addition(lo,U.Vector3.op_Multiply(db,r0)),c);
this.Tri(hi,U.Vector3.op_Addition(hi,U.Vector3.op_Multiply(da,r1)),U.Vector3.op_Addition(hi,U.Vector3.op_Multiply(db,r1)),c);}
return this;}
Ball(x,y,z,r,n,sy){const S=(i,j)=>{let a=(((i*3.141593)*2)/n),p=((j*3.141593)/rows);
return U.Vector3.op_Addition(c,U.Vector3.op_Multiply(new U.Vector3((U.Mathf.Cos(a)*U.Mathf.Sin(p)),(U.Mathf.Cos(p)*sy),(U.Mathf.Sin(a)*U.Mathf.Sin(p))),r));};
let c=new U.Vector3(x,y,z);
let rows=U.Mathf.Max(3,(Math.trunc(n/2)+1));
for(let j=0;(j<rows);(j++)){for(let i=0;(i<n);(i++)){this.Quad(S(i,j),S((i+1),j),S((i+1),(j+1)),S(i,(j+1)),c);}}
return this;}
Arc(inner,outer,degrees,seg){for(let i=0;(i<seg);(i++)){let a=(0.0174533*((-(degrees)/2)+((degrees*i)/seg))),b=(0.0174533*((-(degrees)/2)+((degrees*(i+1))/seg)));
let da=new U.Vector3(U.Mathf.Sin(a),0,U.Mathf.Cos(a));
let db=new U.Vector3(U.Mathf.Sin(b),0,U.Mathf.Cos(b));
let below=U.Vector3.op_Addition(U.Vector3.op_Multiply(U.Vector3.op_Multiply(U.Vector3.op_Addition(da,db),(inner+outer)),0.25),U.Vector3.down);
this.Quad(U.Vector3.op_Multiply(da,inner),U.Vector3.op_Multiply(db,inner),U.Vector3.op_Multiply(db,outer),U.Vector3.op_Multiply(da,outer),below);}
return this;}
FlatRect(w,zFrom,zTo){this.Quad(new U.Vector3((-(w)/2),0,zFrom),new U.Vector3((w/2),0,zFrom),new U.Vector3((w/2),0,zTo),new U.Vector3((-(w)/2),0,zTo),new U.Vector3(0,(-1),((zFrom+zTo)/2)));
return this;}
Build(name){let mesh=(()=>{const $o4=new U.Mesh();($o4.name=name);return $o4})();
if((this.verts.length>65000)){(mesh.indexFormat=1);}
mesh.SetVertices(this.verts);
mesh.SetNormals(this.normals);
mesh.SetUVs(0,this.uvs);
if((this.glowTris.length===0)){(mesh.subMeshCount=1);
mesh.SetTriangles(this.lit,0,true,0);}else {(mesh.subMeshCount=2);
mesh.SetTriangles(this.lit,0,true,0);
mesh.SetTriangles(this.glowTris,1,true,0);}
mesh.RecalculateBounds();
return mesh;}
}
class K_P{
constructor(){}
static Init(){(K_P.Colors=Array.from({length:64},()=>new U.Color()));
for(let i=0;(i<64);(i++)){(K_P.Colors[i]=((i<K_P.Hex.length)?K_P.FromHex(K_P.Hex[i]):U.Color.magenta));}
(K_P.Texture=new U.Texture2D(8,8,0,false));
(K_P.Texture.filterMode=0);
(K_P.Texture.wrapMode=0);
K_P.Texture.SetPixels(K_P.Colors);
K_P.Texture.Apply();}
static UV(c){return new U.Vector2((((c%8)+0.5)/8),((Math.trunc(c/8)+0.5)/8));}
static FromHex(h){let v=$b.Convert_ToInt32(h,16);
return new U.Color((((v>>16)&255)/255),(((v>>8)&255)/255),((v&255)/255),1);}
static A(c,a){let k=K_P.Colors[c].$c();
(k.a=a);
return k.$c();}
}
class K_OwnedBoon{
constructor(){this.id=null;this.power=0;this.count=0;}
}
class K_Mod{
constructor(){this.stat=0;this.value=0;}
}
class K_Gear{
constructor(){this.slot=0;this.rarity=0;this.name=null;this.mods=[];this.perk=(-1);this.perkValue=0;}
}
class K_DoorData{
constructor(){this.kind=0;this.reward=0;this.school=0;}
}
class K_MetaData{
constructor(){this.version=1;this.souls=0;this.weapon=0;this.curse=0;this.maxCurse=0;this.runs=0;this.wins=0;this.bestDepth=0;this.kills=0;this.quality=1;this.lang=0;this.upgrades=Array.from({length:16},()=>0);this.weapons=Array.from({length:8},()=>false);this.music=0.7;this.sfx=0.9;this.shake=1;this.vibration=true;this.showFps=false;this.tutorialDone=false;}
}
class K_RunData{
constructor(){this.active=false;this.seed=0;this.act=0;this.step=0;this.gold=0;this.potions=0;this.weapon=0;this.spell=0;this.rerolls=0;this.revives=0;this.kills=0;this.soulsEarned=0;this.curse=0;this.damageTaken=0;this.hp=0;this.rage=0;this.time=0;this.room=new K_DoorData();this.boons=[];this.gear=[];}
get Depth(){return ((this.act*7)+this.step);}
}
class K_Save{
constructor(){}
static PathOf(n){return $b.Path_Combine(U.Application.persistentDataPath,n);}
static Load(){(K_Save.Meta=K_Save.Read(K_MetaData,"meta.json"));
(K_Save.Run=K_Save.Read(K_RunData,"run.json"));
if(((K_Save.Meta.upgrades===null)||(K_Save.Meta.upgrades.length<16))){$b.Array_Resize({get v(){return K_Save.Meta.upgrades},set v($){K_Save.Meta.upgrades=$}},16,()=>0);}
if(((K_Save.Meta.weapons===null)||(K_Save.Meta.weapons.length<8))){$b.Array_Resize({get v(){return K_Save.Meta.weapons},set v($){K_Save.Meta.weapons=$}},8,()=>false);}
(K_Save.Meta.weapons[0]=true);
(K_Save.Meta.weapon=U.Mathf.Clamp(K_Save.Meta.weapon,0,(K_Weapons.All.length-1)));}
static Read(T,file){let p=K_Save.PathOf(file),tmp=((p??"")+".tmp");
let d=K_Save.TryRead(T,p);
if((d!==null)){return d;}
(d=K_Save.TryRead(T,tmp));
if((d===null)){return new T();}
try{K_Save.Swap(tmp,p);}catch(e){U.Debug.LogWarning(((("Nie udało się odtworzyć "+(file??""))+": ")+($b.Exception_Message(e)??"")));}
return d;}
static TryRead(T,path){try{if($b.File_Exists(path)){return U.JsonUtility.FromJson(T,$b.File_ReadAllText(path));}}catch(e){U.Debug.LogWarning(((("Nie udało się wczytać "+(path??""))+": ")+($b.Exception_Message(e)??"")));}
return null;}
static Swap(tmp,p){if($b.File_Exists(p)){$b.File_Delete(p);}
$b.File_Move(tmp,p);}
static Write(file,data){try{let p=K_Save.PathOf(file),tmp=((p??"")+".tmp");
$b.File_WriteAllText(tmp,U.JsonUtility.ToJson(data));
K_Save.Swap(tmp,p);}catch(e){U.Debug.LogWarning(((("Nie udało się zapisać "+(file??""))+": ")+($b.Exception_Message(e)??"")));}}
static WriteMeta(){K_Save.Write("meta.json",K_Save.Meta);}
static WriteRun(){K_Save.Write("run.json",K_Save.Run);}
static EndRun(){(K_Save.Run.active=false);
K_Save.WriteRun();
K_Save.WriteMeta();}
}
class K_Sfx{
constructor(){}
static Init(host){$b.Dictionary_Clear(K_Sfx.clips);
$b.Dictionary_Clear(K_Sfx.last);
(K_Sfx.track="");
(K_Sfx.next=0);
(K_Sfx.fade=1);
let go=new U.GameObject("Audio",[]);
go.transform.SetParent(host,false);
(K_Sfx.pool=Array.from({length:14},()=>null));
for(let i=0;(i<K_Sfx.pool.length);(i++)){(K_Sfx.pool[i]=go.AddComponent(U.AudioSource));
(K_Sfx.pool[i].playOnAwake=false);}
(K_Sfx.musicA=go.AddComponent(U.AudioSource));
(K_Sfx.musicB=go.AddComponent(U.AudioSource));
(K_Sfx.musicA.loop=(K_Sfx.musicB.loop=true));
(K_Sfx.musicA.playOnAwake=(K_Sfx.musicB.playOnAwake=false));}
static Clip(id){let c;if(!($b.Dictionary_TryGetValue(K_Sfx.clips,id,{get v(){return c},set v($){c=$}}))){($b.set(K_Sfx.clips,id,(c=U.Resources.Load(U.AudioClip,("Audio/"+(id??""))))));}
return c;}
static Play(id,volume,pitch,spread){let t;let now=U.Time.unscaledTime;
if((($b.Dictionary_TryGetValue(K_Sfx.last,id,{get v(){return t},set v($){t=$}})&&((now-t)<0.045))&&(now>=t))){return;}
($b.set(K_Sfx.last,id,now));
let clip=K_Sfx.Clip(id);
if(($eq(clip,null)||(K_Save.Meta.sfx<=0.01))){return;}
let s=K_Sfx.pool[K_Sfx.next];
(K_Sfx.next=((K_Sfx.next+1)%K_Sfx.pool.length));
(s.pitch=(pitch+U.Random.Range(-(spread),spread)));
s.PlayOneShot(clip,(volume*K_Save.Meta.sfx));}
static Music(id){if((K_Sfx.track===id)){return;}
(K_Sfx.track=id);
let t=K_Sfx.musicA;
(K_Sfx.musicA=K_Sfx.musicB);
(K_Sfx.musicB=t);
(K_Sfx.musicA.clip=($b.String_IsNullOrEmpty(id)?null:K_Sfx.Clip(id)));
(K_Sfx.musicA.volume=0);
(K_Sfx.fade=0);
if(!$eq(K_Sfx.musicA.clip,null)){K_Sfx.musicA.Play();}}
static Tick(dt,ducked){(K_Sfx.fade=U.Mathf.MoveTowards(K_Sfx.fade,1,(dt/1.5)));
let v=(K_Save.Meta.music*(ducked?0.28:0.55));
(K_Sfx.musicA.volume=(v*K_Sfx.fade));
(K_Sfx.musicB.volume=(v*(1-K_Sfx.fade)));
if(((K_Sfx.fade>=1)&&K_Sfx.musicB.isPlaying)){K_Sfx.musicB.Stop();}}
}
class K_Balance{
constructor(){}
static EnemyHp(depth,curse){return (((1+(0.13*depth))+((0.0105*depth)*depth))*(1+(0.07*curse)));}
static EnemyDamage(depth,curse){return ((1+(0.065*depth))*(1+(0.06*curse)));}
static WaveBudget(depth){return (6+U.Mathf.RoundToInt((depth*0.5)));}
static Waves(depth){return ((depth<1)?2:((depth<9)?3:4));}
static GoldReward(depth){return (45+(depth*5));}
}
class K_BoonDef{
constructor(){this.id=null;this.name=null;this.perkText=null;this.school=0;this.mods=null;this.perk=22;this.perkValue=0;this.percent=false;this.legendary=false;this.needs=22;}
Describe(power){let parts=[];
for(const m of this.mods){$b.List_Add(parts,K_StatInfo.Text(m[0],(m[1]*power)));}
if((this.perk!==22)){$b.List_Add(parts,$b.String_Replace(K_Lang.T(this.perkText),"{0}",$b.Int32_ToString(U.Mathf.RoundToInt(((this.perkValue*power)*(this.percent?100:1))))));}
return $b.String_Join("\n",parts);}
}
class K_Boons{
constructor(){}
static S(s,id,name,mods){return (()=>{const $o5=new K_BoonDef();($o5.school=s);($o5.id=id);($o5.name=name);($o5.mods=mods);return $o5})();}
static K(s,id,name,p,v,percent,text,mods){return (()=>{const $o6=new K_BoonDef();($o6.school=s);($o6.id=id);($o6.name=name);($o6.perk=p);($o6.perkValue=v);($o6.percent=percent);($o6.perkText=text);($o6.mods=mods);return $o6})();}
static L(s,id,name,p,v,percent,text,mods){let d=K_Boons.K(s,id,name,p,v,percent,text,mods);
(d.legendary=true);
return d;}
static Get(id){let d;if((K_Boons.map===null)){(K_Boons.map=new Map());
for(const b of K_Boons.All){($b.set(K_Boons.map,b.id,b));}}
return (((id!==null)&&$b.Dictionary_TryGetValue(K_Boons.map,id,{get v(){return d},set v($){d=$}}))?d:null);}
static Text(d,power){let t=d.Describe(power);
return $b.String_Replace(t,"{1}",$b.Int32_ToString(U.Mathf.RoundToInt(((d.perkValue*power)*1000))));}
static Roll(rng,run,school,luck,count,min){let pool=[];
for(const b of K_Boons.All){if(((school!==6)&&(b.school!==school))){continue;}
let owned=$b.List_Find(run.boons,((x)=>{return (x.id===b.id);}));
if((b.legendary&&((owned!==null)||(run.Depth<3)))){continue;}
if((((b.id==="t_dash")&&(owned!==null))&&(owned.count>=2))){continue;}
$b.List_Add(pool,b);}
let result=[];
while(((result.length<count)&&(pool.length>0))){let d=pool[$b.Random_Next(rng,pool.length)];
if(((d.legendary&&($b.Random_NextDouble(rng)>(0.28+luck)))&&$b.List_Exists(pool,((x)=>{return !(x.legendary);})))){continue;}
$b.List_Remove(pool,d);
let r=($b.Random_NextDouble(rng)-(luck*0.5));
let rarity=(d.legendary?3:((r<0.1)?2:((r<0.38)?1:0)));
if((!(d.legendary)&&(rarity<min))){(rarity=min);}
let own=$b.List_Find(run.boons,((x)=>{return (x.id===d.id);}));
$b.List_Add(result,(()=>{const $o7=new K_Offer();($o7.def=d);($o7.rarity=rarity);($o7.power=((d.id==="t_dash")?1:K_Boons.RarityPower[rarity]));($o7.owned=((($t8)=>$t8==null||$t8.dead?null:$t8.count)(own)??0));return $o7})());}
return result;}
static Take(run,o){let own=$b.List_Find(run.boons,((x)=>{return (x.id===o.def.id);}));
if((own===null)){$b.List_Add(run.boons,(()=>{const $o9=new K_OwnedBoon();($o9.id=o.def.id);($o9.power=o.power);($o9.count=1);return $o9})());}else {(own.power=(own.power+o.power));
(own.count++);}}
}
class K_EnemyDef{
constructor(){this.id=null;this.name=null;this.brain=0;this.hp=0;this.speed=0;this.damage=0;this.radius=0.4;this.scale=1;this.range=1.6;this.cooldown=1.4;this.windup=0.5;this.cost=1;this.minDepth=0;this.blood=1;this.flying=false;this.boss=false;}
}
class K_Bestiary{
constructor(){}
static Get(id){for(const e of K_Bestiary.All){if((e.id===id)){return e;}}
return K_Bestiary.All[0];}
}
class K_Affixes{
constructor(){}
}
class K_Loot{
constructor(){}
static PerkText(perk,v){let p=(U.Mathf.RoundToInt((v*100))+"%"),n=$b.Int32_ToString(U.Mathf.RoundToInt(v));
switch(perk){case 14:{return K_Lang.F("Po otrzymaniu ciosu zadajesz wokół {0} obrażeń",n,"","");}
case 17:{return K_Lang.F("Tarcza {0} na początku pokoju",n,"","");}
case 9:{return K_Lang.F("Dobijasz zwykłych wrogów poniżej {0} zdrowia",p,"","");}
case 5:{return K_Lang.F("Zabicie wroga leczy {0} zdrowia",K_Lang.Dec($b.Single_ToString(v,"0.#")),"","");}
case 18:{return K_Lang.T("+10% obrażeń za każde 100 złota (do 40%)");}
case 20:{return K_Lang.F("Zaklęcie uderza drugi raz z {0} mocy",p,"","");}
case 4:{return K_Lang.F("Zabici wrogowie wybuchają za {0} obrażeń",n,"","");}
case 19:{return K_Lang.T("Mikstura napełnia pasek gniewu");}
case 15:{return K_Lang.F("Gniew leczy {0} zdrowia",p,"","");}
default:{return "";}}}
static Roll(rng,depth,luck,minRarity){let r=(($b.Random_NextDouble(rng)-(luck*0.4))-(depth*0.006));
let rarity=U.Mathf.Max(minRarity,((r<0.05)?3:((r<0.22)?2:((r<0.55)?1:0))));
let slot=$b.Random_Next(rng,3);
let g=(()=>{const $o22=new K_Gear();($o22.slot=slot);($o22.rarity=rarity);return $o22})();
let nouns=K_Loot.Nouns[slot];
(g.name=(((nouns[$b.Random_Next(rng,nouns.length)]??"")+" ")+(K_Loot.Of[$b.Random_Next(rng,K_Loot.Of.length)]??"")));
let pool=[...K_Loot.Pools[slot]];
let count=(1+U.Mathf.Min(rarity,2));
let scale=(1+(depth*0.035));
for(let i=0;((i<count)&&(pool.length>0));(i++)){let m=pool[$b.Random_Next(rng,pool.length)];
$b.List_Remove(pool,m);
let v=(((m[1]*scale)*(0.85+($b.Random_NextDouble(rng)*0.4)))*(1+(rarity*0.12)));
if((m[1]>=1)){(v=U.Mathf.Max(1,U.Mathf.Round(v)));}
$b.List_Add(g.mods,(()=>{const $o23=new K_Mod();($o23.stat=m[0]);($o23.value=v);return $o23})());}
if((rarity===3)){let fits=$b.Array_FindAll(K_Loot.Uniques,((u)=>{return (u.slot===slot);}));
let pick=fits[$b.Random_Next(rng,fits.length)].$c();
(g.name=pick.name);
(g.perk=pick.perk);
(g.perkValue=pick.value);}
return g;}
static Describe(g){let lines=[];
for(const m of g.mods){$b.List_Add(lines,K_StatInfo.Text(m.stat,m.value));}
if((g.perk>=0)){$b.List_Add(lines,K_Loot.PerkText(g.perk,g.perkValue));}
return $b.String_Join("\n",lines);}
static Scrap(g){return (15+(g.rarity*15));}
}
class K_StatInfo{
constructor(){}
static Flat(s){return ((((s===0)||(s===8))||(s===17))||(s===23));}
static Text(s,v){if(K_StatInfo.Flat(s)){return ((("+"+U.Mathf.RoundToInt(v))+" ")+(K_Lang.T(K_StatInfo.Names[s])??""));}
let p=(v*100);
let sign=(((s===9)||(s===10))?"":"+");
return ((((sign??"")+((((p<9.95)&&(U.Mathf.Abs((p-U.Mathf.Round(p)))>0.05))?K_Lang.Dec($b.Single_ToString(p,"0.#")):$b.Int32_ToString(U.Mathf.RoundToInt(p)))??""))+"% ")+(K_Lang.T(K_StatInfo.Names[s])??""));}
}
class K_StatSheet{
constructor(){this.stats=Array.from({length:24},()=>0);this.perks=Array.from({length:22},()=>0);}
get_Stat(s){return this.stats[s];}
get_Perk(p){return this.perks[p];}
Recalculate(run,meta){$b.Array_Clear(this.stats,0,this.stats.length);
$b.Array_Clear(this.perks,0,this.perks.length);
(this.stats[4]=0.05);
(this.stats[5]=0.6);
(this.stats[8]=1);
for(let i=0;(i<K_MetaShop.All.length);(i++)){let u=K_MetaShop.All[i];
if((u.stat!==24)){(this.stats[u.stat]=(this.stats[u.stat]+(u.perLevel*meta.upgrades[i])));}}
for(const b of run.boons){let d=K_Boons.Get(b.id);
if((d===null)){continue;}
for(const m of d.mods){(this.stats[m[0]]=(this.stats[m[0]]+(m[1]*b.power)));}
if((d.perk!==22)){(this.perks[d.perk]=(this.perks[d.perk]+(d.perkValue*b.power)));}}
for(const g of run.gear){for(const m of g.mods){if(((m.stat>=0)&&(m.stat<this.stats.length))){(this.stats[m.stat]=(this.stats[m.stat]+m.value));}}
if(((g.perk>=0)&&(g.perk<this.perks.length))){(this.perks[g.perk]=(this.perks[g.perk]+g.perkValue));}}
this.Cap(7,0.6);
this.Cap(20,0.45);
this.Cap(9,0.6);
this.Cap(10,0.6);
this.Cap(6,0.12);
this.Cap(3,0.6);
this.Cap(2,1.2);}
Cap(s,max){if((this.stats[s]>max)){(this.stats[s]=max);}}
}
class K_WeaponDef{
constructor(){this.id=null;this.name=null;this.text=null;this.skillName=null;this.skillText=null;this.cost=0;this.combo=null;this.skill=0;this.skillCooldown=0;this.ranged=false;}
}
class K_Weapons{
constructor(){}
}
class K_SpellDef{
constructor(){this.kind=0;this.name=null;this.text=null;this.icon=null;this.cooldown=0;this.damage=0;this.color=0;}
}
class K_Spells{
constructor(){}
}
class K_MetaUpgrade{
constructor(){this.name=null;this.text=null;this.icon=null;this.max=0;this.cost=0;this.stat=24;this.perLevel=0;}
Price(level){return (this.cost*(level+1));}
}
class K_MetaShop{
constructor(){}
}
class K_Game_Timer{
constructor(){this.t=0;this.act=null;}
}
class K_Ui{
constructor(game,host){this.openGroup=null;this.openRoot=null;this.openT=0;this.back=null;this.page=0;this.Pick=null;this.g=null;this.canvas=null;this.root=null;this.safe=null;this.world=null;this.hud=null;this.panels=null;this.fade=null;this.fadeGroup=null;this.hudGroup=null;this.fadeT=1;this.nums=[];this.freeNums=[];this.bars=[];this.tags=[];this.hpFill=null;this.hpGhost=null;this.shieldFill=null;this.rageFill=null;this.bossFill=null;this.bossGhost=null;this.hpText=null;this.goldText=null;this.soulText=null;this.goalText=null;this.comboText=null;this.bossName=null;this.fpsText=null;this.useText=null;this.stepText=null;this.bossRoot=null;this.useRoot=null;this.comboRoot=null;this.stick=null;this.attack=null;this.dash=null;this.skill=null;this.spell=null;this.ult=null;this.potion=null;this.steps=[];this.hpShown=1;this.bossShown=1;this.fpsT=0;this.fpsN=0;this.toast=null;this.banner=null;this.bannerSub=null;this.toastG=null;this.bannerG=null;this.toastT=0;this.bannerT=0;this.lastSafe=new U.Rect();{(this.g=game);
let go=new U.GameObject("Interfejs",[]);
go.transform.SetParent(host,false);
(this.canvas=go.AddComponent(U.Canvas));
(this.canvas.renderMode=0);
(this.canvas.sortingOrder=10);
let sc=go.AddComponent(U.CanvasScaler);
(sc.uiScaleMode=0);
(sc.referenceResolution=new U.Vector2(1920,1080));
(sc.screenMatchMode=0);
go.AddComponent(U.GraphicRaycaster);
(this.root=go.GetComponent(U.RectTransform));
let ev=new U.GameObject("EventSystem",[]);
ev.transform.SetParent(host,false);
(ev.AddComponent(U.EventSystem).pixelDragThreshold=6);
ev.AddComponent(U.InputSystemUIInputModule).AssignDefaultActions();
(this.world=K_Ui.Full("Świat",this.root));
this.world.gameObject.AddComponent(U.Canvas);
(this.safe=K_Ui.Full("BezpiecznyObszar",this.root));
(this.hud=K_Ui.Full("HUD",this.safe));
(this.hudGroup=this.hud.gameObject.AddComponent(U.CanvasGroup));
(this.panels=K_Ui.Full("Panele",this.root));
this.BuildHud();
(this.banner=K_Ui.Label(this.root,"",92,K_Ui.Gold,new U.Vector2(0.5,0.5),new U.Vector2(0,190),new U.Vector2(1700,130),3,true));
(this.bannerSub=K_Ui.Label(this.banner.rectTransform,"",40,K_Ui.Paper,new U.Vector2(0.5,0.5),new U.Vector2(0,88),new U.Vector2(1200,60),3,false));
(this.bannerG=this.banner.gameObject.AddComponent(U.CanvasGroup));
(this.bannerG.alpha=0);
(this.bannerG.blocksRaycasts=false);
(this.toast=K_Ui.Label(this.root,"",50,K_Ui.Paper,new U.Vector2(0.5,0.5),new U.Vector2(0,300),new U.Vector2(1400,80),3,true));
(this.toastG=this.toast.gameObject.AddComponent(U.CanvasGroup));
(this.toastG.alpha=0);
(this.toastG.blocksRaycasts=false);
(this.fade=K_Ui.Img(this.root,null,K_P.FromHex("050408"),new U.Vector2(0.5,0.5),U.Vector2.zero,U.Vector2.zero));
K_Ui.Stretch(this.fade.rectTransform);
(this.fade.raycastTarget=false);
(this.fadeGroup=this.fade.gameObject.AddComponent(U.CanvasGroup));
(this.fadeGroup.blocksRaycasts=false);}}
Open(onBack,dim){this.ClosePanels();
(this.back=onBack);
let r=K_Ui.Full("Panel",this.panels);
let i=r.gameObject.AddComponent(U.Image);
(i.color=new U.Color(0.02,0.015,0.04,dim));
(this.openGroup=r.gameObject.AddComponent(U.CanvasGroup));
(this.openGroup.alpha=0);
(this.openT=0);
let inner=K_Ui.Full("Treść",r);
(inner.anchorMin=this.safe.anchorMin.$c());
(inner.anchorMax=this.safe.anchorMax.$c());
(this.openRoot=inner);
return inner;}
ClosePanels(){for(let i=(this.panels.childCount-1);(i>=0);(i--)){let c=this.panels.GetChild(i).gameObject;
c.SetActive(false);
U.Object.Destroy(c);}
(this.openGroup=null);
(this.openRoot=null);
(this.back=null);}
Back(){(($t43)=>$t43==null||$t43.dead?null:$t43())(this.back);}
Animate(dt){if($eq(this.openGroup,null)){return;}
(this.openT=U.Mathf.Min(1,(this.openT+(dt*5))));
let k=(1-((1-this.openT)*(1-this.openT)));
(this.openGroup.alpha=k);
(this.openRoot.localScale=U.Vector3.op_Multiply(U.Vector3.one,(0.96+(0.04*k))));}
get PanelOpen(){return !$eq(this.openGroup,null);}
static C(s,c){return (((("<color=#"+(U.ColorUtility.ToHtmlStringRGB(c)??""))+">")+(s??""))+"</color>");}
Purse(r){K_Ui.Img(r,"soul",K_P.Colors[54],U.Vector2.one,new U.Vector2((-190),(-40)),new U.Vector2(56,56));
K_Ui.Label(r,$b.Int32_ToString(K_Save.Meta.souls),48,K_Ui.Paper,U.Vector2.one,new U.Vector2((-40),(-38)),new U.Vector2(140,60),2,false);}
static Header(r,t,sub){K_Ui.Label(r,t,66,K_Ui.Gold,K_Ui.TopMid,new U.Vector2(0,(-34)),new U.Vector2(1300,84),3,true);
if((sub!==null)){K_Ui.Label(r,sub,36,K_Ui.Dim,K_Ui.TopMid,new U.Vector2(0,(-118)),new U.Vector2(1300,48),3,false);}}
ShowTitle(){const Row=(t,a,main)=>{K_Ui.Btn(r,t,K_Ui.LeftMid,new U.Vector2(110,y),new U.Vector2(520,(main?118:100)),a,main,(main?48:42),"click");
(y=(y-(main?132:114)));
return;};
this.hud.gameObject.SetActive(false);
let r=this.Open(null,0);
(this.openGroup.GetComponent(U.Image).raycastTarget=false);
let m=K_Save.Meta;
let shade=K_Ui.Img(r,"fade_left",new U.Color(0.02,0.015,0.04,0.92),K_Ui.LeftMid,U.Vector2.zero,U.Vector2.zero);
(shade.preserveAspect=false);
(shade.rectTransform.anchorMin=new U.Vector2((-0.1),(-0.1)));
(shade.rectTransform.anchorMax=new U.Vector2(0.62,1.1));
(shade.rectTransform.offsetMin=(shade.rectTransform.offsetMax=U.Vector2.zero));
K_Ui.Label(r,"KRYPTA",132,K_Ui.Paper,K_Ui.LeftMid,new U.Vector2(110,390),new U.Vector2(1000,150),2,true);
K_Ui.Label(r,"POPIOŁÓW",132,K_Ui.Gold,K_Ui.LeftMid,new U.Vector2(110,262),new U.Vector2(1000,150),2,true);
let y=(K_Save.Run.active?120:90);
if(K_Save.Run.active){Row("Kontynuuj",(()=>{this.g.ContinueRun();
return;}),true);
Row("Nowa wyprawa",(()=>{this.ShowWeapons();
return;}),false);}else {Row("Nowa wyprawa",(()=>{this.ShowWeapons();
return;}),true);}
Row("Ołtarz dusz",((r)=>(...a)=>r.ShowMeta(...a))(this),false);
Row("Ustawienia",(()=>{this.ShowSettings(((r)=>(...a)=>r.ShowTitle(...a))(this));
return;}),false);
K_Ui.Img(r,"soul",K_P.Colors[54],K_Ui.LeftMid,new U.Vector2(116,(y-14)),new U.Vector2(50,50));
K_Ui.Label(r,K_Lang.F("{0} dusz     Wyprawy: {1}     Zwycięstwa: {2}",$b.Int32_ToString(m.souls),$b.Int32_ToString(m.runs),$b.Int32_ToString(m.wins)),36,K_Ui.Dim,K_Ui.LeftMid,new U.Vector2(180,(y-14)),new U.Vector2(900,50),2,false);}
static CurseText(c){const Pct=(v)=>{return $b.Int32_ToString(U.Mathf.RoundToInt(((v*c)*100)));};
if((c===0)){return K_Lang.F("Klątwa {0}: brak","0","","");}
return K_Lang.F("Klątwa {0}: wrogowie +{1}, dusze +{2}%",$b.Int32_ToString(c),K_Lang.F("{0}% zdrowia i +{1}% obrażeń",Pct(0.07),Pct(0.06),""),Pct(0.15));}
ShowWeapons(){let r=this.Open(((r)=>(...a)=>r.ShowTitle(...a))(this),0.72);
K_Ui.Header(r,"Wybierz broń",null);
this.Purse(r);
let m=K_Save.Meta;
for(let i=0;(i<K_Weapons.All.length);(i++)){let k=i;
let w=K_Weapons.All[i];
let own=m.weapons[i],on=(m.weapon===i);
let c=K_Ui.Panel(r,K_Ui.Mid,new U.Vector2(((i-1.5)*440),34),new U.Vector2(420,640),(on?K_Ui.Gold.$c():K_Ui.Line.$c()),0.94);
K_Ui.Img(c,("w_"+(w.id??"")),(own?K_Ui.Paper.$c():K_Ui.Dim.$c()),K_Ui.TopMid,new U.Vector2(0,(-34)),new U.Vector2(140,140));
K_Ui.Label(c,w.name,34,(on?K_Ui.Gold.$c():K_Ui.Paper.$c()),K_Ui.TopMid,new U.Vector2(0,(-186)),new U.Vector2(390,50),3,true);
K_Ui.Label(c,w.text,32,K_Ui.Paper,K_Ui.TopMid,new U.Vector2(0,(-246)),new U.Vector2(370,130),1,false);
K_Ui.Label(c,(((K_Ui.C(K_Lang.T(w.skillName),K_P.Colors[35])??"")+"\n")+(K_Lang.T(w.skillText)??"")),31,K_Ui.Dim,K_Ui.TopMid,new U.Vector2(0,(-384)),new U.Vector2(370,140),1,false);
if(on){K_Ui.Label(c,"Wybrana",38,K_Ui.Gold,K_Ui.BotMid,new U.Vector2(0,40),new U.Vector2(360,60),3,true);}else {if(own){K_Ui.Btn(c,"Wybierz",K_Ui.BotMid,new U.Vector2(0,26),new U.Vector2(340,90),(()=>{(m.weapon=k);
K_Save.WriteMeta();
this.g.PreviewWeapon();
this.ShowWeapons();
return;}),false,40,"click");}else {let b=K_Ui.Btn(c,K_Lang.F("{0} dusz",$b.Int32_ToString(w.cost),"",""),K_Ui.BotMid,new U.Vector2(0,26),new U.Vector2(340,90),(()=>{(m.souls=(m.souls-w.cost));
(m.weapons[k]=true);
(m.weapon=k);
K_Save.WriteMeta();
this.g.PreviewWeapon();
K_Sfx.Play("boon",1,1,0.08);
this.ShowWeapons();
return;}),false,40,"click");
(b.interactable=(m.souls>=w.cost));}}}
if((m.maxCurse>0)){K_Ui.Label(r,K_Ui.CurseText(m.curse),34,K_Ui.Paper,K_Ui.BotMid,new U.Vector2((-520),58),new U.Vector2(560,50),3,false);
K_Ui.Btn(r,"-",K_Ui.BotMid,new U.Vector2((-860),38),new U.Vector2(90,90),(()=>{(m.curse=U.Mathf.Max(0,(m.curse-1)));
this.ShowWeapons();
return;}),false,40,"click");
K_Ui.Btn(r,"+",K_Ui.BotMid,new U.Vector2((-180),38),new U.Vector2(90,90),(()=>{(m.curse=U.Mathf.Min(m.maxCurse,(m.curse+1)));
this.ShowWeapons();
return;}),false,40,"click");}
K_Ui.Btn(r,"Powrót",K_Ui.BotMid,new U.Vector2(((m.maxCurse>0)?130:(-250)),30),new U.Vector2(((m.maxCurse>0)?300:420),108),((r)=>(...a)=>r.ShowTitle(...a))(this),false,40,"click");
K_Ui.Btn(r,"Wyrusz",K_Ui.BotMid,new U.Vector2(((m.maxCurse>0)?530:250),30),new U.Vector2(420,108),(()=>{this.g.NewRun();
return;}),true,48,"click");}
ShowMeta(){let r=this.Open(((r)=>(...a)=>r.ShowTitle(...a))(this),0.72);
K_Ui.Header(r,"Ołtarz dusz","Ulepszenia zostają na zawsze");
this.Purse(r);
let m=K_Save.Meta;
for(let i=0;(i<K_MetaShop.All.length);(i++)){let k=i;
let u=K_MetaShop.All[i];
let lv=m.upgrades[i];
let max=(lv>=u.max);
let price=u.Price(lv);
let c=K_Ui.Panel(r,K_Ui.Mid,new U.Vector2((((i%4)-1.5)*440),((i<4)?150:(-190))),new U.Vector2(420,320),(max?K_Ui.Gold.$c():K_Ui.Line.$c()),0.94);
K_Ui.Img(c,u.icon,(max?K_Ui.Gold.$c():K_Ui.Paper.$c()),new U.Vector2(0,1),new U.Vector2(26,(-26)),new U.Vector2(84,84));
K_Ui.Label(c,u.name,38,K_Ui.Paper,new U.Vector2(0,1),new U.Vector2(126,(-24)),new U.Vector2(280,48),2,true);
K_Ui.Label(c,K_Lang.F("Poziom {0}/{1}",$b.Int32_ToString(lv),$b.Int32_ToString(u.max),""),32,K_Ui.Dim,new U.Vector2(0,1),new U.Vector2(126,(-72)),new U.Vector2(280,40),2,false);
K_Ui.Label(c,u.text,33,K_Ui.Paper,K_Ui.TopMid,new U.Vector2(0,(-124)),new U.Vector2(370,80),3,false);
let b=K_Ui.Btn(c,(max?"Maksimum":K_Lang.F("{0} dusz",$b.Int32_ToString(price),"","")),K_Ui.BotMid,new U.Vector2(0,22),new U.Vector2(360,84),(()=>{(m.souls=(m.souls-price));
(m.upgrades[k]++);
K_Save.WriteMeta();
K_Sfx.Play("boon",1,1,0.08);
this.ShowMeta();
return;}),false,36,"click");
(b.interactable=(!(max)&&(m.souls>=price)));}
K_Ui.Btn(r,"Powrót",K_Ui.BotMid,new U.Vector2(0,26),new U.Vector2(420,104),((r)=>(...a)=>r.ShowTitle(...a))(this),false,40,"click");}
ShowSettings(done){const Row=(name,value,less,more)=>{K_Ui.Label(c,name,40,K_Ui.Paper,new U.Vector2(0,1),new U.Vector2(70,(y-16)),new U.Vector2(480,60),2,false);
K_Ui.Btn(c,"-",new U.Vector2(1,1),new U.Vector2((-400),y),new U.Vector2(92,88),(()=>{less();
Redo();
return;}),false,40,"click");
K_Ui.Label(c,value,38,K_Ui.Gold,new U.Vector2(1,1),new U.Vector2((-172),(y-16)),new U.Vector2(218,60),3,false);
K_Ui.Btn(c,"+",new U.Vector2(1,1),new U.Vector2((-64),y),new U.Vector2(92,88),(()=>{more();
Redo();
return;}),false,40,"click");
(y=(y-104));
return;};
const Redo=()=>{K_Save.WriteMeta();
K_Game.ApplyQuality();
this.ShowSettings(done);
return;};
const Pct=(v)=>{return (U.Mathf.RoundToInt((v*100))+"%");};
const St=(v,d)=>{return U.Mathf.Clamp01((U.Mathf.Round(((v+d)*10))/10));};
let r=this.Open(done,0.8);
let m=K_Save.Meta;
let c=K_Ui.Panel(r,K_Ui.Mid,U.Vector2.zero,new U.Vector2(1120,1024),null,0.94);
K_Ui.Label(c,"Ustawienia",62,K_Ui.Gold,K_Ui.TopMid,new U.Vector2(0,(-26)),new U.Vector2(900,80),3,true);
let y=(-128);
Row("Muzyka",Pct(m.music),(()=>{(m.music=St(m.music,(-0.1)));
return;}),(()=>{(m.music=St(m.music,0.1));
return;}));
Row("Efekty dźwiękowe",Pct(m.sfx),(()=>{(m.sfx=St(m.sfx,(-0.1)));
return;}),(()=>{(m.sfx=St(m.sfx,0.1));
return;}));
Row("Wstrząsy ekranu",Pct(m.shake),(()=>{(m.shake=St(m.shake,(-0.2)));
return;}),(()=>{(m.shake=St(m.shake,0.2));
return;}));
Row("Jakość grafiki",["Niska","Średnia","Wysoka"][U.Mathf.Clamp(m.quality,0,2)],(()=>{(m.quality=U.Mathf.Max(0,(m.quality-1)));
return;}),(()=>{(m.quality=U.Mathf.Min(2,(m.quality+1)));
return;}));
Row("Wibracje",(m.vibration?"Tak":"Nie"),(()=>{(m.vibration=false);
return;}),(()=>{(m.vibration=true);
return;}));
Row("Licznik klatek",(m.showFps?"Tak":"Nie"),(()=>{(m.showFps=false);
return;}),(()=>{(m.showFps=true);
return;}));
Row("Język",(K_Lang.En?"English":"Polski"),(()=>{(m.lang=(K_Lang.En?1:2));
return;}),(()=>{(m.lang=(K_Lang.En?1:2));
return;}));
K_Ui.Btn(c,"Gotowe",K_Ui.BotMid,new U.Vector2(0,28),new U.Vector2(420,104),done,true,40,"click");}
Card(r,x,icon,tint,top,name,body,foot,act,h){let c=K_Ui.Panel(r,K_Ui.Mid,new U.Vector2(x,(-10)),new U.Vector2(520,h),tint,0.94);
let b=c.gameObject.AddComponent(U.Button);
(b.targetGraphic=c.GetComponent(U.Image));
b.onClick.AddListener((()=>{act();
return;}));
let col=b.colors.$c();
(col.pressedColor=new U.Color(0.7,0.7,0.7,1));
(b.colors=col.$c());
K_Ui.Img(c,"circle",new U.Color((tint.r*0.25),(tint.g*0.25),(tint.b*0.25),1),K_Ui.TopMid,new U.Vector2(0,(-34)),new U.Vector2(156,156));
K_Ui.Img(c,icon,tint,K_Ui.TopMid,new U.Vector2(0,(-62)),new U.Vector2(100,100));
K_Ui.Label(c,top,32,tint,K_Ui.TopMid,new U.Vector2(0,(-200)),new U.Vector2(480,40),3,false);
K_Ui.Label(c,name,40,K_Ui.Paper,K_Ui.TopMid,new U.Vector2(0,(-238)),new U.Vector2(490,92),3,true);
K_Ui.Label(c,body,36,K_Ui.Paper,K_Ui.TopMid,new U.Vector2(0,(-338)),new U.Vector2(460,200),1,false);
if((foot!==null)){K_Ui.Label(c,foot,32,K_Ui.Dim,K_Ui.BotMid,new U.Vector2(0,26),new U.Vector2(480,40),3,false);}}
ShowBoons(offers,sc,min,source,price){this.g.Choice();
let r=this.Open((()=>{this.g.Resume();
return;}),0.72);
K_Ui.Header(r,((sc===6)?"Wybierz dar":K_Lang.F("Dar mocy: {0}",K_Lang.T(K_Boons.SchoolName[sc]),"","")),((price>0)?K_Lang.F("Cena: {0} zł. Masz {1}",$b.Int32_ToString(price),$b.Int32_ToString(this.g.Run.gold),""):null));
for(let i=0;(i<offers.length);(i++)){let o=offers[i].$c();
let rc=K_Boons.RarityColor[o.rarity].$c();
this.Card(r,((i-((offers.length-1)/2))*550),K_Boons.SchoolIcon[o.def.school],rc,(((K_Ui.C(K_Lang.T(K_Boons.SchoolName[o.def.school]),K_P.Colors[K_Boons.SchoolColor[o.def.school]])??"")+"  ")+(K_Lang.T(K_Boons.RarityName[o.rarity])??"")),o.def.name,K_Boons.Text(o.def,o.power),((o.owned>0)?"Wzmacnia posiadany dar":"Nowy"),(()=>{this.g.TakeBoon(o,source,price);
return;}),600);}
(this.Pick=((i)=>{this.g.TakeBoon(offers[U.Mathf.Clamp(i,0,(offers.length-1))],source,price);
return;}));
let b=K_Ui.Btn(r,K_Lang.F("Losuj ponownie ({0})",$b.Int32_ToString(this.g.Run.rerolls),"",""),K_Ui.BotMid,new U.Vector2((-260),34),new U.Vector2(480,104),(()=>{(this.g.Run.rerolls--);
this.g.OfferBoons(sc,min,source,price);
return;}),false,38,"click");
(b.interactable=(this.g.Run.rerolls>0));
K_Ui.Btn(r,"Później",K_Ui.BotMid,new U.Vector2(260,34),new U.Vector2(480,104),(()=>{this.g.Resume();
return;}),false,38,"click");}
ShowGear(gear,source){this.g.Choice();
let r=this.Open((()=>{this.g.Resume();
return;}),0.72);
let old=$b.List_Find(this.g.Run.gear,((x)=>{return (x.slot===gear.slot);}));
K_Ui.Header(r,K_Loot.SlotName[gear.slot],((source.price>0)?K_Lang.F("Cena: {0} zł. Masz {1}",$b.Int32_ToString(source.price),$b.Int32_ToString(this.g.Run.gold),""):null));
this.Card(r,((old!==null)?(-290):0),K_Loot.SlotIcon[gear.slot],K_Boons.RarityColor[gear.rarity],K_Lang.F("Znalezisko  {0}",K_Lang.T(K_Boons.RarityName[gear.rarity]),"",""),K_Lang.Gear(gear.name),K_Loot.Describe(gear),"Dotknij, aby założyć",(()=>{this.g.Equip(gear,source);
return;}),690);
if((old!==null)){this.Card(r,290,K_Loot.SlotIcon[old.slot],K_Boons.RarityColor[old.rarity],K_Lang.F("Teraz nosisz  {0}",K_Lang.T(K_Boons.RarityName[old.rarity]),"",""),K_Lang.Gear(old.name),K_Loot.Describe(old),"Dotknij, aby zachować",(()=>{this.g.Resume();
return;}),690);}
(this.Pick=((i)=>{this.g.Equip(gear,source);
return;}));
let shop=(source.price>0);
K_Ui.Btn(r,(shop?"Kup i załóż":"Załóż"),K_Ui.BotMid,new U.Vector2((shop?(-230):(-460)),34),new U.Vector2(430,104),(()=>{this.g.Equip(gear,source);
return;}),true,40,"click");
if(!(shop)){K_Ui.Btn(r,K_Lang.F("Rozbij na {0} złota",$b.Int32_ToString(K_Loot.Scrap(gear)),"",""),K_Ui.BotMid,new U.Vector2(0,34),new U.Vector2(460,104),(()=>{this.g.Scrap(gear,source);
return;}),false,36,"click");}
K_Ui.Btn(r,"Zostaw",K_Ui.BotMid,new U.Vector2((shop?230:460),34),new U.Vector2(430,104),(()=>{this.g.Resume();
return;}),false,40,"click");}
ShowSpell(s,source){const D=(d)=>{return (((K_Lang.T(d.text)??"")+"\n")+(K_Ui.C(K_Lang.F("Odnowienie: {0} s",K_Lang.Dec($b.Single_ToString(d.cooldown,"0.#")),"",""),K_Ui.Dim)??""));};
this.g.Choice();
let r=this.Open((()=>{this.g.Resume();
return;}),0.72);
let old=this.g.Player.Spell;
let has=(old.kind!==0);
K_Ui.Header(r,"Zaklęcie",null);
this.Card(r,(has?(-290):0),s.icon,K_P.Colors[s.color],"Znalezione",s.name,D(s),"Dotknij, aby poznać",(()=>{this.g.Learn(s,source);
return;}),600);
if(has){this.Card(r,290,old.icon,K_P.Colors[old.color],"Znasz teraz",old.name,D(old),"Dotknij, aby zachować",(()=>{this.g.Used(source);
this.g.Resume();
return;}),600);}
(this.Pick=((i)=>{this.g.Learn(s,source);
return;}));
K_Ui.Btn(r,"Później",K_Ui.BotMid,new U.Vector2(0,34),new U.Vector2(430,104),(()=>{this.g.Resume();
return;}),false,40,"click");}
ShowRest(p){this.g.Choice();
let r=this.Open((()=>{this.g.Resume();
return;}),0.72);
K_Ui.Header(r,"Ognisko","Wybierz jedno");
let run=this.g.Run;
let pl=this.g.Player;
let heal=(()=>{pl.Heal((pl.MaxHp*0.45),false);
this.g.Used(p);
this.g.Resume();
return;}),temper=(()=>{if((run.boons.length===0)){this.Toast("Nie masz jeszcze darów",K_Ui.Paper);
return;}
let b=run.boons[U.Random.RangeInt(0,run.boons.length)];
let d=K_Boons.Get(b.id);
if(((d!==null)&&(b.id!=="t_dash"))){(b.power=(b.power+(d.legendary?0.5:1.2)));}
pl.Refresh();
this.g.Used(p);
this.g.Resume();
this.Toast(K_Lang.F("Wzmocniono: {0}",((d===null)?"":K_Lang.T(d.name)),"",""),K_Ui.Gold);
return;}),brew=(()=>{(run.potions=(run.potions+2));
this.g.Used(p);
this.g.Resume();
return;});
this.Card(r,(-550),"heart",K_P.Colors[44],"Odpoczynek","Ogrzej się","Odzyskaj 45% zdrowia",null,heal,520);
this.Card(r,0,"steel",K_P.Colors[34],"Hartowanie","Wzmocnij dar","Losowy posiadany dar staje się dużo silniejszy",null,temper,520);
this.Card(r,550,"potion",K_P.Colors[41],"Warzenie","Zapas","+2 mikstury",null,brew,520);
(this.Pick=((i)=>{if((pl.Hp<(pl.MaxHp*0.6))){heal();}else {temper();}
if((this.g.State===2)){heal();}
return;}));
K_Ui.Btn(r,"Później",K_Ui.BotMid,new U.Vector2(0,34),new U.Vector2(430,104),(()=>{this.g.Resume();
return;}),false,40,"click");}
ShowAltar(p){this.g.Choice();
let r=this.Open((()=>{this.g.Resume();
return;}),0.72);
K_Ui.Header(r,"Ołtarz krwi","Zdrowie za moc");
let pl=this.g.Player;
let cost=U.Mathf.RoundToInt((pl.MaxHp*0.3));
let blood=(()=>{if((pl.Hp<=(cost+1))){this.Toast("Masz za mało zdrowia",K_P.Colors[46]);
return;}
(pl.Hp=(pl.Hp-cost));
this.g.Resume();
(p.label="Odbierz dar");
(p.use=((x)=>{this.g.OfferBoons(6,2,x,0);
return;}));
p.use(p);
return;}),souls=(()=>{if((pl.Hp<=((cost/2)+1))){this.Toast("Masz za mało zdrowia",K_P.Colors[46]);
return;}
(pl.Hp=(pl.Hp-(cost/2)));
this.g.Hazards.Drop(p.pos,2,(10+(this.g.Run.act*4)),6);
this.g.Used(p);
this.g.Resume();
return;});
this.Card(r,(-290),"altar",K_P.Colors[41],"Wielka ofiara","Pakt",K_Lang.F("Tracisz {0} zdrowia i wybierasz epicki dar",$b.Int32_ToString(cost),"",""),null,blood,520);
this.Card(r,290,"soul",K_P.Colors[54],"Mała ofiara","Danina",K_Lang.F("Tracisz {0} zdrowia i zyskujesz {1} dusz",$b.Int32_ToString(U.Mathf.RoundToInt((cost/2))),$b.Int32_ToString((10+(this.g.Run.act*4))),""),null,souls,520);
(this.Pick=((i)=>{if((pl.Hp>(cost*2))){blood();}else {this.g.Used(p);
this.g.Resume();}
return;}));
K_Ui.Btn(r,"Odejdź",K_Ui.BotMid,new U.Vector2(0,34),new U.Vector2(430,104),(()=>{this.g.Used(p);
this.g.Resume();
return;}),false,40,"click");}
ShowPause(){(this.page=0);
this.Pause();}
Pause(){let r=this.Open((()=>{this.g.Resume();
return;}),0.84);
let run=this.g.Run;
let pl=this.g.Player;
K_Ui.Label(r,"Pauza",62,K_Ui.Gold,new U.Vector2(0,1),new U.Vector2(60,(-30)),new U.Vector2(500,80),2,true);
let stats=((K_Lang.F("Obrażenia +{0}%     Krytyk {1}%",$b.Int32_ToString(U.Mathf.RoundToInt((pl.Stats.get_Stat(1)*100))),$b.Int32_ToString(U.Mathf.RoundToInt((pl.Stats.get_Stat(4)*100))),"")??"")+(K_Lang.F("     Redukcja {0}%     Szybkość ataku +{1}%",$b.Int32_ToString(U.Mathf.RoundToInt((pl.Stats.get_Stat(7)*100))),$b.Int32_ToString(U.Mathf.RoundToInt((pl.Stats.get_Stat(2)*100))),"")??""));
K_Ui.Label(r,stats,32,K_Ui.Paper,new U.Vector2(0,1),new U.Vector2(60,(-112)),new U.Vector2(1300,44),2,false);
for(let i=0;(i<3);(i++)){let gr=$b.List_Find(run.gear,((x)=>{return (x.slot===i);}));
let c=K_Ui.Panel(r,new U.Vector2(0,1),new U.Vector2((60+(i*450)),(-166)),new U.Vector2(436,246),((gr!==null)?K_Boons.RarityColor[gr.rarity].$c():K_Ui.Line.$c()),0.94);
K_Ui.Img(c,K_Loot.SlotIcon[i],((gr!==null)?K_Boons.RarityColor[gr.rarity].$c():K_Ui.Dim.$c()),new U.Vector2(0,1),new U.Vector2(18,(-18)),new U.Vector2(60,60));
K_Ui.Label(c,((gr!==null)?K_Lang.Gear(gr.name):K_Lang.F("{0}: brak",K_Lang.T(K_Loot.SlotName[i]),"","")),30,K_Ui.Paper,new U.Vector2(0,1),new U.Vector2(90,(-14)),new U.Vector2(330,70),2,false);
if((gr!==null)){K_Ui.Label(c,K_Loot.Describe(gr),26,K_Ui.Dim,new U.Vector2(0,1),new U.Vector2(20,(-84)),new U.Vector2(404,156),0,false);}}
let per=9;
let pages=U.Mathf.Max(1,Math.trunc(((run.boons.length+9)-1)/9));
(this.page=(((this.page%pages)+pages)%pages));
if((run.boons.length===0)){K_Ui.Label(r,"Nie masz jeszcze darów. Zdobędziesz je po pokonaniu wrogów.",34,K_Ui.Dim,new U.Vector2(0,1),new U.Vector2(60,(-450)),new U.Vector2(1300,50),2,false);}
for(let i=0;((i<9)&&(((this.page*9)+i)<run.boons.length));(i++)){let b=run.boons[((this.page*9)+i)];
let d=K_Boons.Get(b.id);
if((d===null)){continue;}
let c=K_Ui.Panel(r,new U.Vector2(0,1),new U.Vector2((60+((i%3)*450)),((-424)-(Math.trunc(i/3)*178))),new U.Vector2(436,168),K_P.Colors[K_Boons.SchoolColor[d.school]],0.85);
K_Ui.Img(c,K_Boons.SchoolIcon[d.school],K_P.Colors[K_Boons.SchoolColor[d.school]],new U.Vector2(0,1),new U.Vector2(16,(-14)),new U.Vector2(46,46));
K_Ui.Label(c,((K_Lang.T(d.name)??"")+(((b.count>1)?("  x"+b.count):"")??"")),32,K_Ui.Paper,new U.Vector2(0,1),new U.Vector2(72,(-14)),new U.Vector2(350,44),2,false);
K_Ui.Label(c,K_Boons.Text(d,b.power),26,K_Ui.Dim,new U.Vector2(0,1),new U.Vector2(18,(-66)),new U.Vector2(404,104),0,false);}
if((pages>1)){K_Ui.Btn(r,K_Lang.F("Dary {0}/{1}",$b.Int32_ToString((this.page+1)),$b.Int32_ToString(pages),""),U.Vector2.zero,new U.Vector2(60,18),new U.Vector2(436,84),(()=>{(this.page++);
this.Pause();
return;}),false,34,"click");}
let a=new U.Vector2(1,0.5);
K_Ui.Btn(r,"Wznów",a,new U.Vector2((-60),160),new U.Vector2(400,124),(()=>{this.g.Resume();
return;}),true,48,"click");
K_Ui.Btn(r,"Ustawienia",a,new U.Vector2((-60),20),new U.Vector2(400,104),(()=>{this.ShowSettings(((r)=>(...a)=>r.Pause(...a))(this));
return;}),false,40,"click");
K_Ui.Btn(r,"Zakończ",a,new U.Vector2((-60),(-100)),new U.Vector2(400,104),((r)=>(...a)=>r.Confirm(...a))(this),false,40,"click");
K_Ui.Label(r,"Zapis gry powstaje przy wejściu do każdego pokoju.",28,K_Ui.Dim,a,new U.Vector2((-60),(-230)),new U.Vector2(400,110),1,false);}
Confirm(){let r=this.Open(((r)=>(...a)=>r.Pause(...a))(this),0.86);
let c=K_Ui.Panel(r,K_Ui.Mid,U.Vector2.zero,new U.Vector2(1000,440),null,0.94);
K_Ui.Label(c,"Zakończyć wyprawę?",54,K_Ui.Gold,K_Ui.TopMid,new U.Vector2(0,(-44)),new U.Vector2(940,70),3,true);
K_Ui.Label(c,"Stracisz dary, złoto i ekwipunek. Zdobyte dusze zostaną.",36,K_Ui.Paper,K_Ui.TopMid,new U.Vector2(0,(-136)),new U.Vector2(880,100),3,false);
K_Ui.Btn(c,"Zakończ",K_Ui.BotMid,new U.Vector2((-230),40),new U.Vector2(420,108),(()=>{this.g.Abandon();
return;}),true,40,"click");
K_Ui.Btn(c,"Wróć",K_Ui.BotMid,new U.Vector2(230,40),new U.Vector2(420,108),((r)=>(...a)=>r.Pause(...a))(this),false,40,"click");}
ShowEnd(won){this.hud.gameObject.SetActive(false);
let r=this.Open((()=>{this.g.Fade(((r)=>(...a)=>r.ShowTitle(...a))(this.g));
return;}),0.8);
let run=this.g.Run;
K_Ui.Label(r,(won?"ZWYCIĘSTWO":"POLEGŁEŚ"),120,(won?K_Ui.Gold.$c():K_P.Colors[40].$c()),K_Ui.Mid,new U.Vector2(0,340),new U.Vector2(1500,150),3,true);
K_Ui.Label(r,(won?"Władca Popiołów upadł. Odblokowano wyższą klątwę.":K_Lang.F("{0}, pokój {1} z {2}",K_Lang.T(K_Balance.ActName[run.act]),$b.Int32_ToString((run.step+1)),$b.Int32_ToString(7))),42,K_Ui.Paper,K_Ui.Mid,new U.Vector2(0,240),new U.Vector2(1400,60),3,false);
let t=U.Mathf.RoundToInt(run.time);
let rows=[["Czas",((Math.trunc(t/60)+":")+($b.Int32_ToString((t%60),"00")??""))],["Pokonani wrogowie",$b.Int32_ToString(run.kills)],["Zebrane dary",$b.Int32_ToString(run.boons.length)],["Zdobyte dusze",("+"+run.soulsEarned)]];
let c=K_Ui.Panel(r,K_Ui.Mid,new U.Vector2(0,10),new U.Vector2(860,340),null,0.94);
for(let i=0;(i<4);(i++)){K_Ui.Label(c,rows[i][0],40,K_Ui.Dim,new U.Vector2(0,1),new U.Vector2(60,((-30)-(i*72))),new U.Vector2(500,60),2,false);
K_Ui.Label(c,rows[i][1],42,((i===3)?K_P.Colors[54].$c():K_Ui.Paper.$c()),U.Vector2.one,new U.Vector2((-60),((-30)-(i*72))),new U.Vector2(300,60),4,false);}
K_Ui.Btn(r,"Jeszcze raz",K_Ui.Mid,new U.Vector2((-250),(-300)),new U.Vector2(460,124),(()=>{this.g.NewRun();
return;}),true,46,"click");
K_Ui.Btn(r,"Menu",K_Ui.Mid,new U.Vector2(250,(-300)),new U.Vector2(460,124),(()=>{this.g.Fade(((r)=>(...a)=>r.ShowTitle(...a))(this.g));
return;}),false,46,"click");}
ShowHud(){this.ClosePanels();
this.hud.gameObject.SetActive(true);
let ic=["spin","quake","dance","meteor"];
(this.skill.icon.sprite=K_Art.Icon(ic[this.g.Player.Weapon.skill]));
(this.attack.icon.sprite=K_Art.Icon(("w_"+(this.g.Player.Weapon.id??""))));
(this.spell.icon.sprite=K_Art.Icon(this.g.Player.Spell.icon));
(this.hpShown=(this.g.Player.Hp/this.g.Player.MaxHp));}
RefreshSpell(){(this.spell.icon.sprite=K_Art.Icon(this.g.Player.Spell.icon));}
Tutorial(){let touch=["Przesuń lewy kciuk, aby biec","Przytrzymaj duży przycisk, aby atakować","Zryw omija ciosy i przelatuje nad przepaścią","Czerwone pola na podłodze to zapowiedź ataku"];
let keys=["WASD lub strzałki: bieg","Przytrzymaj J: atak. K: umiejętność, L: zaklęcie","Spacja: zryw, omija ciosy i przepaście","Q: mikstura, E: użyj, I: gniew","Czerwone pola na podłodze to zapowiedź ataku"];
let tips=(U.Application.isMobilePlatform?touch:keys);
for(let i=0;(i<tips.length);(i++)){let s=tips[i];
this.g.After((2.8+(i*3.2)),(()=>{this.Toast(s,K_Ui.Paper);
(this.toastT=2.9);
return;}));}}
static Rect(name,parent){let go=new U.GameObject(name,[U.RectTransform]);
go.transform.SetParent(parent,false);
return go.GetComponent(U.RectTransform);}
static Stretch(r){(r.anchorMin=U.Vector2.zero);
(r.anchorMax=U.Vector2.one);
(r.offsetMin=(r.offsetMax=U.Vector2.zero));}
static Full(name,parent){let r=K_Ui.Rect(name,parent);
K_Ui.Stretch(r);
return r;}
static Put(r,anchor,pos,size){(r.anchorMin=(r.anchorMax=(r.pivot=anchor.$c())));
(r.anchoredPosition=pos.$c());
(r.sizeDelta=size.$c());}
static Img(parent,icon,c,anchor,pos,size){let r=K_Ui.Rect((icon??"Tło"),parent);
K_Ui.Put(r,anchor,pos,size);
let i=r.gameObject.AddComponent(U.Image);
(i.color=c.$c());
(i.raycastTarget=false);
if((icon!==null)){(i.sprite=K_Art.Icon(icon));
if($b.String_StartsWith(icon,"panel")){(i.type=1);}else {(i.preserveAspect=true);}}
return i;}
static Label(parent,text,size,c,anchor,pos,box,align,title){let r=K_Ui.Rect("Tekst",parent);
K_Ui.Put(r,anchor,pos,box);
let t=r.gameObject.AddComponent(U.Text);
(t.font=(title?K_Art.Title:K_Art.Body));
(t.fontSize=size);
(t.color=c.$c());
(t.alignment=align);
(t.text=K_Lang.T(text));
(t.raycastTarget=false);
(t.horizontalOverflow=0);
(t.verticalOverflow=0);
(t.lineSpacing=0.95);
let s=r.gameObject.AddComponent(U.Shadow);
(s.effectColor=new U.Color(0.02,0.015,0.04,0.85));
(s.effectDistance=new U.Vector2(2,(-3)));
return t;}
static Panel(parent,anchor,pos,size,edge,alpha){let c=K_Ui.Ink.$c();
(c.a=alpha);
let i=K_Ui.Img(parent,"panel",c,anchor,pos,size);
(i.raycastTarget=true);
let l=K_Ui.Img(i.transform,"panel_line",(edge??K_Ui.Line),new U.Vector2(0.5,0.5),U.Vector2.zero,U.Vector2.zero);
K_Ui.Stretch(l.rectTransform);
return i.rectTransform;}
static Btn(parent,text,anchor,pos,size,act,main,font,sound){let i=K_Ui.Img(parent,"panel",(main?K_P.FromHex("8E1F2F"):K_P.FromHex("2A2438")),anchor,pos,size);
(i.raycastTarget=true);
let l=K_Ui.Img(i.transform,"panel_line",(main?K_Ui.Gold.$c():K_Ui.Line.$c()),new U.Vector2(0.5,0.5),U.Vector2.zero,U.Vector2.zero);
K_Ui.Stretch(l.rectTransform);
let b=i.gameObject.AddComponent(U.Button);
(b.targetGraphic=i);
let col=b.colors.$c();
(col.pressedColor=new U.Color(0.65,0.65,0.65,1));
(col.disabledColor=new U.Color(0.55,0.55,0.55,0.7));
(b.colors=col.$c());
b.onClick.AddListener((()=>{K_Sfx.Play(sound,0.5,1,0.08);
(($t44)=>$t44==null||$t44.dead?null:$t44())(act);
return;}));
if(!($b.String_IsNullOrEmpty(text))){let t=K_Ui.Label(i.transform,text,font,K_Ui.Paper,new U.Vector2(0.5,0.5),U.Vector2.zero,U.Vector2.zero,3,true);
K_Ui.Stretch(t.rectTransform);}
return b;}
static Set(t,s){(s=K_Lang.T(s));
if((t.text!==s)){(t.text=s);}}
BuildHud(){let tl=new U.Vector2(0,1),tr=U.Vector2.one,br=new U.Vector2(1,0),tc=new U.Vector2(0.5,1),bl=U.Vector2.zero;
let area=K_Ui.Rect("PoleJoysticka",this.hud);
(area.anchorMin=U.Vector2.zero);
(area.anchorMax=new U.Vector2(0.46,0.82));
(area.offsetMin=(area.offsetMax=U.Vector2.zero));
let hit=area.gameObject.AddComponent(U.Image);
(hit.color=new U.Color(0,0,0,0));
let bas=K_Ui.Img(area,"ring",new U.Color(1,1,1,0.75),bl,new U.Vector2(270,250),new U.Vector2(300,300));
(bas.rectTransform.pivot=new U.Vector2(0.5,0.5));
let knob=K_Ui.Img(bas.transform,"circle",new U.Color(0.94,0.9,0.82,0.9),new U.Vector2(0.5,0.5),U.Vector2.zero,new U.Vector2(130,130));
(this.stick=area.gameObject.AddComponent(K_TouchStick));
this.stick.Setup(area,bas.rectTransform,knob.rectTransform,bas.gameObject.AddComponent(U.CanvasGroup));
let hp=K_Ui.Panel(this.hud,tl,new U.Vector2(28,(-24)),new U.Vector2(560,64),null,0.8);
(this.hpGhost=K_Ui.Fill(hp,K_P.FromHex("F4D9A0"),8));
(this.hpFill=K_Ui.Fill(hp,K_P.FromHex("B8263A"),8));
(this.shieldFill=K_Ui.Fill(hp,new U.Color(0.45,0.8,1,0.75),8));
(this.hpText=K_Ui.Label(hp,"",38,U.Color.white,new U.Vector2(0.5,0.5),new U.Vector2(0,1),new U.Vector2(500,56),3,false));
let rage=K_Ui.Panel(this.hud,tl,new U.Vector2(28,(-94)),new U.Vector2(430,32),null,0.8);
(this.rageFill=K_Ui.Fill(rage,K_P.FromHex("FF7A2A"),7));
K_Ui.Img(this.hud,"gold",K_Ui.Gold,tl,new U.Vector2(34,(-136)),new U.Vector2(46,46));
(this.goldText=K_Ui.Label(this.hud,"0",40,K_Ui.Paper,tl,new U.Vector2(88,(-134)),new U.Vector2(160,50),2,false));
K_Ui.Img(this.hud,"soul",K_P.Colors[54],tl,new U.Vector2(232,(-136)),new U.Vector2(46,46));
(this.soulText=K_Ui.Label(this.hud,"0",40,K_Ui.Paper,tl,new U.Vector2(286,(-134)),new U.Vector2(160,50),2,false));
(this.stepText=K_Ui.Label(this.hud,"",34,K_Ui.Paper,tc,new U.Vector2(0,(-18)),new U.Vector2(700,44),3,true));
for(let i=0;(i<7);(i++)){$b.List_Add(this.steps,K_Ui.Img(this.hud,((i===6)?"skull":"circle"),K_Ui.Dim,tc,new U.Vector2(((i-3)*42),((i===6)?(-64):(-72))),((i===6)?new U.Vector2(38,38):new U.Vector2(20,20))));}
(this.goalText=K_Ui.Label(this.hud,"",34,K_Ui.Dim,tc,new U.Vector2(0,(-108)),new U.Vector2(900,44),3,false));
(this.bossRoot=K_Ui.Rect("Boss",this.hud));
K_Ui.Put(this.bossRoot,tc,new U.Vector2(0,(-112)),new U.Vector2(860,96));
(this.bossName=K_Ui.Label(this.bossRoot,"",38,K_Ui.Paper,tc,U.Vector2.zero,new U.Vector2(860,46),3,true));
let bb=K_Ui.Panel(this.bossRoot,tc,new U.Vector2(0,(-50)),new U.Vector2(860,38),K_P.FromHex("8E1F2F"),0.85);
(this.bossGhost=K_Ui.Fill(bb,K_P.FromHex("F4D9A0"),7));
(this.bossFill=K_Ui.Fill(bb,K_P.FromHex("C41E3A"),7));
let pause=K_Ui.Btn(this.hud,"",tr,new U.Vector2((-28),(-24)),new U.Vector2(104,92),(()=>{this.g.Pause();
return;}),false,40,"click");
K_Ui.Img(pause.transform,"pause",K_Ui.Paper,new U.Vector2(0.5,0.5),U.Vector2.zero,new U.Vector2(52,52));
(this.fpsText=K_Ui.Label(this.hud,"",28,K_Ui.Dim,tr,new U.Vector2((-150),(-30)),new U.Vector2(120,40),4,false));
(this.comboRoot=K_Ui.Rect("Seria",this.hud));
K_Ui.Put(this.comboRoot,tr,new U.Vector2((-36),(-150)),new U.Vector2(340,90));
(this.comboText=K_Ui.Label(this.comboRoot,"",56,K_Ui.Gold,tr,U.Vector2.zero,new U.Vector2(340,80),4,true));
(this.attack=this.MakeSlot(br,new U.Vector2((-190),190),250,"w_sword",null,150));
(this.attack.button.Down=(()=>{(K_InputHub.AttackHeld=true);
return;}));
(this.attack.button.Up=(()=>{(K_InputHub.AttackHeld=false);
return;}));
(this.dash=this.MakeSlot(br,new U.Vector2((-420),130),158,"dash",((...a)=>K_InputHub.PressDash(...a)),0));
(this.skill=this.MakeSlot(br,new U.Vector2((-405),315),158,"spin",((...a)=>K_InputHub.PressSkill(...a)),0));
(this.spell=this.MakeSlot(br,new U.Vector2((-245),430),158,"orb",((...a)=>K_InputHub.PressSpell(...a)),0));
(this.ult=this.MakeSlot(br,new U.Vector2((-85),490),150,"ult",((...a)=>K_InputHub.PressUlt(...a)),0));
(this.potion=this.MakeSlot(br,new U.Vector2((-590),105),122,"potion",((...a)=>K_InputHub.PressPotion(...a)),0));
let use=K_Ui.Btn(this.hud,"",new U.Vector2(0.5,0),new U.Vector2(0,56),new U.Vector2(460,104),((...a)=>K_InputHub.PressUse(...a)),true,42,"click");
(this.useRoot=use.GetComponent(U.RectTransform));
(this.useText=K_Ui.Label(this.useRoot,"",42,K_Ui.Paper,new U.Vector2(0.5,0.5),U.Vector2.zero,new U.Vector2(440,90),3,true));}
static Fill(parent,c,pad){let r=K_Ui.Rect("Pasek",parent);
(r.anchorMin=U.Vector2.zero);
(r.anchorMax=U.Vector2.one);
(r.offsetMin=new U.Vector2(pad,pad));
(r.offsetMax=new U.Vector2(-(pad),-(pad)));
let i=r.gameObject.AddComponent(U.Image);
(i.sprite=K_Art.Icon("solid"));
(i.color=c.$c());
(i.type=2);
(i.fillMethod=0);
(i.raycastTarget=false);
return i;}
MakeSlot(anchor,center,size,icon,press,iconSize){let s=new K_Ui_Slot();
let back=K_Ui.Img(this.hud,"circle",new U.Color(0.07,0.055,0.11,0.78),anchor,center,new U.Vector2(size,size));
(s.r=back.rectTransform);
(s.r.pivot=new U.Vector2(0.5,0.5));
(s.r.anchoredPosition=center.$c());
(back.raycastTarget=true);
(s.icon=K_Ui.Img(s.r,icon,K_Ui.Paper,new U.Vector2(0.5,0.5),U.Vector2.zero,U.Vector2.op_Multiply(U.Vector2.one,((iconSize>0)?iconSize:(size*0.58)))));
(s.cool=K_Ui.Img(s.r,"circle",new U.Color(0.02,0.02,0.05,0.72),new U.Vector2(0.5,0.5),U.Vector2.zero,U.Vector2.op_Multiply(U.Vector2.one,size)));
(s.cool.type=2);
(s.cool.fillMethod=1);
(s.cool.fillOrigin=2);
(s.cool.fillClockwise=false);
(s.cool.fillAmount=0);
(s.ring=K_Ui.Img(s.r,"ring",K_Ui.Line,new U.Vector2(0.5,0.5),U.Vector2.zero,U.Vector2.op_Multiply(U.Vector2.one,(size+8))));
(s.count=K_Ui.Label(s.r,"",38,K_Ui.Gold,new U.Vector2(1,0),new U.Vector2(4,(-4)),new U.Vector2(70,50),4,false));
(s.button=back.gameObject.AddComponent(K_TouchButton));
(s.button.Down=press);
return s;}
Tick(dt){this.Safe();
(this.fadeT=U.Mathf.Min(1,(this.fadeT+(dt/0.64))));
(this.fadeGroup.alpha=U.Mathf.Sin((this.fadeT*3.141593)));
(this.toastT=(this.toastT-dt));
(this.toastG.alpha=U.Mathf.Clamp01((this.toastT*3)));
(this.bannerT=(this.bannerT-dt));
let bk=U.Mathf.Clamp01(((2.6-this.bannerT)*3));
(this.bannerG.alpha=(U.Mathf.Clamp01((this.bannerT*2))*bk));
(this.banner.rectTransform.localScale=U.Vector3.op_Multiply(U.Vector3.one,(1.12-(0.12*bk))));
if(K_Save.Meta.showFps){(this.fpsN++);
(this.fpsT=(this.fpsT+U.Time.unscaledDeltaTime));
if((this.fpsT>0.5)){K_Ui.Set(this.fpsText,(U.Mathf.RoundToInt((this.fpsN/this.fpsT))+" fps"));
(this.fpsT=0);
(this.fpsN=0);}}else {K_Ui.Set(this.fpsText,"");}
this.Animate(dt);
let play=(((this.g.State!==0)&&(this.g.Player!==null))&&(this.g.Room!==null));
if((play&&this.PanelOpen)){(play=false);}
this.world.gameObject.SetActive(play);
(this.hudGroup.alpha=(this.PanelOpen?0:1));
if(!(play)){return;}
this.Numbers((((this.g.State===3)||(this.g.State===2))?0:dt));
this.Bars();
this.Tags();
if(this.hud.gameObject.activeSelf){this.Hud(dt);}}
Safe(){let a=U.Screen.safeArea.$c();
if((U.Rect.op_Equality(a,this.lastSafe)||(U.Screen.width<=0))){return;}
(this.lastSafe=a.$c());
let s=new U.Vector2(U.Screen.width,U.Screen.height);
let min=a.min;
let max=a.max;
(min.x=(min.x/s.x));
(min.y=(min.y/s.y));
(max.x=(max.x/s.x));
(max.y=(max.y/s.y));
(this.safe.anchorMin=min.$c());
(this.safe.anchorMax=max.$c());}
Hud(dt){let p=this.g.Player;
let r=this.g.Run;
let k=(p.Hp/p.MaxHp);
(this.hpFill.fillAmount=U.Mathf.MoveTowards(this.hpFill.fillAmount,k,(dt*3)));
(this.hpShown=((k>this.hpShown)?k:U.Mathf.MoveTowards(this.hpShown,k,(dt*0.5))));
(this.hpGhost.fillAmount=this.hpShown);
(this.shieldFill.fillAmount=U.Mathf.Clamp01((p.Shield/p.MaxHp)));
K_Ui.Set(this.hpText,(((U.Mathf.CeilToInt(p.Hp)+(((p.Shield>0.5)?((" (+"+U.Mathf.CeilToInt(p.Shield))+")"):"")??""))+" / ")+U.Mathf.RoundToInt(p.MaxHp)));
(this.rageFill.fillAmount=((p.UltLeft>0)?(p.UltLeft/7):(p.Rage/100)));
(this.rageFill.color=(((p.UltLeft>0)||(p.Rage>=100))?U.Color.Lerp(K_P.Colors[34],K_P.Colors[35],U.Mathf.PingPong((U.Time.unscaledTime*3),1)):K_P.FromHex("C25A20")));
K_Ui.Set(this.goldText,$b.Int32_ToString(r.gold));
K_Ui.Set(this.soulText,$b.Int32_ToString(K_Save.Meta.souls));
K_Ui.Set(this.stepText,K_Balance.ActName[r.act]);
for(let i=0;(i<this.steps.length);(i++)){(this.steps[i].color=((i<r.step)?K_Ui.Gold.$c():((i===r.step)?U.Color.white:new U.Color(0.6,0.57,0.52,0.5))));}
let boss=null;
for(const e of this.g.Enemies){if((e.Def.boss&&e.Alive)){(boss=e);}}
this.bossRoot.gameObject.SetActive((boss!==null));
this.goalText.gameObject.SetActive((boss===null));
K_Ui.Set(this.goalText,this.g.Goal());
if((boss!==null)){K_Ui.Set(this.bossName,boss.Def.name);
(this.bossFill.fillAmount=(boss.Hp/boss.MaxHp));
(this.bossGhost.fillAmount=(boss.ShownHp/boss.MaxHp));}
this.comboRoot.gameObject.SetActive((p.Combo>=3));
if((p.Combo>=3)){K_Ui.Set(this.comboText,K_Lang.F("Seria {0}",$b.Int32_ToString(p.Combo),"",""));
(this.comboText.color=U.Color.Lerp(K_Ui.Dim,K_Ui.Gold,(p.ComboLeft/1.5)));
(this.comboRoot.localScale=U.Vector3.op_Multiply(U.Vector3.one,(1+(0.18*U.Mathf.Clamp01(((p.ComboLeft-2.35)*4))))));}
this.Show(this.dash,((p.Dashes>0)?0:(1-(p.DashReady/p.DashCd))),((p.MaxDashes>1)?$b.Int32_ToString(p.Dashes):""),K_P.Colors[37]);
this.Show(this.skill,(p.SkillReady/p.SkillCd),"",K_P.Colors[35]);
this.Show(this.spell,(p.SpellReady/p.SpellCd),"",K_P.Colors[p.Spell.color]);
this.spell.r.gameObject.SetActive((p.Spell.kind!==0));
this.Show(this.ult,(1-(p.Rage/100)),"",K_P.Colors[34]);
this.Show(this.potion,((r.potions>0)?0:1),$b.Int32_ToString(r.potions),K_P.Colors[41]);
let near=this.g.Near;
let use=((near!==null)&&(this.g.State===1));
if((this.useRoot.gameObject.activeSelf!==use)){this.useRoot.gameObject.SetActive(use);}
if(use){K_Ui.Set(this.useText,((K_Lang.T(near.label)??"")+(((near.price>0)?("  "+(K_Lang.F("{0} zł.",$b.Int32_ToString(near.price),"","")??"")):"")??"")));}}
Show(s,cool,count,ready){(cool=U.Mathf.Clamp01(cool));
(s.cool.fillAmount=cool);
(s.icon.color=((cool<=0.001)?ready.$c():new U.Color(0.6,0.57,0.55,0.8)));
(s.ring.color=((cool<=0.001)?K_Ui.Gold.$c():K_Ui.Line.$c()));
K_Ui.Set(s.count,count);}
Project(p,at){let s=this.g.Cam.Cam.WorldToScreenPoint(p);
(at.v=U.Vector2.op_Division(new U.Vector2(s.x,s.y),this.canvas.scaleFactor));
return (s.z>0);}
Number(p,text,c,size){if((this.nums.length>34)){$b.Stack_Push(this.freeNums,this.nums[0]);
this.nums[0].t.gameObject.SetActive(false);
$b.List_RemoveAt(this.nums,0);}
let n=null;
if((this.freeNums.length>0)){(n=$b.Stack_Pop(this.freeNums));}else {(n=(()=>{const $o45=new K_Ui_Num();($o45.t=K_Ui.Label(this.world,"",44,c,U.Vector2.zero,U.Vector2.zero,new U.Vector2(300,70),3,false));return $o45})());
(n.t.rectTransform.pivot=new U.Vector2(0.5,0.5));}
n.t.gameObject.SetActive(true);
(n.t.text=K_Lang.T(text));
(n.t.color=c.$c());
(n.pos=p.$c());
(n.age=0);
(n.size=size);
(n.drift=new U.Vector2(U.Random.RangeInt((-50),50),120));
$b.List_Add(this.nums,n);
this.Place(n);}
Place(n){let at;if(this.Project(n.pos,{get v(){return at},set v($){at=$}})){(n.t.rectTransform.anchoredPosition=U.Vector2.op_Addition(at,U.Vector2.op_Multiply(n.drift,(n.age*(1.6-n.age)))));}
let pop=((n.age<0.1)?(0.6+(n.age*7)):U.Mathf.Lerp(1.3,1,((n.age-0.1)*6)));
(n.t.rectTransform.localScale=U.Vector3.op_Multiply(U.Vector3.one,(n.size*pop)));
let c=n.t.color.$c();
(c.a=U.Mathf.Clamp01(((0.75-n.age)*4)));
(n.t.color=c.$c());}
Numbers(dt){for(let i=(this.nums.length-1);(i>=0);(i--)){let n=this.nums[i];
(n.age=(n.age+dt));
if((n.age>0.75)){n.t.gameObject.SetActive(false);
$b.Stack_Push(this.freeNums,n);
$b.List_RemoveAt(this.nums,i);}else {this.Place(n);}}}
Bars(){let at;let k=0;
for(const e of this.g.Enemies){if((((e.Def.boss||!(e.Hittable))||((e.BarTime<=0)&&!(e.Elite)))||!(this.Project(U.Vector3.op_Addition(e.Pos,U.Vector3.op_Multiply(U.Vector3.up,((2.05*e.Def.scale)*(e.Elite?1.2:1)))),{get v(){return at},set v($){at=$}})))){continue;}
if((k===this.bars.length)){let b=new K_Ui_Bar();
(b.back=K_Ui.Img(this.world,"solid",new U.Color(0.03,0.02,0.05,0.85),U.Vector2.zero,U.Vector2.zero,new U.Vector2(104,14)));
(b.r=b.back.rectTransform);
(b.r.pivot=new U.Vector2(0.5,0.5));
(b.back.preserveAspect=false);
(b.ghost=K_Ui.Fill(b.r,K_P.FromHex("F4D9A0"),2));
(b.fill=K_Ui.Fill(b.r,K_P.FromHex("D8324A"),2));
(b.name=K_Ui.Label(b.r,"",28,K_Ui.Paper,new U.Vector2(0.5,1),new U.Vector2(0,38),new U.Vector2(420,34),3,false));
$b.List_Add(this.bars,b);}
let u=this.bars[(k++)];
if(!(u.r.gameObject.activeSelf)){u.r.gameObject.SetActive(true);}
(u.r.anchoredPosition=at.$c());
(u.r.sizeDelta=(e.Elite?new U.Vector2(170,18):new U.Vector2(96,13)));
(u.fill.fillAmount=(e.Hp/e.MaxHp));
(u.ghost.fillAmount=(e.ShownHp/e.MaxHp));
K_Ui.Set(u.name,(e.Elite?(((K_Lang.T(K_Affixes.Name[e.Affix])??"")+" ")+($b.String_ToLower(K_Lang.T(e.Def.name))??"")):""));
if(e.Elite){(u.name.color=K_P.Colors[K_Affixes.Color[e.Affix]].$c());}}
for(;(k<this.bars.length);(k++)){if(this.bars[k].r.gameObject.activeSelf){this.bars[k].r.gameObject.SetActive(false);}}}
Tags(){let icon,text;const Put=(pos,icon,tint,caption,price)=>{let at;if(!(this.Project(pos,{get v(){return at},set v($){at=$}}))){return;}
let cw=(U.Screen.width/this.canvas.scaleFactor),ch=(U.Screen.height/this.canvas.scaleFactor);
(at.x=U.Mathf.Clamp(at.x,260,(cw-260)));
(at.y=U.Mathf.Min(at.y,(ch-((at.x<(cw*0.28))?250:215))));
if((k===this.tags.length)){let t=new K_Ui_Tag();
(t.back=K_Ui.Img(this.world,"circle",new U.Color(0.05,0.04,0.08,0.82),U.Vector2.zero,U.Vector2.zero,new U.Vector2(92,92)));
(t.r=t.back.rectTransform);
(t.r.pivot=new U.Vector2(0.5,0.5));
(t.icon=K_Ui.Img(t.r,"orb",U.Color.white,new U.Vector2(0.5,0.5),U.Vector2.zero,new U.Vector2(58,58)));
(t.caption=K_Ui.Label(t.r,"",32,K_Ui.Paper,new U.Vector2(0.5,0),new U.Vector2(0,(-44)),new U.Vector2(275,42),1,false));
(t.price=K_Ui.Label(t.r,"",34,K_Ui.Gold,new U.Vector2(0.5,1),new U.Vector2(0,42),new U.Vector2(240,42),3,false));
$b.List_Add(this.tags,t);}
let u=this.tags[(k++)];
if(!(u.r.gameObject.activeSelf)){u.r.gameObject.SetActive(true);}
(u.r.anchoredPosition=at.$c());
let sp=K_Art.Icon(icon);
if(!$eq(u.icon.sprite,sp)){(u.icon.sprite=sp);}
(u.icon.color=tint.$c());
K_Ui.Set(u.caption,caption);
K_Ui.Set(u.price,((price>0)?K_Lang.F("{0} zł.",$b.Int32_ToString(price),"",""):""));
(u.price.color=((price>this.g.Run.gold)?K_P.Colors[46].$c():K_Ui.Gold.$c()));
return;};
let k=0;
for(const d of this.g.Room.Doors){if(!(d.open)){continue;}
K_Ui.DoorText(d.data,{get v(){return icon},set v($){icon=$}},{get v(){return text},set v($){text=$}});
Put(U.Vector3.op_Addition(d.pos,U.Vector3.op_Multiply(U.Vector3.up,3.1)),icon,K_P.Colors[K_Room.ColorOf(d.data)],text,0);}
for(const p of this.g.Room.Props){if((!(p.used)&&(p.caption!==null))){Put(U.Vector3.op_Addition(p.pos,U.Vector3.op_Multiply(U.Vector3.up,1.75)),p.icon,p.tint,p.caption,p.price);}}
for(;(k<this.tags.length);(k++)){if(this.tags[k].r.gameObject.activeSelf){this.tags[k].r.gameObject.SetActive(false);}}}
static DoorText(d,icon,text){switch(d.kind){case 2:{(icon.v="shop");
(text.v="Kupiec");
return;}
case 3:{(icon.v="rest");
(text.v="Ognisko");
return;}
case 5:{(icon.v="altar");
(text.v="Ołtarz krwi");
return;}
case 4:{(icon.v="chest");
(text.v="Skarb");
return;}
case 6:{(icon.v="skull");
(text.v="Boss");
return;}}
switch(d.reward){case 1:{let any=(d.school>=6);
(icon.v=(any?"ult":K_Boons.SchoolIcon[d.school]));
(text.v=(any?"Następny akt":K_Boons.SchoolName[d.school]));
break;}
case 2:{(icon.v="gold");
(text.v="Złoto");
break;}
case 3:{(icon.v="armor");
(text.v="Ekwipunek");
break;}
case 4:{(icon.v="heart");
(text.v="Zdrowie");
break;}
case 5:{(icon.v="orb");
(text.v="Zaklęcie");
break;}
case 6:{(icon.v="soul");
(text.v="Dusze");
break;}
default:{(icon.v="potion");
(text.v="Mikstura");
break;}}
if((d.kind===1)){(text.v=K_Lang.F("Elita: {0}",K_Lang.T(text.v),"",""));}}
Toast(text,c){(this.toast.text=K_Lang.T(text));
(this.toast.color=c.$c());
(this.toastT=1.5);}
Banner(text,sub){(this.banner.text=K_Lang.T(text));
(this.bannerSub.text=K_Lang.T(sub));
(this.bannerT=2.6);}
Fade(){(this.fadeT=0);}
}
class K_Ui_Num{
constructor(){this.t=null;this.pos=new U.Vector3();this.age=0;this.size=0;this.drift=new U.Vector2();}
}
class K_Ui_Bar{
constructor(){this.r=null;this.back=null;this.ghost=null;this.fill=null;this.name=null;}
}
class K_Ui_Tag{
constructor(){this.r=null;this.icon=null;this.back=null;this.caption=null;this.price=null;}
}
class K_Ui_Slot{
constructor(){this.r=null;this.icon=null;this.cool=null;this.ring=null;this.count=null;this.button=null;}
}
class K_Omen{
constructor(){this.pos=new U.Vector3();this.dir=new U.Vector3();this.radius=0;this.width=0;this.length=0;this.t=0;this.delay=0;this.line=false;this.friendly=false;this.color=0;this.fire=null;this.owner=null;this.back=null;this.fill=null;this.follow=null;}
}
class K_Shot{
constructor(){this.pos=new U.Vector3();this.vel=new U.Vector3();this.radius=0;this.damage=0;this.life=0;this.homing=0;this.knock=0;this.friendly=false;this.pierce=false;this.color=0;this.kind=0;this.view=null;this.hit=null;this.owner=null;this.burst=null;}
}
class K_Ground{
constructor(){this.pos=new U.Vector3();this.radius=0;this.life=0;this.dps=0;this.tick=0;this.friendly=false;this.color=0;this.view=null;}
}
class K_Coin{
constructor(){this.pos=new U.Vector3();this.vel=new U.Vector3();this.kind=0;this.amount=0;this.age=0;this.view=null;}
}
class K_Hazards{
constructor(game,host){this.g=null;this.root=null;this.Omens=[];this.Shots=[];this.Grounds=[];this.Coins=[];this.pool=new Map();{(this.g=game);
(this.root=new U.GameObject("Zagrożenia",[]).transform);
this.root.SetParent(host,false);}}
Take(key,make){let s;if(($b.Dictionary_TryGetValue(this.pool,key,{get v(){return s},set v($){s=$}})&&(s.length>0))){let t=$b.Stack_Pop(s);
t.gameObject.SetActive(true);
return t;}
let n=make();
(n.name=key);
return n;}
Give(t){let s;if($eq(t,null)){return;}
t.gameObject.SetActive(false);
if(!($b.Dictionary_TryGetValue(this.pool,t.name,{get v(){return s},set v($){s=$}}))){($b.set(this.pool,t.name,(s=[])));}
$b.Stack_Push(s,t);}
Decal(key,build){return this.Take(key,(()=>{let r=K_Art.Part(key,this.root,K_Art.Mesh(key,build),U.Vector3.zero,false);
(r.sharedMaterials=[K_Art.Fade]);
return r.transform;})).GetComponent(U.MeshRenderer);}
Disc(){return this.Decal("dysk",((b)=>{b.C(45).Arc(0,1,360,28);
return;}));}
Strip(){return this.Decal("pas",((b)=>{b.C(45).FlatRect(1,0,1);
return;}));}
Circle(p,radius,delay,owner,fire,color,friendly){let o=(()=>{const $o46=new K_Omen();($o46.pos=p.$c());($o46.radius=radius);($o46.delay=delay);($o46.fire=fire);($o46.owner=owner);($o46.color=color);($o46.friendly=friendly);($o46.back=this.Disc());($o46.fill=this.Disc());return $o46})();
this.Place(o);
$b.List_Add(this.Omens,o);
return o;}
Line(p,dir,width,length,delay,owner,fire,color){let o=(()=>{const $o47=new K_Omen();($o47.line=true);($o47.pos=p.$c());($o47.dir=dir.$c());($o47.width=width);($o47.length=length);($o47.delay=delay);($o47.fire=fire);($o47.owner=owner);($o47.color=color);($o47.back=this.Strip());($o47.fill=this.Strip());return $o47})();
this.Place(o);
$b.List_Add(this.Omens,o);
return o;}
Place(o){let k=U.Mathf.Clamp01((o.t/o.delay));
for(const r of [o.back,o.fill]){let t=r.transform;
let f=$eq(r,o.fill);
(t.position=U.Vector3.op_Addition(o.pos,U.Vector3.op_Multiply(U.Vector3.up,(f?0.075:0.06))));
(t.rotation=(o.line?U.Quaternion.LookRotation(o.dir):U.Quaternion.identity));
(t.localScale=(o.line?new U.Vector3(o.width,1,(f?U.Mathf.Max(0.01,(o.length*k)):o.length)):U.Vector3.op_Multiply(U.Vector3.one,(f?U.Mathf.Max(0.01,(o.radius*k)):o.radius))));
K_Art.Tint(r,K_P.A(o.color,(f?0.5:0.28)));}}
Inside(o,p,r){let d=U.Vector3.op_Subtraction(p,o.pos);
(d.y=0);
if(!(o.line)){return (d.magnitude<(o.radius+(r*0.5)));}
let z=U.Vector3.Dot(d,o.dir),x=U.Mathf.Abs(U.Vector3.Dot(d,new U.Vector3(o.dir.z,0,-(o.dir.x))));
return (((z>(-(r)*0.5))&&(z<(o.length+(r*0.5))))&&(x<((o.width/2)+(r*0.5))));}
Shoot(p,dir,speed,damage,friendly,color,owner,radius,life,kind){let key=(("pocisk"+color)+((friendly?"a":"b")??""));
let view=this.Take(key,(()=>{return K_Art.Part(key,this.root,K_Art.Mesh(key,((b)=>{b.Glow(true).C(color).At(0,0,0,90,0,0).Prism(0,(-0.1),0,6,0,0.16,0.36,0).Prism(0,0.15,0,6,0.16,0.02,0.14,0).C(45).Prism(0,0.1,0,5,0.07,0.09,0.18,0);
return;})),U.Vector3.zero,false).transform;}));
(view.localScale=U.Vector3.op_Multiply(U.Vector3.one,(radius/0.2)));
let s=(()=>{const $o48=new K_Shot();($o48.pos=U.Vector3.op_Addition(p,U.Vector3.op_Multiply(U.Vector3.up,0.8)));($o48.vel=U.Vector3.op_Multiply(dir.normalized,speed));($o48.radius=radius);($o48.damage=damage);($o48.friendly=friendly);($o48.color=color);($o48.owner=owner);($o48.life=life);($o48.kind=kind);($o48.view=view);($o48.knock=2);return $o48})();
(view.position=s.pos.$c());
(view.rotation=U.Quaternion.LookRotation(dir));
$b.List_Add(this.Shots,s);
return s;}
Pool(p,radius,life,dps,friendly,color){if((this.Grounds.length>26)){this.Give(this.Grounds[0].view.transform);
$b.List_RemoveAt(this.Grounds,0);}
let gr=(()=>{const $o49=new K_Ground();($o49.pos=p.$c());($o49.radius=radius);($o49.life=life);($o49.dps=dps);($o49.friendly=friendly);($o49.color=color);($o49.view=this.Disc());return $o49})();
(gr.view.transform.position=U.Vector3.op_Addition(p,U.Vector3.op_Multiply(U.Vector3.up,0.05)));
(gr.view.transform.rotation=U.Quaternion.identity);
(gr.view.transform.localScale=U.Vector3.op_Multiply(U.Vector3.one,radius));
K_Art.Tint(gr.view,K_P.A(color,0.3));
$b.List_Add(this.Grounds,gr);}
Drop(p,kind,amount,pieces){for(let i=0;(i<pieces);(i++)){let part=(Math.trunc(amount/pieces)+((i<(amount%pieces))?1:0));
if((part<=0)){continue;}
let key=((kind===0)?"moneta":((kind===1)?"serce":"dusza"));
let view=this.Take(key,(()=>{return K_Art.Part(key,this.root,K_Art.Mesh(key,((b)=>{if((kind===0)){b.C(7).At(0,0,0,90,0,0).Prism(0,0,0,8,0.13,0.13,0.05,0);}else {b.Glow(true).C(((kind===1)?41:54)).Ball(0,0,0,((kind===1)?0.16:0.12),6,1.3);}
return;})),U.Vector3.zero,false).transform;}));
let d=U.Random.insideUnitCircle;
$b.List_Add(this.Coins,(()=>{const $o50=new K_Coin();($o50.pos=U.Vector3.op_Addition(p,U.Vector3.op_Multiply(U.Vector3.up,0.5)));($o50.vel=new U.Vector3((d.x*3),U.Random.Range(3,5),(d.y*3)));($o50.kind=kind);($o50.amount=part);($o50.view=view);return $o50})());}}
Tick(dt){let pl=this.g.Player;
for(let i=(this.Omens.length-1);(i>=0);(i--)){let o=this.Omens[i];
if((o===null)){continue;}
let dead=(((o.owner!==null)&&!(o.owner.Alive))&&!(o.friendly));
(o.t=(o.t+dt));
if(!$eq(o.follow,null)){(o.pos=new U.Vector3(o.follow.position.x,0,o.follow.position.z));}
if((!(dead)&&(o.t<o.delay))){this.Place(o);
continue;}
$b.List_RemoveAt(this.Omens,i);
this.Give(o.back.transform);
this.Give(o.fill.transform);
if(!(dead)){(($t51)=>$t51==null||$t51.dead?null:$t51())(o.fire);}}
for(let i=(this.Shots.length-1);(i>=0);(i--)){if((i>=this.Shots.length)){continue;}
let s=this.Shots[i];
(s.life=(s.life-dt));
if((s.homing>0)){let want=U.Vector3.zero;
if(!(s.friendly)){(want=U.Vector3.op_Subtraction(pl.Pos,s.pos));}else {let e=this.g.Nearest(s.pos,6,null);
if((e!==null)){(want=U.Vector3.op_Subtraction(e.Pos,s.pos));}}
(want.y=0);
if(U.Vector3.op_Inequality(want,U.Vector3.zero)){(s.vel=U.Vector3.RotateTowards(s.vel,U.Vector3.op_Multiply(want.normalized,s.vel.magnitude),(s.homing*dt),0));}}
(s.pos=U.Vector3.op_Addition(s.pos,U.Vector3.op_Multiply(s.vel,dt)));
(s.view.position=s.pos.$c());
(s.view.rotation=U.Quaternion.LookRotation(s.vel));
if((U.Random.value<(dt*22))){this.g.Fx.Mote(s.pos,U.Vector3.op_Multiply(U.Random.insideUnitSphere,0.5),s.color,0.3,0.07);}
let end=(s.life<=0);
if((!(end)&&this.g.Room.Blocked(s.pos))){(end=true);
this.g.Fx.Bits(s.pos,s.color,4,2.5,0.25,0.08,9,1);}
if((!(end)&&s.friendly)){this.g.BreakUrns(s.pos,0.6);
for(const e of this.g.Enemies){if(((!(e.Hittable)||((s.hit!==null)&&$b.List_Contains(s.hit,e)))||(K_Hazards.Flat(U.Vector3.op_Subtraction(e.Pos,s.pos)).magnitude>((e.Radius+s.radius)+0.1)))){continue;}
this.g.Hurt(e,s.damage,s.kind,s.vel.normalized,s.knock,45);
if((s.burst!==null)){s.burst(s.pos);
(end=true);
break;}
if(!(s.pierce)){(end=true);
break;}
$b.List_Add((s.hit??(s.hit=[])),e);}}else {if((((!(end)&&pl.Alive)&&(K_Hazards.Flat(U.Vector3.op_Subtraction(pl.Pos,s.pos)).magnitude<(pl.Radius+(s.radius*0.8))))&&!(pl.Untouchable))){this.g.HurtPlayer(s.damage,s.pos,s.owner,false);
(end=true);}}
if(end){let at=$b.List_IndexOf(this.Shots,s);
if((at>=0)){$b.List_RemoveAt(this.Shots,at);
this.Give(s.view);}}}
for(let i=(this.Grounds.length-1);(i>=0);(i--)){let gr=this.Grounds[i];
(gr.life=(gr.life-dt));
(gr.tick=(gr.tick-dt));
if((gr.life<=0)){this.Give(gr.view.transform);
$b.List_RemoveAt(this.Grounds,i);
continue;}
if((gr.life<0.6)){K_Art.Tint(gr.view,K_P.A(gr.color,((0.3*gr.life)/0.6)));}
if((U.Random.value<(dt*9))){let c=U.Vector2.op_Multiply(U.Random.insideUnitCircle,gr.radius);
this.g.Fx.Mote(U.Vector3.op_Addition(gr.pos,new U.Vector3(c.x,0.1,c.y)),U.Vector3.op_Multiply(U.Vector3.up,U.Random.Range(0.8,1.8)),gr.color,0.5,0.1);}
if((gr.tick>0)){continue;}
(gr.tick=0.4);
if(gr.friendly){for(let k=(this.g.Enemies.length-1);(k>=0);(k--)){let e=this.g.Enemies[k];
if(((e.Hittable&&!(e.Def.flying))&&(K_Hazards.Flat(U.Vector3.op_Subtraction(e.Pos,gr.pos)).magnitude<(gr.radius+e.Radius)))){this.g.Hurt(e,(gr.dps*0.4),4,U.Vector3.zero,0,45);}}}else {if(((pl.Alive&&!(pl.Untouchable))&&(K_Hazards.Flat(U.Vector3.op_Subtraction(pl.Pos,gr.pos)).magnitude<(gr.radius+0.1)))){this.g.HurtPlayer((gr.dps*0.4),gr.pos,null,true);}}}
for(let i=(this.Coins.length-1);(i>=0);(i--)){let c=this.Coins[i];
(c.age=(c.age+dt));
let to=U.Vector3.op_Subtraction(U.Vector3.op_Addition(pl.Pos,U.Vector3.op_Multiply(U.Vector3.up,0.7)),c.pos);
let pull=((c.age>0.5)&&(((to.magnitude<3.2)||this.g.Cleared)||(c.kind===2)));
if(pull){(c.vel=U.Vector3.Lerp(c.vel,U.Vector3.op_Multiply(to.normalized,15),(1-U.Mathf.Exp(((-7)*dt)))));
(c.pos=U.Vector3.op_Addition(c.pos,U.Vector3.op_Multiply(c.vel,dt)));}else {(c.vel.y=(c.vel.y-(14*dt)));
(c.pos=U.Vector3.op_Addition(c.pos,U.Vector3.op_Multiply(c.vel,dt)));
if((c.pos.y<0.2)){(c.pos.y=0.2);
(c.vel=new U.Vector3((c.vel.x*0.5),(-(c.vel.y)*0.4),(c.vel.z*0.5)));}
let q=this.g.Room.Move(c.pos.$c(),U.Vector3.zero,0.15,false,false);
(c.pos.x=q.x);
(c.pos.z=q.z);}
(c.view.position=c.pos.$c());
c.view.Rotate(0,(240*dt),0,0);
if((((c.age>0.35)&&(to.magnitude<0.75))||(c.age>14))){this.g.Collect(c);
this.Give(c.view);
$b.List_RemoveAt(this.Coins,i);}}}
Clear(collect){for(const o of this.Omens){this.Give(o.back.transform);
this.Give(o.fill.transform);}
$b.List_Clear(this.Omens);
for(const s of this.Shots){this.Give(s.view);}
$b.List_Clear(this.Shots);
for(const x of this.Grounds){this.Give(x.view.transform);}
$b.List_Clear(this.Grounds);
for(const c of this.Coins){if(collect){this.g.Collect(c);}
this.Give(c.view);}
$b.List_Clear(this.Coins);}
ClearHostile(){for(let i=(this.Shots.length-1);(i>=0);(i--)){if(!(this.Shots[i].friendly)){this.Give(this.Shots[i].view);
$b.List_RemoveAt(this.Shots,i);}}
for(let i=(this.Grounds.length-1);(i>=0);(i--)){if(!(this.Grounds[i].friendly)){(this.Grounds[i].life=U.Mathf.Min(this.Grounds[i].life,0.5));}}}
static Flat(v){(v.y=0);
return v.$c();}
}
class K_Door{
constructor(){this.pos=new U.Vector3();this.data=null;this.open=false;this.gate=null;this.slide=0;this.glow=null;}
}
class K_Prop{
constructor(){this.pos=new U.Vector3();this.label=null;this.price=0;this.used=false;this.auto=false;this.view=null;this.use=null;this.icon=null;this.tint=U.Color.white;this.caption=null;this.bob=0.12;}
}
class K_Urn{
constructor(){this.pos=new U.Vector3();this.view=null;}
}
class K_Room{
constructor(host,rng,act,kind){this.W=0;this.H=0;this.Act=0;this.Grid=null;this.Root=null;this.Doors=[];this.Props=[];this.Urns=[];this.Entry=new U.Vector3();this.torches=[];this.spikePads=[];this.rng=null;this.spikeRoot=null;this.emberTimer=0;this.SpikeClock=0;this.dist=null;this.queue=[];this.roomMesh=null;{(this.rng=rng);
(this.Act=act);
let calm=((((kind===2)||(kind===3))||(kind===4))||(kind===5));
(this.W=((kind===6)?19:(calm?13:(16+$b.Random_Next(rng,4)))));
(this.H=((kind===6)?19:(calm?12:(14+$b.Random_Next(rng,4)))));
(this.Grid=Array.from({length:this.W},()=>Array.from({length:this.H},()=>0)));
(this.dist=Array.from({length:this.W},()=>Array.from({length:this.H},()=>0)));
(this.Root=new U.GameObject("Pokój",[]).transform);
this.Root.SetParent(host,false);
(this.Entry=this.Center(2,2));
if((kind===6)){for(const p of [[4,4],[(this.W-5),4],[4,(this.H-5)],[(this.W-5),(this.H-5)]]){(this.Grid[p[0]][p[1]]=1);}}else {if(!(calm)){this.Layout();}}
this.FillUnreachable();
this.Build(kind);}}
Layout(){const Put=(x,y,c)=>{for(let k=0;(k<2);(k++)){let px=((k===0)?x:((this.W-1)-x)),py=((k===0)?y:((this.H-1)-y));
if(((((px<1)||(py<1))||(px>=(this.W-1)))||(py>=(this.H-1)))){continue;}
if((((px<5)&&(py<5))||this.NearDoor(px,py))){continue;}
(this.Grid[px][py]=c);}
return;};
let style=$b.Random_Next(this.rng,5);
if((style===0)){for(let x=4;(x<(this.W-3));(x=(x+5))){for(let y=4;(y<(this.H-3));(y=(y+5))){Put(x,y,1);}}}
if((style===1)){let cx=(Math.trunc(this.W/2)-2),cy=(Math.trunc(this.H/2)-1);
for(let x=0;(x<4);(x++)){for(let y=0;(y<3);(y++)){Put((cx+x),(cy+y),2);}}}
if((style===2)){for(let i=0;(i<4);(i++)){Put((4+i),(Math.trunc(this.H/2)+2),1);
if((i<2)){Put((Math.trunc(this.W/2)+2),(4+i),2);}}}
if((style===3)){for(let i=0;(i<3);(i++)){Put((5+i),5,2);
Put(5,(5+i),2);}}
if((style===4)){for(let i=0;(i<5);(i++)){Put((3+$b.Random_Next(this.rng,(this.W-6))),(3+$b.Random_Next(this.rng,(this.H-6))),1);}}
for(let i=0;(i<3);(i++)){Put((3+$b.Random_Next(this.rng,(this.W-6))),(3+$b.Random_Next(this.rng,(this.H-6))),1);}
if(($b.Random_Next(this.rng,100)<45)){for(let i=0;(i<3);(i++)){let x=(4+$b.Random_Next(this.rng,(this.W-8))),y=(4+$b.Random_Next(this.rng,(this.H-8)));
Put(x,y,3);
Put((x+1),y,3);}}}
NearDoor(x,y){return (((y>=(this.H-3))&&((U.Mathf.Abs((x-Math.trunc(this.W/4)))<2)||(U.Mathf.Abs((x-((this.W-1)-Math.trunc(this.W/4))))<2)))||((x>=(this.W-3))&&(U.Mathf.Abs((y-Math.trunc(this.H/2)))<2)));}
FillUnreachable(){this.Flood(this.Entry);
for(let x=0;(x<this.W);(x++)){for(let y=0;(y<this.H);(y++)){if((this.Walk(x,y)&&(this.dist[x][y]<0))){(this.Grid[x][y]=1);}}}}
Center(x,y){return new U.Vector3(((x-(this.W/2))+0.5),0,((y-(this.H/2))+0.5));}
ToCell(p,x,y){(x.v=U.Mathf.Clamp(U.Mathf.FloorToInt((p.x+(this.W/2))),0,(this.W-1)));
(y.v=U.Mathf.Clamp(U.Mathf.FloorToInt((p.z+(this.H/2))),0,(this.H-1)));}
Walk(x,y){return ((((((x>=0)&&(y>=0))&&(x<this.W))&&(y<this.H))&&(this.Grid[x][y]!==1))&&(this.Grid[x][y]!==2));}
Solid(x,y,overPits){return ((((((x<0)||(y<0))||(x>=this.W))||(y>=this.H))||(this.Grid[x][y]===1))||(!(overPits)&&(this.Grid[x][y]===2)));}
Blocked(p){return this.Solid(U.Mathf.FloorToInt((p.x+(this.W/2))),U.Mathf.FloorToInt((p.z+(this.H/2))),true);}
IsPit(p){let x,y;this.ToCell(p,{get v(){return x},set v($){x=$}},{get v(){return y},set v($){y=$}});
return (this.Grid[x][y]===2);}
OnFloor(p){let x=U.Mathf.FloorToInt((p.x+(this.W/2))),y=U.Mathf.FloorToInt((p.z+(this.H/2)));
return this.Walk(x,y);}
Move(p,delta,r,overPits,ghost){let len=delta.magnitude;
let steps=U.Mathf.Max(1,U.Mathf.CeilToInt((len/0.25)));
(delta=U.Vector3.op_Division(delta,steps));
for(let i=0;(i<steps);(i++)){(p=U.Vector3.op_Addition(p,delta));
(p.y=0);
if(!(ghost)){(p=this.Push(p.$c(),r,overPits));}}
(p.x=U.Mathf.Clamp(p.x,((-(this.W)/2)+r),((this.W/2)-r)));
(p.z=U.Mathf.Clamp(p.z,((-(this.H)/2)+r),((this.H/2)-r)));
return p.$c();}
Push(p,r,overPits){let x0=U.Mathf.FloorToInt(((p.x-r)+(this.W/2))),x1=U.Mathf.FloorToInt(((p.x+r)+(this.W/2))),y0=U.Mathf.FloorToInt(((p.z-r)+(this.H/2))),y1=U.Mathf.FloorToInt(((p.z+r)+(this.H/2)));
for(let x=x0;(x<=x1);(x++)){for(let y=y0;(y<=y1);(y++)){if(!(this.Solid(x,y,overPits))){continue;}
let minX=(x-(this.W/2)),minZ=(y-(this.H/2));
let nx=U.Mathf.Clamp(p.x,minX,(minX+1)),nz=U.Mathf.Clamp(p.z,minZ,(minZ+1)),dx=(p.x-nx),dz=(p.z-nz),d2=((dx*dx)+(dz*dz));
if((d2>=(r*r))){continue;}
if((d2>1E-06)){let d=U.Mathf.Sqrt(d2);
(p.x=(nx+((dx/d)*r)));
(p.z=(nz+((dz/d)*r)));}else {let l=(p.x-minX),rr=((minX+1)-p.x),b=(p.z-minZ),t=((minZ+1)-p.z),m=U.Mathf.Min(U.Mathf.Min(l,rr),U.Mathf.Min(b,t));
if((m===l)){(p.x=(minX-r));}else {if((m===rr)){(p.x=((minX+1)+r));}else {if((m===b)){(p.z=(minZ-r));}else {(p.z=((minZ+1)+r));}}}}}}
return p.$c();}
Sight(a,b){let d=U.Vector3.op_Subtraction(b,a);
(d.y=0);
let n=U.Mathf.CeilToInt((d.magnitude/0.4));
for(let i=1;(i<n);(i++)){if(this.Blocked(U.Vector3.op_Addition(a,U.Vector3.op_Multiply(d,(i/n))))){return false;}}
return true;}
NearestFloor(p){let best=this.Entry.$c();
let bd=1000000000;
for(let x=0;(x<this.W);(x++)){for(let y=0;(y<this.H);(y++)){if(this.Walk(x,y)){let c=this.Center(x,y);
let d=U.Vector3.op_Subtraction(c,p).sqrMagnitude;
if((d<bd)){(bd=d);
(best=c.$c());}}}}
return best.$c();}
RandomFloor(avoid,minDist){for(let i=0;(i<60);(i++)){let x=U.Random.RangeInt(1,(this.W-1)),y=U.Random.RangeInt(1,(this.H-1));
if(((this.Grid[x][y]===0)&&(U.Vector3.op_Subtraction(this.Center(x,y),avoid).sqrMagnitude>(minDist*minDist)))){return this.Center(x,y);}}
return this.NearestFloor(U.Vector3.op_UnaryNegation(avoid));}
Flood(target){let tx,ty;for(let x=0;(x<this.W);(x++)){for(let y=0;(y<this.H);(y++)){(this.dist[x][y]=(-1));}}
this.ToCell(target,{get v(){return tx},set v($){tx=$}},{get v(){return ty},set v($){ty=$}});
if(!(this.Walk(tx,ty))){let n=this.NearestWalk(target);
this.ToCell(n,{get v(){return tx},set v($){tx=$}},{get v(){return ty},set v($){ty=$}});}
$b.Queue_Clear(this.queue);
$b.Queue_Enqueue(this.queue,((ty*this.W)+tx));
(this.dist[tx][ty]=0);
while((this.queue.length>0)){let i=$b.Queue_Dequeue(this.queue),x=(i%this.W),y=Math.trunc(i/this.W),d=(this.dist[x][y]+1);
this.Visit((x+1),y,d);
this.Visit((x-1),y,d);
this.Visit(x,(y+1),d);
this.Visit(x,(y-1),d);}}
NearestWalk(p){return this.NearestFloor(p);}
Visit(x,y,d){if((this.Walk(x,y)&&(this.dist[x][y]<0))){(this.dist[x][y]=d);
$b.Queue_Enqueue(this.queue,((y*this.W)+x));}}
PathDir(from,target,r){let x,y;let direct=U.Vector3.op_Subtraction(target,from);
(direct.y=0);
if(((direct.sqrMagnitude<2.5)||this.ClearWalk(from,target,r))){return direct.normalized;}
this.ToCell(from,{get v(){return x},set v($){x=$}},{get v(){return y},set v($){y=$}});
let best=((this.dist[x][y]<0)?2147483647:this.dist[x][y]);
let pick=from.$c();
for(let dx=(-1);(dx<=1);(dx++)){for(let dy=(-1);(dy<=1);(dy++)){let nx=(x+dx),ny=(y+dy);
if(((((dx===0)&&(dy===0))||!(this.Walk(nx,ny)))||(this.dist[nx][ny]<0))){continue;}
if((((dx!==0)&&(dy!==0))&&(!(this.Walk((x+dx),y))||!(this.Walk(x,(y+dy)))))){continue;}
if((this.dist[nx][ny]<best)){(best=this.dist[nx][ny]);
(pick=this.Center(nx,ny));}}}
let dir=U.Vector3.op_Subtraction(pick,from);
(dir.y=0);
return ((dir.sqrMagnitude<0.001)?direct.normalized:dir.normalized);}
ClearWalk(a,b,r){let d=U.Vector3.op_Subtraction(b,a);
(d.y=0);
let len=d.magnitude;
if((len>9)){return false;}
let side=U.Vector3.op_Multiply(U.Vector3.op_Division(new U.Vector3(-(d.z),0,d.x),U.Mathf.Max(len,0.01)),r);
let n=U.Mathf.CeilToInt((len/0.4));
for(let i=1;(i<=n);(i++)){let p=U.Vector3.op_Addition(a,U.Vector3.op_Multiply(d,(i/n)));
if((!(this.OnFloor(U.Vector3.op_Addition(p,side)))||!(this.OnFloor(U.Vector3.op_Subtraction(p,side))))){return false;}}
return true;}
Build(kind){const R=(a,b)=>{return (a+($b.Random_NextDouble(this.rng)*(b-a)));};
let floor=((this.Act===0)?[8,9,10]:((this.Act===1)?[14,15,16]:[20,21,22]));
let wall=((this.Act===0)?11:((this.Act===1)?17:23)),top=((this.Act===0)?12:((this.Act===1)?18:24)),trim=((this.Act===0)?13:((this.Act===1)?19:25));
let m=new K_MeshBuilder();
for(let x=0;(x<this.W);(x++)){for(let y=0;(y<this.H);(y++)){let c=this.Center(x,y);
let cell=this.Grid[x][y];
if((cell===2)){m.Glow((this.Act===2)).C(((this.Act===2)?49:48)).Box(c.x,(-1.35),c.z,1,0.1,1,1).Glow(false);
continue;}
let col=floor[(($b.Random_Next(this.rng,10)<5)?0:$b.Random_Next(this.rng,3))];
let path=(((kind===6)&&(new U.Vector2(c.x,c.z).magnitude<5.5))&&(new U.Vector2(c.x,c.z).magnitude>4.4));
m.C((path?trim:col)).Box(c.x,((-0.7)+R((-0.025),0.02)),c.z,0.965,1.4,0.965,1);
if((cell===1)){let pillar=(((!(this.IsWall((x+1),y))&&!(this.IsWall((x-1),y)))&&!(this.IsWall(x,(y+1))))&&!(this.IsWall(x,(y-1))));
if(pillar){let h=R(1.1,1.9);
m.C(top).Box(c.x,0.14,c.z,1,0.28,1,0.9).C(wall).Prism(c.x,(0.28+(h/2)),c.z,8,0.36,0.31,h,0).C(top).Prism(c.x,(0.28+h),c.z,8,0.33,R(0.38,0.44),0.18,0);}else {let h=R(0.85,1.1);
m.C(wall).Box(c.x,(h/2),c.z,1,h,1,0.97).C(top).Box(c.x,(h+0.04),c.z,1.04,0.1,1.04,1);}}else {if((cell===3)){$b.List_Add(this.spikePads,c);
m.C(4).Box(c.x,0.015,c.z,0.86,0.05,0.86,1);}else {if(($b.Random_Next(this.rng,100)<5)){this.Clutter(m,c,R);}}}}}
for(let x=0;(x<this.W);(x++)){let c=this.Center(x,(this.H-1));
this.WallPiece(m,c.x,((this.H/2)+0.5),wall,top,trim,x,false,R);
m.C(top).Box(c.x,(-0.05),((-(this.H)/2)-0.25),0.98,(0.62+R(0,0.1)),0.5,1);}
for(let y=0;(y<this.H);(y++)){let c=this.Center((this.W-1),y);
this.WallPiece(m,((this.W/2)+0.5),c.z,wall,top,trim,y,true,R);
m.C(top).Box(((-(this.W)/2)-0.25),(-0.05),c.z,0.5,(0.62+R(0,0.1)),0.98,1);}
m.C(wall).Box(((this.W/2)+0.5),1.7,((this.H/2)+0.5),1.2,3.8,1.2,1).C(trim).Box(((this.W/2)+0.5),3.65,((this.H/2)+0.5),1.35,0.2,1.35,1);
let mesh=m.Build("Pokój");
K_Art.Part("Bryła",this.Root,mesh,U.Vector3.zero,true);
(this.roomMesh=mesh);
for(const t of this.torches){let g=K_Art.Part("Poświata",this.Root,K_Art.Mesh("dysk",((b)=>{b.C(45).Arc(0,1,360,28);
return;})),new U.Vector3(U.Mathf.Min(t.x,((this.W/2)-0.4)),0.045,U.Mathf.Min(t.z,((this.H/2)-0.4))),false);
(g.transform.localScale=U.Vector3.op_Multiply(U.Vector3.one,2.1));
(g.sharedMaterials=[K_Art.Fade]);
K_Art.Tint(g,K_P.A(((this.Act===2)?43:34),0.13));}
this.BuildSpikes();
if(((kind===0)||(kind===1))){for(let i=0;(i<(4+$b.Random_Next(this.rng,4)));(i++)){this.AddUrn();}}}
IsWall(x,y){return (((((x>=0)&&(y>=0))&&(x<this.W))&&(y<this.H))&&(this.Grid[x][y]===1));}
Clutter(m,c,R){let a=R(0,360);
switch($b.Random_Next(this.rng,4)){case 0:{m.At(c.x,0,c.z,0,a,0).C(2).Box(0,0.05,0,0.42,0.06,0.07,1).Box(0.1,0.05,0.18,0.07,0.06,0.36,1).Ball((-0.2),0.11,0.2,0.12,6,1).Origin();
break;}
case 1:{m.C(1).Prism(c.x,0.13,c.z,6,0.07,0.06,0.26,0).Prism((c.x+0.18),0.08,(c.z+0.1),6,0.06,0.05,0.16,0).Glow(true).C(35).Prism(c.x,0.32,c.z,5,0.035,0,0.12,0).Prism((c.x+0.18),0.21,(c.z+0.1),5,0.03,0,0.1,0).Glow(false);
break;}
case 2:{for(let i=0;(i<4);(i++)){m.At((c.x+R((-0.3),0.3)),0,(c.z+R((-0.3),0.3)),0,R(0,90),0).C((11+(this.Act*6))).Box(0,0.08,0,R(0.12,0.3),0.18,R(0.12,0.26),0.7);}
m.Origin();
break;}
default:{m.At(c.x,0.02,c.z,0,a,0).C(((this.Act===1)?27:51)).Prism(0,0,0,7,R(0.25,0.42),0.2,0.03,0).Origin();
break;}}}
WallPiece(m,x,z,wall,top,trim,i,side,R){let h=3,w=(side?1:0.985),d=(side?0.985:1);
m.C(wall).Box(x,((h/2)-0.7),z,w,(h+1.4),d,1);
m.C(top).Box((x-(side?0.06:0)),0.22,(z-(side?0:0.06)),(side?1:1),0.44,(side?1:1),1);
m.C(top).Box(x,((h+0.05)+R((-0.05),0.1)),z,(w*1.06),0.24,(d*1.06),1);
if(((i%4)===1)){let px=(x-(side?0.58:0)),pz=(z-(side?0:0.58));
m.C(top).Box(px,(h/2),pz,0.42,h,0.42,0.92).C(trim).Box(px,(h+0.02),pz,0.54,0.16,0.54,1).Box(px,0.5,pz,0.5,0.1,0.5,1);}
if((((i%4)===3)&&!((side?(U.Mathf.Abs((i-Math.trunc(this.H/2)))<2):((U.Mathf.Abs((i-Math.trunc(this.W/4)))<2)||(U.Mathf.Abs((i-((this.W-1)-Math.trunc(this.W/4))))<2)))))){let tx=(x-(side?0.68:0)),tz=(z-(side?0:0.68));
m.C(4).Prism(tx,1.55,tz,6,0.05,0.13,0.4,0).Glow(true).C(34).Prism(tx,1.92,tz,6,0.11,0,0.36,0).C(35).Prism(tx,1.86,tz,5,0.07,0,0.22,0).Glow(false);
$b.List_Add(this.torches,new U.Vector3(tx,2,tz));}else {if(((i%4)===3)){}else {if(((i%8)===5)){let bx=(x-(side?0.53:0)),bz=(z-(side?0:0.53));
m.C(((this.Act===2)?31:27)).Box(bx,1.75,bz,(side?0.05:0.62),1.5,(side?0.62:0.05),1).C(trim).Box(bx,2.52,bz,(side?0.1:0.74),0.08,(side?0.74:0.1),1);}}}}
BuildSpikes(){if((this.spikePads.length===0)){return;}
(this.spikeRoot=new U.GameObject("Kolce",[]).transform);
this.spikeRoot.SetParent(this.Root,false);
let mesh=K_Art.Mesh("kolce",((b)=>{b.C(3);
for(let i=0;(i<9);(i++)){b.Prism((((i%3)-1)*0.27),0.22,((Math.trunc(i/3)-1)*0.27),4,0.075,0,0.46,0);}
return;}));
for(const p of this.spikePads){K_Art.Part("Kolec",this.spikeRoot,mesh,p,true);}}
AddUrn(){let x=(1+$b.Random_Next(this.rng,(this.W-2))),y=(1+$b.Random_Next(this.rng,(this.H-2)));
if((((this.Grid[x][y]!==0)||this.NearDoor(x,y))||((x<4)&&(y<4)))){return;}
let p=this.Center(x,y);
let mesh=K_Art.Mesh("urna",((b)=>{b.C(53).Prism(0,0.12,0,7,0.16,0.27,0.24,0).Prism(0,0.36,0,7,0.27,0.13,0.24,0).C(19).Prism(0,0.52,0,7,0.13,0.18,0.1,0);
return;}));
$b.List_Add(this.Urns,(()=>{const $o52=new K_Urn();($o52.pos=p.$c());($o52.view=K_Art.Part("Urna",this.Root,mesh,p,true).transform);return $o52})());}
AddDoors(list){let spots=[new U.Vector3(this.Center(Math.trunc(this.W/4),0).x,0,(this.H/2)),new U.Vector3(this.Center(((this.W-1)-Math.trunc(this.W/4)),0).x,0,(this.H/2)),new U.Vector3((this.W/2),0,this.Center(0,Math.trunc(this.H/2)).z)];
if((list.length===1)){(spots[0]=new U.Vector3(0,0,(this.H/2)));}
let gateMesh=K_Art.Mesh("brama",((b)=>{b.C(4);
for(let i=(-2);(i<=2);(i++)){b.Box((i*0.3),1.1,0,0.09,2.2,0.09,1);}
b.Box(0,0.7,0,1.5,0.1,0.06,1).Box(0,1.6,0,1.5,0.1,0.06,1);
return;}));
for(let i=0;((i<list.length)&&(i<3));(i++)){let side=(spots[i].x>=((this.W/2)-0.01));
let holder=new U.GameObject("Drzwi",[]).transform;
holder.SetParent(this.Root,false);
(holder.localPosition=spots[i].$c());
if(side){(holder.localRotation=U.Quaternion.Euler(0,90,0));}
let color=K_Room.ColorOf(list[i]);
let frame=K_Art.Mesh(("rama"+this.Act),((b)=>{b.C(48).Box(0,1.15,(-0.08),1.6,2.3,0.02,1).C((13+(this.Act*6))).Box((-0.92),1.2,(-0.12),0.28,2.4,0.36,1).Box(0.92,1.2,(-0.12),0.28,2.4,0.36,1).Box(0,2.52,(-0.12),2.3,0.32,0.42,1).C((12+(this.Act*6))).Box(0,0.04,(-0.55),1.9,0.08,0.9,1);
return;}));
K_Art.Part("Rama",holder,frame,U.Vector3.zero,true);
let gate=K_Art.Part("Krata",holder,gateMesh,new U.Vector3(0,0,(-0.18)),true);
let glow=K_Art.Part("Światło",holder,K_Art.Mesh("drzwiglow",((b)=>{b.C(45).FlatRect(1.7,(-2.2),(-0.1));
return;})),new U.Vector3(0,0.09,0),false);
(glow.sharedMaterials=[K_Art.Fade]);
K_Art.Tint(glow,K_P.A(color,0));
$b.List_Add(this.Doors,(()=>{const $o53=new K_Door();($o53.pos=U.Vector3.op_Addition(holder.localPosition,U.Vector3.op_Multiply((side?U.Vector3.left:U.Vector3.back),0.8)));($o53.data=list[i]);($o53.gate=gate.transform);($o53.glow=glow);return $o53})());}}
static ColorOf(d){switch(d.kind){case 6:{return 46;}
case 2:{return 7;}
case 3:{return 44;}
case 5:{return 41;}
case 4:{return 7;}}
switch(d.reward){case 1:{return ((d.school<6)?K_Boons.SchoolColor[d.school]:7);}
case 2:{return 7;}
case 4:{return 41;}
case 5:{return 43;}
case 6:{return 54;}
case 7:{return 41;}
default:{return 1;}}}
OpenDoors(){for(const d of this.Doors){(d.open=true);}}
get SpikesUp(){return ((this.SpikeClock%3.2)>2.2);}
Tick(dt,fx){(this.SpikeClock=(this.SpikeClock+dt));
for(const d of this.Doors){if((d.open&&(d.slide<1))){(d.slide=U.Mathf.Min(1,(d.slide+(dt*1.6))));
(d.gate.localPosition=new U.Vector3(0,(((-2.4)*d.slide)*d.slide),(-0.18)));
K_Art.Tint(d.glow,K_P.A(K_Room.ColorOf(d.data),(0.4*d.slide)));}}
if(!$eq(this.spikeRoot,null)){let k=(this.SpikeClock%3.2),h=((k>2.2)?0:((k>1.6)?(-0.34):(-0.5)));
let p=this.spikeRoot.localPosition.$c();
(p.y=U.Mathf.MoveTowards(p.y,h,(dt*6)));
(this.spikeRoot.localPosition=p.$c());}
for(const pr of this.Props){if(((!(pr.used)&&!$eq(pr.view,null))&&(pr.bob>0))){(pr.view.localPosition=U.Vector3.op_Addition(pr.pos,U.Vector3.op_Multiply(U.Vector3.up,(0.85+(U.Mathf.Sin(((this.SpikeClock*2.4)+pr.pos.x))*pr.bob)))));
pr.view.Rotate(0,(60*dt),0,1);}}
(this.emberTimer=(this.emberTimer-dt));
if(((this.emberTimer<=0)&&(this.torches.length>0))){(this.emberTimer=0.09);
let t=this.torches[U.Random.RangeInt(0,this.torches.length)].$c();
fx.Mote(U.Vector3.op_Addition(t,U.Vector3.op_Multiply(U.Random.insideUnitSphere,0.08)),new U.Vector3(U.Random.Range((-0.3),0.3),U.Random.Range(0.9,1.7),U.Random.Range((-0.3),0.1)),((U.Random.value<0.5)?34:35),0.6,0.07);}}
Destroy(){this.Root.gameObject.SetActive(false);
U.Object.Destroy(this.roomMesh);
U.Object.Destroy(this.Root.gameObject);}
}
class K_Enemy extends K_Actor{
constructor(game,host,def,pos,affix,hpMul,dmgMul){super(game);this.Def=null;this.Affix=0;this.Dmg=0;this.Summoned=false;this.ShownHp=0;this.BarTime=0;this.step=0;this.t=0;this.cd=0;this.bolt=0;this.aim=new U.Vector3();this.scale=0;this.strafe=0;this.trail=0;this.stagger=0;this.fuse=false;this.struck=false;this.aura=null;this.volley=0;{(this.Def=def);
(this.Affix=affix);
(this.Pos=pos.$c());
(this.scale=(def.scale*((affix!==0)?1.22:1)));
(this.Radius=(def.radius*((affix!==0)?1.15:1)));
(this.MaxHp=(this.Hp=(this.ShownHp=U.Mathf.Round(((def.hp*hpMul)*((affix!==0)?2.9:1))))));
(this.Dmg=((def.damage*dmgMul)*((affix!==0)?1.2:1)));
(this.Rig=new K_Rig(host,def.id,this.scale));
(this.cd=U.Random.Range(0.4,1.3));
(this.strafe=((U.Random.value<0.5)?(-1):1));
(this.t=(def.boss?1.4:0.75));
(this.Facing=U.Vector3.op_UnaryNegation(K_CameraRig.Up));
if((affix!==0)){(this.aura=K_Art.Part("Aura",this.Rig.Root,K_Art.Mesh("krag22",((b)=>{b.C(45).Arc(0.78,1,360,36);
return;})),new U.Vector3(0,0.06,0),false));
(this.aura.sharedMaterials=[K_Art.Fade]);
(this.aura.transform.localScale=U.Vector3.op_Multiply(U.Vector3.one,0.95));
K_Art.Tint(this.aura,K_P.A(K_Affixes.Color[affix],0.75));}
this.g.Fx.Ring(pos,(1.2*this.scale),(def.boss?46:43),0.5,0.18);
this.g.Fx.Bits(pos,42,10,3,0.7,0.16,(-2),1);}}
get Elite(){return (this.Affix!==0);}
get Hittable(){return (this.Alive&&(this.step!==0));}
get Heavy(){return ((this.Def.boss||(this.Def.brain===5))||this.Elite);}
AddChill(n){if((!(this.Alive)||(this.FreezeLock>0))){return;}
(this.Chill=(this.Chill+n));
(this.ChillTime=3);
if((this.Chill>=5)){this.Freeze(1.5);}}
Freeze(time){if(!(this.Alive)){return;}
if((this.Def.boss||(this.FreezeLock>0))){(this.Chill=U.Mathf.Min(4,(this.Chill+2)));
(this.ChillTime=3);
return;}
(this.FreezeTime=U.Mathf.Max(this.FreezeTime,time));
(this.FreezeLock=(time+3));
(this.Chill=0);
K_Sfx.Play("ice",0.4,1,0.08);
this.Interrupt();}
Stun(time){if((!(this.Alive)||this.Def.boss)){return;}
(this.StunTime=U.Mathf.Max(this.StunTime,(this.Elite?(time*0.5):time)));
this.Interrupt();}
Ignite(power){if(!(this.Alive)){return;}
(this.BurnTime=3.2);
(this.BurnDps=U.Mathf.Max(this.BurnDps,(((7*power)*(1+this.g.Player.Stats.get_Stat(16)))*this.g.StatusScale)));}
Bleed(){if(!(this.Alive)){return;}
(this.BleedTime=4);
(this.BleedDps=U.Mathf.Min((this.BleedDps+((4*(1+this.g.Player.Stats.get_Stat(16)))*this.g.StatusScale)),(24*this.g.StatusScale)));}
Interrupt(){if(((this.step===2)||(this.step===3))){(this.step=4);
(this.t=0.3);
(this.Rig.Pose=0);
this.g.ReleaseToken(this);
(this.fuse=false);}}
TakeKnock(dir,power){if(((power<=0)||this.Def.boss)){return;}
(this.Knock=U.Vector3.op_Addition(this.Knock,U.Vector3.op_Multiply(U.Vector3.op_Multiply(dir,power),(this.Heavy?0.3:1))));
if(((!(this.Heavy)&&(power>2.5))&&!(this.fuse))){(this.stagger=0.28);
if(((this.step===2)&&(this.Def.brain!==8))){this.Interrupt();}}}
Statuses(dt){(this.FreezeTime=(this.FreezeTime-dt));
(this.FreezeLock=(this.FreezeLock-dt));
(this.StunTime=(this.StunTime-dt));
(this.ChillTime=(this.ChillTime-dt));
if((this.ChillTime<=0)){(this.Chill=0);}
this.Rig.Frozen(this.Frozen);
(this.BurnTime=(this.BurnTime-dt));
(this.BleedTime=(this.BleedTime-dt));
(this.statusTick=(this.statusTick-dt));
if(((this.BurnTime>0)&&(U.Random.value<(dt*14)))){this.g.Fx.Mote(U.Vector3.op_Addition(U.Vector3.op_Addition(this.Pos,U.Vector3.op_Multiply(U.Random.insideUnitSphere,this.Radius)),U.Vector3.op_Multiply(U.Vector3.up,0.8)),U.Vector3.op_Multiply(U.Vector3.up,2),34,0.4,0.1);}
if(((this.StunTime>0)&&(U.Random.value<(dt*10)))){this.g.Fx.Mote(U.Vector3.op_Addition(U.Vector3.op_Addition(this.Pos,U.Vector3.op_Multiply(U.Vector3.op_Multiply(U.Vector3.up,2),this.scale)),U.Vector3.op_Multiply(U.Random.insideUnitSphere,0.3)),U.Vector3.zero,7,0.3,0.07);}
if((this.statusTick>0)){return;}
(this.statusTick=0.5);
if((this.BurnTime>0)){this.g.Hurt(this,(this.BurnDps*0.5),4,U.Vector3.zero,0,34);}else {(this.BurnDps=0);}
if(((this.BleedTime>0)&&this.Alive)){this.g.Hurt(this,(this.BleedDps*0.5),4,U.Vector3.zero,0,41);
this.g.Fx.Bits(U.Vector3.op_Addition(this.Pos,U.Vector3.op_Multiply(U.Vector3.up,0.7)),40,2,1.5,0.4,0.09,9,1);}else {if((this.BleedTime<=0)){(this.BleedDps=0);}}}
Tick(dt){(this.ShownHp=U.Mathf.MoveTowards(this.ShownHp,this.Hp,((this.MaxHp*dt)*0.9)));
(this.BarTime=(this.BarTime-dt));
if(!(this.Alive)){this.Rig.Tick(dt,this.Pos,this.Facing);
return;}
if((this.step===0)){(this.t=(this.t-dt));
let len=(this.Def.boss?1.4:0.75);
(this.Rig.Rise=-(U.Mathf.Clamp01((this.t/len))));
(this.Rig.Speed=0);
if((U.Random.value<(dt*20))){this.g.Fx.Mote(U.Vector3.op_Addition(this.Pos,U.Vector3.op_Multiply(U.Random.insideUnitSphere,0.6)),U.Vector3.op_Multiply(U.Vector3.up,2),42,0.5,0.14);}
if((this.t<=0)){(this.step=1);
(this.Rig.Rise=0);}
this.Rig.Tick(dt,this.Pos,this.Facing);
return;}
this.Statuses(dt);
if(!(this.Alive)){return;}
(this.stagger=(this.stagger-dt));
if(((this.Affix===2)&&((this.trail=(this.trail-dt))<=0))){(this.trail=0.7);
this.g.Hazards.Pool(this.Pos,0.65,2.4,(this.Dmg*0.9),false,34);}
let slow=this.Slow;
(this.Rig.Speed=0);
if(((slow>0)&&(this.stagger<=0))){(this.cd=(this.cd-dt));
this.Think(((dt*slow)*((this.Affix===1)?1.35:1)));}
if(!(this.Alive)){return;}
if((this.Knock.sqrMagnitude>0.02)){(this.Pos=this.g.Room.Move(this.Pos.$c(),U.Vector3.op_Multiply(this.Knock,dt),this.Girth,false,this.Def.flying));
(this.Knock=U.Vector3.op_Multiply(this.Knock,U.Mathf.Exp(((-8)*dt))));}
this.Rig.Tick((dt*U.Mathf.Max(slow,0.02)),this.Pos,this.Facing);}
Walk(dir,mul,dt){if((dir.sqrMagnitude<0.001)){return;}
(this.Pos=this.g.Room.Move(this.Pos.$c(),U.Vector3.op_Multiply(dir.normalized,((this.Def.speed*mul)*dt)),this.Girth,false,this.Def.flying));
(this.Rig.Speed=U.Mathf.Clamp01(((mul*this.Def.speed)/4)));
this.TurnTo(dir.$c(),540,dt);}
Chase(dt,mul){this.Walk((this.Def.flying?this.To(this.g.Player):this.g.Room.PathDir(this.Pos,this.g.Player.Pos,this.Girth)),mul,dt);}
Begin(pose,windup){(this.step=2);
(this.t=0);
(this.bolt=windup);
(this.struck=false);
(this.Rig.Pose=pose);
(this.Rig.PoseT=0);
(this.Rig.PoseHit=0.55);
(this.aim=this.To(this.g.Player).normalized);
if(U.Vector3.op_Equality(this.aim,U.Vector3.zero)){(this.aim=this.Facing.$c());}
this.g.Fx.Mote(U.Vector3.op_Addition(this.Pos,U.Vector3.op_Multiply(U.Vector3.op_Multiply(U.Vector3.up,2.1),this.scale)),U.Vector3.zero,46,0.25,0.24);}
Finish(recover){(this.step=4);
(this.t=recover);
(this.cd=(this.Def.cooldown*U.Random.Range(0.85,1.25)));
this.g.ReleaseToken(this);}
HitNear(at,r,mul){if((K_Actor.Flat(U.Vector3.op_Subtraction(this.g.Player.Pos,at)).magnitude<(r+this.g.Player.Radius))){this.g.HurtPlayer((this.Dmg*mul),this.Pos,this,false);}}
Think(dt){let pl=this.g.Player;
let d=this.Dist(pl);
if(!(pl.Alive)){(this.Rig.Pose=0);
return;}
if((this.step===4)){(this.t=(this.t-dt));
(this.Rig.PoseT=U.Mathf.Min(1,(this.Rig.PoseT+(dt*1.8))));
if((this.t<=0)){(this.step=1);
(this.Rig.Pose=0);}
return;}
if((this.step===2)){(this.t=(this.t+dt));
(this.Rig.PoseT=(0.55*U.Mathf.Clamp01((this.t/this.bolt))));
if((this.t<(this.bolt*0.6))){this.TurnTo(this.aim.$c(),720,dt);}
if((this.t>=this.bolt)){(this.step=3);
(this.t=0);}
return;}
if((this.step===3)){(this.t=(this.t+dt));
(this.Rig.PoseT=U.Mathf.Min(1,(0.55+(this.t*1.6))));
this.Act(dt,d);
return;}
this.Approach(dt,d);}
Approach(dt,d){let pl=this.g.Player;
switch(this.Def.brain){case 1:case 3:case 7:{let sight=this.g.Room.Sight(this.Pos,pl.Pos);
if((((this.cd<=0)&&((sight&&(d<(this.Def.range+1)))||(this.Def.brain===7)))&&this.g.TakeToken(this))){this.RangedStart();
return;}
if(((d>this.Def.range)||!(sight))){this.Chase(dt,1);}else {if((d<3.8)){let away=U.Vector3.op_UnaryNegation(this.To(pl));
if(this.g.Room.OnFloor(U.Vector3.op_Addition(this.Pos,away.normalized))){this.Walk(away,0.9,dt);}else {this.Walk(U.Vector3.op_Multiply(new U.Vector3(away.z,0,-(away.x)),this.strafe),0.9,dt);}
this.TurnTo(this.To(pl),900,dt);}else {let side=U.Vector3.op_Multiply(new U.Vector3(this.To(pl).z,0,-(this.To(pl).x)),this.strafe);
if(!(this.g.Room.OnFloor(U.Vector3.op_Addition(this.Pos,U.Vector3.op_Multiply(side.normalized,0.8))))){(this.strafe=-(this.strafe));}
this.Walk(side,0.45,dt);
this.TurnTo(this.To(pl),900,dt);}}
break;}
case 6:{this.Chase(dt,1);
if((d<(this.Def.range+0.5))){(this.fuse=true);
this.Begin(0,this.Def.windup);
(this.g.Hazards.Circle(this.Pos,2.3,this.Def.windup,this,null,46,false).follow=this.Rig.Root);
K_Sfx.Play("fuse",0.6,1,0.08);}
break;}
case 2:{if((((((this.cd<=0)&&(d<this.Def.range))&&(d>1))&&this.g.Room.Sight(this.Pos,pl.Pos))&&this.g.TakeToken(this))){this.Begin(7,this.Def.windup);
this.g.Hazards.Line(this.Pos,this.aim,1,(this.Def.range+0.6),this.Def.windup,this,null,46);}else {if((d<1.4)){this.Walk(U.Vector3.op_Subtraction(U.Vector3.op_Multiply(new U.Vector3(this.To(pl).z,0,-(this.To(pl).x)),this.strafe),U.Vector3.op_Multiply(this.To(pl),0.5)),0.7,dt);}else {this.Chase(dt,1);}}
break;}
case 8:{if((((((this.cd<=0)&&(d<this.Def.range))&&(d>2))&&this.g.Room.Sight(this.Pos,pl.Pos))&&this.g.TakeToken(this))){this.Begin(0,this.Def.windup);
this.g.Hazards.Line(this.Pos,this.aim,1.3,7.5,this.Def.windup,this,null,46);
K_Sfx.Play("growl",0.5,1,0.08);}else {if(((d>4)||!(this.g.Room.Sight(this.Pos,pl.Pos)))){this.Chase(dt,1);}else {this.Walk(U.Vector3.op_Subtraction(U.Vector3.op_Multiply(new U.Vector3(this.To(pl).z,0,-(this.To(pl).x)),this.strafe),U.Vector3.op_Multiply(this.To(pl),0.4)),0.8,dt);}}
break;}
case 5:{if((((this.cd<=0)&&(d<this.Def.range))&&this.g.TakeToken(this))){this.Begin(2,this.Def.windup);
let at=U.Vector3.op_Addition(this.Pos,U.Vector3.op_Multiply(this.aim,1.7));
let r=(2.1*(this.Elite?1.2:1));
this.g.Hazards.Circle(at,r,this.Def.windup,this,(()=>{this.g.Fx.Ring(at,r,46,0.35,0.18);
this.g.Fx.Bits(at,1,16,5,0.45,0.13,9,1);
this.g.Cam.Shake(0.55);
K_Sfx.Play("slam",0.8,1,0.08);
this.HitNear(at,r,1);
return;}),46,false);}else {if((d>(this.Def.range*0.7))){this.Chase(dt,1);}else {this.TurnTo(this.To(pl),400,dt);}}
break;}
default:{if((((this.cd<=0)&&(d<(this.Def.range*0.92)))&&this.g.TakeToken(this))){this.Begin(1,this.Def.windup);
(this.Rig.Mirror=(U.Random.value<0.4));}else {if((d>(this.Def.range*0.75))){this.Chase(dt,(((this.cd>0)&&(d<3))?0.5:1));}else {this.TurnTo(this.To(pl),500,dt);}}
break;}}}
RangedStart(){this.Begin(((this.Def.brain===1)?5:4),this.Def.windup);
(this.volley=0);
if((this.Def.brain===1)){this.g.Hazards.Line(U.Vector3.op_Addition(this.Pos,U.Vector3.op_Multiply(this.aim,0.5)),this.aim,0.22,9,this.Def.windup,this,null,46);}}
Act(dt,d){let pl=this.g.Player;
switch(this.Def.brain){case 1:{this.g.Hazards.Shoot(U.Vector3.op_Addition(this.Pos,U.Vector3.op_Multiply(this.aim,0.5)),this.aim,11.5,this.Dmg,false,35,this,0.2,4,0);
if(this.Elite){for(let i=(-1);(i<=1);(i=(i+2))){this.g.Hazards.Shoot(U.Vector3.op_Addition(this.Pos,U.Vector3.op_Multiply(this.aim,0.5)),U.Quaternion.rot(U.Quaternion.Euler(0,(16*i),0),this.aim),11,this.Dmg,false,35,this,0.2,4,0);}}
K_Sfx.Play("arrow",0.5,1,0.08);
this.Finish(0.5);
break;}
case 3:{if((this.t<(this.volley*0.22))){return;}
let o=this.g.Hazards.Shoot(U.Vector3.op_Addition(this.Pos,U.Vector3.op_Multiply(this.Facing,0.5)),this.To(pl),6.2,this.Dmg,false,43,this,0.3,4.5,0);
(o.homing=0.9);
K_Sfx.Play("cast",0.35,1,0.08);
if(((++this.volley)>=(this.Elite?5:3))){this.Finish(0.7);}
break;}
case 7:{let hurtOne=this.g.MostHurt(this);
if(((this.g.CountSummons()<4)&&((hurtOne===null)||(U.Random.value<0.5)))){for(let i=0;(i<2);(i++)){this.g.Summon(K_Bestiary.All[0],this.g.Room.NearestFloor(U.Vector3.op_Addition(this.Pos,U.Vector3.op_Multiply(U.Quaternion.rot(U.Quaternion.Euler(0,((i*180)+90),0),this.Facing),1.6))));}
K_Sfx.Play("summon",0.7,1,0.08);}else {if((hurtOne!==null)){(hurtOne.Hp=U.Mathf.Min(hurtOne.MaxHp,(hurtOne.Hp+(hurtOne.MaxHp*0.3))));
(hurtOne.BarTime=3);
this.g.Fx.Line(U.Vector3.op_Addition(this.Pos,U.Vector3.up),U.Vector3.op_Addition(hurtOne.Pos,U.Vector3.up),44,0.2,0.4);
this.g.Fx.Bits(U.Vector3.op_Addition(hurtOne.Pos,U.Vector3.up),44,14,2,0.6,0.12,(-3),1);
K_Sfx.Play("heal",0.5,1,0.08);}else {this.g.Hazards.Shoot(U.Vector3.op_Addition(this.Pos,U.Vector3.op_Multiply(this.Facing,0.5)),this.To(pl),7,this.Dmg,false,44,this,0.28,4,0);}}
this.Finish(0.6);
break;}
case 6:{this.Explode();
break;}
case 2:{(this.Pos=this.g.Room.Move(this.Pos.$c(),U.Vector3.op_Multiply(this.aim,(13.5*dt)),this.Girth,true,false));
if((!(this.struck)&&(d<((this.Radius+pl.Radius)+0.35)))){(this.struck=true);
this.g.HurtPlayer(this.Dmg,this.Pos,this,false);}
if((this.t>0.32)){if(this.g.Room.IsPit(this.Pos)){(this.Pos=this.g.Room.NearestFloor(this.Pos));}
this.Finish(0.55);}
break;}
case 8:{(this.Rig.Speed=1.6);
let before=this.Pos.$c();
(this.Pos=this.g.Room.Move(this.Pos.$c(),U.Vector3.op_Multiply(this.aim,(14*dt)),this.Girth,false,false));
if(((this.trail=(this.trail-dt))<=0)){(this.trail=0.11);
this.g.Hazards.Pool(this.Pos,0.6,2.2,(this.Dmg*0.7),false,49);}
if((!(this.struck)&&(d<((this.Radius+pl.Radius)+0.35)))){(this.struck=true);
this.g.HurtPlayer(this.Dmg,this.Pos,this,false);}
if(((this.t>0.55)||(U.Vector3.op_Subtraction(this.Pos,before).magnitude<(3*dt)))){this.Finish(0.7);}
break;}
case 5:{this.Finish(0.7);
break;}
default:{if((this.t<0.05)){return;}
this.g.Fx.Slash(this.Pos,this.Facing,(this.Def.range*1.05),110,((this.Def.brain===4)?36:46),this.Rig.Mirror,0.6);
K_Sfx.Play("swing",0.35,0.8,0.08);
if(((d<(this.Def.range+pl.Radius))&&(U.Vector3.Angle(this.Facing,this.To(pl))<62))){this.g.HurtPlayer(this.Dmg,this.Pos,this,false);}
this.Finish(0.45);
break;}}}
Explode(){let at=this.Pos.$c();
this.g.Fx.Ring(at,2.4,34,0.35,0.18);
this.g.Fx.Bits(U.Vector3.op_Addition(at,U.Vector3.op_Multiply(U.Vector3.up,0.5)),34,26,7,0.45,0.13,9,1);
this.g.Cam.Shake(0.5);
K_Sfx.Play("explode",0.8,1,0.08);
this.HitNear(at,2.2,1);
this.g.Kill(this,false);
this.g.Blast(at,2.2,45,5,7);}
OnDeath(){(this.Alive=false);
this.g.ReleaseToken(this);
this.Rig.Frozen(false);
(this.Rig.Death=0);
if(!$eq(this.aura,null)){this.aura.gameObject.SetActive(false);}
if((this.Affix===5)){let at=this.Pos.$c();
this.g.Hazards.Circle(at,2.8,0.85,null,(()=>{this.g.Fx.Ring(at,2.9,46,0.35,0.18);
this.g.Fx.Bits(at,34,24,7,0.45,0.13,9,1);
K_Sfx.Play("explode",1,1,0.08);
this.g.Cam.Shake(0.6);
this.HitNear(at,2.7,1);
return;}),46,false);}}
Destroy(){this.Rig.Destroy();}
}
class K_Player extends K_Actor{
constructor(game,host,run){super(game);this.Stats=new K_StatSheet();this.Weapon=null;this.Spell=null;this.Shield=0;this.Rage=0;this.UltLeft=0;this.SkillReady=0;this.SpellReady=0;this.DashReady=0;this.Dashes=1;this.Combo=0;this.ComboLeft=0;this.dashT=0;this.safe=0;this.attackT=0;this.attackLen=0;this.comboReset=0;this.buffer=0;this.skillT=0;this.skillTick=0;this.shroud=0;this.bladesT=0;this.bladeDmg=0;this.orbitAngle=0;this.danceT=0;this.regen=0;this.stepT=0;this.swing=0;this.danceLeft=0;this.struck=false;this.wasPit=false;this.dashDir=new U.Vector3();this.dashFrom=new U.Vector3();this.sureCrit=false;this.blades=[];this.bladeHits=new Map();this.dashHits=new Set();this.run=null;{(this.run=run);
(this.Weapon=K_Weapons.All[U.Mathf.Clamp(run.weapon,0,(K_Weapons.All.length-1))]);
(this.Spell=K_Spells.All[U.Mathf.Clamp(run.spell,0,(K_Spells.All.length-1))]);
(this.Rig=new K_Rig(host,("hero_"+(this.Weapon.id??"")),1));
(this.Radius=0.36);
(this.Facing=K_CameraRig.Up.$c());
this.Refresh();
(this.Hp=((run.hp>0)?U.Mathf.Min(run.hp,this.MaxHp):this.MaxHp));
(this.Rage=run.rage);
(this.Dashes=this.MaxDashes);}}
get MaxDashes(){return U.Mathf.RoundToInt(this.Stats.get_Stat(8));}
get Dashing(){return (this.dashT>0);}
get Untouchable(){return ((((this.dashT>0)||(this.safe>0))||(this.shroud>0))||(this.danceLeft>0));}
get Attacking(){return (this.attackT>0);}
get SkillCd(){return (this.Weapon.skillCooldown*(1-this.Stats.get_Stat(10)));}
get SpellCd(){return (this.Spell.cooldown*(1-this.Stats.get_Stat(10)));}
get DashCd(){return (1.5*(1-this.Stats.get_Stat(9)));}
Refresh(){let old=this.MaxHp;
this.Stats.Recalculate(this.run,K_Save.Meta);
(this.MaxHp=U.Mathf.Round((100+this.Stats.get_Stat(0))));
if(((old>0)&&(this.MaxHp>old))){(this.Hp=(this.Hp+(this.MaxHp-old)));}
(this.Hp=U.Mathf.Min(this.Hp,this.MaxHp));
(this.Dashes=U.Mathf.Min(this.Dashes,this.MaxDashes));
(this.Spell=K_Spells.All[U.Mathf.Clamp(this.run.spell,0,(K_Spells.All.length-1))]);}
Enter(p){(this.Pos=p.$c());
(this.Knock=U.Vector3.zero);
(this.attackT=(this.dashT=(this.skillT=0)));
(this.danceLeft=0);
(this.safe=0.8);
(this.Rig.Pose=0);
(this.Shield=this.Stats.get_Perk(17));
(this.Dashes=this.MaxDashes);
(this.Combo=0);
(this.Facing=K_CameraRig.Up.$c());
$b.Dictionary_Clear(this.bladeHits);}
Power(kind){let m=(1+this.Stats.get_Stat(1));
if((this.UltLeft>0)){(m=(m+0.4));}
if((this.Hp<(this.MaxHp*0.5))){(m=(m+this.Stats.get_Perk(7)));}
if((this.Stats.get_Perk(18)>0)){(m=(m+U.Mathf.Min(0.4,(this.run.gold*this.Stats.get_Perk(18)))));}
if(((kind===1)||(kind===2))){(m=(m+this.Stats.get_Stat(11)));}
return m;}
RollCrit(){if(this.sureCrit){(this.sureCrit=false);
return true;}
return (U.Random.value<(this.Stats.get_Stat(4)+(this.Stats.get_Perk(21)*U.Mathf.Min(this.Combo,25))));}
OnHit(dealt,kind){(this.Combo++);
(this.ComboLeft=2.6);
if((this.UltLeft<=0)){let before=this.Rage;
(this.Rage=U.Mathf.Min(100,(this.Rage+((((kind===0)?1.7:1.1)*(1+this.Stats.get_Stat(19)))*((this.Weapon.id==="axe")?2:((this.Weapon.id==="daggers")?0.7:1.2))))));
if(((before<100)&&(this.Rage>=100))){K_Sfx.Play("ready",0.7,1,0.08);
this.g.Ui.Toast("Gniew gotowy!",K_P.Colors[34]);}}
let leech=(this.Stats.get_Stat(6)+((this.UltLeft>0)?0.03:0));
if((leech>0)){this.Heal(U.Mathf.Min((dealt*leech),4),true);}}
Heal(v,quiet){if((!(this.Alive)||(v<=0))){return;}
(v=(v*(1+this.Stats.get_Stat(21))));
let real=U.Mathf.Min(v,(this.MaxHp-this.Hp));
(this.Hp=(this.Hp+real));
if((quiet||(real<0.5))){return;}
this.g.Ui.Number(U.Vector3.op_Addition(this.Pos,U.Vector3.op_Multiply(U.Vector3.up,2)),("+"+U.Mathf.RoundToInt(real)),K_P.Colors[44],1.1);
this.g.Fx.Bits(U.Vector3.op_Addition(this.Pos,U.Vector3.up),44,10,2,0.6,0.1,(-2),1);
K_Sfx.Play("heal",0.7,1,0.08);}
WorldMove(){let m=K_InputHub.Move.$c();
return U.Vector3.op_Addition(U.Vector3.op_Multiply(K_CameraRig.Right,m.x),U.Vector3.op_Multiply(K_CameraRig.Up,m.y));}
Tick(dt){if(!(this.Alive)){this.Rig.Tick(dt,this.Pos,this.Facing);
return;}
(this.safe=(this.safe-dt));
(this.shroud=(this.shroud-dt));
(this.comboReset=(this.comboReset-dt));
(this.buffer=(this.buffer-dt));
(this.SkillReady=(this.SkillReady-dt));
(this.SpellReady=(this.SpellReady-dt));
(this.UltLeft=(this.UltLeft-dt));
(this.ComboLeft=(this.ComboLeft-dt));
if((this.ComboLeft<=0)){(this.Combo=0);}
if((this.Dashes<this.MaxDashes)){(this.DashReady=(this.DashReady+dt));
if((this.DashReady>=this.DashCd)){(this.DashReady=0);
(this.Dashes++);}}else {(this.DashReady=0);}
if(K_InputHub.Attack){(this.buffer=0.16);}
let move=this.WorldMove();
let speed=((5.4*(1+this.Stats.get_Stat(3)))*((this.UltLeft>0)?1.12:1));
if(K_InputHub.TakePotion()){this.Drink();}
if(((K_InputHub.TakeUlt()&&(this.Rage>=100))&&(this.UltLeft<=0))){this.Ult();}
if(((((this.dashT<=0)&&(this.danceLeft<=0))&&(this.Dashes>0))&&K_InputHub.TakeDash())){this.StartDash(((move.sqrMagnitude>0.02)?move.normalized:this.Facing.$c()));}
if((((this.dashT<=0)&&(this.danceLeft<=0))&&(this.skillT<=0))){if(((this.SkillReady<=0)&&K_InputHub.TakeSkill())){this.UseSkill();}else {if((((this.SpellReady<=0)&&(this.Spell.kind!==0))&&K_InputHub.TakeSpell())){this.UseSpell();}}}
let animSpeed=0;
if((this.danceLeft>0)){this.Dance(dt);}else {if((this.dashT>0)){(this.dashT=(this.dashT-dt));
(this.Pos=this.g.Room.Move(this.Pos.$c(),U.Vector3.op_Multiply(this.dashDir,(19*dt)),this.Radius,true,false));
(animSpeed=1);
this.g.Fx.Mote(U.Vector3.op_Addition(this.Pos,new U.Vector3(0,U.Random.Range(0.3,1.3),0)),U.Vector3.op_UnaryNegation(this.dashDir),26,0.25,0.14);
for(const e of this.g.Enemies){if(((e.Hittable&&(this.Dist(e)<(e.Radius+1)))&&$b.HashSet_Add(this.dashHits,e))){this.DashTouch(e);}}
if((this.dashT<=0)){this.EndDash();}}else {let control=((this.skillT>0)?0.85:((this.attackT>0)?(this.Weapon.ranged?0.55:0.3):1));
(this.Pos=this.g.Room.Move(this.Pos.$c(),U.Vector3.op_Multiply(move,((speed*control)*dt)),this.Radius,false,false));
(animSpeed=(move.magnitude*control));
if((this.attackT>0)){this.TickAttack(dt);}else {if((this.skillT>0)){this.TickWhirl(dt);}else {if((move.sqrMagnitude>0.02)){this.TurnTo(move.$c(),900,dt);}
if((this.buffer>0)){this.StartAttack(move);}}}
if(((animSpeed>0.4)&&((this.stepT=(this.stepT-(dt*animSpeed)))<=0))){(this.stepT=0.31);
K_Sfx.Play("step",0.16,1,0.2);}}}
if((this.Knock.sqrMagnitude>0.01)){(this.Pos=this.g.Room.Move(this.Pos.$c(),U.Vector3.op_Multiply(this.Knock,dt),this.Radius,false,false));
(this.Knock=U.Vector3.op_Multiply(this.Knock,U.Mathf.Exp(((-9)*dt))));}
this.Blades(dt);
(this.Rig.Speed=animSpeed);
if(((((this.attackT<=0)&&(this.skillT<=0))&&(this.dashT<=0))&&(this.danceLeft<=0))){(this.Rig.Pose=0);}
if(((this.shroud>0)&&(U.Random.value<(dt*40)))){this.g.Fx.Mote(U.Vector3.op_Addition(U.Vector3.op_Addition(this.Pos,U.Vector3.op_Multiply(U.Random.insideUnitSphere,0.6)),U.Vector3.up),U.Vector3.up,42,0.5,0.16);}
if(((this.UltLeft>0)&&(U.Random.value<(dt*40)))){this.g.Fx.Mote(U.Vector3.op_Addition(U.Vector3.op_Addition(this.Pos,U.Vector3.op_Multiply(U.Random.insideUnitSphere,0.4)),U.Vector3.op_Multiply(U.Vector3.up,0.5)),U.Vector3.op_Multiply(U.Vector3.up,2.2),((U.Random.value<0.5)?34:35),0.5,0.12);}
this.Rig.Tick(dt,this.Pos,this.Facing);}
StartAttack(move){if(((this.comboReset<=0)||(this.swing>=this.Weapon.combo.length))){(this.swing=0);}
let s=this.Weapon.combo[this.swing].$c();
(this.attackLen=(s.time/((1+this.Stats.get_Stat(2))+((this.UltLeft>0)?0.3:0))));
(this.attackT=this.attackLen);
(this.struck=false);
(this.buffer=0);
let aim=this.g.AimTarget(this.Pos,move,(this.Weapon.ranged?11:(s.range+2.4)),this.Facing);
if((aim!==null)){(this.Facing=this.To(aim).normalized);}else {if((move.sqrMagnitude>0.02)){(this.Facing=move.normalized);}}
if((!(this.Weapon.ranged)&&(aim!==null))){let gap=((this.Dist(aim)-aim.Radius)-(s.range*0.6));
if((gap>0)){(this.Knock=U.Vector3.op_Multiply(this.Facing,U.Mathf.Min((gap*9),17)));}}else {if(!(this.Weapon.ranged)){(this.Knock=U.Vector3.op_Multiply(this.Facing,3));}}
(this.Rig.Pose=(this.Weapon.ranged?4:(s.thrust?3:(((this.Weapon.id==="axe")&&s.mirror)?6:1))));
(this.Rig.Mirror=s.mirror);
(this.Rig.PoseHit=(s.hit/s.time));
(this.Rig.PoseT=0);
if((this.Rig.Pose===6)){(this.Rig.Pose=2);}
K_Sfx.Play((this.Weapon.ranged?"cast":((this.Weapon.id==="axe")?"swing_heavy":"swing")),0.5,((this.Weapon.id==="daggers")?1.3:1),0.08);}
TickAttack(dt){(this.attackT=(this.attackT-dt));
let s=this.Weapon.combo[this.swing].$c();
let t=(1-(this.attackT/this.attackLen));
(this.Rig.PoseT=U.Mathf.Clamp01(t));
if((!(this.struck)&&(t>=(s.hit/s.time)))){(this.struck=true);
let last=(this.swing===(this.Weapon.combo.length-1));
if(this.Weapon.ranged){let n=(last?3:1);
for(let i=0;(i<n);(i++)){let d=U.Quaternion.rot(U.Quaternion.Euler(0,((i-((n-1)/2))*13),0),this.Facing);
let shot=this.g.Hazards.Shoot(U.Vector3.op_Addition(this.Pos,U.Vector3.op_Multiply(this.Facing,0.5)),d,15,s.damage,true,43,this,0.26,0.85,0);
(shot.homing=2.2);
(shot.knock=s.knock);}}else {let color=((this.UltLeft>0)?34:((this.Weapon.id==="daggers")?43:((this.Weapon.id==="axe")?35:45)));
this.g.Fx.Slash(this.Pos,this.Facing,s.range,s.arc,color,s.mirror,(last?1.25:0.9));
this.g.Strike(this.Pos,this.Facing,s.range,s.arc,s.damage,s.knock,0);
this.g.BreakUrns(U.Vector3.op_Addition(this.Pos,U.Vector3.op_Multiply(U.Vector3.op_Multiply(this.Facing,s.range),0.5)),((s.range*0.6)+0.3));}
if((last&&(this.Stats.get_Perk(6)>0))){let w=this.g.Hazards.Shoot(U.Vector3.op_Addition(this.Pos,this.Facing),this.Facing,13,(s.damage*this.Stats.get_Perk(6)),true,3,this,0.5,0.6,5);
(w.pierce=true);}}
if((this.attackT<=0)){(this.swing++);
(this.comboReset=0.55);}}
StartDash(dir){(this.Dashes--);
(this.dashT=0.17);
(this.dashDir=dir.$c());
(this.dashFrom=this.Pos.$c());
(this.attackT=0);
(this.skillT=0);
(this.Facing=dir.$c());
(this.Knock=U.Vector3.zero);
$b.HashSet_Clear(this.dashHits);
(this.Rig.Pose=3);
(this.Rig.PoseT=0.6);
(this.Rig.PoseHit=0.3);
K_Sfx.Play("dash",0.6,1,0.08);
this.g.Fx.Bits(U.Vector3.op_Addition(this.Pos,U.Vector3.op_Multiply(U.Vector3.up,0.4)),26,8,2.5,0.3,0.1,9,1);}
DashTouch(e){if((this.Stats.get_Perk(1)>0)){this.g.Hurt(e,this.Stats.get_Perk(1),3,this.Facing,1,45);
e.AddChill(2);
this.g.Fx.Bits(U.Vector3.op_Addition(e.Pos,U.Vector3.up),36,6,3,0.45,0.13,9,1);}}
EndDash(){(this.safe=U.Mathf.Max(this.safe,0.1));
if(this.g.Room.IsPit(this.Pos)){(this.Pos=this.g.Room.NearestFloor(this.Pos));}
(this.Pos=this.g.Room.Move(this.Pos.$c(),U.Vector3.zero,this.Radius,false,false));
if((this.Stats.get_Perk(0)>0)){for(let i=0;(i<3);(i++)){this.g.Hazards.Pool(U.Vector3.Lerp(this.dashFrom,this.Pos,(i/2)),0.85,2.2,this.Stats.get_Perk(0),true,34);}}
if((this.Stats.get_Perk(2)>0)){let n=0;
for(const e of this.g.Enemies){if((n>=3)){break;}
if((e.Hittable&&(this.Dist(e)<4.5))){(n++);
this.g.Fx.Lightning(U.Vector3.op_Addition(this.Pos,U.Vector3.up),U.Vector3.op_Addition(e.Pos,U.Vector3.up),39);
this.g.Hurt(e,this.Stats.get_Perk(2),3,this.To(e).normalized,1,45);}}
if((n>0)){K_Sfx.Play("zap",0.5,1,0.08);}}
if((this.Stats.get_Perk(3)>0)){let at=this.dashFrom.$c();
let d=this.Stats.get_Perk(3);
this.g.Hazards.Circle(at,2.1,0.6,this,(()=>{this.g.Fx.Ring(at,2.2,43,0.35,0.18);
this.g.Fx.Bits(U.Vector3.op_Addition(at,U.Vector3.op_Multiply(U.Vector3.up,0.5)),43,14,4,0.45,0.13,9,1);
this.g.Blast(at,2.1,d,3,4);
K_Sfx.Play("shade",0.6,1,0.08);
return;}),42,true);}}
UseSkill(){(this.SkillReady=this.SkillCd);
(this.attackT=0);
switch(this.Weapon.skill){case 0:{(this.skillT=1.1);
(this.skillTick=0);
(this.Rig.Pose=6);
(this.Rig.PoseT=0);
K_Sfx.Play("swing_heavy",0.8,1,0.08);
break;}
case 1:{(this.safe=0.45);
(this.Rig.Pose=2);
(this.Rig.PoseT=0.5);
let p=U.Vector3.op_Addition(this.Pos,U.Vector3.op_Multiply(this.Facing,1));
this.g.Fx.Ring(p,4,35,0.4,0.18);
this.g.Fx.Bits(p,1,26,7,0.7,0.16,9,1);
this.g.Cam.Shake(0.75);
K_Sfx.Play("slam",1,1,0.08);
this.g.Vibrate(35);
for(const e of this.g.Blast(p,3.9,55,1,9)){e.Stun(1.4);}
this.g.BreakUrns(p,4);
break;}
case 2:{(this.danceLeft=6);
(this.danceT=0);
K_Sfx.Play("shade",1,1,0.08);
if((this.g.Nearest(this.Pos,8,null)===null)){(this.danceLeft=0);
(this.SkillReady=0.5);}
break;}
case 3:{let t=this.g.Densest(this.Pos,10);
let at=((t!==null)?t.Pos.$c():U.Vector3.op_Addition(this.Pos,U.Vector3.op_Multiply(this.Facing,4)));
(this.Rig.Pose=4);
(this.Rig.PoseT=0.5);
K_Sfx.Play("cast",1,1,0.08);
this.g.Hazards.Circle(at,2.7,0.6,this,(()=>{this.g.Fx.Ring(at,3,34,0.35,0.18);
this.g.Fx.Bits(at,34,30,8,0.7,0.2,9,1);
this.g.Cam.Shake(0.7);
this.g.Cam.Flash(at,34,30);
K_Sfx.Play("explode",1,1,0.08);
this.g.Vibrate(30);
for(const e of this.g.Blast(at,2.7,60,1,7)){e.Ignite(1);}
this.g.Hazards.Pool(at,1.7,3,12,true,34);
return;}),34,true);
for(let i=0;(i<10);(i++)){this.g.Fx.Mote(U.Vector3.op_Addition(at,new U.Vector3((i*0.35),((i*1.1)+0.4),0)),new U.Vector3((-1),(-3),0),34,0.6,0.3);}
break;}}}
TickWhirl(dt){(this.skillT=(this.skillT-dt));
(this.Rig.PoseT=(1.1-this.skillT));
(this.skillTick=(this.skillTick-dt));
if((this.skillTick>0)){return;}
(this.skillTick=0.18);
this.g.Fx.Slash(this.Pos,U.Quaternion.rot(U.Quaternion.Euler(0,U.Random.RangeInt(0,360),0),U.Vector3.forward),2.7,240,35,false,0.8);
this.g.Strike(this.Pos,this.Facing,2.7,360,20,2.5,1);
this.g.BreakUrns(this.Pos,2.6);
K_Sfx.Play("swing",0.45,1,0.08);}
Dance(dt){(this.danceT=(this.danceT-dt));
if((this.danceT>0)){return;}
(this.danceT=0.1);
(this.danceLeft--);
let e=this.g.RandomNear(this.Pos,8);
if((e===null)){(this.danceLeft=0);
return;}
let from=this.Pos.$c();
let d=K_Actor.Flat(U.Random.insideUnitSphere).normalized;
if(U.Vector3.op_Equality(d,U.Vector3.zero)){(d=U.Vector3.forward);}
let spot=U.Vector3.op_Addition(e.Pos,U.Vector3.op_Multiply(d,(e.Radius+0.7)));
(this.Pos=(this.g.Room.OnFloor(spot)?spot.$c():this.g.Room.NearestFloor(e.Pos)));
(this.Facing=this.To(e).normalized);
if(U.Vector3.op_Equality(this.Facing,U.Vector3.zero)){(this.Facing=d.$c());}
this.g.Fx.Line(U.Vector3.op_Addition(from,U.Vector3.op_Multiply(U.Vector3.up,0.8)),U.Vector3.op_Addition(this.Pos,U.Vector3.op_Multiply(U.Vector3.up,0.8)),43,0.3,0.2);
this.g.Fx.Slash(this.Pos,this.Facing,1.9,120,43,((this.danceLeft%2)===0),1);
(this.Rig.Pose=1);
(this.Rig.PoseT=0.6);
(this.Rig.PoseHit=0.4);
this.g.Hurt(e,25,1,this.Facing,1,45);
K_Sfx.Play("swing",0.6,1.3,0.08);
if((this.danceLeft===0)){(this.safe=0.35);}}
UseSpell(){(this.SpellReady=this.SpellCd);
(this.Rig.Pose=4);
(this.Rig.PoseT=0.5);
(this.Rig.PoseHit=0.4);
(this.attackT=0);
this.Rig.Kick();
let t=this.g.AimTarget(this.Pos,this.WorldMove(),10,this.Facing);
if((t!==null)){(this.Facing=this.To(t).normalized);}
this.Cast(1);
if((this.Stats.get_Perk(20)>0)){this.g.After(0.45,(()=>{if(this.Alive){this.Cast(this.Stats.get_Perk(20));}
return;}));}}
Cast(k){let dmg=(this.Spell.damage*k);
let p=this.Pos.$c();
let f=this.Facing.$c();
switch(this.Spell.kind){case 1:{this.g.Fx.Ring(p,3.8,34,0.4,0.3);
this.g.Fx.Bits(U.Vector3.op_Addition(p,U.Vector3.op_Multiply(U.Vector3.up,0.5)),34,30,8,0.6,0.18,3,1);
this.g.Cam.Flash(p,34,26);
this.g.Cam.Shake(0.5);
K_Sfx.Play("explode",0.8,1,0.08);
for(const e of this.g.Blast(p,3.7,dmg,2,7)){e.Ignite(1.3);}
break;}
case 2:{K_Sfx.Play("ice",1,1,0.08);
for(let i=0;(i<6);(i++)){let at=U.Vector3.op_Addition(p,U.Vector3.op_Multiply(f,(1.2+(i*1.05))));
let r=(0.9+(i*0.13));
this.g.After((i*0.045),(()=>{this.g.Fx.Bits(at,36,7,4,0.5,0.17,6,2);
this.g.Fx.Ring(at,r,37,0.25,0.18);
for(const e of this.g.Blast(at,r,(dmg*0.55),2,1)){e.Freeze(1.6);}
return;}));}
break;}
case 3:{K_Sfx.Play("zap",1,1,0.08);
let hit=[];
let from=U.Vector3.op_Addition(p,U.Vector3.up);
let cur=this.g.AimTarget(p,f,9,f);
for(let i=0;((i<6)&&(cur!==null));(i++)){$b.List_Add(hit,cur);
this.g.Fx.Lightning(from,U.Vector3.op_Addition(cur.Pos,U.Vector3.up),39);
this.g.Fx.Bits(U.Vector3.op_Addition(cur.Pos,U.Vector3.up),39,6,4,0.45,0.13,9,1);
(from=U.Vector3.op_Addition(cur.Pos,U.Vector3.up));
let last=cur;
this.g.Hurt(cur,dmg,2,f,2,45);
(cur=this.g.Nearest(last.Pos,5.5,hit));}
this.g.Cam.Flash(p,38,16);
break;}
case 4:{(this.bladesT=((7*((k<1)?0:1))+((k<1)?(this.bladesT+(7*k)):0)));
(this.bladeDmg=this.Spell.damage);
K_Sfx.Play("shade",0.8,1.2,0.08);
break;}
case 5:{(this.shroud=(U.Mathf.Max(this.shroud,(2.5*k))+((k<1)?0.8:0)));
(this.sureCrit=true);
this.g.Fx.Ring(p,2.4,42,0.35,0.18);
K_Sfx.Play("shade",1,1,0.08);
break;}
case 6:{K_Sfx.Play("cast",1,0.8,0.08);
let s=this.g.Hazards.Shoot(U.Vector3.op_Addition(p,U.Vector3.op_Multiply(f,0.6)),f,21,dmg,true,1,this,0.5,0.75,2);
(s.pierce=true);
(s.knock=8);
this.g.Cam.Shake(0.3);
break;}}}
Blades(dt){let next;(this.bladesT=(this.bladesT-dt));
let blood=(this.bladesT>0);
let want=((blood?3:0)+((this.Stats.get_Perk(13)>0)?2:0));
while((this.blades.length<want)){$b.List_Add(this.blades,K_Art.Part("Ostrze",this.Rig.Root.parent,K_Art.Mesh("ostrzeorbit",((b)=>{b.Glow(true).C(41).At(0,0,0,90,0,0).Prism(0,0.22,0,4,0.12,0,0.55,0).Prism(0,(-0.14),0,4,0,0.12,0.2,0);
return;})),U.Vector3.zero,false).transform);}
(this.orbitAngle=(this.orbitAngle+(dt*200)));
let r=2;
for(let i=0;(i<this.blades.length);(i++)){let on=(i<want);
if((this.blades[i].gameObject.activeSelf!==on)){this.blades[i].gameObject.SetActive(on);}
if(!(on)){continue;}
let q=U.Quaternion.Euler(0,(this.orbitAngle+((360*i)/want)),0);
let p=U.Vector3.op_Addition(this.Pos,U.Vector3.op_Multiply(U.Quaternion.rot(q,U.Vector3.forward),r));
(this.blades[i].position=U.Vector3.op_Addition(p,U.Vector3.op_Multiply(U.Vector3.up,0.8)));
(this.blades[i].rotation=U.Quaternion.op_Multiply(q,U.Quaternion.Euler(0,90,0)));
let dmg=((blood&&(i<3))?this.bladeDmg:this.Stats.get_Perk(13));
for(let k=(this.g.Enemies.length-1);(k>=0);(k--)){let e=this.g.Enemies[k];
if((!(e.Hittable)||(K_Actor.Flat(U.Vector3.op_Subtraction(e.Pos,p)).magnitude>(e.Radius+0.45)))){continue;}
if(($b.Dictionary_TryGetValue(this.bladeHits,e,{get v(){return next},set v($){next=$}})&&(next>this.g.Clock))){continue;}
($b.set(this.bladeHits,e,(this.g.Clock+0.45)));
this.g.Hurt(e,dmg,((blood&&(i<3))?2:5),this.To(e).normalized,1,45);}}}
Ult(){(this.Rage=0);
(this.UltLeft=7);
(this.safe=0.6);
this.g.Fx.Ring(this.Pos,5,34,0.5,0.3);
this.g.Fx.Bits(U.Vector3.op_Addition(this.Pos,U.Vector3.up),35,40,9,0.8,0.2,9,1);
this.g.Cam.Shake(0.9);
this.g.Cam.Flash(this.Pos,34,40);
this.g.HitStop(0.12);
K_Sfx.Play("ult",1,1,0.08);
this.g.Vibrate(60);
for(const e of this.g.Blast(this.Pos,4.6,50,1,11)){e.Stun(0.9);}
if((this.Stats.get_Perk(15)>0)){this.Heal((this.MaxHp*this.Stats.get_Perk(15)),false);}
this.g.Ui.Toast("GNIEW POPIOŁÓW",K_P.Colors[34]);}
Drink(){if((this.run.potions<=0)){this.g.Ui.Toast("Brak mikstur",K_P.Colors[1]);
return;}
if(((this.Hp>=(this.MaxHp-0.5))&&(this.Stats.get_Perk(19)<=0))){this.g.Ui.Toast("Masz pełne zdrowie",K_P.Colors[44]);
return;}
(this.run.potions--);
this.Heal((this.MaxHp*0.4),false);
if(((this.Stats.get_Perk(19)>0)&&(this.UltLeft<=0))){(this.Rage=100);}
K_Sfx.Play("potion",1,1,0.08);}
TakeHit(dmg,from,soft){if((!(this.Alive)||this.Untouchable)){return false;}
if((!(soft)&&(U.Random.value<this.Stats.get_Stat(20)))){this.g.Ui.Number(U.Vector3.op_Addition(this.Pos,U.Vector3.op_Multiply(U.Vector3.up,2)),"Unik",K_P.Colors[43],1);
return false;}
(dmg=(dmg*(1-this.Stats.get_Stat(7))));
if((this.UltLeft>0)){(dmg=(dmg*0.75));}
if((this.Shield>0)){let a=U.Mathf.Min(this.Shield,dmg);
(this.Shield=(this.Shield-a));
(dmg=(dmg-a));
this.g.Fx.Bits(U.Vector3.op_Addition(this.Pos,U.Vector3.up),37,6,3,0.45,0.13,9,1);
if((dmg<=0.01)){K_Sfx.Play("ice",0.5,1.3,0.08);
if(!(soft)){(this.safe=0.35);}
return true;}}
(this.Hp=(this.Hp-dmg));
(this.run.damageTaken=(this.run.damageTaken+U.Mathf.RoundToInt(dmg)));
if(!(soft)){(this.safe=0.5);
(this.Knock=U.Vector3.op_Multiply(K_Actor.Flat(U.Vector3.op_Subtraction(this.Pos,from)).normalized,5));
this.Rig.Flash(this.Knock.normalized);
(this.Combo=0);}
if((this.Hp<=0)){(this.Hp=0);
if((this.run.revives>0)){(this.run.revives--);
(this.Hp=(this.MaxHp*0.5));
(this.safe=2);
this.g.Fx.Ring(this.Pos,5,54,0.6,0.3);
this.g.Blast(this.Pos,5,30,5,14);
this.g.Ui.Toast("DRUGIE ŻYCIE",K_P.Colors[54]);
K_Sfx.Play("ult",1,1,0.08);}else {(this.Alive=false);
(this.Rig.Death=0);
for(const b of this.blades){b.gameObject.SetActive(false);}}}
return true;}
Destroy(){this.Rig.Destroy();
for(const b of this.blades){U.Object.Destroy(b.gameObject);}
$b.List_Clear(this.blades);}
}
class K_Fx_Bit{
constructor(){this.pos=new U.Vector3();this.vel=new U.Vector3();this.life=0;this.max=0;this.size=0;this.gravity=0;this.color=0;}
$c(){const o=new K_Fx_Bit();o.pos=this.pos.$c();o.vel=this.vel.$c();o.life=this.life;o.max=this.max;o.size=this.size;o.gravity=this.gravity;o.color=this.color;return o}
}
class K_Offer{
constructor(){this.def=null;this.rarity=0;this.power=0;this.owned=0;}
$c(){const o=new K_Offer();o.def=this.def;o.rarity=this.rarity;o.power=this.power;o.owned=this.owned;return o}
}
class K_Loot_Unique{
constructor(s,n,p,v){this.slot=0;this.name=null;this.perk=0;this.value=0;if(arguments.length===0)return;{(this.slot=s);
(this.name=n);
(this.perk=p);
(this.value=v);}}
$c(){const o=new K_Loot_Unique();o.slot=this.slot;o.name=this.name;o.perk=this.perk;o.value=this.value;return o}
}
class K_Swing{
constructor(time,hit,range,arc,damage,knock,mirror,thrust){this.time=0;this.hit=0;this.range=0;this.arc=0;this.damage=0;this.knock=0;this.mirror=false;this.thrust=false;if(arguments.length===0)return;{(this.time=time);
(this.hit=hit);
(this.range=range);
(this.arc=arc);
(this.damage=damage);
(this.knock=knock);
(this.mirror=mirror);
(this.thrust=thrust);}}
$c(){const o=new K_Swing();o.time=this.time;o.hit=this.hit;o.range=this.range;o.arc=this.arc;o.damage=this.damage;o.knock=this.knock;o.mirror=this.mirror;o.thrust=this.thrust;return o}
}
class K_Boss extends K_Enemy{
constructor(game,host,def,pos,hp,dmg){super(game,host,def,pos.$c(),0,hp,dmg);this.Enraged=false;this.busy=0;this.dashT=0;this.spin=0;this.dashDir=new U.Vector3();this.last=(-1);this.token=0;this.dashHit=false;this.dashFire=false;this.poseLen=1;{(this.cd=0.8);}}
Interrupt(){}
Later(s,a){let k=this.token;
this.g.After(s,(()=>{if((this.Alive&&(k===this.token))){a();}
return;}));}
Play(p,windup){(this.Rig.Pose=p);
(this.Rig.PoseT=0);
(this.poseLen=(windup/0.55));
(this.Rig.PoseHit=0.55);}
Think(dt){if(((this.Rig.Pose!==0)&&(this.Rig.Pose!==6))){(this.Rig.PoseT=(this.Rig.PoseT+(dt/this.poseLen)));
if((this.Rig.PoseT>=1)){(this.Rig.Pose=0);}}else {if((this.Rig.Pose===6)){(this.Rig.PoseT=(this.Rig.PoseT+(dt*0.5)));}}
if(!(this.g.Player.Alive)){return;}
if((!(this.Enraged)&&(this.Hp<(this.MaxHp*0.5)))){this.Rage();
return;}
if((this.dashT>0)){(this.dashT=(this.dashT-dt));
(this.Rig.Speed=1.4);
(this.Pos=this.g.Room.Move(this.Pos.$c(),U.Vector3.op_Multiply(this.dashDir,(17*dt)),this.Girth,false,false));
this.g.Fx.Mote(U.Vector3.op_Addition(U.Vector3.op_Addition(this.Pos,U.Vector3.up),U.Vector3.op_Multiply(U.Random.insideUnitSphere,0.5)),U.Vector3.op_Multiply(U.Vector3.op_UnaryNegation(this.dashDir),2),((this.Def.brain===11)?34:36),0.3,0.2);
if((this.dashFire&&(U.Random.value<(dt*9)))){this.g.Hazards.Pool(this.Pos,0.8,3,(this.Dmg*0.6),false,34);}
if((!(this.dashHit)&&(this.Dist(this.g.Player)<(this.Radius+0.7)))){(this.dashHit=true);
this.g.HurtPlayer(this.Dmg,this.Pos,this,false);}
return;}
if((this.busy>0)){(this.busy=(this.busy-dt));
if((this.Rig.Pose!==6)){this.TurnTo(this.To(this.g.Player),240,dt);}
return;}
if((this.Rig.Pose===6)){(this.Rig.Pose=0);}
let d=this.Dist(this.g.Player);
if((this.cd>0)){if((this.Def.brain===10)){if((d<4.5)){this.Walk(U.Vector3.op_UnaryNegation(this.To(this.g.Player)),0.9,dt);}else {if((d>7.5)){this.Chase(dt,1);}}
this.TurnTo(this.To(this.g.Player),600,dt);}else {if((d>2.4)){this.Chase(dt,(this.Enraged?1.25:1));}else {this.TurnTo(this.To(this.g.Player),400,dt);}}
return;}
let pick=0;
let tries=0;
do{(pick=U.Random.RangeInt(0,(this.Enraged?5:4)));}while(((pick===this.last)&&((++tries)<8)));
(this.last=pick);
if((this.Def.brain===9)){this.King(pick,d);}else {if((this.Def.brain===10)){this.Mother(pick);}else {this.Lord(pick,d);}}
(this.cd=(this.Def.cooldown*(this.Enraged?0.7:1)));}
Rage(){(this.Enraged=true);
(this.token++);
(this.busy=1.5);
(this.dashT=0);
(this.cd=0.3);
this.Play(4,0.7);
this.g.Fx.Ring(this.Pos,7,46,0.7,0.25);
this.g.Fx.Bits(U.Vector3.op_Addition(this.Pos,U.Vector3.up),46,40,8,0.8,0.2,9,1);
this.g.Cam.Shake(1);
K_Sfx.Play("roar",1,1,0.08);
this.g.Vibrate(80);
this.g.Ui.Toast(K_Lang.F("{0} wpada w szał!",K_Lang.T(this.Def.name),"",""),K_P.Colors[46]);
if((this.Dist(this.g.Player)<5)){(this.g.Player.Knock=U.Vector3.op_Multiply(this.To(this.g.Player).normalized,14));}}
Slam(at,r,delay,shots){this.g.Hazards.Circle(at,r,delay,this,(()=>{this.g.Fx.Ring(at,r,46,0.35,0.18);
this.g.Fx.Bits(at,1,18,6,0.45,0.13,9,1);
this.g.Cam.Shake(0.6);
K_Sfx.Play("slam",0.9,1,0.08);
if((K_Actor.Flat(U.Vector3.op_Subtraction(this.g.Player.Pos,at)).magnitude<(r+0.2))){this.g.HurtPlayer(this.Dmg,at,this,false);}
if(shots){this.Burst(at,(this.Enraged?14:9),6.5,0,((this.Def.brain===11)?34:37),0);}
return;}),46,false);}
Burst(at,n,speed,offset,color,gap){for(let i=gap;(i<n);(i++)){this.g.Hazards.Shoot(at,U.Quaternion.rot(U.Quaternion.Euler(0,(offset+((i*360)/n)),0),U.Vector3.forward),speed,(this.Dmg*0.75),false,color,this,0.26,3.5,0);}}
DashAt(windup,fire){let dir=this.To(this.g.Player).normalized;
if(U.Vector3.op_Equality(dir,U.Vector3.zero)){(dir=this.Facing.$c());}
(this.Facing=dir.$c());
this.Play(3,windup);
let len=7.5;
this.g.Hazards.Line(this.Pos,dir,1.9,len,windup,this,null,46);
this.Later(windup,(()=>{(this.dashDir=dir.$c());
(this.dashT=(len/17));
(this.dashHit=false);
(this.dashFire=fire);
K_Sfx.Play("dash",0.9,0.7,0.08);
return;}));}
King(a,d){switch(a){case 0:{this.Play(2,0.7);
this.Slam(U.Vector3.op_Addition(this.Pos,U.Vector3.op_Multiply(this.To(this.g.Player).normalized,U.Mathf.Min(d,2.2))),2.6,0.7,true);
(this.busy=1.2);
break;}
case 1:{{let n=(this.Enraged?3:2);
for(let i=0;(i<n);(i++)){if((i===0)){this.DashAt(0.6,false);}else {this.Later((i*1.05),(()=>{this.DashAt(0.5,false);
return;}));}}
(this.busy=(n*1.05));
break;}}
case 2:{this.Play(4,0.5);
for(let i=0;(i<(this.Enraged?11:7));(i++)){this.Later((0.3+(i*0.2)),(()=>{let off=U.Vector2.op_Multiply(U.Random.insideUnitCircle,1.8);
let at=U.Vector3.op_Addition(this.g.Player.Pos,new U.Vector3(off.x,0,off.y));
this.g.Hazards.Circle(at,1.25,0.75,this,(()=>{this.g.Fx.Bits(at,1,12,5,0.5,0.17,9,1);
this.g.Fx.Ring(at,1.3,1,0.25,0.18);
K_Sfx.Play("slam",0.4,1.4,0.08);
if((K_Actor.Flat(U.Vector3.op_Subtraction(this.g.Player.Pos,at)).magnitude<1.35)){this.g.HurtPlayer((this.Dmg*0.8),at,this,false);}
return;}),46,false);
return;}));}
(this.busy=1.8);
break;}
case 3:{if((this.g.CountSummons()>=3)){this.King(0,d);
return;}
this.Play(4,0.6);
this.Later(0.6,(()=>{K_Sfx.Play("summon",1,1,0.08);
for(let i=0;(i<3);(i++)){this.g.Summon(K_Bestiary.All[((i===2)?1:0)],this.g.Room.RandomFloor(this.g.Player.Pos,3));}
return;}));
(this.busy=1.1);
break;}
default:{(this.Rig.Pose=6);
(this.Rig.PoseT=0);
for(let i=0;(i<4);(i++)){let k=i;
this.Later((0.5+(i*0.4)),(()=>{this.Burst(this.Pos,12,6,(k*15),37,0);
K_Sfx.Play("swing_heavy",0.7,1,0.08);
return;}));}
(this.busy=2.2);
break;}}}
Mother(a){switch(a){case 0:{{this.Play(4,0.5);
let n=(this.Enraged?34:24);
(this.spin=U.Random.RangeInt(0,360));
for(let i=0;(i<n);(i++)){let k=i;
this.Later((0.5+(i*0.075)),(()=>{for(let j=0;(j<(this.Enraged?3:2));(j++)){this.g.Hazards.Shoot(this.Pos,U.Quaternion.rot(U.Quaternion.Euler(0,((this.spin+(k*17))+(j*(this.Enraged?120:180))),0),U.Vector3.forward),5.6,(this.Dmg*0.7),false,41,this,0.26,4,0);}
if(((k%4)===0)){K_Sfx.Play("cast",0.3,1.2,0.08);}
return;}));}
(this.busy=(0.7+(n*0.075)));
break;}}
case 1:{this.Play(4,0.5);
for(let i=0;(i<(this.Enraged?7:5));(i++)){this.Later((0.2+(i*0.3)),(()=>{let at=this.g.Player.Pos.$c();
this.g.Hazards.Circle(at,1.5,0.8,this,(()=>{if((K_Actor.Flat(U.Vector3.op_Subtraction(this.g.Player.Pos,at)).magnitude<1.6)){this.g.HurtPlayer((this.Dmg*0.7),at,this,false);}
this.g.Hazards.Pool(at,1.5,5,(this.Dmg*0.55),false,40);
this.g.Fx.Bits(at,40,14,5,0.45,0.13,9,1);
K_Sfx.Play("splat",0.7,1,0.08);
return;}),46,false);
return;}));}
(this.busy=2);
break;}
case 2:{{this.Play(4,0.8);
let gap=(U.Quaternion.LookRotation(this.To(this.g.Player)).eulerAngles.y+U.Random.RangeInt((-60),60));
for(let w=0;(w<(this.Enraged?3:2));(w++)){let off=(gap+(w*70));
this.Later((0.7+(w*0.65)),(()=>{this.Burst(this.Pos,26,5.4,off,41,5);
K_Sfx.Play("explode",0.5,1,0.08);
return;}));}
(this.busy=(this.Enraged?2.4:1.8));
break;}}
case 3:{if((this.g.CountSummons()>=4)){this.Mother(1);
return;}
this.Play(4,0.6);
this.Later(0.6,(()=>{K_Sfx.Play("summon",1,1,0.08);
for(let i=0;(i<3);(i++)){this.g.Summon(K_Bestiary.Get("ghoul"),this.g.Room.RandomFloor(this.g.Player.Pos,3));}
return;}));
(this.busy=1);
break;}
default:{{for(let i=0;(i<3);(i++)){this.Later((i*0.75),(()=>{this.g.Fx.Bits(U.Vector3.op_Addition(this.Pos,U.Vector3.up),40,20,5,0.45,0.13,9,1);
(this.Pos=this.g.Room.RandomFloor(this.g.Player.Pos,4));
this.g.Fx.Bits(U.Vector3.op_Addition(this.Pos,U.Vector3.up),40,20,5,0.45,0.13,9,1);
K_Sfx.Play("shade",0.7,1,0.08);
this.Play(3,0.3);
let dir=this.To(this.g.Player);
this.Later(0.35,(()=>{for(let j=(-2);(j<=2);(j++)){this.g.Hazards.Shoot(this.Pos,U.Quaternion.rot(U.Quaternion.Euler(0,(j*14),0),dir),8.5,(this.Dmg*0.75),false,41,this,0.26,3,0);}
return;}));
return;}));}
(this.busy=2.6);
break;}}}}
Lord(a,d){switch(a){case 0:{for(let i=0;(i<3);(i++)){let k=i;
this.Later((i*0.55),(()=>{this.Play(2,0.5);
this.Slam(U.Vector3.op_Addition(this.Pos,U.Vector3.op_Multiply(this.To(this.g.Player).normalized,U.Mathf.Min(this.Dist(this.g.Player),2.6))),(2.2+(k*0.35)),0.5,(k===2));
return;}));}
(this.busy=2.1);
break;}
case 1:{{this.Play(4,0.6);
let baseA=U.Random.RangeInt(0,90);
for(let w=0;(w<(this.Enraged?3:2));(w++)){let off=(baseA+(w*30));
this.Later((w*0.75),(()=>{for(let i=0;(i<4);(i++)){let dir=U.Quaternion.rot(U.Quaternion.Euler(0,(off+(i*90)),0),U.Vector3.forward);
let from=this.Pos.$c();
this.g.Hazards.Line(from,dir,1.4,11,0.8,this,(()=>{for(let s=1;(s<11);(s=(s+2))){this.g.Fx.Bits(U.Vector3.op_Addition(from,U.Vector3.op_Multiply(dir,s)),34,5,4,0.4,0.16,2,2);}
let q=U.Vector3.op_Subtraction(this.g.Player.Pos,from);
let z=U.Vector3.Dot(q,dir),x=U.Mathf.Abs(U.Vector3.Dot(q,new U.Vector3(dir.z,0,-(dir.x))));
if((((z>0)&&(z<11))&&(x<0.95))){this.g.HurtPlayer(this.Dmg,from,this,false);}
return;}),46);}
this.Later(0.8,(()=>{K_Sfx.Play("explode",0.7,1,0.08);
this.g.Cam.Shake(0.5);
return;}));
return;}));}
(this.busy=(this.Enraged?2.6:1.9));
break;}}
case 2:{this.Play(4,0.5);
for(let i=0;(i<(this.Enraged?10:7));(i++)){this.Later((0.2+(i*0.24)),(()=>{let v=U.Vector3.op_Addition(U.Vector3.op_Multiply(K_CameraRig.Right,K_InputHub.Move.x),U.Vector3.op_Multiply(K_CameraRig.Up,K_InputHub.Move.y));
let at=U.Vector3.op_Addition(this.g.Player.Pos,U.Vector3.op_Multiply(v,1.6));
this.g.Hazards.Circle(at,1.6,0.85,this,(()=>{this.g.Fx.Ring(at,1.7,34,0.35,0.18);
this.g.Fx.Bits(at,34,16,6,0.45,0.13,9,1);
this.g.Cam.Shake(0.35);
K_Sfx.Play("explode",0.5,1.2,0.08);
if((K_Actor.Flat(U.Vector3.op_Subtraction(this.g.Player.Pos,at)).magnitude<1.7)){this.g.HurtPlayer((this.Dmg*0.85),at,this,false);}
if(this.Enraged){this.g.Hazards.Pool(at,1.1,3,(this.Dmg*0.5),false,34);}
return;}),46,false);
return;}));}
(this.busy=2.4);
break;}
case 3:{{let n=(this.Enraged?4:2);
for(let i=0;(i<n);(i++)){if((i===0)){this.DashAt(0.55,true);}else {this.Later((i*0.98),(()=>{this.DashAt(0.45,true);
return;}));}}
(this.busy=(n*0.98));
break;}}
default:{(this.Rig.Pose=6);
(this.Rig.PoseT=0);
(this.spin=U.Random.RangeInt(0,360));
for(let i=0;(i<26);(i++)){let k=i;
this.Later((0.6+(i*0.09)),(()=>{for(let j=0;(j<3);(j++)){this.g.Hazards.Shoot(this.Pos,U.Quaternion.rot(U.Quaternion.Euler(0,((this.spin-(k*13))+(j*120)),0),U.Vector3.forward),6,(this.Dmg*0.65),false,34,this,0.26,4,0);}
if(((k%5)===0)){K_Sfx.Play("swing_heavy",0.5,1,0.08);}
return;}));}
if((this.g.CountSummons()<2)){this.g.Summon(K_Bestiary.Get("hound"),this.g.Room.RandomFloor(this.g.Player.Pos,4));}
(this.busy=3.1);
break;}}}
OnDeath(){(this.token++);
super.OnDeath();}
}
class K_Game extends U.MonoBehaviour{
constructor(){super();this.State=0;this.Player=null;this.Room=null;this.Fx=null;this.Hazards=null;this.Cam=null;this.Ui=null;this.Enemies=[];this.incoming=[];this.Clock=0;this.Cleared=false;this.timers=[];this.tokens=[];this.world=null;this.rng=null;this.stop=0;this.floodT=0;this.endT=0;this.transitionT=0;this.wave=0;this.waves=0;this.waveGap=0;this.transition=null;this.near=null;this.spikeTick=0;this.won=false;}
get Run(){return K_Save.Run;}
get StatusScale(){return (1+(0.07*this.Run.Depth));}
static Boot(){let go=new U.GameObject("Krypta Popiołów",[]);
U.Object.DontDestroyOnLoad(go);
go.AddComponent(K_Game);}
Awake(){(K_Game.I=this);
K_Save.Load();
K_InputHub.Clear();
K_Art.Init();
K_Sfx.Init(this.transform);
(U.Application.targetFrameRate=60);
(U.Screen.sleepTimeout=(-1));
(this.world=new U.GameObject("Świat",[]).transform);
this.world.SetParent(this.transform,false);
(this.Cam=new K_CameraRig(this.transform));
(this.Fx=new K_Fx(this.transform));
(this.Hazards=new K_Hazards(this,this.transform));
(this.Ui=new K_Ui(this,this.transform));
K_Game.ApplyQuality();
this.ShowTitle();}
static ApplyQuality(){let q=K_Save.Meta.quality;
let rp=$as(U.GraphicsSettings.currentRenderPipeline,U.UniversalRenderPipelineAsset);
if((rp!==null)){(rp.renderScale=((q===0)?0.7:((q===1)?0.85:1)));}
if((!$eq(K_Game.I,null)&&(K_Game.I.Cam!==null))){(K_Game.I.Cam.Sun.shadows=((q===0)?0:1));}}
Update(){let real=U.Mathf.Min(U.Time.unscaledDeltaTime,0.05);
K_InputHub.Tick(real);
if(K_InputHub.BackPressed()){this.Back();}
this.Step(real);
this.Ui.Tick(real);
K_Sfx.Tick(real,(this.State===3));}
Step(real){if((this.transition!==null)){(this.transitionT=(this.transitionT-real));
if((this.transitionT<=0)){let t=this.transition;
(this.transition=null);
t();}}
let title=(this.State===0);
let dt=(((this.State===1)||(this.State===4))?real:0);
if((this.stop>0)){(this.stop=(this.stop-real));
(dt=(dt*0.04));}
if((this.State===4)){(dt=(dt*0.45));}
if(title){(($t54)=>$t54==null||$t54.dead?null:$t54.Tick(real,this.Fx))(this.Room);
if((this.Player!==null)){(this.Player.Rig.Speed=0);
this.Player.Rig.Tick(real,this.Player.Pos,this.Player.Facing);}
this.Fx.Tick(real,this.Cam.Cam);
if((this.Player!==null)){this.Cam.Tick(real,this.Player.Pos.$c(),this.Room,true);}
return;}
if(((this.Player===null)||(this.Room===null))){return;}
if((dt>0)){this.Simulate(dt);}
this.Fx.Tick(dt,this.Cam.Cam);
this.Cam.Tick(real,U.Vector3.op_Addition(this.Player.Pos,U.Vector3.op_Multiply(this.Player.Facing,0.8)),this.Room,false);
if(((this.State===4)&&(this.endT>0))){(this.endT=(this.endT-real));
if((this.endT<=0)){this.Ui.ShowEnd(this.won);}}}
Simulate(dt){(this.Clock=(this.Clock+dt));
if((this.State===1)){(this.Run.time=(this.Run.time+dt));}
for(let i=(this.timers.length-1);(i>=0);(i--)){if((i>=this.timers.length)){continue;}
let t=this.timers[i];
(t.t=(t.t-dt));
if((t.t<=0)){$b.List_RemoveAt(this.timers,i);
t.act();}}
(this.floodT=(this.floodT-dt));
if((this.floodT<=0)){(this.floodT=0.2);
this.Room.Flood(this.Player.Pos);}
this.Player.Tick(dt);
for(let i=0;(i<this.Enemies.length);(i++)){this.Enemies[i].Tick(dt);}
this.Separate(dt);
this.Hazards.Tick(dt);
this.Room.Tick(dt,this.Fx);
this.Spikes(dt);
if((this.incoming.length>0)){$b.List_AddRange(this.Enemies,this.incoming);
$b.List_Clear(this.incoming);}
for(let i=(this.Enemies.length-1);(i>=0);(i--)){let e=this.Enemies[i];
if((!(e.Alive)&&(e.Rig.Death>(e.Def.boss?3:1.3)))){e.Destroy();
$b.List_RemoveAt(this.Enemies,i);}}
if((!(this.Player.Alive)&&(this.State===1))){(this.State=4);
(this.won=false);
(this.endT=1.9);
K_Sfx.Play("death",1,1,0.08);
K_Sfx.Music(null);
this.Vibrate(200);
(K_Save.Meta.bestDepth=U.Mathf.Max(K_Save.Meta.bestDepth,this.Run.Depth));
K_Save.EndRun();
return;}
if((this.State===1)){this.Waves(dt);
this.Interact();
this.Doors();}}
Separate(dt){for(let i=0;(i<this.Enemies.length);(i++)){let a=this.Enemies[i];
if(!(a.Hittable)){continue;}
for(let j=(i+1);(j<this.Enemies.length);(j++)){let b=this.Enemies[j];
if(!(b.Hittable)){continue;}
let d=K_Actor.Flat(U.Vector3.op_Subtraction(b.Pos,a.Pos));
let m=d.magnitude,r=((a.Radius+b.Radius)+0.08);
if((m>=r)){continue;}
let push=U.Vector3.op_Multiply(((m<0.01)?new U.Vector3((0.01+i),0,j).normalized:U.Vector3.op_Division(d,m)),((r-m)*U.Mathf.Min(1,(dt*14))));
let k=(a.Def.boss?0:(b.Def.boss?1:0.5));
(a.Pos=this.Room.Move(a.Pos.$c(),U.Vector3.op_Multiply(U.Vector3.op_UnaryNegation(push),k),a.Girth,false,a.Def.flying));
(b.Pos=this.Room.Move(b.Pos.$c(),U.Vector3.op_Multiply(push,(1-k)),b.Girth,false,b.Def.flying));}
if((this.Player.Dashing||!(this.Player.Alive))){continue;}
let p=K_Actor.Flat(U.Vector3.op_Subtraction(this.Player.Pos,a.Pos));
let q=p.magnitude,rr=(a.Radius+this.Player.Radius);
if(((q<rr)&&(q>0.01))){if((a.Def.boss||(a.Def.brain===5))){(this.Player.Pos=this.Room.Move(this.Player.Pos.$c(),U.Vector3.op_Multiply(U.Vector3.op_Division(p,q),(rr-q)),this.Player.Radius,false,false));}else {(a.Pos=this.Room.Move(a.Pos.$c(),U.Vector3.op_Multiply(U.Vector3.op_Division(U.Vector3.op_UnaryNegation(p),q),(rr-q)),a.Girth,false,a.Def.flying));}}}}
Spikes(dt){if(!(this.Room.SpikesUp)){(this.spikeTick=0);
return;}
(this.spikeTick=(this.spikeTick-dt));
if((this.spikeTick>0)){return;}
(this.spikeTick=0.5);
if(this.OnSpikes(this.Player.Pos)){this.HurtPlayer((9+(this.Run.Depth*0.5)),U.Vector3.op_Subtraction(this.Player.Pos,this.Player.Facing),null,false);}
for(let i=0;(i<this.Enemies.length);(i++)){let e=this.Enemies[i];
if((((e.Hittable&&!(e.Def.flying))&&!(e.Def.boss))&&this.OnSpikes(e.Pos))){this.Hurt(e,(16*this.StatusScale),4,U.Vector3.zero,0,3);}}}
OnSpikes(p){let x,y;this.Room.ToCell(p,{get v(){return x},set v($){x=$}},{get v(){return y},set v($){y=$}});
return (this.Room.Grid[x][y]===3);}
After(t,a){$b.List_Add(this.timers,(()=>{const $o55=new K_Game_Timer();($o55.t=t);($o55.act=a);return $o55})());}
HitStop(t){(this.stop=U.Mathf.Max(this.stop,t));}
Vibrate(ms){if(!(K_Save.Meta.vibration)){return;}}
TakeToken(e){if((e.Def.boss||$b.List_Contains(this.tokens,e))){return true;}
if((this.tokens.length>=(2+Math.trunc(this.Run.Depth/6)))){return false;}
$b.List_Add(this.tokens,e);
return true;}
ReleaseToken(e){$b.List_Remove(this.tokens,e);}
CountSummons(){let n=this.incoming.length;
for(const e of this.Enemies){if((e.Alive&&e.Summoned)){(n++);}}
return n;}
MostHurt(not){let best=null;
let b=0.75;
for(const e of this.Enemies){if(((((e!==not)&&e.Hittable)&&!(e.Def.boss))&&((e.Hp/e.MaxHp)<b))){(b=(e.Hp/e.MaxHp));
(best=e);}}
return best;}
Nearest(p,max,skip){let best=null;
let bd=max;
for(const e of this.Enemies){if((!(e.Hittable)||((skip!==null)&&$b.List_Contains(skip,e)))){continue;}
let d=(K_Actor.Flat(U.Vector3.op_Subtraction(e.Pos,p)).magnitude-e.Radius);
if((d<bd)){(bd=d);
(best=e);}}
return best;}
RandomNear(p,max){let best=null;
let n=0;
for(const e of this.Enemies){if(((e.Hittable&&(K_Actor.Flat(U.Vector3.op_Subtraction(e.Pos,p)).magnitude<max))&&(U.Random.RangeInt(0,(++n))===0))){(best=e);}}
return best;}
Densest(p,max){let best=null;
let bn=0;
for(const e of this.Enemies){if((!(e.Hittable)||(K_Actor.Flat(U.Vector3.op_Subtraction(e.Pos,p)).magnitude>max))){continue;}
let n=0;
for(const o of this.Enemies){if((o.Hittable&&(K_Actor.Flat(U.Vector3.op_Subtraction(o.Pos,e.Pos)).magnitude<2.7))){(n++);}}
if((n>bn)){(bn=n);
(best=e);}}
return best;}
AimTarget(p,move,max,facing){let best=null;
let bs=1000000000;
let steer=(move.sqrMagnitude>0.05);
let dir=(steer?move.normalized:facing.$c());
for(const e of this.Enemies){if(!(e.Hittable)){continue;}
let d=K_Actor.Flat(U.Vector3.op_Subtraction(e.Pos,p));
let m=(d.magnitude-e.Radius);
if(((m>max)||(!(this.Room.Sight(p,e.Pos))&&!(e.Def.flying)))){continue;}
let s=(m+((1-U.Vector3.Dot(dir,d.normalized))*(steer?3.2:1.1)));
if((s<bs)){(bs=s);
(best=e);}}
return best;}
Strike(p,dir,range,arc,dmg,knock,kind){let n=0;
for(const e of this.Enemies){if(!(e.Hittable)){continue;}
let d=K_Actor.Flat(U.Vector3.op_Subtraction(e.Pos,p));
if((((d.magnitude-e.Radius)>range)||(((arc<360)&&(d.magnitude>(e.Radius+0.5)))&&(U.Vector3.Angle(dir,d)>((arc/2)+12))))){continue;}
this.Hurt(e,dmg,kind,((d.sqrMagnitude>0.01)?d.normalized:dir.$c()),knock,45);
(n++);}
if((n>0)){this.HitStop(((knock>6)?0.07:0.03));
this.Cam.Shake(((knock>6)?0.4:0.2));
if((knock>6)){this.Vibrate(12);}}}
Blast(p,r,dmg,kind,knock){let hit=[];
for(const e of this.Enemies){if((e.Hittable&&(K_Actor.Flat(U.Vector3.op_Subtraction(e.Pos,p)).magnitude<(r+e.Radius)))){$b.List_Add(hit,e);}}
for(const e of hit){if(e.Alive){this.Hurt(e,dmg,kind,K_Actor.Flat(U.Vector3.op_Subtraction(e.Pos,p)).normalized,knock,45);}}
this.BreakUrns(p,r);
return hit;}
Hurt(e,dmg,kind,dir,knock,color){if(!(e.Hittable)){return;}
let s=this.Player.Stats;
let direct=(((kind===0)||(kind===1))||(kind===2)),crit=false;
if(((kind===3)||(kind===5))){(dmg=(dmg*this.StatusScale));}
if((kind!==4)){(dmg=(dmg*(this.Player.Power(kind)*U.Random.Range(0.92,1.08))));}
if(direct){(crit=this.Player.RollCrit());
if(crit){(dmg=(dmg*(1.5+s.get_Stat(5))));}
if((e.Hp>(e.MaxHp*0.8))){(dmg=(dmg*(1+s.get_Perk(8))));}}
if(e.Frozen){(dmg=(dmg*(1.15+s.get_Perk(10))));}
if((e.Affix===4)){(dmg=(dmg*0.65));}
let dealt=U.Mathf.Min(dmg,e.Hp);
(e.Hp=(e.Hp-dmg));
(e.BarTime=3);
if((((((direct&&!(e.Def.boss))&&!(e.Elite))&&(e.Hp>0))&&(s.get_Perk(9)>0))&&(e.Hp<(e.MaxHp*s.get_Perk(9))))){(e.Hp=0);
this.Ui.Number(U.Vector3.op_Addition(e.Pos,U.Vector3.op_Multiply(U.Vector3.up,2.4)),"Wyrok",K_P.Colors[43],1.2);}
if(((kind!==4)||(dmg>=3))){this.Ui.Number(U.Vector3.op_Addition(U.Vector3.op_Addition(e.Pos,U.Vector3.op_Multiply(U.Vector3.up,(1.7*e.Def.scale))),U.Vector3.op_Multiply(U.Random.insideUnitSphere,0.3)),(($b.Int32_ToString(U.Mathf.Max(1,U.Mathf.RoundToInt(dmg)))??"")+((crit?"!":"")??"")),(crit?K_P.Colors[7].$c():((kind===4)?K_P.Colors[((color===45)?34:color)].$c():U.Color.white)),(crit?1.55:((kind===4)?0.75:1)));}
if((kind!==4)){e.Rig.Flash(dir);
e.TakeKnock(dir,knock);
this.Fx.Bits(U.Vector3.op_Addition(e.Pos,U.Vector3.op_Multiply(U.Vector3.op_Multiply(U.Vector3.up,0.9),e.Def.scale)),e.Def.blood,(crit?12:6),(crit?6:4),0.4,0.12,9,1);
K_Sfx.Play((crit?"crit":"hit"),(crit?0.8:0.55),(e.Def.boss?0.85:1),0.08);
if(crit){this.HitStop(0.05);
this.Cam.Shake(0.35);}
if(direct){this.Player.OnHit(dealt,kind);}}
if((e.Hp<=0)){this.Kill(e,true);
return;}
if(!(direct)){return;}
let f=((kind===0)?((this.Player.Weapon.id==="daggers")?0.7:((this.Player.Weapon.id==="axe")?1.5:1)):0.6);
if((U.Random.value<(s.get_Stat(12)*f))){e.Ignite(1);}
if((U.Random.value<(s.get_Stat(13)*f))){e.AddChill(2);}
if(((U.Random.value<(s.get_Stat(15)*f))||(crit&&(s.get_Perk(16)>0)))){e.Bleed();}
if((U.Random.value<(s.get_Stat(14)*f))){this.Shock(e);}}
Shock(e){let jumps=(2+U.Mathf.RoundToInt(this.Player.Stats.get_Perk(12)));
let dmg=((10*(1+this.Player.Stats.get_Stat(16)))*this.StatusScale);
let done=[];
let cur=e;
let from=U.Vector3.op_Addition(e.Pos,U.Vector3.op_Multiply(U.Vector3.up,3));
for(let i=0;((i<=jumps)&&(cur!==null));(i++)){$b.List_Add(done,cur);
this.Fx.Lightning(from,U.Vector3.op_Addition(cur.Pos,U.Vector3.up),39);
(from=U.Vector3.op_Addition(cur.Pos,U.Vector3.up));
let at=cur.Pos.$c();
this.Hurt(cur,dmg,4,U.Vector3.zero,0,39);
(cur=this.Nearest(at,4.5,done));}
K_Sfx.Play("zap",0.4,1,0.08);}
Kill(e,byPlayer){if(!(e.Alive)){return;}
let burning=(e.BurnTime>0);
(e.Hp=0);
e.OnDeath();
(this.Run.kills++);
(K_Save.Meta.kills++);
let s=this.Player.Stats;
this.Fx.Bits(U.Vector3.op_Addition(e.Pos,U.Vector3.op_Multiply(U.Vector3.up,0.8)),e.Def.blood,(e.Def.boss?60:16),(e.Def.boss?9:5),0.7,0.16,9,1);
this.Fx.Bits(U.Vector3.op_Addition(e.Pos,U.Vector3.op_Multiply(U.Vector3.up,0.5)),42,8,2,0.8,0.18,(-2),1);
K_Sfx.Play("kill",0.6,(e.Elite?0.8:1),0.08);
if(!(e.Summoned)){let gold=U.Mathf.RoundToInt((((2+(e.Def.cost*2))*(e.Elite?5:1))*(1+s.get_Stat(18))));
this.Hazards.Drop(e.Pos,0,gold,U.Mathf.Clamp(Math.trunc(gold/3),1,7));}
if((U.Random.value<(e.Elite?0.5:0.035))){this.Hazards.Drop(e.Pos,1,12,1);}
if(e.Elite){this.Souls((3+this.Run.act),e.Pos);
this.DropGear(e.Pos,1);}
if(byPlayer){if((s.get_Perk(5)>0)){this.Player.Heal(s.get_Perk(5),true);}}
if((s.get_Perk(4)>0)){let at=e.Pos.$c();
let d=s.get_Perk(4);
this.After(0.12,(()=>{this.Fx.Ring(at,2.2,34,0.35,0.18);
this.Fx.Bits(U.Vector3.op_Addition(at,U.Vector3.op_Multiply(U.Vector3.up,0.4)),34,12,5,0.45,0.13,9,1);
K_Sfx.Play("explode",0.4,1.3,0.08);
this.Blast(at,2,d,5,4);
return;}));}
if((burning&&(s.get_Perk(11)>0))){for(const o of this.Enemies){if(((o.Hittable&&(K_Actor.Flat(U.Vector3.op_Subtraction(o.Pos,e.Pos)).magnitude<3.5))&&(U.Random.value<s.get_Perk(11)))){o.Ignite(1);}}}
if(e.Def.boss){this.BossDown(e);}}
HurtPlayer(dmg,from,source,soft){let e;if(((this.State!==1)||!(this.Player.TakeHit(dmg,from,soft)))){return;}
this.Ui.Number(U.Vector3.op_Addition(this.Player.Pos,U.Vector3.op_Multiply(U.Vector3.up,2)),("-"+U.Mathf.Max(1,U.Mathf.RoundToInt((dmg*(1-this.Player.Stats.get_Stat(7)))))),K_P.Colors[46],(soft?0.8:1.25));
if(!(soft)){K_Sfx.Play("hurt",0.8,1,0.08);
this.Cam.Shake(0.6);
this.Cam.Hurt();
this.HitStop(0.06);
this.Vibrate(40);
this.Fx.Bits(U.Vector3.op_Addition(this.Player.Pos,U.Vector3.up),40,14,5,0.45,0.13,9,1);}
if((((e=source) instanceof K_Enemy)&&e.Hittable)){if((e.Affix===3)){(e.Hp=U.Mathf.Min(e.MaxHp,(e.Hp+(e.MaxHp*0.08))));
this.Fx.Line(U.Vector3.op_Addition(this.Player.Pos,U.Vector3.up),U.Vector3.op_Addition(e.Pos,U.Vector3.up),41,0.2,0.3);}
if((!(soft)&&(this.Player.Stats.get_Stat(17)>0))){this.Hurt(e,this.Player.Stats.get_Stat(17),5,U.Vector3.zero,0,45);}}
if(((!(soft)&&this.Player.Alive)&&(this.Player.Stats.get_Perk(14)>0))){this.Fx.Ring(this.Player.Pos,3,3,0.35,0.18);
this.Blast(this.Player.Pos,2.8,this.Player.Stats.get_Perk(14),5,10);}}
BreakUrns(p,r){for(let i=(this.Room.Urns.length-1);(i>=0);(i--)){let u=this.Room.Urns[i];
if((K_Actor.Flat(U.Vector3.op_Subtraction(u.pos,p)).magnitude>(r+0.3))){continue;}
$b.List_RemoveAt(this.Room.Urns,i);
U.Object.Destroy(u.view.gameObject);
this.Fx.Bits(U.Vector3.op_Addition(u.pos,U.Vector3.op_Multiply(U.Vector3.up,0.3)),53,12,4,0.5,0.13,9,1);
K_Sfx.Play("break",0.5,1,0.08);
if((U.Random.value<0.13)){this.Hazards.Drop(u.pos,1,8,1);}else {if((U.Random.value<0.75)){this.Hazards.Drop(u.pos,0,U.Random.RangeInt(2,6),2);}}}}
Collect(c){if((c.kind===0)){(this.Run.gold=(this.Run.gold+c.amount));
K_Sfx.Play("coin",0.35,1,0.15);}else {if((c.kind===1)){this.Player.Heal(c.amount,false);}else {(K_Save.Meta.souls=(K_Save.Meta.souls+c.amount));
(this.Run.soulsEarned=(this.Run.soulsEarned+c.amount));
K_Sfx.Play("soul",0.5,1,0.08);}}}
Souls(n,p){this.Hazards.Drop(p,2,U.Mathf.RoundToInt((n*(1+(0.15*this.Run.curse)))),U.Mathf.Min(n,6));}
Summon(d,p){let e=new K_Enemy(this,this.world,d,p.$c(),0,(K_Balance.EnemyHp(this.Run.Depth,this.Run.curse)*0.6),K_Balance.EnemyDamage(this.Run.Depth,this.Run.curse));
(e.Summoned=true);
$b.List_Add(this.incoming,e);}
ShowTitle(){this.ClearRoom();
(this.State=0);
(this.rng=new U.SysRandom(7));
(this.Room=new K_Room(this.world,this.rng,0,3));
let demo=(()=>{const $o56=new K_RunData();($o56.weapon=K_Save.Meta.weapon);return $o56})();
(($t57)=>$t57==null||$t57.dead?null:$t57.Destroy())(this.Player);
(this.Player=new K_Player(this,this.world,demo));
(this.Player.Pos=U.Vector3.zero);
(this.Player.Facing=U.Quaternion.rot(U.Quaternion.Euler(0,200,0),U.Vector3.forward));
this.Cam.SetMood(0);
this.Cam.Snap(this.Player.Pos);
this.Cam.Zoom(1);
K_Sfx.Music("music_menu");
this.Ui.ShowTitle();}
PreviewWeapon(){if((this.State===0)){let p=this.Player.Pos.$c();
let f=this.Player.Facing.$c();
this.Player.Destroy();
(this.Player=(()=>{const $o59=new K_Player(this,this.world,(()=>{const $o58=new K_RunData();($o58.weapon=K_Save.Meta.weapon);return $o58})());($o59.Pos=p.$c());($o59.Facing=f.$c());return $o59})());}}
NewRun(){let m=K_Save.Meta;
(m.runs++);
if(!(m.weapons[m.weapon])){(m.weapon=0);}
(K_Save.Run=(()=>{const $o60=new K_RunData();($o60.active=true);($o60.seed=($b.Environment_TickCount()&2147483647));($o60.weapon=m.weapon);($o60.curse=U.Mathf.Min(m.curse,m.maxCurse));($o60.potions=(2+m.upgrades[3]));($o60.rerolls=(1+m.upgrades[4]));($o60.gold=(40*m.upgrades[5]));($o60.revives=m.upgrades[6]);($o60.room=(()=>{const $o61=new K_DoorData();($o61.kind=0);($o61.reward=1);($o61.school=6);return $o61})());return $o60})());
K_Save.WriteMeta();
this.Fade(((r)=>(...a)=>r.StartRun(...a))(this));}
ContinueRun(){this.Fade(((r)=>(...a)=>r.StartRun(...a))(this));}
StartRun(){(($t62)=>$t62==null||$t62.dead?null:$t62.Destroy())(this.Player);
(this.Player=new K_Player(this,this.world,this.Run));
this.EnterRoom();}
Fade(a){if((this.transition!==null)){return;}
(this.transition=a);
(this.transitionT=0.32);
this.Ui.Fade();}
ClearRoom(){for(const e of this.Enemies){e.Destroy();}
for(const e of this.incoming){e.Destroy();}
$b.List_Clear(this.Enemies);
$b.List_Clear(this.incoming);
$b.List_Clear(this.timers);
$b.List_Clear(this.tokens);
this.Hazards.Clear(false);
this.Fx.Clear();
(($t63)=>$t63==null||$t63.dead?null:$t63.Destroy())(this.Room);
(this.Room=null);
(this.near=null);}
EnterRoom(){(this.Run.hp=this.Player.Hp);
(this.Run.rage=this.Player.Rage);
K_Save.WriteRun();
K_Save.WriteMeta();
this.ClearRoom();
K_InputHub.Clear();
let kind=this.Run.room.kind;
(this.rng=new U.SysRandom((this.Run.seed+(this.Run.Depth*7919))));
(this.Room=new K_Room(this.world,this.rng,this.Run.act,kind));
(this.State=1);
(this.Cleared=false);
this.Player.Enter(((kind===6)?new U.Vector3(((-(this.Room.W)/2)+5),0,((-(this.Room.H)/2)+5)):this.Room.Entry.$c()));
this.Room.Flood(this.Player.Pos);
this.Cam.SetMood(this.Run.act);
this.Cam.Snap(this.Player.Pos);
this.Cam.Zoom(((kind===6)?1.14:1));
(this.wave=0);
(this.waveGap=0.9);
this.Ui.ShowHud();
(this.waves=((kind===0)?K_Balance.Waves(this.Run.Depth):((kind===1)?2:((kind===6)?1:0))));
this.Room.AddDoors(this.RollDoors());
K_Sfx.Music(((kind===6)?"music_boss":((this.waves>0)?"music_fight":"music_calm")));
if((this.Run.step===0)){this.Ui.Banner(K_Balance.ActName[this.Run.act],("Akt "+(["I","II","III"][this.Run.act]??"")));}else {if((kind===6)){this.Ui.Banner(K_Bestiary.Bosses[this.Run.act].name,"Strażnik aktu");}}
if((this.waves===0)){this.FillCalmRoom(kind);
(this.Cleared=true);
this.Room.OpenDoors();}
if((!(K_Save.Meta.tutorialDone)&&(this.Run.Depth===0))){this.Ui.Tutorial();}}
Waves(dt){if(this.Cleared){return;}
let alive=this.incoming.length;
for(const e of this.Enemies){if(e.Alive){(alive++);}}
if((this.wave<this.waves)){if((alive<=((this.wave===0)?0:1))){(this.waveGap=(this.waveGap-dt));
if((this.waveGap<=0)){this.SpawnWave();
(this.wave++);
(this.waveGap=0.7);}}}else {if((alive===0)){(this.waveGap=(this.waveGap-dt));
if((this.waveGap<=0)){this.ClearedRoom();}}}}
Goal(){let n=0;
for(const e of this.Enemies){if(e.Alive){(n++);}}
return (this.Cleared?((this.Room.Doors.length>0)?"Wybierz drzwi":""):((this.Run.room.kind===6)?"":K_Lang.F("Fala {0}/{1}  Wrogowie: {2}",$b.Int32_ToString(U.Mathf.Max(1,this.wave)),$b.Int32_ToString(this.waves),$b.Int32_ToString(n))));}
SpawnWave(){let hp=K_Balance.EnemyHp(this.Run.Depth,this.Run.curse),dm=K_Balance.EnemyDamage(this.Run.Depth,this.Run.curse);
let kind=this.Run.room.kind;
if((kind===6)){$b.List_Add(this.Enemies,new K_Boss(this,this.world,K_Bestiary.Bosses[this.Run.act],new U.Vector3(1.5,0,1.5),hp,dm));
K_Sfx.Play("roar",1,1,0.08);
this.Cam.Shake(0.7);
return;}
let budget=K_Balance.WaveBudget(this.Run.Depth);
if((kind===1)){(budget=U.Mathf.RoundToInt((budget*0.7)));}
let pool=[];
for(const d of K_Bestiary.All){if((d.minDepth<=this.Run.Depth)){$b.List_Add(pool,d);}}
if(((kind===1)&&(this.wave===(this.waves-1)))){let strong=$b.List_FindAll(pool,((d)=>{return (d.brain!==6);}));
let n=((this.Run.Depth>=12)?2:1);
for(let i=0;(i<n);(i++)){$b.List_Add(this.Enemies,new K_Enemy(this,this.world,strong[$b.Random_Next(this.rng,strong.length)],this.Room.RandomFloor(this.Player.Pos,5),$b.Random_Next(this.rng,1,6),hp,dm));}
(budget=Math.trunc(budget/2));}
let count=0;
while(((budget>0)&&(count<9))){let fit=$b.List_FindAll(pool,((d)=>{return (d.cost<=budget);}));
if((fit.length===0)){break;}
let d=fit[$b.Random_Next(this.rng,fit.length)];
if((((d.cost<2)&&(this.Run.Depth>9))&&($b.Random_Next(this.rng,3)===0))){continue;}
(budget=(budget-d.cost));
(count++);
$b.List_Add(this.Enemies,new K_Enemy(this,this.world,d,this.Room.RandomFloor(this.Player.Pos,4.5),0,hp,dm));}
K_Sfx.Play("summon",0.5,1,0.08);}
ClearedRoom(){(this.Cleared=true);
this.Hazards.ClearHostile();
K_Sfx.Play("clear",1,1,0.08);
let kind=this.Run.room.kind;
if((this.Player.Stats.get_Stat(23)>0)){this.Player.Heal(this.Player.Stats.get_Stat(23),false);}
if((kind!==6)){this.Souls((1+this.Run.act),this.Room.NearestFloor(U.Vector3.zero));
this.SpawnReward(this.Run.room.reward,this.Run.room.school,(kind===1));
K_Sfx.Music("music_calm");
if((this.Run.Depth===0)){(K_Save.Meta.tutorialDone=true);}}
if(((this.Room.Props.length===0)&&(kind!==6))){this.Room.OpenDoors();}}
BossDown(e){this.HitStop(0.35);
this.Cam.Shake(1);
this.Vibrate(150);
this.Hazards.ClearHostile();
for(const o of this.Enemies){if(((o!==e)&&o.Alive)){let x=o;
this.After(0.2,(()=>{this.Kill(x,false);
return;}));}}
this.Souls((12+(this.Run.act*6)),e.Pos);
(K_Save.Meta.bestDepth=U.Mathf.Max(K_Save.Meta.bestDepth,(this.Run.Depth+1)));
K_Sfx.Play("roar",0.8,0.7,0.08);
K_Sfx.Music("music_calm");
if((this.Run.act===2)){this.After(2.2,(()=>{if((this.State!==1)){return;}
(this.State=4);
(this.won=true);
(this.endT=1.2);
let m=K_Save.Meta;
(m.wins++);
if(((this.Run.curse>=m.maxCurse)&&(m.maxCurse<10))){(m.maxCurse++);}
(m.souls=(m.souls+25));
(this.Run.soulsEarned=(this.Run.soulsEarned+25));
K_Save.EndRun();
K_Sfx.Play("clear",1,1,0.08);
return;}));
return;}
this.After(1.6,(()=>{this.Player.Heal((this.Player.MaxHp*0.35),false);
this.SpawnReward(1,6,true);
this.DropGear(this.Room.NearestFloor(new U.Vector3(2,0,(-1))),2);
return;}));}
RollDoors(){let list=[];
let next=(this.Run.step+1);
if((this.Run.step===6)){if((this.Run.act<2)){$b.List_Add(list,(()=>{const $o64=new K_DoorData();($o64.kind=0);($o64.reward=1);($o64.school=6);return $o64})());}
return list;}
if((next===6)){$b.List_Add(list,(()=>{const $o65=new K_DoorData();($o65.kind=6);return $o65})());
return list;}
if((next===5)){$b.List_Add(list,(()=>{const $o66=new K_DoorData();($o66.kind=3);return $o66})());
$b.List_Add(list,(()=>{const $o67=new K_DoorData();($o67.kind=2);return $o67})());
$b.List_Add(list,this.Fight((($b.Random_Next(this.rng,2)===0)?1:0),list));
return list;}
let n=(2+$b.Random_Next(this.rng,2));
let special=false;
for(let i=0;(i<n);(i++)){let r=$b.Random_Next(this.rng,100);
if(((!(special)&&(next>=2))&&(r<34))){(special=true);
$b.List_Add(list,(()=>{const $o68=new K_DoorData();($o68.kind=((r<10)?2:((r<20)?5:((r<27)?4:3))));return $o68})());}else {$b.List_Add(list,this.Fight((((next>=2)&&(r>76))?1:0),list));}}
if((((next===1)&&(this.Run.act===0))&&(this.Run.spell===0))){((list[0]=(()=>{const $o69=new K_DoorData();($o69.kind=0);($o69.reward=5);return $o69})()));}
return list;}
Fight(kind,taken){for(let i=0;;(i++)){let r=$b.Random_Next(this.rng,100);
let reward=((r<54)?1:((r<64)?2:((r<76)?3:((r<85)?4:((r<92)?5:((r<96)?7:6))))));
if((((kind===1)&&(reward!==1))&&(reward!==3))){(reward=1);}
let d=(()=>{const $o70=new K_DoorData();($o70.kind=kind);($o70.reward=reward);($o70.school=((reward===1)?$b.Random_Next(this.rng,6):0));return $o70})();
if(((i>12)||!($b.List_Exists(taken,((x)=>{return ((x.reward===d.reward)&&(x.school===d.school));}))))){return d;}}}
Doors(){if(!(this.Cleared)){return;}
for(const d of this.Room.Doors){if((((d.open&&(d.slide>=0.9))&&(K_Actor.Flat(U.Vector3.op_Subtraction(d.pos,this.Player.Pos)).magnitude<0.95))&&(this.transition===null))){this.Hazards.Clear(true);
(this.Run.step++);
if((this.Run.step>=7)){(this.Run.step=0);
(this.Run.act++);}
(this.Run.room=d.data);
K_Sfx.Play("door",1,1,0.08);
this.Fade(((r)=>(...a)=>r.EnterRoom(...a))(this));
return;}}}
IconView(mesh,b){return K_Art.Part("Przedmiot",this.Room.Root,K_Art.Mesh(mesh,b),U.Vector3.zero,true).transform;}
AddProp(p,label,view,use,price,icon,tint,caption,bob){let pr=(()=>{const $o71=new K_Prop();($o71.pos=p.$c());($o71.label=label);($o71.view=view);($o71.use=use);($o71.price=price);($o71.icon=icon);($o71.tint=(tint??U.Color.white));($o71.caption=caption);($o71.bob=bob);return $o71})();
(view.localPosition=p.$c());
$b.List_Add(this.Room.Props,pr);
return pr;}
Gem(color){return this.IconView(("klejnot"+color),((b)=>{b.Glow(true).C(color).Prism(0,0.16,0,6,0.24,0,0.36,0).Prism(0,(-0.12),0,6,0,0.24,0.24,0).C(45).Prism(0,0.12,0,6,0.1,0.02,0.5,0);
return;}));}
SpawnReward(r,school,good){let p=this.Room.NearestFloor(U.Vector3.zero);
this.Fx.Ring(p,2.5,7,0.5,0.18);
let pr=null;
switch(r){case 1:{{let sc=U.Mathf.Clamp(school,0,6);
let col=((sc===6)?7:K_Boons.SchoolColor[sc]);
(pr=this.AddProp(p,"Weź dar",this.Gem(col),((x)=>{this.OfferBoons(sc,(good?1:0),x,0);
return;}),0,((sc===6)?"ult":K_Boons.SchoolIcon[sc]),K_P.Colors[col],((sc===6)?"Dar mocy":K_Lang.F("Dar: {0}",K_Lang.T(K_Boons.SchoolName[sc]),"","")),0.12));
break;}}
case 2:{this.Hazards.Drop(p,0,U.Mathf.RoundToInt((K_Balance.GoldReward(this.Run.Depth)*(1+this.Player.Stats.get_Stat(18)))),14);
break;}
case 3:{this.DropGear(p,(good?2:1));
break;}
case 4:{(pr=this.AddProp(p,"Weź",this.IconView("sercemax",((b)=>{b.Glow(true).C(41).Ball(0,0,0,0.26,8,1.2);
return;})),((x)=>{$b.List_Add(this.Run.boons,(()=>{const $o72=new K_OwnedBoon();($o72.id="b_hp");($o72.power=1);($o72.count=1);return $o72})());
this.MergeBoons();
this.Player.Refresh();
this.Player.Heal(20,false);
this.Used(x);
return;}),0,"heart",K_P.Colors[41],"+18 maks. zdrowia",0.12));
break;}
case 5:{{let s=null;
do{(s=K_Spells.All[$b.Random_Next(this.rng,1,K_Spells.All.length)]);}while((s.kind===this.Run.spell));
(pr=this.AddProp(p,"Obejrzyj",this.Gem(s.color),((x)=>{this.Ui.ShowSpell(s,x);
return;}),0,s.icon,K_P.Colors[s.color],s.name,0.12));
break;}}
case 6:{this.Souls((8+(this.Run.act*3)),p);
break;}
case 7:{(pr=this.AddProp(p,"Weź",this.Bottle(),((x)=>{(this.Run.potions++);
this.Player.Heal(15,false);
this.Used(x);
return;}),0,"potion",K_P.Colors[41],"Mikstura",0.12));
break;}}}
MergeBoons(){for(let i=(this.Run.boons.length-1);(i>0);(i--)){let a=this.Run.boons[i];
let b=$b.List_Find(this.Run.boons,((x)=>{return (x.id===a.id);}));
if((b!==a)){(b.power=(b.power+a.power));
(b.count=(b.count+a.count));
$b.List_RemoveAt(this.Run.boons,i);}}}
Bottle(){return this.IconView("butelka",((b)=>{b.Glow(true).C(41).Prism(0,(-0.05),0,7,0.2,0.12,0.3,0).Glow(false).C(6).Prism(0,0.17,0,6,0.06,0.06,0.14,0);
return;}));}
DropGear(p,minRarity){let gear=K_Loot.Roll(this.rng,this.Run.Depth,this.Player.Stats.get_Stat(22),minRarity);
this.PlaceGear(gear,this.Room.NearestFloor(U.Vector3.op_Addition(p,new U.Vector3(0.6,0,(-0.4)))),0);}
PlaceGear(gear,p,price){let col=K_Boons.RarityColor[gear.rarity].$c();
let pc=((gear.rarity===0)?3:((gear.rarity===1)?36:((gear.rarity===2)?43:7)));
this.AddProp(p,((price>0)?"Obejrzyj":"Podnieś"),this.IconView((("lup"+gear.slot)+pc),((b)=>{b.C(5).Box(0,0,0,0.42,0.3,0.32,0.85).C(7).Box(0,0,0.16,0.1,0.12,0.04,1).Glow(true).C(pc).Box(0,0.17,0,0.44,0.05,0.34,1);
return;})),((x)=>{this.Ui.ShowGear(gear,x);
return;}),price,K_Loot.SlotIcon[gear.slot],col,K_Lang.Gear(gear.name),0.12);}
Used(p){(p.used=true);
if(!$eq(p.view,null)){p.view.gameObject.SetActive(false);}
(this.near=null);
this.Fx.Bits(U.Vector3.op_Addition(p.pos,U.Vector3.up),7,14,3.5,0.6,0.11,2,1);
K_Sfx.Play("pickup",1,1,0.08);
if(this.Cleared){this.Room.OpenDoors();}}
Pay(price){if((this.Run.gold<price)){this.Ui.Toast("Za mało złota",K_P.Colors[46]);
K_Sfx.Play("deny",0.6,1,0.08);
return false;}
(this.Run.gold=(this.Run.gold-price));
if((price>0)){K_Sfx.Play("coin",1,1,0.08);}
return true;}
OfferBoons(sc,min,source,price){let offers=K_Boons.Roll(this.rng,this.Run,sc,(this.Player.Stats.get_Stat(22)+(this.Run.act*0.05)),3,min);
if((offers.length===0)){(offers=K_Boons.Roll(this.rng,this.Run,6,0,3,0));}
this.Ui.ShowBoons(offers,sc,min,source,price);}
TakeBoon(o,source,price){if(!(this.Pay(price))){return;}
K_Boons.Take(this.Run,o);
this.Player.Refresh();
this.Used(source);
this.Resume();
K_Sfx.Play("boon",1,1,0.08);
this.Ui.Toast(o.def.name,K_Boons.RarityColor[o.rarity]);}
Equip(gear,source){if(!(this.Pay(source.price))){return;}
$b.List_RemoveAll(this.Run.gear,((x)=>{return (x.slot===gear.slot);}));
$b.List_Add(this.Run.gear,gear);
this.Player.Refresh();
this.Used(source);
this.Resume();
K_Sfx.Play("equip",1,1,0.08);}
Scrap(gear,source){(this.Run.gold=(this.Run.gold+K_Loot.Scrap(gear)));
this.Used(source);
this.Resume();
K_Sfx.Play("coin",1,1,0.08);}
Learn(s,source){if(!(this.Pay(source.price))){return;}
(this.Run.spell=s.kind);
this.Player.Refresh();
(this.Player.SpellReady=0);
this.Ui.RefreshSpell();
this.Used(source);
this.Resume();
K_Sfx.Play("boon",1,1,0.08);}
FillCalmRoom(kind){const At=(x,z)=>{return this.Room.NearestFloor(new U.Vector3((x-((kind===2)?1.2:0)),0,(z-((kind===2)?1.2:0))));};
let d=this.Run.Depth;
switch(kind){case 2:{this.PlaceGear(K_Loot.Roll(this.rng,d,this.Player.Stats.get_Stat(22),1),At((-4.4),4.4),(70+(d*5)));
this.PlaceGear(K_Loot.Roll(this.rng,d,this.Player.Stats.get_Stat(22),2),At((-2.2),2.2),(115+(d*7)));
let bp=(85+(d*5));
this.AddProp(At(0,0),"Kup dar",this.Gem(7),((x)=>{this.OfferBoons(6,1,x,x.price);
return;}),bp,"ult",K_P.Colors[7],"Dar mocy",0.12);
this.AddProp(At(2.2,(-2.2)),"Kup",this.Bottle(),((x)=>{if(this.Pay(x.price)){(this.Run.potions++);
this.Used(x);}
return;}),(45+(d*2)),"potion",K_P.Colors[41],"Mikstura",0.12);
this.AddProp(At(4.4,(-4.4)),"Kup",this.IconView("serceheal",((b)=>{b.Glow(true).C(44).Ball(0,0,0,0.22,7,1.2);
return;})),((x)=>{if(this.Pay(x.price)){this.Player.Heal((this.Player.MaxHp*0.35),false);
this.Used(x);}
return;}),(35+(d*2)),"heart",K_P.Colors[44],"Leczenie 35%",0.12);
break;}
case 3:{this.AddProp(At(0,1),"Odpocznij",this.IconView("ognisko",((b)=>{b.C(6);
for(let i=0;(i<5);(i++)){b.At(0,0.1,0,0,(i*72),0).Box(0,0,0.2,0.12,0.12,0.6,1);}
b.Origin().Glow(true).C(34).Prism(0,0.4,0,7,0.24,0,0.8,0).C(35).Prism(0,0.3,0.02,6,0.15,0,0.5,0);
return;})),((x)=>{this.Ui.ShowRest(x);
return;}),0,"rest",K_P.Colors[34],"Ognisko",0);
break;}
case 4:{this.AddProp(At(0,1),"Otwórz",this.IconView("skrzynia",((b)=>{b.C(6).Box(0,0.3,0,1,0.6,0.66,1).C(53).Box(0,0.68,0,1.04,0.2,0.7,0.8).C(7).Box(0,0.5,0.34,0.2,0.24,0.05,1).Box((-0.36),0.4,0,0.1,0.84,0.72,1).Box(0.36,0.4,0,0.1,0.84,0.72,1);
return;})),((x)=>{this.Used(x);
this.Cam.Flash(x.pos,7,20);
this.Hazards.Drop(x.pos,0,(25+(d*3)),10);
this.DropGear(x.pos,2);
K_Sfx.Play("chest",1,1,0.08);
return;}),0,"chest",K_P.Colors[7],"Skrzynia",0);
break;}
case 5:{this.AddProp(At(0,1),"Złóż ofiarę",this.IconView("oltarz",((b)=>{b.C(17).Box(0,0.35,0,1.3,0.7,0.8,0.9).C(27).Box(0,0.74,0,1.36,0.08,0.86,1).Glow(true).C(41).Prism(0,0.95,0,6,0.12,0.26,0.2,0).Prism((-0.5),0.86,0.2,5,0.04,0,0.2,0).Prism(0.5,0.86,0.2,5,0.04,0,0.2,0);
return;})),((x)=>{this.Ui.ShowAltar(x);
return;}),0,"altar",K_P.Colors[41],"Ołtarz krwi",0);
break;}}}
get Near(){return this.near;}
Interact(){(this.near=null);
let bd=1.7;
for(const p of this.Room.Props){if(!(p.used)){let d=K_Actor.Flat(U.Vector3.op_Subtraction(p.pos,this.Player.Pos)).magnitude;
if((d<bd)){(bd=d);
(this.near=p);}}}
if(((this.near!==null)&&K_InputHub.TakeUse())){this.near.use(this.near);}}
Choice(){(this.State=2);
K_InputHub.Clear();
K_Sfx.Play("open",0.5,1,0.08);}
Resume(){if(((this.State===2)||(this.State===3))){(this.State=1);
K_InputHub.Clear();
this.Ui.ClosePanels();}}
Pause(){if(((this.State!==1)||(this.transition!==null))){return;}
(this.State=3);
K_InputHub.Clear();
this.Ui.ShowPause();}
Back(){if((this.State===1)){this.Pause();}else {if((this.State===3)){this.Resume();}else {this.Ui.Back();}}}
Abandon(){(K_Save.Meta.bestDepth=U.Mathf.Max(K_Save.Meta.bestDepth,this.Run.Depth));
K_Save.EndRun();
this.Fade(((r)=>(...a)=>r.ShowTitle(...a))(this));}
OnApplicationPause(paused){if((!(paused)||!$eq(K_Game.I,this))){return;}
this.Pause();
K_Save.WriteMeta();}
OnApplicationQuit(){K_Save.WriteMeta();}
}
class K_TouchStick extends U.MonoBehaviour{
constructor(){super();this.Area=null;this.Base=null;this.Knob=null;this.Group=null;this.home=new U.Vector2();this.origin=new U.Vector2();this.finger=(-2147483648);}
Setup(area,bas,knob,group){(this.Area=area);
(this.Base=bas);
(this.Knob=knob);
(this.Group=group);
(this.home=bas.anchoredPosition.$c());
(group.alpha=0.45);}
Local(e,p){return U.RectTransformUtility.ScreenPointToLocalPointInRectangle(this.Area,e.position,e.pressEventCamera,{get v(){return p.v},set v($){p.v=$}});}
OnPointerDown(e){let p;if(((this.finger!==(-2147483648))||!(this.Local(e,{get v(){return p},set v($){p=$}})))){return;}
(this.finger=e.pointerId);
(this.origin=U.Vector2.op_Subtraction(p,this.Area.rect.min));
(this.Base.anchoredPosition=this.origin.$c());
(this.Knob.anchoredPosition=U.Vector2.zero);
(this.Group.alpha=0.9);}
OnDrag(e){let p;if(((e.pointerId!==this.finger)||!(this.Local(e,{get v(){return p},set v($){p=$}})))){return;}
let d=U.Vector2.op_Subtraction(U.Vector2.op_Subtraction(p,this.Area.rect.min),this.origin);
if((d.magnitude>125)){(this.origin=U.Vector2.op_Addition(this.origin,U.Vector2.op_Multiply(d.normalized,(d.magnitude-125))));
(this.Base.anchoredPosition=this.origin.$c());
(d=U.Vector2.op_Multiply(d.normalized,125));}
(this.Knob.anchoredPosition=d.$c());
let v=U.Vector2.op_Division(d,125);
(K_InputHub.Stick=((v.magnitude<0.14)?U.Vector2.zero:v.$c()));}
OnPointerUp(e){if((e.pointerId===this.finger)){this.Release();}}
OnDisable(){if(!$eq(this.Base,null)){this.Release();}}
Release(){(this.finger=(-2147483648));
(K_InputHub.Stick=U.Vector2.zero);
(this.Base.anchoredPosition=this.home.$c());
(this.Knob.anchoredPosition=U.Vector2.zero);
(this.Group.alpha=0.45);}
}
class K_TouchButton extends U.MonoBehaviour{
constructor(){super();this.Down=null;this.Up=null;this.pulse=0;}
OnPointerDown(e){(this.pulse=1);
(($t73)=>$t73==null||$t73.dead?null:$t73())(this.Down);}
OnPointerUp(e){(($t74)=>$t74==null||$t74.dead?null:$t74())(this.Up);}
OnDisable(){(($t75)=>$t75==null||$t75.dead?null:$t75())(this.Up);}
Update(){if((this.pulse<=0)){return;}
(this.pulse=U.Mathf.Max(0,(this.pulse-(U.Time.unscaledDeltaTime*6))));
(this.transform.localScale=U.Vector3.op_Multiply(U.Vector3.one,(1-(0.1*this.pulse))));}
}
K_P.Hex=["0D0B12","D9CDB0","9C8E74","9AA3B5","4B5266","5A3D2E","6B4A32","F0B541","5A5C68","64666F","4E505C","5C5E70","82869A","9A8A66","5E5250","685A56","524745","6A5452","927470","B08448","4C495C","575368","403D50","575070","7E74A0","B98A4A","8E1F2F","5C1522","34303F","C99A7C","7F9468","5B2E6E","38204A","A84A48","FF7A2A","FFC35A","5AB8F0","C4F0FF","B48CFF","E8DCFF","C41E3A","FF5A6A","6A3FC0","B07CFF","5FD98A","FFFFFF","FF3B30","A8D8E8","08070C","FF5A1F","3A2226","4C6B4A","7A6A55","8A4B2F","7FE8FF"];
K_P.Colors=null;
K_P.Texture=null;
K_Balance.ActName=["Krypta","Krwawe Katakumby","Otchłań"];
K_StatInfo.Names=["zdrowia","obrażeń","szybkości ataku","szybkości ruchu","szansy na trafienie krytyczne","obrażeń krytycznych","obrażeń zamienianych w zdrowie","redukcji obrażeń","zryw","szybsze odnawianie zrywu","szybsze odnawianie umiejętności","obrażeń umiejętności","szansy na podpalenie","szansy na wychłodzenie","szansy na porażenie","szansy na krwawienie","siły podpaleń i krwawień","obrażeń oddawanych atakującym","znajdowanego złota","zdobywanego gniewu","szansy na unik","siły leczenia","szansy na lepsze dary","zdrowia po każdym pokoju"];
K_Boons.SchoolName=["Ogień","Mróz","Burza","Krew","Cień","Stal"];
K_Boons.SchoolIcon=["fire","frost","bolt","blood","shadow","steel"];
K_Boons.SchoolColor=[34,36,39,41,43,3];
K_Boons.RarityName=["Zwykły","Rzadki","Epicki","Legendarny"];
K_Boons.RarityColor=[K_P.FromHex("C9C3B5"),K_P.FromHex("5AB8F0"),K_P.FromHex("C58BFF"),K_P.FromHex("FFB03A")];
K_Boons.RarityPower=[1,1.5,2.1,1];
K_Boons.All=[K_Boons.S(0,"f_burn","Żar w ostrzu",[[12,0.18]]),K_Boons.S(0,"f_power","Gorączka",[[1,0.06],[16,0.18]]),K_Boons.S(0,"f_skill","Kowal popiołów",[[11,0.22]]),K_Boons.K(0,"f_dash","Płonące kroki",0,14,false,"Zryw zostawia ogień zadający {0} obrażeń na sekundę",[]),K_Boons.K(0,"f_spread","Zaraza płomieni",11,0.35,true,"Podpalony wróg po śmierci podpala innych. {0}% szansy na każdego w pobliżu",[[12,0.06]]),K_Boons.L(0,"f_leg","Serce wulkanu",4,40,false,"Zabici wrogowie wybuchają za {0} obrażeń",[]),K_Boons.S(1,"i_chill","Lodowaty dotyk",[[13,0.2]]),K_Boons.S(1,"i_armor","Szronowy pancerz",[[7,0.06],[0,8]]),K_Boons.S(1,"i_cd","Zimna krew",[[10,0.12]]),K_Boons.K(1,"i_dash","Oddech zimy",1,10,false,"Zryw wychładza pobliskich wrogów i zadaje {0} obrażeń",[]),K_Boons.K(1,"i_barrier","Tarcza z lodu",17,14,false,"Na początku pokoju dostajesz tarczę: {0} punktów",[]),K_Boons.L(1,"i_leg","Kruszenie",10,0.6,true,"Zamrożeni wrogowie dostają {0}% więcej obrażeń",[[13,0.1]]),K_Boons.S(2,"s_shock","Iskra",[[14,0.17]]),K_Boons.S(2,"s_haste","Tempo burzy",[[2,0.09]]),K_Boons.S(2,"s_speed","Wiatr w płaszczu",[[3,0.06],[9,0.08]]),K_Boons.K(2,"s_dash","Piorunujący zryw",2,16,false,"Zryw razi do 3 wrogów za {0} obrażeń",[]),K_Boons.K(2,"s_chain","Rozgałęzienie",12,1,false,"Porażenie przeskakuje na dodatkowych wrogów: {0}",[[14,0.06]]),K_Boons.L(2,"s_leg","Echo gromu",20,0.5,true,"Zaklęcie uderza drugi raz z {0}% mocy",[]),K_Boons.S(3,"b_bleed","Głębokie rany",[[15,0.18]]),K_Boons.S(3,"b_leech","Pragnienie",[[6,0.012]]),K_Boons.S(3,"b_hp","Żywotność",[[0,18]]),K_Boons.K(3,"b_low","Furia rannego",7,0.22,true,"Poniżej połowy zdrowia zadajesz {0}% więcej obrażeń",[]),K_Boons.K(3,"b_kill","Danina",5,1.2,false,"Zabicie wroga leczy {0} zdrowia",[]),K_Boons.L(3,"b_leg","Krwotok",16,1,true,"Każde trafienie krytyczne wywołuje krwawienie",[[4,0.08]]),K_Boons.S(4,"c_crit","Czuły punkt",[[4,0.07]]),K_Boons.S(4,"c_critd","Okrucieństwo",[[5,0.25]]),K_Boons.S(4,"c_dodge","Mgła",[[20,0.05]]),K_Boons.K(4,"c_dash","Pozostawiony cień",3,26,false,"W miejscu zrywu po chwili wybucha cień: {0} obrażeń",[]),K_Boons.K(4,"c_ambush","Zasadzka",8,0.3,true,"{0}% więcej obrażeń wrogom z ponad 80% zdrowia",[]),K_Boons.L(4,"c_leg","Wyrok",9,0.18,true,"Zwykli wrogowie poniżej {0}% zdrowia giną od trafienia",[]),K_Boons.S(5,"t_dmg","Ostrzenie",[[1,0.1]]),K_Boons.S(5,"t_rage","Bojowy szał",[[19,0.2],[1,0.03]]),K_Boons.S(5,"t_heal","Opatrunek",[[23,3],[21,0.1]]),K_Boons.K(5,"t_wave","Fala uderzeniowa",6,0.5,true,"Ostatni cios serii wysyła falę za {0}% obrażeń",[]),K_Boons.K(5,"t_revenge","Odwet",14,22,false,"Po otrzymaniu ciosu odpychasz wrogów i zadajesz {0} obrażeń",[[17,4]]),K_Boons.L(5,"t_leg","Taniec stali",13,13,false,"Krążą wokół ciebie dwa ostrza zadające {0} obrażeń",[]),K_Boons.S(5,"t_dash","Lekki krok",[[8,1]]),K_Boons.K(4,"c_combo","Rytm zabójcy",21,0.006,true,"Każde trafienie w serii daje szansę na cios krytyczny. Przy serii 10: +{1}%",[])];
K_Boons.map=null;
K_Weapons.All=[(()=>{const $o24=new K_WeaponDef();($o24.id="sword");($o24.name="Miecz Popiołów");($o24.text="Zrównoważony. Trzy szybkie cięcia, ostatnie najmocniejsze.");($o24.cost=0);($o24.skill=0);($o24.skillCooldown=6.5);($o24.skillName="Wir ostrza");($o24.skillText="Obracasz się i tniesz wszystko dookoła. Możesz się ruszać.");($o24.combo=[new K_Swing(0.36,0.12,2.5,130,17,3,false,false),new K_Swing(0.36,0.12,2.5,130,18,3,true,false),new K_Swing(0.5,0.2,2.9,170,31,7,false,false)]);return $o24})(),(()=>{const $o25=new K_WeaponDef();($o25.id="axe");($o25.name="Topór Kata");($o25.text="Powolny i potężny. Szerokie zamachy odrzucają grupy wrogów.");($o25.cost=60);($o25.skill=1);($o25.skillCooldown=8);($o25.skillName="Trzęsienie");($o25.skillText="Uderzasz w ziemię, ranisz i ogłuszasz wrogów wokół.");($o25.combo=[new K_Swing(0.6,0.26,2.7,170,30,8,false,false),new K_Swing(0.72,0.34,2.9,220,43,11,true,false)]);return $o25})(),(()=>{const $o26=new K_WeaponDef();($o26.id="daggers");($o26.name="Kły Nocy");($o26.text="Bardzo szybkie, krótki zasięg. Świetne do krytyków i podpaleń.");($o26.cost=120);($o26.skill=2);($o26.skillCooldown=7);($o26.skillName="Taniec cieni");($o26.skillText="Przeskakujesz między wrogami, zadając 6 ciosów.");($o26.combo=[new K_Swing(0.21,0.06,1.8,100,10,1.2,false,false),new K_Swing(0.21,0.06,1.8,100,10,1.2,true,false),new K_Swing(0.21,0.06,1.8,100,11,1.2,false,false),new K_Swing(0.32,0.1,2.2,80,24,4,true,true)]);return $o26})(),(()=>{const $o27=new K_WeaponDef();($o27.id="staff");($o27.name="Kostur Zmierzchu");($o27.text="Walka na dystans. Trzeci strzał rozdziela się na trzy.");($o27.cost=200);($o27.skill=3);($o27.skillCooldown=7.5);($o27.skillName="Meteor");($o27.skillText="Zrzucasz meteor na najbliższą grupę wrogów.");($o27.ranged=true);($o27.combo=[new K_Swing(0.4,0.13,9,0,10,2,false,false),new K_Swing(0.4,0.13,9,0,10,2,true,false),new K_Swing(0.52,0.18,9,0,10,3,false,false)]);return $o27})()];
K_Spells.All=[(()=>{const $o28=new K_SpellDef();($o28.kind=0);($o28.name="Brak zaklęcia");($o28.text="");($o28.icon="orb");($o28.cooldown=1);($o28.color=3);return $o28})(),(()=>{const $o29=new K_SpellDef();($o29.kind=1);($o29.name="Ognista nova");($o29.text="Wybuch ognia wokół ciebie. Zawsze podpala.");($o29.icon="nova");($o29.cooldown=9);($o29.damage=38);($o29.color=34);return $o29})(),(()=>{const $o30=new K_SpellDef();($o30.kind=2);($o30.name="Lodowe kolce");($o30.text="Kolce rosną przed tobą i zamrażają wrogów.");($o30.icon="frost");($o30.cooldown=10);($o30.damage=34);($o30.color=36);return $o30})(),(()=>{const $o31=new K_SpellDef();($o31.kind=3);($o31.name="Łańcuch gromów");($o31.text="Piorun przeskakuje po 6 wrogach.");($o31.icon="bolt");($o31.cooldown=8);($o31.damage=30);($o31.color=39);return $o31})(),(()=>{const $o32=new K_SpellDef();($o32.kind=4);($o32.name="Krwawe ostrza");($o32.text="Przez 7 sekund krążą wokół ciebie trzy ostrza.");($o32.icon="blades");($o32.cooldown=13);($o32.damage=14);($o32.color=41);return $o32})(),(()=>{const $o33=new K_SpellDef();($o33.kind=5);($o33.name="Całun cienia");($o33.text="2,5 sekundy nietykalności, a kolejny cios jest krytyczny.");($o33.icon="shroud");($o33.cooldown=13);($o33.damage=0);($o33.color=43);return $o33})(),(()=>{const $o34=new K_SpellDef();($o34.kind=6);($o34.name="Kościana włócznia");($o34.text="Przebija wszystkich wrogów w linii.");($o34.icon="lance");($o34.cooldown=7);($o34.damage=55);($o34.color=1);return $o34})()];
K_MetaShop.All=[(()=>{const $o35=new K_MetaUpgrade();($o35.name="Witalność");($o35.text="+10 zdrowia");($o35.icon="heart");($o35.max=6);($o35.cost=12);($o35.stat=0);($o35.perLevel=10);return $o35})(),(()=>{const $o36=new K_MetaUpgrade();($o36.name="Siła");($o36.text="+5% obrażeń");($o36.icon="steel");($o36.max=6);($o36.cost=14);($o36.stat=1);($o36.perLevel=0.05);return $o36})(),(()=>{const $o37=new K_MetaUpgrade();($o37.name="Hart");($o37.text="+3% redukcji obrażeń");($o37.icon="armor");($o37.max=4);($o37.cost=18);($o37.stat=7);($o37.perLevel=0.03);return $o37})(),(()=>{const $o38=new K_MetaUpgrade();($o38.name="Alchemia");($o38.text="+1 mikstura na start");($o38.icon="potion");($o38.max=2);($o38.cost=40);return $o38})(),(()=>{const $o39=new K_MetaUpgrade();($o39.name="Los");($o39.text="+1 ponowne losowanie");($o39.icon="reroll");($o39.max=3);($o39.cost=25);return $o39})(),(()=>{const $o40=new K_MetaUpgrade();($o40.name="Sakwa");($o40.text="+40 złota na start");($o40.icon="gold");($o40.max=3);($o40.cost=15);return $o40})(),(()=>{const $o41=new K_MetaUpgrade();($o41.name="Drugie życie");($o41.text="Raz na wyprawę wstajesz z martwych");($o41.icon="ult");($o41.max=1);($o41.cost=150);return $o41})(),(()=>{const $o42=new K_MetaUpgrade();($o42.name="Fortuna");($o42.text="+4% szansy na lepsze dary");($o42.icon="soul");($o42.max=4);($o42.cost=22);($o42.stat=22);($o42.perLevel=0.04);return $o42})()];
K_Loot.SlotName=["Zbroja","Pierścień","Amulet"];
K_Loot.SlotIcon=["armor","gring","amulet"];
K_Loot.Pools=[[[0,14],[7,0.04],[17,5],[23,2],[20,0.03],[3,0.04]],[[1,0.07],[4,0.05],[5,0.18],[2,0.06],[6,0.008],[15,0.1],[12,0.1]],[[11,0.14],[10,0.08],[16,0.14],[19,0.16],[18,0.15],[13,0.1],[14,0.1],[22,0.05]]];
K_Loot.Nouns=[["Kolczuga","Napierśnik","Całun","Karacena"],["Pierścień","Sygnet","Obręcz"],["Amulet","Talizman","Medalion"]];
K_Loot.Of=["zmarłych królów","nocnej straży","popiołu","ostatniej świecy","zapomnianych","czarnego księżyca","milczących","głodnej ziemi","grabarza"];
K_Loot.Uniques=[new K_Loot_Unique(0,"Skóra Leszego",14,40),new K_Loot_Unique(0,"Pancerz Świtu",17,35),new K_Loot_Unique(1,"Łza Kata",9,0.15),new K_Loot_Unique(1,"Pazur Wampira",5,2.5),new K_Loot_Unique(1,"Chciwość",18,0.001),new K_Loot_Unique(2,"Serce Burzy",20,0.5),new K_Loot_Unique(2,"Popielne Oko",4,45),new K_Loot_Unique(2,"Flakon Szału",19,1),new K_Loot_Unique(2,"Wieniec Umarłych",15,0.25)];
K_Bestiary.All=[(()=>{const $o10=new K_EnemyDef();($o10.id="skeleton");($o10.name="Szkielet");($o10.brain=0);($o10.hp=38);($o10.speed=2.7);($o10.damage=9);($o10.range=1.7);($o10.cost=1);return $o10})(),(()=>{const $o11=new K_EnemyDef();($o11.id="archer");($o11.name="Łucznik");($o11.brain=1);($o11.hp=28);($o11.speed=2.3);($o11.damage=9);($o11.range=8);($o11.cooldown=2.3);($o11.windup=0.7);($o11.cost=1);return $o11})(),(()=>{const $o12=new K_EnemyDef();($o12.id="ghoul");($o12.name="Ghul");($o12.brain=2);($o12.hp=32);($o12.speed=3.6);($o12.damage=8);($o12.range=3.6);($o12.cooldown=1.7);($o12.windup=0.42);($o12.cost=1);($o12.minDepth=1);($o12.blood=30);return $o12})(),(()=>{const $o13=new K_EnemyDef();($o13.id="cultist");($o13.name="Kultysta");($o13.brain=3);($o13.hp=40);($o13.speed=2);($o13.damage=10);($o13.range=7.5);($o13.cooldown=2.8);($o13.windup=0.8);($o13.cost=2);($o13.minDepth=2);($o13.blood=42);return $o13})(),(()=>{const $o14=new K_EnemyDef();($o14.id="bomber");($o14.name="Nosiciel zarazy");($o14.brain=6);($o14.hp=26);($o14.speed=3.4);($o14.damage=20);($o14.range=1.5);($o14.windup=0.75);($o14.cost=1);($o14.minDepth=4);($o14.blood=34);return $o14})(),(()=>{const $o15=new K_EnemyDef();($o15.id="brute");($o15.name="Rzeźnik");($o15.brain=5);($o15.hp=125);($o15.speed=1.9);($o15.damage=20);($o15.radius=0.65);($o15.scale=1.45);($o15.range=2.3);($o15.cooldown=2.3);($o15.windup=0.85);($o15.cost=4);($o15.minDepth=5);($o15.blood=40);return $o15})(),(()=>{const $o16=new K_EnemyDef();($o16.id="ghost");($o16.name="Upiór");($o16.brain=4);($o16.hp=36);($o16.speed=2.5);($o16.damage=11);($o16.range=1.7);($o16.cooldown=1.8);($o16.windup=0.5);($o16.cost=2);($o16.minDepth=7);($o16.flying=true);($o16.blood=47);return $o16})(),(()=>{const $o17=new K_EnemyDef();($o17.id="shaman");($o17.name="Szaman kości");($o17.brain=7);($o17.hp=52);($o17.speed=2.1);($o17.damage=8);($o17.range=7);($o17.cooldown=4.2);($o17.windup=0.9);($o17.cost=3);($o17.minDepth=8);($o17.blood=44);return $o17})(),(()=>{const $o18=new K_EnemyDef();($o18.id="hound");($o18.name="Ogar otchłani");($o18.brain=8);($o18.hp=58);($o18.speed=3.2);($o18.damage=14);($o18.radius=0.5);($o18.scale=1.1);($o18.range=6.5);($o18.cooldown=2.6);($o18.windup=0.6);($o18.cost=2);($o18.minDepth=10);($o18.blood=49);return $o18})()];
K_Bestiary.Bosses=[(()=>{const $o19=new K_EnemyDef();($o19.id="king");($o19.name="Król Szkieletów");($o19.brain=9);($o19.hp=1000);($o19.speed=2.6);($o19.damage=11.5);($o19.radius=0.85);($o19.scale=2);($o19.range=3);($o19.cooldown=1.5);($o19.windup=0.65);($o19.boss=true);return $o19})(),(()=>{const $o20=new K_EnemyDef();($o20.id="mother");($o20.name="Matka Krwi");($o20.brain=10);($o20.hp=1000);($o20.speed=2.3);($o20.damage=9.5);($o20.radius=0.85);($o20.scale=1.9);($o20.range=6);($o20.cooldown=1.5);($o20.windup=0.7);($o20.boss=true);($o20.blood=40);return $o20})(),(()=>{const $o21=new K_EnemyDef();($o21.id="lord");($o21.name="Władca Popiołów");($o21.brain=11);($o21.hp=1500);($o21.speed=2.9);($o21.damage=12);($o21.radius=0.9);($o21.scale=2.1);($o21.range=3.4);($o21.cooldown=1.25);($o21.windup=0.6);($o21.boss=true);($o21.blood=34);return $o21})()];
K_Affixes.Name=["","Szybki","Płonący","Wampiryczny","Opancerzony","Wybuchowy"];
K_Affixes.Color=[1,39,34,41,3,46];
K_Art.Lit=null;
K_Art.Glow=null;
K_Art.Flash=null;
K_Art.Frozen=null;
K_Art.Fade=null;
K_Art.LitGlow=null;
K_Art.FlashPair=null;
K_Art.FrozenPair=null;
K_Art.Title=null;
K_Art.Body=null;
K_Art.meshes=new Map();
K_Art.sprites=new Map();
K_Art.block=null;
K_Art.BaseColor=U.Shader.PropertyToID("_BaseColor");
K_Art.single=null;
K_CameraRig.Right=new U.Vector3(0.7071,0,(-0.7071));
K_CameraRig.Up=new U.Vector3(0.7071,0,0.7071);
K_InputHub.Stick=new U.Vector2();
K_InputHub.AttackHeld=false;
K_InputHub.dash=0;
K_InputHub.skill=0;
K_InputHub.spell=0;
K_InputHub.ult=0;
K_InputHub.potion=0;
K_InputHub.use=0;
K_InputHub.Move=new U.Vector2();
K_InputHub.Attack=false;
K_Lang.map=null;
K_Lang.Pairs=["KRYPTA","CRYPT OF","POPIOŁÓW","ASHES","Kontynuuj","Continue","Nowa wyprawa","New run","Ołtarz dusz","Soul altar","Ustawienia","Settings","{0} dusz     Wyprawy: {1}     Zwycięstwa: {2}","{0} souls     Runs: {1}     Wins: {2}","{0} dusz","{0} souls","Wybierz broń","Choose your weapon","Wybrana","Selected","Wybierz","Select","Klątwa {0}: brak","Curse {0}: none","Klątwa {0}: wrogowie +{1}, dusze +{2}%","Curse {0}: enemies +{1}, souls +{2}%","{0}% zdrowia i +{1}% obrażeń","{0}% health and +{1}% damage","Powrót","Back","Wyrusz","Set out","Ulepszenia zostają na zawsze","Upgrades are permanent","Poziom {0}/{1}","Level {0}/{1}","Maksimum","Maxed","Muzyka","Music","Efekty dźwiękowe","Sound effects","Wstrząsy ekranu","Screen shake","Jakość grafiki","Graphics quality","Niska","Low","Średnia","Medium","Wysoka","High","Wibracje","Vibration","Licznik klatek","FPS counter","Język","Language","Tak","Yes","Nie","No","Gotowe","Done","Miecz Popiołów","Ashen Sword","Zrównoważony. Trzy szybkie cięcia, ostatnie najmocniejsze.","Balanced. Three quick cuts, the last one hits hardest.","Wir ostrza","Bladestorm","Obracasz się i tniesz wszystko dookoła. Możesz się ruszać.","Spin and cut everything around you. You can move.","Topór Kata","Headsman's Axe","Powolny i potężny. Szerokie zamachy odrzucają grupy wrogów.","Slow and mighty. Wide swings knock back groups.","Trzęsienie","Earthshaker","Uderzasz w ziemię, ranisz i ogłuszasz wrogów wokół.","Slam the ground to hurt and stun nearby enemies.","Kły Nocy","Night Fangs","Bardzo szybkie, krótki zasięg. Świetne do krytyków i podpaleń.","Very fast, short reach. Great for crits and burns.","Taniec cieni","Shadow Dance","Przeskakujesz między wrogami, zadając 6 ciosów.","Leap between enemies and strike 6 times.","Kostur Zmierzchu","Dusk Staff","Walka na dystans. Trzeci strzał rozdziela się na trzy.","Ranged. Every third shot splits into three.","Meteor","Meteor","Zrzucasz meteor na najbliższą grupę wrogów.","Drop a meteor on the nearest group of enemies.","Brak zaklęcia","No spell","Ognista nova","Fire Nova","Wybuch ognia wokół ciebie. Zawsze podpala.","A burst of fire around you. Always ignites.","Lodowe kolce","Ice Spikes","Kolce rosną przed tobą i zamrażają wrogów.","Spikes erupt ahead of you and freeze enemies.","Łańcuch gromów","Chain Lightning","Piorun przeskakuje po 6 wrogach.","Lightning jumps between 6 enemies.","Krwawe ostrza","Blood Blades","Przez 7 sekund krążą wokół ciebie trzy ostrza.","Three blades circle you for 7 seconds.","Całun cienia","Shadow Shroud","2,5 sekundy nietykalności, a kolejny cios jest krytyczny.","Untouchable for 2.5 seconds, and your next hit is critical.","Kościana włócznia","Bone Lance","Przebija wszystkich wrogów w linii.","Pierces every enemy in a line.","Witalność","Vitality","+10 zdrowia","+10 health","Siła","Strength","+5% obrażeń","+5% damage","Hart","Fortitude","+3% redukcji obrażeń","+3% damage reduction","Alchemia","Alchemy","+1 mikstura na start","+1 starting potion","Los","Fate","+1 ponowne losowanie","+1 reroll","Sakwa","Purse","+40 złota na start","+40 starting gold","Drugie życie","Second life","Raz na wyprawę wstajesz z martwych","Once per run, rise from the dead","Fortuna","Fortune","+4% szansy na lepsze dary","+4% chance of better boons","zdrowia","health","obrażeń","damage","szybkości ataku","attack speed","szybkości ruchu","movement speed","szansy na trafienie krytyczne","critical chance","obrażeń krytycznych","critical damage","obrażeń zamienianych w zdrowie","of damage returned as health","redukcji obrażeń","damage reduction","zryw","dash","szybsze odnawianie zrywu","faster dash recharge","szybsze odnawianie umiejętności","faster skill recharge","obrażeń umiejętności","skill damage","szansy na podpalenie","chance to ignite","szansy na wychłodzenie","chance to chill","szansy na porażenie","chance to shock","szansy na krwawienie","chance to cause bleeding","siły podpaleń i krwawień","burn and bleed power","obrażeń oddawanych atakującym","damage dealt back to attackers","znajdowanego złota","gold found","zdobywanego gniewu","rage gained","szansy na unik","dodge chance","siły leczenia","healing power","szansy na lepsze dary","chance of better boons","zdrowia po każdym pokoju","health after every room","Ogień","Fire","Mróz","Frost","Burza","Storm","Krew","Blood","Cień","Shadow","Stal","Steel","Zwykły","Common","Rzadki","Rare","Epicki","Epic","Legendarny","Legendary","Żar w ostrzu","Ember Edge","Gorączka","Fever","Kowal popiołów","Ash Smith","Płonące kroki","Burning Steps","Zryw zostawia ogień zadający {0} obrażeń na sekundę","Dashing leaves fire that deals {0} damage per second","Zaraza płomieni","Plague of Flames","Podpalony wróg po śmierci podpala innych. {0}% szansy na każdego w pobliżu","Burning enemies ignite others on death. {0}% chance for each one nearby","Serce wulkanu","Volcano Heart","Zabici wrogowie wybuchają za {0} obrażeń","Slain enemies explode for {0} damage","Lodowaty dotyk","Icy Touch","Szronowy pancerz","Frost Armor","Zimna krew","Cold Blood","Oddech zimy","Winter's Breath","Zryw wychładza pobliskich wrogów i zadaje {0} obrażeń","Dashing chills nearby enemies and deals {0} damage","Tarcza z lodu","Ice Shield","Na początku pokoju dostajesz tarczę: {0} punktów","Start each room with a {0} point shield","Kruszenie","Shatter","Zamrożeni wrogowie dostają {0}% więcej obrażeń","Frozen enemies take {0}% more damage","Iskra","Spark","Tempo burzy","Storm Tempo","Wiatr w płaszczu","Wind in the Cloak","Piorunujący zryw","Thunder Dash","Zryw razi do 3 wrogów za {0} obrażeń","Dashing shocks up to 3 enemies for {0} damage","Rozgałęzienie","Forked Bolt","Porażenie przeskakuje na dodatkowych wrogów: {0}","Shock jumps to extra enemies: {0}","Echo gromu","Thunder Echo","Zaklęcie uderza drugi raz z {0}% mocy","Your spell strikes again at {0}% power","Głębokie rany","Deep Wounds","Pragnienie","Thirst","Żywotność","Vigor","Furia rannego","Wounded Fury","Poniżej połowy zdrowia zadajesz {0}% więcej obrażeń","Below half health you deal {0}% more damage","Danina","Tribute","Zabicie wroga leczy {0} zdrowia","Killing an enemy heals {0} health","Krwotok","Hemorrhage","Każde trafienie krytyczne wywołuje krwawienie","Every critical hit causes bleeding","Czuły punkt","Weak Spot","Okrucieństwo","Cruelty","Mgła","Mist","Pozostawiony cień","Shadow Left Behind","W miejscu zrywu po chwili wybucha cień: {0} obrażeń","A shadow explodes where you dashed from: {0} damage","Zasadzka","Ambush","{0}% więcej obrażeń wrogom z ponad 80% zdrowia","{0}% more damage to enemies above 80% health","Wyrok","Verdict","Zwykli wrogowie poniżej {0}% zdrowia giną od trafienia","Normal enemies below {0}% health die when hit","Ostrzenie","Whetstone","Bojowy szał","Battle Frenzy","Opatrunek","Bandage","Fala uderzeniowa","Shockwave","Ostatni cios serii wysyła falę za {0}% obrażeń","The last hit of a combo sends a wave for {0}% damage","Odwet","Retribution","Po otrzymaniu ciosu odpychasz wrogów i zadajesz {0} obrażeń","When hit, push enemies away and deal {0} damage","Taniec stali","Dance of Steel","Krążą wokół ciebie dwa ostrza zadające {0} obrażeń","Two blades circle you, dealing {0} damage","Lekki krok","Light Step","Rytm zabójcy","Killer's Rhythm","Każde trafienie w serii daje szansę na cios krytyczny. Przy serii 10: +{1}%","Each hit in a combo adds critical chance. At combo 10: +{1}%","Zbroja","Armor","Pierścień","Ring","Amulet","Amulet","Kolczuga","Chainmail","Napierśnik","Breastplate","Całun","Shroud","Karacena","Scale Mail","Sygnet","Signet","Obręcz","Band","Talizman","Talisman","Medalion","Medallion","zmarłych królów","of Dead Kings","nocnej straży","of the Night Watch","popiołu","of Ash","ostatniej świecy","of the Last Candle","zapomnianych","of the Forgotten","czarnego księżyca","of the Black Moon","milczących","of the Silent","głodnej ziemi","of the Hungry Earth","grabarza","of the Gravedigger","Skóra Leszego","Leshy's Hide","Pancerz Świtu","Dawn Plate","Łza Kata","Headsman's Tear","Pazur Wampira","Vampire's Claw","Chciwość","Greed","Serce Burzy","Heart of the Storm","Popielne Oko","Ashen Eye","Flakon Szału","Vial of Frenzy","Wieniec Umarłych","Wreath of the Dead","Po otrzymaniu ciosu zadajesz wokół {0} obrażeń","When hit, deal {0} damage around you","Tarcza {0} na początku pokoju","{0} point shield at the start of each room","Dobijasz zwykłych wrogów poniżej {0} zdrowia","Finish off normal enemies below {0} health","+10% obrażeń za każde 100 złota (do 40%)","+10% damage per 100 gold (up to 40%)","Zaklęcie uderza drugi raz z {0} mocy","Your spell strikes again at {0} power","Mikstura napełnia pasek gniewu","Potions fill your rage bar","Gniew leczy {0} zdrowia","Rage heals {0} of your health","Szkielet","Skeleton","Łucznik","Archer","Ghul","Ghoul","Kultysta","Cultist","Nosiciel zarazy","Plague Bearer","Rzeźnik","Butcher","Upiór","Wraith","Szaman kości","Bone Shaman","Ogar otchłani","Abyss Hound","Król Szkieletów","Skeleton King","Matka Krwi","Blood Mother","Władca Popiołów","Lord of Ashes","Szybki","Swift","Płonący","Burning","Wampiryczny","Vampiric","Opancerzony","Armored","Wybuchowy","Volatile","{0} wpada w szał!","{0} is enraged!","Wybierz dar","Choose a boon","Dar mocy: {0}","Boon of power: {0}","Cena: {0} zł. Masz {1}","Price: {0} g. You have {1}","Wzmacnia posiadany dar","Strengthens a boon you own","Nowy","New","Losuj ponownie ({0})","Reroll ({0})","Później","Later","Znalezisko  {0}","Found  {0}","Dotknij, aby założyć","Tap to equip","Teraz nosisz  {0}","Equipped  {0}","Dotknij, aby zachować","Tap to keep","Kup i załóż","Buy and equip","Załóż","Equip","Rozbij na {0} złota","Scrap for {0} gold","Zostaw","Leave it","Zaklęcie","Spell","Odnowienie: {0} s","Cooldown: {0} s","Znalezione","Found","Dotknij, aby poznać","Tap to learn","Znasz teraz","You know","Ognisko","Campfire","Wybierz jedno","Choose one","Nie masz jeszcze darów","You have no boons yet","Wzmocniono: {0}","Strengthened: {0}","Odpoczynek","Rest","Ogrzej się","Warm up","Odzyskaj 45% zdrowia","Recover 45% health","Hartowanie","Tempering","Wzmocnij dar","Strengthen a boon","Losowy posiadany dar staje się dużo silniejszy","A random boon you own becomes much stronger","Warzenie","Brewing","Zapas","Supplies","+2 mikstury","+2 potions","Ołtarz krwi","Blood altar","Zdrowie za moc","Health for power","Masz za mało zdrowia","Not enough health","Odbierz dar","Claim boon","Wielka ofiara","Great sacrifice","Pakt","Pact","Tracisz {0} zdrowia i wybierasz epicki dar","Lose {0} health and choose an epic boon","Mała ofiara","Small sacrifice","Tracisz {0} zdrowia i zyskujesz {1} dusz","Lose {0} health and gain {1} souls","Odejdź","Walk away","Pauza","Paused","Obrażenia +{0}%     Krytyk {1}%","Damage +{0}%     Crit {1}%","     Redukcja {0}%     Szybkość ataku +{1}%","     Reduction {0}%     Attack speed +{1}%","{0}: brak","{0}: none","Nie masz jeszcze darów. Zdobędziesz je po pokonaniu wrogów.","You have no boons yet. Defeat enemies to earn them.","Dary {0}/{1}","Boons {0}/{1}","Wznów","Resume","Zakończ","End run","Zapis gry powstaje przy wejściu do każdego pokoju.","The game saves whenever you enter a room.","Zakończyć wyprawę?","End this run?","Stracisz dary, złoto i ekwipunek. Zdobyte dusze zostaną.","You will lose boons, gold and gear. Souls you earned stay.","Wróć","Go back","ZWYCIĘSTWO","VICTORY","POLEGŁEŚ","YOU DIED","Władca Popiołów upadł. Odblokowano wyższą klątwę.","The Lord of Ashes has fallen. A higher curse is unlocked.","{0}, pokój {1} z {2}","{0}, room {1} of {2}","Czas","Time","Pokonani wrogowie","Enemies slain","Zebrane dary","Boons collected","Zdobyte dusze","Souls earned","Jeszcze raz","Play again","Krypta","The Crypt","Krwawe Katakumby","Blood Catacombs","Otchłań","The Abyss","Akt I","Act I","Akt II","Act II","Akt III","Act III","Strażnik aktu","Guardian of the act","Wybierz drzwi","Choose a door","Fala {0}/{1}  Wrogowie: {2}","Wave {0}/{1}  Enemies: {2}","Seria {0}","Combo {0}","{0} zł.","{0} g","Kupiec","Merchant","Skarb","Treasure","Elita: {0}","Elite: {0}","Następny akt","Next act","Złoto","Gold","Ekwipunek","Gear","Zdrowie","Health","Dusze","Souls","Mikstura","Potion","Weź dar","Take boon","Dar mocy","Boon of power","Dar: {0}","Boon: {0}","Weź","Take","+18 maks. zdrowia","+18 max health","Obejrzyj","Inspect","Podnieś","Pick up","Kup dar","Buy boon","Kup","Buy","Leczenie 35%","Heal 35%","Odpocznij","Rest","Otwórz","Open","Skrzynia","Chest","Złóż ofiarę","Make an offering","Gniew gotowy!","Rage ready!","GNIEW POPIOŁÓW","WRATH OF ASHES","Brak mikstur","No potions left","Masz pełne zdrowie","You are at full health","Unik","Dodge","DRUGIE ŻYCIE","SECOND LIFE","Za mało złota","Not enough gold","Przesuń lewy kciuk, aby biec","Slide your left thumb to run","Przytrzymaj duży przycisk, aby atakować","Hold the big button to attack","Zryw omija ciosy i przelatuje nad przepaścią","Dash to dodge hits and cross pits","Czerwone pola na podłodze to zapowiedź ataku","Red areas on the floor warn of an attack","WASD lub strzałki: bieg","WASD or arrow keys: run","Przytrzymaj J: atak. K: umiejętność, L: zaklęcie","Hold J: attack. K: skill, L: spell","Spacja: zryw, omija ciosy i przepaście","Space: dash through hits and over pits","Q: mikstura, E: użyj, I: gniew","Q: potion, E: use, I: rage"];
K_Save.Meta=new K_MetaData();
K_Save.Run=new K_RunData();
K_Sfx.pool=null;
K_Sfx.musicA=null;
K_Sfx.musicB=null;
K_Sfx.next=0;
K_Sfx.track="";
K_Sfx.fade=1;
K_Sfx.clips=new Map();
K_Sfx.last=new Map();
K_Ui.Mid=new U.Vector2(0.5,0.5);
K_Ui.TopMid=new U.Vector2(0.5,1);
K_Ui.BotMid=new U.Vector2(0.5,0);
K_Ui.LeftMid=new U.Vector2(0,0.5);
K_Ui.Ink=K_P.FromHex("0F0C16");
K_Ui.Paper=K_P.FromHex("EFE6D2");
K_Ui.Dim=K_P.FromHex("A79F92");
K_Ui.Gold=K_P.FromHex("F0B541");
K_Ui.Line=K_P.FromHex("6E5C3C");
K_Game.I=null;
return {K_Actor,K_Boss,K_Enemy,K_Player,K_Rig,K_Art,K_CameraRig,K_Fx,K_Fx_Bit,K_Fx_Sweep,K_InputHub,K_Lang,K_MeshBuilder,K_P,K_OwnedBoon,K_Mod,K_Gear,K_DoorData,K_MetaData,K_RunData,K_Save,K_Sfx,K_Balance,K_BoonDef,K_Offer,K_Boons,K_EnemyDef,K_Bestiary,K_Affixes,K_Loot,K_Loot_Unique,K_StatInfo,K_StatSheet,K_Swing,K_WeaponDef,K_Weapons,K_SpellDef,K_Spells,K_MetaUpgrade,K_MetaShop,K_Game,K_Game_Timer,K_Ui,K_TouchStick,K_TouchButton,K_Ui_Num,K_Ui_Bar,K_Ui_Tag,K_Ui_Slot,K_Omen,K_Shot,K_Ground,K_Coin,K_Hazards,K_Door,K_Prop,K_Urn,K_Room};}
