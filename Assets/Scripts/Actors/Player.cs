using System.Collections.Generic;
using UnityEngine;

namespace Krypta
{
    public sealed class Player : Actor
    {
        public readonly StatSheet Stats = new StatSheet(); public readonly WeaponDef Weapon; public SpellDef Spell;
        public float Shield, Rage, UltLeft, SkillReady, SpellReady, DashReady; public int Dashes = 1, Combo; public float ComboLeft;
        float dashT, safe, attackT, attackLen, comboReset, buffer, skillT, skillTick, shroud, bladesT, bladeDmg, orbitAngle, danceT, regen, stepT; int swing, danceLeft; bool struck, wasPit; Vector3 dashDir, dashFrom; bool sureCrit;
        readonly List<Transform> blades = new List<Transform>(); readonly Dictionary<Actor, float> bladeHits = new Dictionary<Actor, float>(); readonly HashSet<Actor> dashHits = new HashSet<Actor>();
        readonly RunData run;

        public Player(Game game, Transform host, RunData run) : base(game)
        {
            this.run = run; Weapon = Weapons.All[Mathf.Clamp(run.weapon, 0, Weapons.All.Length - 1)]; Spell = Spells.All[Mathf.Clamp(run.spell, 0, Spells.All.Length - 1)];
            Rig = new Rig(host, "hero_" + Weapon.id, 1f); Radius = 0.36f; Facing = CameraRig.Up;
            Refresh(); Hp = run.hp > 0 ? Mathf.Min(run.hp, MaxHp) : MaxHp; Rage = run.rage; Dashes = MaxDashes;
        }

        public int MaxDashes => Mathf.RoundToInt(Stats[Stat.DashCount]);
        public bool Dashing => dashT > 0; public bool Untouchable => dashT > 0 || safe > 0 || shroud > 0 || danceLeft > 0; public bool Attacking => attackT > 0;
        public float SkillCd => Weapon.skillCooldown * (1 - Stats[Stat.SkillCooldown]); public float SpellCd => Spell.cooldown * (1 - Stats[Stat.SkillCooldown]); public float DashCd => Balance.DashCooldown * (1 - Stats[Stat.DashCooldown]);

        public void Refresh()
        {
            float old = MaxHp; Stats.Recalculate(run, Save.Meta); MaxHp = Mathf.Round(Balance.PlayerHp + Stats[Stat.Hp]);
            if (old > 0 && MaxHp > old) Hp += MaxHp - old; Hp = Mathf.Min(Hp, MaxHp); Dashes = Mathf.Min(Dashes, MaxDashes);
            Spell = Spells.All[Mathf.Clamp(run.spell, 0, Spells.All.Length - 1)];
        }

        public void Enter(Vector3 p) { Pos = p; Knock = Vector3.zero; attackT = dashT = skillT = 0; danceLeft = 0; safe = 0.8f; Rig.Pose = Pose.None; Shield = Stats[Perk.Barrier]; Dashes = MaxDashes; Combo = 0; Facing = CameraRig.Up; bladeHits.Clear(); }

        /// <summary>Mnożnik obrażeń gracza bez premii zależnych od celu.</summary>
        public float Power(HitKind kind)
        {
            float m = 1 + Stats[Stat.Damage]; if (UltLeft > 0) m += 0.4f;
            if (Hp < MaxHp * 0.5f) m += Stats[Perk.LowHpPower];
            if (Stats[Perk.GoldPower] > 0) m += Mathf.Min(0.4f, run.gold * Stats[Perk.GoldPower]);
            if (kind == HitKind.Skill || kind == HitKind.Spell) m += Stats[Stat.SkillDamage];
            return m;
        }
        public bool RollCrit() { if (sureCrit) { sureCrit = false; return true; } return Random.value < Stats[Stat.Crit] + Stats[Perk.ComboCrit] * Mathf.Min(Combo, 25); }

