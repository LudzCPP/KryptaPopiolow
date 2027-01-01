using UnityEngine;

namespace Krypta
{
    public class Enemy : Actor
    {
        protected enum Step { Spawn, Move, Windup, Act, Recover }
        public readonly EnemyDef Def; public readonly Affix Affix; public readonly float Dmg; public bool Summoned; public float ShownHp, BarTime;
        protected Step step = Step.Spawn; protected float t, cd, bolt; protected Vector3 aim; protected float scale; float strafe, trail, stagger; bool fuse; bool struck; MeshRenderer aura; int volley;
        public bool Elite => Affix != Affix.None; public bool Hittable => Alive && step != Step.Spawn;
        protected bool Heavy => Def.boss || Def.brain == Brain.Brute || Elite;

        public Enemy(Game game, Transform host, EnemyDef def, Vector3 pos, Affix affix, float hpMul, float dmgMul) : base(game)
        {
            Def = def; Affix = affix; Pos = pos; scale = def.scale * (affix != Affix.None ? 1.22f : 1f); Radius = def.radius * (affix != Affix.None ? 1.15f : 1);
            MaxHp = Hp = ShownHp = Mathf.Round(def.hp * hpMul * (affix != Affix.None ? 2.9f : 1f)); Dmg = def.damage * dmgMul * (affix != Affix.None ? 1.2f : 1);
            Rig = new Rig(host, def.id, scale); cd = Random.Range(0.4f, 1.3f); strafe = Random.value < 0.5f ? -1 : 1; t = def.boss ? 1.4f : 0.75f; Facing = -CameraRig.Up;
            if (affix != Affix.None) { aura = Art.Part("Aura", Rig.Root, Art.Mesh("krag22", b => b.C(P.White).Arc(0.78f, 1f, 360, 36)), new Vector3(0, 0.06f, 0), false); aura.sharedMaterials = new[] { Art.Fade }; aura.transform.localScale = Vector3.one * 0.95f; Art.Tint(aura, P.A(Affixes.Color[(int)affix], 0.75f)); }
            g.Fx.Ring(pos, 1.2f * scale, def.boss ? P.Danger : P.ShadeHot, 0.5f); g.Fx.Bits(pos, P.Shade, 10, 3, 0.7f, 0.16f, -2);
        }

        // ---------- Stany ----------
        public void AddChill(int n) { if (!Alive || FreezeLock > 0) return; Chill += n; ChillTime = 3f; if (Chill >= 5) Freeze(1.5f); }
        public void Freeze(float time) { if (!Alive) return; if (Def.boss || FreezeLock > 0) { Chill = Mathf.Min(4, Chill + 2); ChillTime = 3f; return; } FreezeTime = Mathf.Max(FreezeTime, time); FreezeLock = time + 3f; Chill = 0; Sfx.Play("ice", 0.4f); Interrupt(); }
        public void Stun(float time) { if (!Alive || Def.boss) return; StunTime = Mathf.Max(StunTime, Elite ? time * 0.5f : time); Interrupt(); }
        public void Ignite(float power) { if (!Alive) return; BurnTime = 3.2f; BurnDps = Mathf.Max(BurnDps, 7f * power * (1 + g.Player.Stats[Stat.StatusPower]) * g.StatusScale); }
        public void Bleed() { if (!Alive) return; BleedTime = 4f; BleedDps = Mathf.Min(BleedDps + 4f * (1 + g.Player.Stats[Stat.StatusPower]) * g.StatusScale, 24f * g.StatusScale); }
        protected virtual void Interrupt() { if (step == Step.Windup || step == Step.Act) { step = Step.Recover; t = 0.3f; Rig.Pose = Pose.None; g.ReleaseToken(this); fuse = false; } }

        public void TakeKnock(Vector3 dir, float power) { if (power <= 0 || Def.boss) return; Knock += dir * power * (Heavy ? 0.3f : 1f); if (!Heavy && power > 2.5f && !fuse) { stagger = 0.28f; if (step == Step.Windup && Def.brain != Brain.Charger) Interrupt(); } }

