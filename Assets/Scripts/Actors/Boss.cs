using UnityEngine;

namespace Krypta
{
    /// <summary>Trzej bossowie. Każdy ma cztery ataki i drugą fazę od połowy zdrowia.</summary>
    public sealed class Boss : Enemy
    {
        public bool Enraged; float busy, dashT, spin; Vector3 dashDir; int last = -1, token; bool dashHit, dashFire;
        public Boss(Game game, Transform host, EnemyDef def, Vector3 pos, float hp, float dmg) : base(game, host, def, pos, Affix.None, hp, dmg) { cd = 0.8f; }
        protected override void Interrupt() { }

        // Akcja zaplanowana na później wykona się tylko, gdy boss żyje i jest w tej samej fazie.
        void Later(float s, System.Action a) { int k = token; g.After(s, () => { if (Alive && k == token) a(); }); }
        void Play(Pose p, float windup) { Rig.Pose = p; Rig.PoseT = 0; poseLen = windup / 0.55f; Rig.PoseHit = 0.55f; }
        float poseLen = 1;

        protected override void Think(float dt)
        {
            if (Rig.Pose != Pose.None && Rig.Pose != Pose.Spin) { Rig.PoseT += dt / poseLen; if (Rig.PoseT >= 1) Rig.Pose = Pose.None; }
            else if (Rig.Pose == Pose.Spin) Rig.PoseT += dt * 0.5f;
            if (!g.Player.Alive) return;
            if (!Enraged && Hp < MaxHp * 0.5f) { Rage(); return; }
            if (dashT > 0)
            {
                dashT -= dt; Rig.Speed = 1.4f; Pos = g.Room.Move(Pos, dashDir * (17f * dt), Girth, false); g.Fx.Mote(Pos + Vector3.up + Random.insideUnitSphere * 0.5f, -dashDir * 2, Def.brain == Brain.BossLord ? P.Fire : P.Ice, 0.3f, 0.2f);
                if (dashFire && Random.value < dt * 9) g.Hazards.Pool(Pos, 0.8f, 3f, Dmg * 0.6f, false, P.Fire);
                if (!dashHit && Dist(g.Player) < Radius + 0.7f) { dashHit = true; g.HurtPlayer(Dmg, Pos, this); }
                return;
            }
            if (busy > 0) { busy -= dt; if (Rig.Pose != Pose.Spin) TurnTo(To(g.Player), 240, dt); return; }
            if (Rig.Pose == Pose.Spin) Rig.Pose = Pose.None;
            float d = Dist(g.Player);
            if (cd > 0) { if (Def.brain == Brain.BossMother) { if (d < 4.5f) Walk(-To(g.Player), 0.9f, dt); else if (d > 7.5f) Chase(dt); TurnTo(To(g.Player), 600, dt); } else if (d > 2.4f) Chase(dt, Enraged ? 1.25f : 1f); else TurnTo(To(g.Player), 400, dt); return; }
            int pick; int tries = 0; do pick = Random.Range(0, Enraged ? 5 : 4); while (pick == last && ++tries < 8); last = pick;
            if (Def.brain == Brain.BossKing) King(pick, d); else if (Def.brain == Brain.BossMother) Mother(pick); else Lord(pick, d);
            cd = Def.cooldown * (Enraged ? 0.7f : 1f);
        }

        void Rage()
        {
            Enraged = true; token++; busy = 1.5f; dashT = 0; cd = 0.3f; Play(Pose.Cast, 0.7f); g.Fx.Ring(Pos, 7, P.Danger, 0.7f, 0.25f); g.Fx.Bits(Pos + Vector3.up, P.Danger, 40, 8, 0.8f, 0.2f); g.Cam.Shake(1f); Sfx.Play("roar"); g.Vibrate(80); g.Ui.Toast(Lang.F("{0} wpada w szał!", Lang.T(Def.name)), P.Colors[P.Danger]);
            if (Dist(g.Player) < 5) g.Player.Knock = To(g.Player).normalized * 14;
        }