        public void OnHit(float dealt, HitKind kind)
        {
            Combo++; ComboLeft = 2.6f;
            if (UltLeft <= 0) { float before = Rage; Rage = Mathf.Min(100, Rage + (kind == HitKind.Basic ? 1.7f : 1.1f) * (1 + Stats[Stat.RageGain]) * (Weapon.id == "axe" ? 2f : Weapon.id == "daggers" ? 0.7f : 1.2f)); if (before < 100 && Rage >= 100) { Sfx.Play("ready", 0.7f); g.Ui.Toast("Gniew gotowy!", P.Colors[P.Fire]); } }
            float leech = Stats[Stat.Leech] + (UltLeft > 0 ? 0.03f : 0); if (leech > 0) Heal(Mathf.Min(dealt * leech, 4f), true);
        }

        public void Heal(float v, bool quiet = false)
        {
            if (!Alive || v <= 0) return; v *= 1 + Stats[Stat.HealPower]; float real = Mathf.Min(v, MaxHp - Hp); Hp += real;
            if (quiet || real < 0.5f) return; g.Ui.Number(Pos + Vector3.up * 2f, "+" + Mathf.RoundToInt(real), P.Colors[P.Heal], 1.1f); g.Fx.Bits(Pos + Vector3.up, P.Heal, 10, 2f, 0.6f, 0.1f, -2f); Sfx.Play("heal", 0.7f);
        }

        Vector3 WorldMove() { var m = InputHub.Move; return CameraRig.Right * m.x + CameraRig.Up * m.y; }

        public void Tick(float dt)
        {
            if (!Alive) { Rig.Tick(dt, Pos, Facing); return; }
            safe -= dt; shroud -= dt; comboReset -= dt; buffer -= dt; SkillReady -= dt; SpellReady -= dt; UltLeft -= dt; ComboLeft -= dt; if (ComboLeft <= 0) Combo = 0;
            if (Dashes < MaxDashes) { DashReady += dt; if (DashReady >= DashCd) { DashReady = 0; Dashes++; } } else DashReady = 0;
            if (InputHub.Attack) buffer = 0.16f;
            var move = WorldMove(); float speed = Balance.PlayerSpeed * (1 + Stats[Stat.Speed]) * (UltLeft > 0 ? 1.12f : 1);

            if (InputHub.TakePotion()) Drink();
            if (InputHub.TakeUlt() && Rage >= 100 && UltLeft <= 0) Ult();
            if (dashT <= 0 && danceLeft <= 0 && Dashes > 0 && InputHub.TakeDash()) StartDash(move.sqrMagnitude > 0.02f ? move.normalized : Facing);
            if (dashT <= 0 && danceLeft <= 0 && skillT <= 0)
            {
                if (SkillReady <= 0 && InputHub.TakeSkill()) UseSkill();
                else if (SpellReady <= 0 && Spell.kind != SpellKind.None && InputHub.TakeSpell()) UseSpell();
            }

            float animSpeed = 0;
            if (danceLeft > 0) Dance(dt);
            else if (dashT > 0)
            {
                dashT -= dt; Pos = g.Room.Move(Pos, dashDir * (Balance.DashSpeed * dt), Radius, true); animSpeed = 1; g.Fx.Mote(Pos + new Vector3(0, Random.Range(0.3f, 1.3f), 0), -dashDir, P.Cape, 0.25f, 0.14f);
                foreach (var e in g.Enemies) if (e.Hittable && Dist(e) < e.Radius + 1f && dashHits.Add(e)) DashTouch(e);
                if (dashT <= 0) EndDash();
            }
            else
            {
                float control = skillT > 0 ? 0.85f : attackT > 0 ? (Weapon.ranged ? 0.55f : 0.3f) : 1f;
                Pos = g.Room.Move(Pos, move * (speed * control * dt), Radius, false); animSpeed = move.magnitude * control;
                if (attackT > 0) TickAttack(dt);
                else if (skillT > 0) TickWhirl(dt);
                else { if (move.sqrMagnitude > 0.02f) TurnTo(move, 900, dt); if (buffer > 0) StartAttack(move); }
                if (animSpeed > 0.4f && (stepT -= dt * animSpeed) <= 0) { stepT = 0.31f; Sfx.Play("step", 0.16f, 1f, 0.2f); }
            }
            if (Knock.sqrMagnitude > 0.01f) { Pos = g.Room.Move(Pos, Knock * dt, Radius, false); Knock *= Mathf.Exp(-9 * dt); }
            Blades(dt);
            Rig.Speed = animSpeed; if (attackT <= 0 && skillT <= 0 && dashT <= 0 && danceLeft <= 0) Rig.Pose = Pose.None;
            if (shroud > 0 && Random.value < dt * 40) g.Fx.Mote(Pos + Random.insideUnitSphere * 0.6f + Vector3.up, Vector3.up, P.Shade, 0.5f, 0.16f);
            if (UltLeft > 0 && Random.value < dt * 40) g.Fx.Mote(Pos + Random.insideUnitSphere * 0.4f + Vector3.up * 0.5f, Vector3.up * 2.2f, Random.value < 0.5f ? P.Fire : P.FireHot, 0.5f, 0.12f);
            Rig.Tick(dt, Pos, Facing);
        }