        void Statuses(float dt)
        {
            FreezeTime -= dt; FreezeLock -= dt; StunTime -= dt; ChillTime -= dt; if (ChillTime <= 0) Chill = 0; Rig.Frozen(Frozen);
            BurnTime -= dt; BleedTime -= dt; statusTick -= dt;
            if (BurnTime > 0 && Random.value < dt * 14) g.Fx.Mote(Pos + Random.insideUnitSphere * Radius + Vector3.up * 0.8f, Vector3.up * 2, P.Fire, 0.4f, 0.1f);
            if (StunTime > 0 && Random.value < dt * 10) g.Fx.Mote(Pos + Vector3.up * 2f * scale + Random.insideUnitSphere * 0.3f, Vector3.zero, P.Gold, 0.3f, 0.07f);
            if (statusTick > 0) return; statusTick = 0.5f;
            if (BurnTime > 0) g.Hurt(this, BurnDps * 0.5f, HitKind.Status, Vector3.zero, 0, P.Fire); else BurnDps = 0;
            if (BleedTime > 0 && Alive) { g.Hurt(this, BleedDps * 0.5f, HitKind.Status, Vector3.zero, 0, P.BloodHot); g.Fx.Bits(Pos + Vector3.up * 0.7f, P.Blood, 2, 1.5f, 0.4f, 0.09f); } else if (BleedTime <= 0) BleedDps = 0;
        }

        public void Tick(float dt)
        {
            ShownHp = Mathf.MoveTowards(ShownHp, Hp, MaxHp * dt * 0.9f); BarTime -= dt;
            if (!Alive) { Rig.Tick(dt, Pos, Facing); return; }
            if (step == Step.Spawn) { t -= dt; float len = Def.boss ? 1.4f : 0.75f; Rig.Rise = -Mathf.Clamp01(t / len); Rig.Speed = 0; if (Random.value < dt * 20) g.Fx.Mote(Pos + Random.insideUnitSphere * 0.6f, Vector3.up * 2, P.Shade, 0.5f, 0.14f); if (t <= 0) { step = Step.Move; Rig.Rise = 0; } Rig.Tick(dt, Pos, Facing); return; }
            Statuses(dt); if (!Alive) return;
            stagger -= dt;
            if (Affix == Affix.Burning && (trail -= dt) <= 0) { trail = 0.7f; g.Hazards.Pool(Pos, 0.65f, 2.4f, Dmg * 0.9f, false, P.Fire); }
            float slow = Slow; Rig.Speed = 0;
            if (slow > 0 && stagger <= 0) { cd -= dt; Think(dt * slow * (Affix == Affix.Swift ? 1.35f : 1f)); }
            if (!Alive) return;
            if (Knock.sqrMagnitude > 0.02f) { Pos = g.Room.Move(Pos, Knock * dt, Girth, false, Def.flying); Knock *= Mathf.Exp(-8 * dt); }
            Rig.Tick(dt * Mathf.Max(slow, 0.02f), Pos, Facing);
        }

        // ---------- Ruch ----------
        protected void Walk(Vector3 dir, float mul, float dt)
        {
            if (dir.sqrMagnitude < 0.001f) return;
            Pos = g.Room.Move(Pos, dir.normalized * (Def.speed * mul * dt), Girth, false, Def.flying); Rig.Speed = Mathf.Clamp01(mul * Def.speed / 4f); TurnTo(dir, 540, dt);
        }
        protected void Chase(float dt, float mul = 1) => Walk(Def.flying ? To(g.Player) : g.Room.PathDir(Pos, g.Player.Pos, Girth), mul, dt);
        void Begin(Pose pose, float windup) { step = Step.Windup; t = 0; bolt = windup; struck = false; Rig.Pose = pose; Rig.PoseT = 0; Rig.PoseHit = 0.55f; aim = To(g.Player).normalized; if (aim == Vector3.zero) aim = Facing; g.Fx.Mote(Pos + Vector3.up * 2.1f * scale, Vector3.zero, P.Danger, 0.25f, 0.24f); }
        void Finish(float recover) { step = Step.Recover; t = recover; cd = Def.cooldown * Random.Range(0.85f, 1.25f); g.ReleaseToken(this); }
        void HitNear(Vector3 at, float r, float mul = 1) { if (Flat(g.Player.Pos - at).magnitude < r + g.Player.Radius) g.HurtPlayer(Dmg * mul, Pos, this); }

        protected virtual void Think(float dt)
        {
            var pl = g.Player; float d = Dist(pl);
            if (!pl.Alive) { Rig.Pose = Pose.None; return; }
            if (step == Step.Recover) { t -= dt; Rig.PoseT = Mathf.Min(1, Rig.PoseT + dt * 1.8f); if (t <= 0) { step = Step.Move; Rig.Pose = Pose.None; } return; }
            if (step == Step.Windup) { t += dt; Rig.PoseT = 0.55f * Mathf.Clamp01(t / bolt); if (t < bolt * 0.6f) TurnTo(aim, 720, dt); if (t >= bolt) { step = Step.Act; t = 0; } return; }
            if (step == Step.Act) { t += dt; Rig.PoseT = Mathf.Min(1, 0.55f + t * 1.6f); Act(dt, d); return; }
            Approach(dt, d);
        }