        void Slam(Vector3 at, float r, float delay, bool shots)
        {
            g.Hazards.Circle(at, r, delay, this, () => { g.Fx.Ring(at, r, P.Danger); g.Fx.Bits(at, P.Bone, 18, 6); g.Cam.Shake(0.6f); Sfx.Play("slam", 0.9f); if (Flat(g.Player.Pos - at).magnitude < r + 0.2f) g.HurtPlayer(Dmg, at, this); if (shots) Burst(at, Enraged ? 14 : 9, 6.5f, 0, Def.brain == Brain.BossLord ? P.Fire : P.IceHot); });
        }
        void Burst(Vector3 at, int n, float speed, float offset, int color, int gap = 0) { for (int i = gap; i < n; i++) g.Hazards.Shoot(at, Quaternion.Euler(0, offset + i * 360f / n, 0) * Vector3.forward, speed, Dmg * 0.75f, false, color, this, 0.26f, 3.5f); }
        void DashAt(float windup, bool fire)
        {
            var dir = To(g.Player).normalized; if (dir == Vector3.zero) dir = Facing; Facing = dir; Play(Pose.Thrust, windup); float len = 7.5f; g.Hazards.Line(Pos, dir, 1.9f, len, windup, this, null);
            Later(windup, () => { dashDir = dir; dashT = len / 17f; dashHit = false; dashFire = fire; Sfx.Play("dash", 0.9f, 0.7f); });
        }

        void King(int a, float d)
        {
            switch (a)
            {
                case 0: Play(Pose.Overhead, 0.7f); Slam(Pos + To(g.Player).normalized * Mathf.Min(d, 2.2f), 2.6f, 0.7f, true); busy = 1.2f; break;
                case 1: { int n = Enraged ? 3 : 2; for (int i = 0; i < n; i++) { if (i == 0) DashAt(0.6f, false); else Later(i * 1.05f, () => DashAt(0.5f, false)); } busy = n * 1.05f; break; }
                case 2: Play(Pose.Cast, 0.5f); for (int i = 0; i < (Enraged ? 11 : 7); i++) Later(0.3f + i * 0.2f, () => { var off = Random.insideUnitCircle * 1.8f; var at = g.Player.Pos + new Vector3(off.x, 0, off.y); g.Hazards.Circle(at, 1.25f, 0.75f, this, () => { g.Fx.Bits(at, P.Bone, 12, 5, 0.5f, 0.17f); g.Fx.Ring(at, 1.3f, P.Bone, 0.25f); Sfx.Play("slam", 0.4f, 1.4f); if (Flat(g.Player.Pos - at).magnitude < 1.35f) g.HurtPlayer(Dmg * 0.8f, at, this); }); }); busy = 1.8f; break;
                case 3: if (g.CountSummons() >= 3) { King(0, d); return; } Play(Pose.Cast, 0.6f); Later(0.6f, () => { Sfx.Play("summon"); for (int i = 0; i < 3; i++) g.Summon(Bestiary.All[i == 2 ? 1 : 0], g.Room.RandomFloor(g.Player.Pos, 3)); }); busy = 1.1f; break;
                default: Rig.Pose = Pose.Spin; Rig.PoseT = 0; for (int i = 0; i < 4; i++) { int k = i; Later(0.5f + i * 0.4f, () => { Burst(Pos, 12, 6, k * 15, P.IceHot); Sfx.Play("swing_heavy", 0.7f); }); } busy = 2.2f; break;
            }
        }

        void Mother(int a)
        {
            switch (a)
            {
                case 0: { Play(Pose.Cast, 0.5f); int n = Enraged ? 34 : 24; spin = Random.Range(0, 360); for (int i = 0; i < n; i++) { int k = i; Later(0.5f + i * 0.075f, () => { for (int j = 0; j < (Enraged ? 3 : 2); j++) g.Hazards.Shoot(Pos, Quaternion.Euler(0, spin + k * 17 + j * (Enraged ? 120 : 180), 0) * Vector3.forward, 5.6f, Dmg * 0.7f, false, P.BloodHot, this, 0.26f, 4f); if (k % 4 == 0) Sfx.Play("cast", 0.3f, 1.2f); }); } busy = 0.7f + n * 0.075f; break; }
                case 1: Play(Pose.Cast, 0.5f); for (int i = 0; i < (Enraged ? 7 : 5); i++) Later(0.2f + i * 0.3f, () => { var at = g.Player.Pos; g.Hazards.Circle(at, 1.5f, 0.8f, this, () => { if (Flat(g.Player.Pos - at).magnitude < 1.6f) g.HurtPlayer(Dmg * 0.7f, at, this); g.Hazards.Pool(at, 1.5f, 5f, Dmg * 0.55f, false, P.Blood); g.Fx.Bits(at, P.Blood, 14, 5); Sfx.Play("splat", 0.7f); }); }); busy = 2f; break;
                case 2: { Play(Pose.Cast, 0.8f); float gap = Quaternion.LookRotation(To(g.Player)).eulerAngles.y + Random.Range(-60, 60); for (int w = 0; w < (Enraged ? 3 : 2); w++) { float off = gap + w * 70; Later(0.7f + w * 0.65f, () => { Burst(Pos, 26, 5.4f, off, P.BloodHot, 5); Sfx.Play("explode", 0.5f); }); } busy = Enraged ? 2.4f : 1.8f; break; }
                case 3: if (g.CountSummons() >= 4) { Mother(1); return; } Play(Pose.Cast, 0.6f); Later(0.6f, () => { Sfx.Play("summon"); for (int i = 0; i < 3; i++) g.Summon(Bestiary.Get("ghoul"), g.Room.RandomFloor(g.Player.Pos, 3)); }); busy = 1; break;
                default: { for (int i = 0; i < 3; i++) Later(i * 0.75f, () => { g.Fx.Bits(Pos + Vector3.up, P.Blood, 20, 5); Pos = g.Room.RandomFloor(g.Player.Pos, 4); g.Fx.Bits(Pos + Vector3.up, P.Blood, 20, 5); Sfx.Play("shade", 0.7f); Play(Pose.Thrust, 0.3f); var dir = To(g.Player); Later(0.35f, () => { for (int j = -2; j <= 2; j++) g.Hazards.Shoot(Pos, Quaternion.Euler(0, j * 14, 0) * dir, 8.5f, Dmg * 0.75f, false, P.BloodHot, this, 0.26f, 3f); }); }); busy = 2.6f; break; }
            }
        }