        // ---------- Atak ----------
        void StartAttack(Vector3 move)
        {
            if (comboReset <= 0 || swing >= Weapon.combo.Length) swing = 0;
            var s = Weapon.combo[swing]; attackLen = s.time / (1 + Stats[Stat.Haste] + (UltLeft > 0 ? 0.3f : 0)); attackT = attackLen; struck = false; buffer = 0;
            var aim = g.AimTarget(Pos, move, Weapon.ranged ? 11f : s.range + 2.4f, Facing);
            if (aim != null) Facing = To(aim).normalized; else if (move.sqrMagnitude > 0.02f) Facing = move.normalized;
            // Doskok do celu, żeby walka na ekranie dotykowym była płynna.
            if (!Weapon.ranged && aim != null) { float gap = Dist(aim) - aim.Radius - s.range * 0.6f; if (gap > 0) Knock = Facing * Mathf.Min(gap * 9f, 17f); }
            else if (!Weapon.ranged) Knock = Facing * 3f;
            Rig.Pose = Weapon.ranged ? Pose.Cast : s.thrust ? Pose.Thrust : Weapon.id == "axe" && s.mirror ? Pose.Spin : Pose.Swing; Rig.Mirror = s.mirror; Rig.PoseHit = s.hit / s.time; Rig.PoseT = 0;
            if (Rig.Pose == Pose.Spin) Rig.Pose = Pose.Overhead;
            Sfx.Play(Weapon.ranged ? "cast" : Weapon.id == "axe" ? "swing_heavy" : "swing", 0.5f, Weapon.id == "daggers" ? 1.3f : 1f);
        }

        void TickAttack(float dt)
        {
            attackT -= dt; var s = Weapon.combo[swing]; float t = 1 - attackT / attackLen; Rig.PoseT = Mathf.Clamp01(t);
            if (!struck && t >= s.hit / s.time)
            {
                struck = true; bool last = swing == Weapon.combo.Length - 1;
                if (Weapon.ranged)
                {
                    int n = last ? 3 : 1; for (int i = 0; i < n; i++) { var d = Quaternion.Euler(0, (i - (n - 1) / 2f) * 13f, 0) * Facing; var shot = g.Hazards.Shoot(Pos + Facing * 0.5f, d, 15f, s.damage, true, P.ShadeHot, this, 0.26f, 0.85f); shot.homing = 2.2f; shot.knock = s.knock; }
                }
                else
                {
                    int color = UltLeft > 0 ? P.Fire : Weapon.id == "daggers" ? P.ShadeHot : Weapon.id == "axe" ? P.FireHot : P.White;
                    g.Fx.Slash(Pos, Facing, s.range, s.arc, color, s.mirror, last ? 1.25f : 0.9f);
                    g.Strike(Pos, Facing, s.range, s.arc, s.damage, s.knock, HitKind.Basic); g.BreakUrns(Pos + Facing * s.range * 0.5f, s.range * 0.6f + 0.3f);
                }
                if (last && Stats[Perk.FinisherWave] > 0) { var w = g.Hazards.Shoot(Pos + Facing, Facing, 13f, s.damage * Stats[Perk.FinisherWave], true, P.Steel, this, 0.5f, 0.6f, HitKind.Proc); w.pierce = true; }
            }
            if (attackT <= 0) { swing++; comboReset = 0.55f; }
        }