        void Approach(float dt, float d)
        {
            var pl = g.Player;
            switch (Def.brain)
            {
                case Brain.Archer: case Brain.Caster: case Brain.Shaman:
                    bool sight = g.Room.Sight(Pos, pl.Pos);
                    if (cd <= 0 && (sight && d < Def.range + 1 || Def.brain == Brain.Shaman) && g.TakeToken(this)) { RangedStart(); return; }
                    if (d > Def.range || !sight) Chase(dt); else if (d < 3.8f) { var away = -To(pl); if (g.Room.OnFloor(Pos + away.normalized)) Walk(away, 0.9f, dt); else Walk(new Vector3(away.z, 0, -away.x) * strafe, 0.9f, dt); TurnTo(To(pl), 900, dt); }
                    else { var side = new Vector3(To(pl).z, 0, -To(pl).x) * strafe; if (!g.Room.OnFloor(Pos + side.normalized * 0.8f)) strafe = -strafe; Walk(side, 0.45f, dt); TurnTo(To(pl), 900, dt); }
                    break;
                case Brain.Bomber:
                    Chase(dt, 1); if (d < Def.range + 0.5f) { fuse = true; Begin(Pose.None, Def.windup); g.Hazards.Circle(Pos, 2.3f, Def.windup, this, null).follow = Rig.Root; Sfx.Play("fuse", 0.6f); }
                    break;
                case Brain.Leaper:
                    if (cd <= 0 && d < Def.range && d > 1f && g.Room.Sight(Pos, pl.Pos) && g.TakeToken(this)) { Begin(Pose.Leap, Def.windup); g.Hazards.Line(Pos, aim, 1f, Def.range + 0.6f, Def.windup, this, null); } else if (d < 1.4f) Walk(new Vector3(To(pl).z, 0, -To(pl).x) * strafe - To(pl) * 0.5f, 0.7f, dt); else Chase(dt);
                    break;
                case Brain.Charger:
                    if (cd <= 0 && d < Def.range && d > 2f && g.Room.Sight(Pos, pl.Pos) && g.TakeToken(this)) { Begin(Pose.None, Def.windup); g.Hazards.Line(Pos, aim, 1.3f, 7.5f, Def.windup, this, null); Sfx.Play("growl", 0.5f); } else if (d > 4 || !g.Room.Sight(Pos, pl.Pos)) Chase(dt); else Walk(new Vector3(To(pl).z, 0, -To(pl).x) * strafe - To(pl) * 0.4f, 0.8f, dt);
                    break;
                case Brain.Brute:
                    if (cd <= 0 && d < Def.range && g.TakeToken(this)) { Begin(Pose.Overhead, Def.windup); var at = Pos + aim * 1.7f; float r = 2.1f * (Elite ? 1.2f : 1); g.Hazards.Circle(at, r, Def.windup, this, () => { g.Fx.Ring(at, r, P.Danger); g.Fx.Bits(at, P.Bone, 16, 5); g.Cam.Shake(0.55f); Sfx.Play("slam", 0.8f); HitNear(at, r); }); }
                    else if (d > Def.range * 0.7f) Chase(dt); else TurnTo(To(pl), 400, dt);
                    break;
                default:
                    if (cd <= 0 && d < Def.range * 0.92f && g.TakeToken(this)) { Begin(Pose.Swing, Def.windup); Rig.Mirror = Random.value < 0.4f; }
                    else if (d > Def.range * 0.75f) Chase(dt, cd > 0 && d < 3 ? 0.5f : 1);
                    else { TurnTo(To(pl), 500, dt); }
                    break;
            }
        }

        void RangedStart()
        {
            Begin(Def.brain == Brain.Archer ? Pose.Shoot : Pose.Cast, Def.windup); volley = 0;
            if (Def.brain == Brain.Archer) g.Hazards.Line(Pos + aim * 0.5f, aim, 0.22f, 9f, Def.windup, this, null);
        }