        void Lord(int a, float d)
        {
            switch (a)
            {
                case 0: for (int i = 0; i < 3; i++) { int k = i; Later(i * 0.55f, () => { Play(Pose.Overhead, 0.5f); Slam(Pos + To(g.Player).normalized * Mathf.Min(Dist(g.Player), 2.6f), 2.2f + k * 0.35f, 0.5f, k == 2); }); } busy = 2.1f; break;
                case 1: { Play(Pose.Cast, 0.6f); float baseA = Random.Range(0, 90); for (int w = 0; w < (Enraged ? 3 : 2); w++) { float off = baseA + w * 30; Later(w * 0.75f, () => { for (int i = 0; i < 4; i++) { var dir = Quaternion.Euler(0, off + i * 90, 0) * Vector3.forward; var from = Pos; g.Hazards.Line(from, dir, 1.4f, 11, 0.8f, this, () => { for (int s = 1; s < 11; s += 2) g.Fx.Bits(from + dir * s, P.Fire, 5, 4, 0.4f, 0.16f, 2, 2); var q = g.Player.Pos - from; float z = Vector3.Dot(q, dir), x = Mathf.Abs(Vector3.Dot(q, new Vector3(dir.z, 0, -dir.x))); if (z > 0 && z < 11 && x < 0.95f) g.HurtPlayer(Dmg, from, this); }); } Later(0.8f, () => { Sfx.Play("explode", 0.7f); g.Cam.Shake(0.5f); }); }); } busy = Enraged ? 2.6f : 1.9f; break; }
                case 2: Play(Pose.Cast, 0.5f); for (int i = 0; i < (Enraged ? 10 : 7); i++) Later(0.2f + i * 0.24f, () => { var v = CameraRig.Right * InputHub.Move.x + CameraRig.Up * InputHub.Move.y; var at = g.Player.Pos + v * 1.6f; g.Hazards.Circle(at, 1.6f, 0.85f, this, () => { g.Fx.Ring(at, 1.7f, P.Fire); g.Fx.Bits(at, P.Fire, 16, 6); g.Cam.Shake(0.35f); Sfx.Play("explode", 0.5f, 1.2f); if (Flat(g.Player.Pos - at).magnitude < 1.7f) g.HurtPlayer(Dmg * 0.85f, at, this); if (Enraged) g.Hazards.Pool(at, 1.1f, 3, Dmg * 0.5f, false, P.Fire); }); }); busy = 2.4f; break;
                case 3: { int n = Enraged ? 4 : 2; for (int i = 0; i < n; i++) { if (i == 0) DashAt(0.55f, true); else Later(i * 0.98f, () => DashAt(0.45f, true)); } busy = n * 0.98f; break; }
                default: Rig.Pose = Pose.Spin; Rig.PoseT = 0; spin = Random.Range(0, 360); for (int i = 0; i < 26; i++) { int k = i; Later(0.6f + i * 0.09f, () => { for (int j = 0; j < 3; j++) g.Hazards.Shoot(Pos, Quaternion.Euler(0, spin - k * 13 + j * 120, 0) * Vector3.forward, 6, Dmg * 0.65f, false, P.Fire, this, 0.26f, 4); if (k % 5 == 0) Sfx.Play("swing_heavy", 0.5f); }); } if (g.CountSummons() < 2) g.Summon(Bestiary.Get("hound"), g.Room.RandomFloor(g.Player.Pos, 4)); busy = 3.1f; break;
            }
        }
        public override void OnDeath() { token++; base.OnDeath(); }
    }
}