        // ---------- Zryw ----------
        void StartDash(Vector3 dir)
        {
            Dashes--; dashT = Balance.DashTime; dashDir = dir; dashFrom = Pos; attackT = 0; skillT = 0; Facing = dir; Knock = Vector3.zero; dashHits.Clear(); Rig.Pose = Pose.Thrust; Rig.PoseT = 0.6f; Rig.PoseHit = 0.3f;
            Sfx.Play("dash", 0.6f); g.Fx.Bits(Pos + Vector3.up * 0.4f, P.Cape, 8, 2.5f, 0.3f, 0.1f);
        }
        void DashTouch(Enemy e)
        {
            if (Stats[Perk.DashFrost] > 0) { g.Hurt(e, Stats[Perk.DashFrost], HitKind.Dash, Facing, 1); e.AddChill(2); g.Fx.Bits(e.Pos + Vector3.up, P.Ice, 6, 3); }
        }
        void EndDash()
        {
            safe = Mathf.Max(safe, 0.1f);
            if (g.Room.IsPit(Pos)) { Pos = g.Room.NearestFloor(Pos); }
            Pos = g.Room.Move(Pos, Vector3.zero, Radius, false);
            if (Stats[Perk.DashFire] > 0) for (int i = 0; i < 3; i++) g.Hazards.Pool(Vector3.Lerp(dashFrom, Pos, i / 2f), 0.85f, 2.2f, Stats[Perk.DashFire], true, P.Fire);
            if (Stats[Perk.DashShock] > 0) { int n = 0; foreach (var e in g.Enemies) { if (n >= 3) break; if (e.Hittable && Dist(e) < 4.5f) { n++; g.Fx.Lightning(Pos + Vector3.up, e.Pos + Vector3.up, P.BoltHot); g.Hurt(e, Stats[Perk.DashShock], HitKind.Dash, To(e).normalized, 1); } } if (n > 0) Sfx.Play("zap", 0.5f); }
            if (Stats[Perk.DashShade] > 0) { var at = dashFrom; float d = Stats[Perk.DashShade]; g.Hazards.Circle(at, 2.1f, 0.6f, this, () => { g.Fx.Ring(at, 2.2f, P.ShadeHot); g.Fx.Bits(at + Vector3.up * 0.5f, P.ShadeHot, 14, 4); g.Blast(at, 2.1f, d, HitKind.Dash, 4); Sfx.Play("shade", 0.6f); }, P.Shade, true); }
        }