        void Act(float dt, float d)
        {
            var pl = g.Player;
            switch (Def.brain)
            {
                case Brain.Archer: g.Hazards.Shoot(Pos + aim * 0.5f, aim, 11.5f, Dmg, false, P.FireHot, this, 0.2f); if (Elite) for (int i = -1; i <= 1; i += 2) g.Hazards.Shoot(Pos + aim * 0.5f, Quaternion.Euler(0, 16 * i, 0) * aim, 11, Dmg, false, P.FireHot, this, 0.2f); Sfx.Play("arrow", 0.5f); Finish(0.5f); break;
                case Brain.Caster:
                    if (t < volley * 0.22f) return; var o = g.Hazards.Shoot(Pos + Facing * 0.5f, To(pl), 6.2f, Dmg, false, P.ShadeHot, this, 0.3f, 4.5f); o.homing = 0.9f; Sfx.Play("cast", 0.35f); if (++volley >= (Elite ? 5 : 3)) Finish(0.7f); break;
                case Brain.Shaman:
                    var hurtOne = g.MostHurt(this);
                    if (g.CountSummons() < 4 && (hurtOne == null || Random.value < 0.5f)) { for (int i = 0; i < 2; i++) g.Summon(Bestiary.All[0], g.Room.NearestFloor(Pos + Quaternion.Euler(0, i * 180 + 90, 0) * Facing * 1.6f)); Sfx.Play("summon", 0.7f); }
                    else if (hurtOne != null) { hurtOne.Hp = Mathf.Min(hurtOne.MaxHp, hurtOne.Hp + hurtOne.MaxHp * 0.3f); hurtOne.BarTime = 3; g.Fx.Line(Pos + Vector3.up, hurtOne.Pos + Vector3.up, P.Heal, 0.2f, 0.4f); g.Fx.Bits(hurtOne.Pos + Vector3.up, P.Heal, 14, 2, 0.6f, 0.12f, -3); Sfx.Play("heal", 0.5f); }
                    else g.Hazards.Shoot(Pos + Facing * 0.5f, To(pl), 7, Dmg, false, P.Heal, this, 0.28f);
                    Finish(0.6f); break;
                case Brain.Bomber: Explode(); break;
                case Brain.Leaper:
                    Pos = g.Room.Move(Pos, aim * (13.5f * dt), Girth, true); if (!struck && d < Radius + pl.Radius + 0.35f) { struck = true; g.HurtPlayer(Dmg, Pos, this); }
                    if (t > 0.32f) { if (g.Room.IsPit(Pos)) Pos = g.Room.NearestFloor(Pos); Finish(0.55f); } break;
                case Brain.Charger:
                    Rig.Speed = 1.6f; var before = Pos; Pos = g.Room.Move(Pos, aim * (14f * dt), Girth, false); if ((trail -= dt) <= 0) { trail = 0.11f; g.Hazards.Pool(Pos, 0.6f, 2.2f, Dmg * 0.7f, false, P.Lava); }
                    if (!struck && d < Radius + pl.Radius + 0.35f) { struck = true; g.HurtPlayer(Dmg, Pos, this); }
                    if (t > 0.55f || (Pos - before).magnitude < 3f * dt) Finish(0.7f); break;
                case Brain.Brute: Finish(0.7f); break;
                default:
                    if (t < 0.05f) return; g.Fx.Slash(Pos, Facing, Def.range * 1.05f, 110, Def.brain == Brain.Ghost ? P.Ice : P.Danger, Rig.Mirror, 0.6f); Sfx.Play("swing", 0.35f, 0.8f);
                    if (d < Def.range + pl.Radius && Vector3.Angle(Facing, To(pl)) < 62) g.HurtPlayer(Dmg, Pos, this); Finish(0.45f); break;
            }
        }

        void Explode()
        {
            var at = Pos; g.Fx.Ring(at, 2.4f, P.Fire); g.Fx.Bits(at + Vector3.up * 0.5f, P.Fire, 26, 7); g.Cam.Shake(0.5f); Sfx.Play("explode", 0.8f); HitNear(at, 2.2f); g.Kill(this, false); g.Blast(at, 2.2f, 45, HitKind.Proc, 7);
        }

        public virtual void OnDeath()
        {
            Alive = false; g.ReleaseToken(this); Rig.Frozen(false); Rig.Death = 0; if (aura != null) aura.gameObject.SetActive(false);
            if (Affix == Affix.Volatile) { var at = Pos; g.Hazards.Circle(at, 2.8f, 0.85f, null, () => { g.Fx.Ring(at, 2.9f, P.Danger); g.Fx.Bits(at, P.Fire, 24, 7); Sfx.Play("explode"); g.Cam.Shake(0.6f); HitNear(at, 2.7f); }); }
        }
        public virtual void Destroy() => Rig.Destroy();
    }
}