        // ---------- Umiejętności ----------
        void UseSkill()
        {
            SkillReady = SkillCd; attackT = 0;
            switch (Weapon.skill)
            {
                case WeaponSkill.Whirl: skillT = 1.1f; skillTick = 0; Rig.Pose = Pose.Spin; Rig.PoseT = 0; Sfx.Play("swing_heavy", 0.8f); break;
                case WeaponSkill.Quake:
                    safe = 0.45f; Rig.Pose = Pose.Overhead; Rig.PoseT = 0.5f; var p = Pos + Facing * 1f; g.Fx.Ring(p, 4f, P.FireHot, 0.4f); g.Fx.Bits(p, P.Bone, 26, 7f, 0.7f, 0.16f); g.Cam.Shake(0.75f); Sfx.Play("slam"); g.Vibrate(35);
                    foreach (var e in g.Blast(p, 3.9f, 55, HitKind.Skill, 9)) e.Stun(1.4f); g.BreakUrns(p, 4f); break;
                case WeaponSkill.ShadowDance: danceLeft = 6; danceT = 0; Sfx.Play("shade"); if (g.Nearest(Pos, 8) == null) { danceLeft = 0; SkillReady = 0.5f; } break;
                case WeaponSkill.Meteor:
                    var t = g.Densest(Pos, 10); var at = t != null ? t.Pos : Pos + Facing * 4; Rig.Pose = Pose.Cast; Rig.PoseT = 0.5f; Sfx.Play("cast");
                    g.Hazards.Circle(at, 2.7f, 0.6f, this, () => { g.Fx.Ring(at, 3f, P.Fire); g.Fx.Bits(at, P.Fire, 30, 8, 0.7f, 0.2f); g.Cam.Shake(0.7f); g.Cam.Flash(at, P.Fire, 30); Sfx.Play("explode"); g.Vibrate(30); foreach (var e in g.Blast(at, 2.7f, 75, HitKind.Skill, 7)) e.Ignite(1); g.Hazards.Pool(at, 1.7f, 3f, 12, true, P.Fire); }, P.Fire, true);
                    for (int i = 0; i < 10; i++) g.Fx.Mote(at + new Vector3(i * 0.35f, i * 1.1f + 0.4f, 0), new Vector3(-1, -3, 0), P.Fire, 0.6f, 0.3f); break;
            }
        }
        void TickWhirl(float dt)
        {
            skillT -= dt; Rig.PoseT = 1.1f - skillT; skillTick -= dt; if (skillTick > 0) return; skillTick = 0.18f;
            g.Fx.Slash(Pos, Quaternion.Euler(0, Random.Range(0, 360), 0) * Vector3.forward, 2.7f, 240, P.FireHot, false, 0.8f); g.Strike(Pos, Facing, 2.7f, 360, 15, 2.5f, HitKind.Skill); g.BreakUrns(Pos, 2.6f); Sfx.Play("swing", 0.45f);
        }
        void Dance(float dt)
        {
            danceT -= dt; if (danceT > 0) return; danceT = 0.1f; danceLeft--;
            var e = g.RandomNear(Pos, 8); if (e == null) { danceLeft = 0; return; }
            var from = Pos; var d = Flat(Random.insideUnitSphere).normalized; if (d == Vector3.zero) d = Vector3.forward;
            var spot = e.Pos + d * (e.Radius + 0.7f); Pos = g.Room.OnFloor(spot) ? spot : g.Room.NearestFloor(e.Pos); Facing = To(e).normalized; if (Facing == Vector3.zero) Facing = d;
            g.Fx.Line(from + Vector3.up * 0.8f, Pos + Vector3.up * 0.8f, P.ShadeHot, 0.3f, 0.2f); g.Fx.Slash(Pos, Facing, 1.9f, 120, P.ShadeHot, danceLeft % 2 == 0);
            Rig.Pose = Pose.Swing; Rig.PoseT = 0.6f; Rig.PoseHit = 0.4f; g.Hurt(e, 22, HitKind.Skill, Facing, 1); Sfx.Play("swing", 0.6f, 1.3f); if (danceLeft == 0) safe = 0.35f;
        }

        void UseSpell()
        {
            SpellReady = SpellCd; Rig.Pose = Pose.Cast; Rig.PoseT = 0.5f; Rig.PoseHit = 0.4f; attackT = 0; Rig.Kick();
            var t = g.AimTarget(Pos, WorldMove(), 10, Facing); if (t != null) Facing = To(t).normalized;
            Cast(1f); if (Stats[Perk.SpellEcho] > 0) g.After(0.45f, () => { if (Alive) Cast(Stats[Perk.SpellEcho]); });
        }
        void Cast(float k)
        {
            float dmg = Spell.damage * k; var p = Pos; var f = Facing;
            switch (Spell.kind)
            {
                case SpellKind.FireNova: g.Fx.Ring(p, 3.8f, P.Fire, 0.4f, 0.3f); g.Fx.Bits(p + Vector3.up * 0.5f, P.Fire, 30, 8, 0.6f, 0.18f, 3); g.Cam.Flash(p, P.Fire, 26); g.Cam.Shake(0.5f); Sfx.Play("explode", 0.8f); foreach (var e in g.Blast(p, 3.7f, dmg, HitKind.Spell, 7)) e.Ignite(1.3f); break;
                case SpellKind.IceSpikes: Sfx.Play("ice"); for (int i = 0; i < 6; i++) { var at = p + f * (1.2f + i * 1.05f); float r = 0.9f + i * 0.13f; g.After(i * 0.045f, () => { g.Fx.Bits(at, P.Ice, 7, 4, 0.5f, 0.17f, 6, 2f); g.Fx.Ring(at, r, P.IceHot, 0.25f); foreach (var e in g.Blast(at, r, dmg * 0.55f, HitKind.Spell, 1)) e.Freeze(1.6f); }); } break;
                case SpellKind.ChainBolt:
                    Sfx.Play("zap"); var hit = new List<Actor>(); var from = p + Vector3.up; Enemy cur = g.AimTarget(p, f, 9, f);
                    for (int i = 0; i < 6 && cur != null; i++) { hit.Add(cur); g.Fx.Lightning(from, cur.Pos + Vector3.up, P.BoltHot); g.Fx.Bits(cur.Pos + Vector3.up, P.BoltHot, 6, 4); from = cur.Pos + Vector3.up; var last = cur; g.Hurt(cur, dmg, HitKind.Spell, f, 2); cur = g.Nearest(last.Pos, 5.5f, hit); }
                    g.Cam.Flash(p, P.Bolt, 16); break;
                case SpellKind.BloodBlades: bladesT = 7f * (k < 1 ? 0 : 1) + (k < 1 ? bladesT + 7 * k : 0); bladeDmg = Spell.damage; Sfx.Play("shade", 0.8f, 1.2f); break;
                case SpellKind.Shroud: shroud = Mathf.Max(shroud, 2.5f * k) + (k < 1 ? 0.8f : 0); sureCrit = true; g.Fx.Ring(p, 2.4f, P.Shade); Sfx.Play("shade"); break;
                case SpellKind.BoneLance: Sfx.Play("cast", 1, 0.8f); var s = g.Hazards.Shoot(p + f * 0.6f, f, 21, dmg, true, P.Bone, this, 0.5f, 0.75f, HitKind.Spell); s.pierce = true; s.knock = 8; g.Cam.Shake(0.3f); break;
            }
        }

        void Blades(float dt)
        {
            bladesT -= dt; bool blood = bladesT > 0; int want = (blood ? 3 : 0) + (Stats[Perk.Orbit] > 0 ? 2 : 0);
            while (blades.Count < want) blades.Add(Art.Part("Ostrze", Rig.Root.parent, Art.Mesh("ostrzeorbit", b => b.Glow(true).C(P.BloodHot).At(0, 0, 0, 90).Prism(0, 0.22f, 0, 4, 0.12f, 0, 0.55f).Prism(0, -0.14f, 0, 4, 0, 0.12f, 0.2f)), Vector3.zero, false).transform);
            orbitAngle += dt * 200; float r = 2f;
            for (int i = 0; i < blades.Count; i++)
            {
                bool on = i < want; if (blades[i].gameObject.activeSelf != on) blades[i].gameObject.SetActive(on); if (!on) continue;
                var q = Quaternion.Euler(0, orbitAngle + 360f * i / want, 0); var p = Pos + q * Vector3.forward * r; blades[i].position = p + Vector3.up * 0.8f; blades[i].rotation = q * Quaternion.Euler(0, 90, 0);
                float dmg = blood && i < 3 ? bladeDmg : Stats[Perk.Orbit];
                for (int k = g.Enemies.Count - 1; k >= 0; k--) { var e = g.Enemies[k]; if (!e.Hittable || Flat(e.Pos - p).magnitude > e.Radius + 0.45f) continue; if (bladeHits.TryGetValue(e, out var next) && next > g.Clock) continue; bladeHits[e] = g.Clock + 0.45f; g.Hurt(e, dmg, blood && i < 3 ? HitKind.Spell : HitKind.Proc, To(e).normalized, 1); }
            }
        }

        void Ult()
        {
            Rage = 0; UltLeft = Balance.UltTime; safe = 0.6f; g.Fx.Ring(Pos, 5f, P.Fire, 0.5f, 0.3f); g.Fx.Bits(Pos + Vector3.up, P.FireHot, 40, 9, 0.8f, 0.2f); g.Cam.Shake(0.9f); g.Cam.Flash(Pos, P.Fire, 40); g.HitStop(0.12f); Sfx.Play("ult"); g.Vibrate(60);
            foreach (var e in g.Blast(Pos, 4.6f, 50, HitKind.Skill, 11)) e.Stun(0.9f); if (Stats[Perk.UltHeal] > 0) Heal(MaxHp * Stats[Perk.UltHeal]); g.Ui.Toast("GNIEW POPIOŁÓW", P.Colors[P.Fire]);
        }

        void Drink()
        {
            if (run.potions <= 0) { g.Ui.Toast("Brak mikstur", P.Colors[P.Bone]); return; }
            if (Hp >= MaxHp - 0.5f && Stats[Perk.PotionRage] <= 0) { g.Ui.Toast("Masz pełne zdrowie", P.Colors[P.Heal]); return; }
            run.potions--; Heal(MaxHp * 0.4f); if (Stats[Perk.PotionRage] > 0 && UltLeft <= 0) Rage = 100; Sfx.Play("potion");
        }

        /// <summary>Zwraca true, jeśli cios naprawdę doszedł.</summary>
        public bool TakeHit(float dmg, Vector3 from, bool soft)
        {
            if (!Alive || Untouchable) return false;
            if (!soft && Random.value < Stats[Stat.Dodge]) { g.Ui.Number(Pos + Vector3.up * 2, "Unik", P.Colors[P.ShadeHot], 1); return false; }
            dmg *= 1 - Stats[Stat.Armor]; if (UltLeft > 0) dmg *= 0.75f;
            if (Shield > 0) { float a = Mathf.Min(Shield, dmg); Shield -= a; dmg -= a; g.Fx.Bits(Pos + Vector3.up, P.IceHot, 6, 3); if (dmg <= 0.01f) { Sfx.Play("ice", 0.5f, 1.3f); if (!soft) safe = 0.35f; return true; } }
            Hp -= dmg; run.damageTaken += Mathf.RoundToInt(dmg);
            if (!soft) { safe = 0.5f; Knock = Flat(Pos - from).normalized * 5; Rig.Flash(Knock.normalized); Combo = 0; }
            if (Hp <= 0) { Hp = 0; if (run.revives > 0) { run.revives--; Hp = MaxHp * 0.5f; safe = 2f; g.Fx.Ring(Pos, 5, P.Soul, 0.6f, 0.3f); g.Blast(Pos, 5, 30, HitKind.Proc, 14); g.Ui.Toast("DRUGIE ŻYCIE", P.Colors[P.Soul]); Sfx.Play("ult"); } else { Alive = false; Rig.Death = 0; foreach (var b in blades) b.gameObject.SetActive(false); } }
            return true;
        }

        public void Destroy() { Rig.Destroy(); foreach (var b in blades) Object.Destroy(b.gameObject); blades.Clear(); }
    }
}
