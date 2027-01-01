using System;
using System.Collections.Generic;
using UnityEngine;
using Random = UnityEngine.Random;

namespace Krypta
{
    public enum State { Title, Playing, Choice, Paused, Ended }

    /// <summary>Serce gry: pętla, przebieg wyprawy, walka. Uruchamia się sama w dowolnej scenie.</summary>
    public sealed class Game : MonoBehaviour
    {
        public static Game I { get; private set; }
        public State State { get; private set; } = State.Title;
        public Player Player; public Room Room; public Fx Fx; public Hazards Hazards; public CameraRig Cam; public Ui Ui;
        public readonly List<Enemy> Enemies = new List<Enemy>(); readonly List<Enemy> incoming = new List<Enemy>();
        public float Clock; public bool Cleared; public RunData Run => Save.Run;
        public float StatusScale => 1 + 0.07f * Run.Depth;

        sealed class Timer { public float t; public Action act; }
        readonly List<Timer> timers = new List<Timer>(); readonly List<Enemy> tokens = new List<Enemy>();
        Transform world; System.Random rng; float stop, floodT, endT, transitionT; int wave, waves; float waveGap; Action transition; Prop near; float spikeTick; bool won;

        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.AfterSceneLoad)]
        static void Boot() { var go = new GameObject("Krypta Popiołów"); DontDestroyOnLoad(go); go.AddComponent<Game>(); }

        void Awake()
        {
            I = this; Save.Load(); InputHub.Clear(); Art.Init(); Sfx.Init(transform);
            Application.targetFrameRate = 60; Screen.sleepTimeout = SleepTimeout.NeverSleep;
            world = new GameObject("Świat").transform; world.SetParent(transform, false);
            Cam = new CameraRig(transform); Fx = new Fx(transform); Hazards = new Hazards(this, transform); Ui = new Ui(this, transform);
            ApplyQuality(); ShowTitle();
        }

        public static void ApplyQuality()
        {
            int q = Save.Meta.quality; var rp = UnityEngine.Rendering.GraphicsSettings.currentRenderPipeline as UnityEngine.Rendering.Universal.UniversalRenderPipelineAsset;
            if (rp != null) rp.renderScale = q == 0 ? 0.7f : q == 1 ? 0.85f : 1f;
            if (I != null && I.Cam != null) I.Cam.Sun.shadows = q == 0 ? LightShadows.None : LightShadows.Soft;
        }

        // ---------- Pętla ----------
        void Update()
        {
            float real = Mathf.Min(Time.unscaledDeltaTime, 0.05f); InputHub.Tick(real);
            if (InputHub.BackPressed()) Back();
            Step(real); Ui.Tick(real); Sfx.Tick(real, State == State.Paused);
        }

        void Step(float real)
        {
            if (transition != null) { transitionT -= real; if (transitionT <= 0) { var t = transition; transition = null; t(); } }
            bool title = State == State.Title; float dt = State == State.Playing || State == State.Ended ? real : 0;
            if (stop > 0) { stop -= real; dt *= 0.04f; }
            if (State == State.Ended) dt *= 0.45f;
            if (title) { Room?.Tick(real, Fx); if (Player != null) { Player.Rig.Speed = 0; Player.Rig.Tick(real, Player.Pos, Player.Facing); } Fx.Tick(real, Cam.Cam); if (Player != null) Cam.Tick(real, Player.Pos, Room, true); return; }
            if (Player == null || Room == null) return;
            if (dt > 0) Simulate(dt);
            Fx.Tick(dt, Cam.Cam); Cam.Tick(real, Player.Pos + Player.Facing * 0.8f, Room, false);
            if (State == State.Ended && endT > 0) { endT -= real; if (endT <= 0) Ui.ShowEnd(won); }
        }

        void Simulate(float dt)
        {
            Clock += dt; if (State == State.Playing) Run.time += dt;
            for (int i = timers.Count - 1; i >= 0; i--) { if (i >= timers.Count) continue; var t = timers[i]; t.t -= dt; if (t.t <= 0) { timers.RemoveAt(i); t.act(); } }
            floodT -= dt; if (floodT <= 0) { floodT = 0.2f; Room.Flood(Player.Pos); }
            Player.Tick(dt);
            for (int i = 0; i < Enemies.Count; i++) Enemies[i].Tick(dt);
            Separate(dt); Hazards.Tick(dt); Room.Tick(dt, Fx); Spikes(dt);
            if (incoming.Count > 0) { Enemies.AddRange(incoming); incoming.Clear(); }
            for (int i = Enemies.Count - 1; i >= 0; i--) { var e = Enemies[i]; if (!e.Alive && e.Rig.Death > (e.Def.boss ? 3f : 1.3f)) { e.Destroy(); Enemies.RemoveAt(i); } }
            if (!Player.Alive && State == State.Playing) { State = State.Ended; won = false; endT = 1.9f; Sfx.Play("death"); Sfx.Music(null); Vibrate(200); Save.Meta.bestDepth = Mathf.Max(Save.Meta.bestDepth, Run.Depth); Save.EndRun(); return; }
            if (State == State.Playing) { Waves(dt); Interact(); Doors(); }
        }

        // Wrogowie rozpychają się nawzajem i nie wchodzą w gracza.
        void Separate(float dt)
        {
            for (int i = 0; i < Enemies.Count; i++)
            {
                var a = Enemies[i]; if (!a.Hittable) continue;
                for (int j = i + 1; j < Enemies.Count; j++) { var b = Enemies[j]; if (!b.Hittable) continue; var d = Actor.Flat(b.Pos - a.Pos); float m = d.magnitude, r = a.Radius + b.Radius + 0.08f; if (m >= r) continue; var push = (m < 0.01f ? new Vector3(0.01f + i, 0, j).normalized : d / m) * ((r - m) * Mathf.Min(1, dt * 14)); float k = a.Def.boss ? 0 : b.Def.boss ? 1 : 0.5f; a.Pos = Room.Move(a.Pos, -push * k, a.Girth, false, a.Def.flying); b.Pos = Room.Move(b.Pos, push * (1 - k), b.Girth, false, b.Def.flying); }
                if (Player.Dashing || !Player.Alive) continue; var p = Actor.Flat(Player.Pos - a.Pos); float q = p.magnitude, rr = a.Radius + Player.Radius; if (q < rr && q > 0.01f) { if (a.Def.boss || a.Def.brain == Brain.Brute) Player.Pos = Room.Move(Player.Pos, p / q * (rr - q), Player.Radius, false); else a.Pos = Room.Move(a.Pos, -p / q * (rr - q), a.Girth, false, a.Def.flying); }
            }
        }

        void Spikes(float dt)
        {
            if (!Room.SpikesUp) { spikeTick = 0; return; } spikeTick -= dt; if (spikeTick > 0) return; spikeTick = 0.5f;
            if (OnSpikes(Player.Pos)) HurtPlayer(9 + Run.Depth * 0.5f, Player.Pos - Player.Facing, null);
            for (int i = 0; i < Enemies.Count; i++) { var e = Enemies[i]; if (e.Hittable && !e.Def.flying && !e.Def.boss && OnSpikes(e.Pos)) Hurt(e, 16 * StatusScale, HitKind.Status, Vector3.zero, 0, P.Steel); }
        }
        bool OnSpikes(Vector3 p) { Room.ToCell(p, out int x, out int y); return Room.Grid[x, y] == Cell.Spikes; }

        public void After(float t, Action a) => timers.Add(new Timer { t = t, act = a });
        public void HitStop(float t) => stop = Mathf.Max(stop, t);

        public void Vibrate(int ms)
        {
            if (!Save.Meta.vibration) return;
#if UNITY_ANDROID && !UNITY_EDITOR
            try { using (var p = new AndroidJavaClass("com.unity3d.player.UnityPlayer")) using (var a = p.GetStatic<AndroidJavaObject>("currentActivity")) using (var v = a.Call<AndroidJavaObject>("getSystemService", "vibrator")) v.Call("vibrate", (long)ms); }
            catch (Exception) { Handheld.Vibrate(); }
#elif UNITY_IOS && !UNITY_EDITOR
            if (ms >= 60) Handheld.Vibrate();
#endif
        }

        // ---------- Walka ----------
        public bool TakeToken(Enemy e) { if (e.Def.boss || tokens.Contains(e)) return true; if (tokens.Count >= 2 + Run.Depth / 6) return false; tokens.Add(e); return true; }
        public void ReleaseToken(Enemy e) => tokens.Remove(e);
        public int CountSummons() { int n = incoming.Count; foreach (var e in Enemies) if (e.Alive && e.Summoned) n++; return n; }
        public Enemy MostHurt(Enemy not) { Enemy best = null; float b = 0.75f; foreach (var e in Enemies) if (e != not && e.Hittable && !e.Def.boss && e.Hp / e.MaxHp < b) { b = e.Hp / e.MaxHp; best = e; } return best; }

        public Enemy Nearest(Vector3 p, float max, List<Actor> skip = null) { Enemy best = null; float bd = max; foreach (var e in Enemies) { if (!e.Hittable || skip != null && skip.Contains(e)) continue; float d = Actor.Flat(e.Pos - p).magnitude - e.Radius; if (d < bd) { bd = d; best = e; } } return best; }
        public Enemy RandomNear(Vector3 p, float max) { Enemy best = null; int n = 0; foreach (var e in Enemies) if (e.Hittable && Actor.Flat(e.Pos - p).magnitude < max && Random.Range(0, ++n) == 0) best = e; return best; }
        public Enemy Densest(Vector3 p, float max) { Enemy best = null; int bn = 0; foreach (var e in Enemies) { if (!e.Hittable || Actor.Flat(e.Pos - p).magnitude > max) continue; int n = 0; foreach (var o in Enemies) if (o.Hittable && Actor.Flat(o.Pos - e.Pos).magnitude < 2.7f) n++; if (n > bn) { bn = n; best = e; } } return best; }
        /// <summary>Wybiera cel, uwzględniając odległość i kierunek wychylenia joysticka.</summary>
        public Enemy AimTarget(Vector3 p, Vector3 move, float max, Vector3 facing)
        {
            Enemy best = null; float bs = 1e9f; bool steer = move.sqrMagnitude > 0.05f; var dir = steer ? move.normalized : facing;
            foreach (var e in Enemies) { if (!e.Hittable) continue; var d = Actor.Flat(e.Pos - p); float m = d.magnitude - e.Radius; if (m > max || !Room.Sight(p, e.Pos) && !e.Def.flying) continue; float s = m + (1 - Vector3.Dot(dir, d.normalized)) * (steer ? 3.2f : 1.1f); if (s < bs) { bs = s; best = e; } }
            return best;
        }

        public void Strike(Vector3 p, Vector3 dir, float range, float arc, float dmg, float knock, HitKind kind)
        {
            int n = 0; foreach (var e in Enemies) { if (!e.Hittable) continue; var d = Actor.Flat(e.Pos - p); if (d.magnitude - e.Radius > range || arc < 360 && d.magnitude > e.Radius + 0.5f && Vector3.Angle(dir, d) > arc / 2 + 12) continue; Hurt(e, dmg, kind, d.sqrMagnitude > 0.01f ? d.normalized : dir, knock); n++; }
            if (n > 0) { HitStop(knock > 6 ? 0.07f : 0.03f); Cam.Shake(knock > 6 ? 0.4f : 0.2f); if (knock > 6) Vibrate(12); }
        }
        public List<Enemy> Blast(Vector3 p, float r, float dmg, HitKind kind, float knock)
        {
            var hit = new List<Enemy>(); foreach (var e in Enemies) if (e.Hittable && Actor.Flat(e.Pos - p).magnitude < r + e.Radius) hit.Add(e);
            foreach (var e in hit) if (e.Alive) Hurt(e, dmg, kind, Actor.Flat(e.Pos - p).normalized, knock); BreakUrns(p, r); return hit;
        }

        /// <summary>Jedyne miejsce, w którym wrogowie tracą zdrowie. Tu działają krytyki, dary i stany.</summary>
        public void Hurt(Enemy e, float dmg, HitKind kind, Vector3 dir, float knock, int color = P.White)
        {
            if (!e.Hittable) return; var s = Player.Stats; bool direct = kind == HitKind.Basic || kind == HitKind.Skill || kind == HitKind.Spell, crit = false;
            if (kind == HitKind.Dash || kind == HitKind.Proc) dmg *= StatusScale; if (kind != HitKind.Status) dmg *= Player.Power(kind) * Random.Range(0.92f, 1.08f);
            if (direct) { crit = Player.RollCrit(); if (crit) dmg *= 1.5f + s[Stat.CritDamage]; if (e.Hp > e.MaxHp * 0.8f) dmg *= 1 + s[Perk.Ambush]; }
            if (e.Frozen) dmg *= 1.15f + s[Perk.Shatter]; if (e.Affix == Affix.Armored) dmg *= 0.65f;
            float dealt = Mathf.Min(dmg, e.Hp); e.Hp -= dmg; e.BarTime = 3f;
            if (direct && !e.Def.boss && !e.Elite && e.Hp > 0 && s[Perk.Execute] > 0 && e.Hp < e.MaxHp * s[Perk.Execute]) { e.Hp = 0; Ui.Number(e.Pos + Vector3.up * 2.4f, "Wyrok", P.Colors[P.ShadeHot], 1.2f); }
            if (kind != HitKind.Status || dmg >= 3) Ui.Number(e.Pos + Vector3.up * (1.7f * e.Def.scale) + Random.insideUnitSphere * 0.3f, Mathf.Max(1, Mathf.RoundToInt(dmg)).ToString() + (crit ? "!" : ""), crit ? P.Colors[P.Gold] : kind == HitKind.Status ? P.Colors[color == P.White ? P.Fire : color] : Color.white, crit ? 1.55f : kind == HitKind.Status ? 0.75f : 1f);
            if (kind != HitKind.Status)
            {
                e.Rig.Flash(dir); e.TakeKnock(dir, knock); Fx.Bits(e.Pos + Vector3.up * 0.9f * e.Def.scale, e.Def.blood, crit ? 12 : 6, crit ? 6 : 4, 0.4f, 0.12f); Sfx.Play(crit ? "crit" : "hit", crit ? 0.8f : 0.55f, e.Def.boss ? 0.85f : 1f);
                if (crit) { HitStop(0.05f); Cam.Shake(0.35f); }
                if (direct) Player.OnHit(dealt, kind);
            }
            if (e.Hp <= 0) { Kill(e, true); return; }
            if (!direct) return; float f = kind == HitKind.Basic ? (Player.Weapon.id == "daggers" ? 0.7f : Player.Weapon.id == "axe" ? 1.5f : 1f) : 0.6f;
            if (Random.value < s[Stat.Burn] * f) e.Ignite(1); if (Random.value < s[Stat.Chill] * f) e.AddChill(2); if (Random.value < s[Stat.Bleed] * f || crit && s[Perk.CritBleed] > 0) e.Bleed(); if (Random.value < s[Stat.Shock] * f) Shock(e);
        }

        void Shock(Enemy e)
        {
            int jumps = 2 + Mathf.RoundToInt(Player.Stats[Perk.ChainMore]); float dmg = 10 * (1 + Player.Stats[Stat.StatusPower]) * StatusScale; var done = new List<Actor>(); var cur = e; var from = e.Pos + Vector3.up * 3;
            for (int i = 0; i <= jumps && cur != null; i++) { done.Add(cur); Fx.Lightning(from, cur.Pos + Vector3.up, P.BoltHot); from = cur.Pos + Vector3.up; var at = cur.Pos; Hurt(cur, dmg, HitKind.Status, Vector3.zero, 0, P.BoltHot); cur = Nearest(at, 4.5f, done); } Sfx.Play("zap", 0.4f);
        }

        public void Kill(Enemy e, bool byPlayer)
        {
            if (!e.Alive) return; bool burning = e.BurnTime > 0; e.Hp = 0; e.OnDeath(); Run.kills++; Save.Meta.kills++; var s = Player.Stats;
            Fx.Bits(e.Pos + Vector3.up * 0.8f, e.Def.blood, e.Def.boss ? 60 : 16, e.Def.boss ? 9 : 5, 0.7f, 0.16f); Fx.Bits(e.Pos + Vector3.up * 0.5f, P.Shade, 8, 2, 0.8f, 0.18f, -2); Sfx.Play("kill", 0.6f, e.Elite ? 0.8f : 1f);
            if (!e.Summoned) { int gold = Mathf.RoundToInt((2 + e.Def.cost * 2) * (e.Elite ? 5 : 1) * (1 + s[Stat.GoldFind])); Hazards.Drop(e.Pos, 0, gold, Mathf.Clamp(gold / 3, 1, 7)); }
            if (Random.value < (e.Elite ? 0.5f : 0.035f)) Hazards.Drop(e.Pos, 1, 12);
            if (e.Elite) { Souls(3 + Run.act, e.Pos); DropGear(e.Pos, 1); }
            if (byPlayer) { if (s[Perk.KillHeal] > 0) Player.Heal(s[Perk.KillHeal], true); }
            if (s[Perk.KillExplode] > 0) { var at = e.Pos; float d = s[Perk.KillExplode]; After(0.12f, () => { Fx.Ring(at, 2.2f, P.Fire); Fx.Bits(at + Vector3.up * 0.4f, P.Fire, 12, 5); Sfx.Play("explode", 0.4f, 1.3f); Blast(at, 2f, d, HitKind.Proc, 4); }); }
            if (burning && s[Perk.BurnSpread] > 0) foreach (var o in Enemies) if (o.Hittable && Actor.Flat(o.Pos - e.Pos).magnitude < 3.5f && Random.value < s[Perk.BurnSpread]) o.Ignite(1);
            if (e.Def.boss) BossDown(e);
        }

        public void HurtPlayer(float dmg, Vector3 from, Actor source, bool soft = false)
        {
            if (State != State.Playing || !Player.TakeHit(dmg, from, soft)) return;
            Ui.Number(Player.Pos + Vector3.up * 2, "-" + Mathf.Max(1, Mathf.RoundToInt(dmg * (1 - Player.Stats[Stat.Armor]))), P.Colors[P.Danger], soft ? 0.8f : 1.25f);
            if (!soft) { Sfx.Play("hurt", 0.8f); Cam.Shake(0.6f); Cam.Hurt(); HitStop(0.06f); Vibrate(40); Fx.Bits(Player.Pos + Vector3.up, P.Blood, 14, 5); }
            if (source is Enemy e && e.Hittable)
            {
                if (e.Affix == Affix.Vampiric) { e.Hp = Mathf.Min(e.MaxHp, e.Hp + e.MaxHp * 0.08f); Fx.Line(Player.Pos + Vector3.up, e.Pos + Vector3.up, P.BloodHot, 0.2f, 0.3f); }
                if (!soft && Player.Stats[Stat.Thorns] > 0) Hurt(e, Player.Stats[Stat.Thorns], HitKind.Proc, Vector3.zero, 0);
            }
            if (!soft && Player.Alive && Player.Stats[Perk.Revenge] > 0) { Fx.Ring(Player.Pos, 3, P.Steel); Blast(Player.Pos, 2.8f, Player.Stats[Perk.Revenge], HitKind.Proc, 10); }
        }

        public void BreakUrns(Vector3 p, float r)
        {
            for (int i = Room.Urns.Count - 1; i >= 0; i--) { var u = Room.Urns[i]; if (Actor.Flat(u.pos - p).magnitude > r + 0.3f) continue; Room.Urns.RemoveAt(i); Destroy(u.view.gameObject); Fx.Bits(u.pos + Vector3.up * 0.3f, P.Rust, 12, 4, 0.5f, 0.13f); Sfx.Play("break", 0.5f); if (Random.value < 0.13f) Hazards.Drop(u.pos, 1, 8); else if (Random.value < 0.75f) Hazards.Drop(u.pos, 0, Random.Range(2, 6), 2); }
        }

        public void Collect(Coin c)
        {
            if (c.kind == 0) { Run.gold += c.amount; Sfx.Play("coin", 0.35f, 1, 0.15f); }
            else if (c.kind == 1) Player.Heal(c.amount); else { Save.Meta.souls += c.amount; Run.soulsEarned += c.amount; Sfx.Play("soul", 0.5f); }
        }
        void Souls(int n, Vector3 p) => Hazards.Drop(p, 2, Mathf.RoundToInt(n * (1 + Balance.CurseSouls * Run.curse)), Mathf.Min(n, 6));
        public void Summon(EnemyDef d, Vector3 p) { var e = new Enemy(this, world, d, p, Affix.None, Balance.EnemyHp(Run.Depth, Run.curse) * 0.6f, Balance.EnemyDamage(Run.Depth, Run.curse)); e.Summoned = true; incoming.Add(e); }

        // ---------- Wyprawa ----------
        public void ShowTitle()
        {
            ClearRoom(); State = State.Title; rng = new System.Random(7); Room = new Room(world, rng, 0, RoomKind.Rest); var demo = new RunData { weapon = Save.Meta.weapon };
            Player?.Destroy(); Player = new Player(this, world, demo); Player.Pos = Vector3.zero; Player.Facing = Quaternion.Euler(0, 200, 0) * Vector3.forward; Cam.SetMood(0); Cam.Snap(Player.Pos); Cam.Zoom(1); Sfx.Music("music_menu"); Ui.ShowTitle();
        }
        public void PreviewWeapon() { if (State == State.Title) { var p = Player.Pos; var f = Player.Facing; Player.Destroy(); Player = new Player(this, world, new RunData { weapon = Save.Meta.weapon }) { Pos = p, Facing = f }; } }

        public void NewRun()
        {
            var m = Save.Meta; m.runs++; if (!m.weapons[m.weapon]) m.weapon = 0;
            Save.Run = new RunData { active = true, seed = Environment.TickCount & 0x7fffffff, weapon = m.weapon, curse = Mathf.Min(m.curse, m.maxCurse), potions = 2 + m.upgrades[MetaShop.Potion], rerolls = 1 + m.upgrades[MetaShop.Reroll], gold = 40 * m.upgrades[MetaShop.Purse], revives = m.upgrades[MetaShop.Revive], room = new DoorData { kind = (int)RoomKind.Combat, reward = (int)Reward.Boon, school = (int)School.Count } };
            Save.WriteMeta(); Fade(StartRun);
        }
        public void ContinueRun() => Fade(StartRun);
        void StartRun() { Player?.Destroy(); Player = new Player(this, world, Run); EnterRoom(); }
        public void Fade(Action a) { if (transition != null) return; transition = a; transitionT = 0.32f; Ui.Fade(); }

        void ClearRoom()
        {
            foreach (var e in Enemies) e.Destroy(); foreach (var e in incoming) e.Destroy(); Enemies.Clear(); incoming.Clear(); timers.Clear(); tokens.Clear();
            Hazards.Clear(false); Fx.Clear(); Room?.Destroy(); Room = null; near = null;
        }

        void EnterRoom()
        {
            Run.hp = Player.Hp; Run.rage = Player.Rage; Save.WriteRun(); Save.WriteMeta(); ClearRoom(); InputHub.Clear();
            var kind = (RoomKind)Run.room.kind; rng = new System.Random(Run.seed + Run.Depth * 7919); Room = new Room(world, rng, Run.act, kind);
            State = State.Playing; Cleared = false; Player.Enter(kind == RoomKind.Boss ? new Vector3(-Room.W / 2f + 5, 0, -Room.H / 2f + 5) : Room.Entry); Room.Flood(Player.Pos); Cam.SetMood(Run.act); Cam.Snap(Player.Pos); Cam.Zoom(kind == RoomKind.Boss ? 1.14f : 1f); wave = 0; waveGap = 0.9f; Ui.ShowHud();
            waves = kind == RoomKind.Combat ? Balance.Waves(Run.Depth) : kind == RoomKind.Elite ? 2 : kind == RoomKind.Boss ? 1 : 0;
            Room.AddDoors(RollDoors()); Sfx.Music(kind == RoomKind.Boss ? "music_boss" : waves > 0 ? "music_fight" : "music_calm");
            if (Run.step == 0) Ui.Banner(Balance.ActName[Run.act], "Akt " + new[] { "I", "II", "III" }[Run.act]); else if (kind == RoomKind.Boss) Ui.Banner(Bestiary.Bosses[Run.act].name, "Strażnik aktu");
            if (waves == 0) { FillCalmRoom(kind); Cleared = true; Room.OpenDoors(); }
            if (!Save.Meta.tutorialDone && Run.Depth == 0) Ui.Tutorial();
        }

        void Waves(float dt)
        {
            if (Cleared) return; int alive = incoming.Count; foreach (var e in Enemies) if (e.Alive) alive++;
            if (wave < waves) { if (alive <= (wave == 0 ? 0 : 1)) { waveGap -= dt; if (waveGap <= 0) { SpawnWave(); wave++; waveGap = 0.7f; } } }
            else if (alive == 0) { waveGap -= dt; if (waveGap <= 0) ClearedRoom(); }
        }
        public string Goal() { int n = 0; foreach (var e in Enemies) if (e.Alive) n++; return Cleared ? (Room.Doors.Count > 0 ? "Wybierz drzwi" : "") : (RoomKind)Run.room.kind == RoomKind.Boss ? "" : Lang.F("Fala {0}/{1}  Wrogowie: {2}", Mathf.Max(1, wave).ToString(), waves.ToString(), n.ToString()); }

        void SpawnWave()
        {
            float hp = Balance.EnemyHp(Run.Depth, Run.curse), dm = Balance.EnemyDamage(Run.Depth, Run.curse); var kind = (RoomKind)Run.room.kind;
            if (kind == RoomKind.Boss) { Enemies.Add(new Boss(this, world, Bestiary.Bosses[Run.act], new Vector3(1.5f, 0, 1.5f), hp, dm)); Sfx.Play("roar"); Cam.Shake(0.7f); return; }
            int budget = Balance.WaveBudget(Run.Depth); if (kind == RoomKind.Elite) budget = Mathf.RoundToInt(budget * 0.7f);
            var pool = new List<EnemyDef>(); foreach (var d in Bestiary.All) if (d.minDepth <= Run.Depth) pool.Add(d);
            if (kind == RoomKind.Elite && wave == waves - 1)
            {
                var strong = pool.FindAll(d => d.brain != Brain.Bomber); int n = Run.Depth >= 12 ? 2 : 1;
                for (int i = 0; i < n; i++) Enemies.Add(new Enemy(this, world, strong[rng.Next(strong.Count)], Room.RandomFloor(Player.Pos, 5), (Affix)rng.Next(1, (int)Affix.Count), hp, dm)); budget /= 2;
            }
            int count = 0; while (budget > 0 && count < 9) { var fit = pool.FindAll(d => d.cost <= budget); if (fit.Count == 0) break; var d = fit[rng.Next(fit.Count)]; if (d.cost < 2 && Run.Depth > 9 && rng.Next(3) == 0) continue; budget -= d.cost; count++; Enemies.Add(new Enemy(this, world, d, Room.RandomFloor(Player.Pos, 4.5f), Affix.None, hp, dm)); }
            Sfx.Play("summon", 0.5f);
        }

        void ClearedRoom()
        {
            Cleared = true; Hazards.ClearHostile(); Sfx.Play("clear"); var kind = (RoomKind)Run.room.kind; if (Player.Stats[Stat.RoomHeal] > 0) Player.Heal(Player.Stats[Stat.RoomHeal]);
            if (kind != RoomKind.Boss) { Souls(1 + Run.act, Room.NearestFloor(Vector3.zero)); SpawnReward((Reward)Run.room.reward, Run.room.school, kind == RoomKind.Elite); Sfx.Music("music_calm"); if (Run.Depth == 0) { Save.Meta.tutorialDone = true; } }
            // Drzwi otwierają się dopiero po odebraniu nagrody, żeby nikt jej nie przegapił.
            if (Room.Props.Count == 0 && kind != RoomKind.Boss) Room.OpenDoors();
        }

        void BossDown(Enemy e)
        {
            HitStop(0.35f); Cam.Shake(1); Vibrate(150); Hazards.ClearHostile(); foreach (var o in Enemies) if (o != e && o.Alive) { var x = o; After(0.2f, () => Kill(x, false)); }
            Souls(12 + Run.act * 6, e.Pos); Save.Meta.bestDepth = Mathf.Max(Save.Meta.bestDepth, Run.Depth + 1); Sfx.Play("roar", 0.8f, 0.7f); Sfx.Music("music_calm");
            if (Run.act == Balance.Acts - 1) { After(2.2f, () => { if (State != State.Playing) return; State = State.Ended; won = true; endT = 1.2f; var m = Save.Meta; m.wins++; if (Run.curse >= m.maxCurse && m.maxCurse < 10) m.maxCurse++; m.souls += 25; Run.soulsEarned += 25; Save.EndRun(); Sfx.Play("clear"); }); return; }
            After(1.6f, () => { Player.Heal(Player.MaxHp * 0.35f); SpawnReward(Reward.Boon, (int)School.Count, true); DropGear(Room.NearestFloor(new Vector3(2, 0, -1)), 2); });
        }

        List<DoorData> RollDoors()
        {
            var list = new List<DoorData>(); int next = Run.step + 1;
            if (Run.step == Balance.StepsPerAct - 1) { if (Run.act < Balance.Acts - 1) list.Add(new DoorData { kind = (int)RoomKind.Combat, reward = (int)Reward.Boon, school = (int)School.Count }); return list; }
            if (next == Balance.StepsPerAct - 1) { list.Add(new DoorData { kind = (int)RoomKind.Boss }); return list; }
            if (next == Balance.StepsPerAct - 2) { list.Add(new DoorData { kind = (int)RoomKind.Rest }); list.Add(new DoorData { kind = (int)RoomKind.Shop }); list.Add(Fight(rng.Next(2) == 0 ? RoomKind.Elite : RoomKind.Combat, list)); return list; }
            int n = 2 + rng.Next(2); bool special = false;
            for (int i = 0; i < n; i++)
            {
                int r = rng.Next(100);
                if (!special && next >= 2 && r < 34) { special = true; list.Add(new DoorData { kind = (int)(r < 10 ? RoomKind.Shop : r < 20 ? RoomKind.Altar : r < 27 ? RoomKind.Treasure : RoomKind.Rest) }); }
                else list.Add(Fight(next >= 2 && r > 76 ? RoomKind.Elite : RoomKind.Combat, list));
            }
            if (next == 1 && Run.act == 0 && Run.spell == 0) list[0] = new DoorData { kind = (int)RoomKind.Combat, reward = (int)Reward.Spell };
            return list;
        }
        DoorData Fight(RoomKind kind, List<DoorData> taken)
        {
            for (int i = 0; ; i++)
            {
                int r = rng.Next(100); var reward = r < 54 ? Reward.Boon : r < 64 ? Reward.Gold : r < 76 ? Reward.Gear : r < 85 ? Reward.Heart : r < 92 ? Reward.Spell : r < 96 ? Reward.Potion : Reward.Souls; if (kind == RoomKind.Elite && reward != Reward.Boon && reward != Reward.Gear) reward = Reward.Boon;
                var d = new DoorData { kind = (int)kind, reward = (int)reward, school = reward == Reward.Boon ? rng.Next((int)School.Count) : 0 };
                if (i > 12 || !taken.Exists(x => x.reward == d.reward && x.school == d.school)) return d;
            }
        }

        void Doors()
        {
            if (!Cleared) return; foreach (var d in Room.Doors) if (d.open && d.slide >= 0.9f && Actor.Flat(d.pos - Player.Pos).magnitude < 0.95f && transition == null)
            {
                Hazards.Clear(true); Run.step++; if (Run.step >= Balance.StepsPerAct) { Run.step = 0; Run.act++; } Run.room = d.data; Sfx.Play("door"); Fade(EnterRoom); return;
            }
        }

        // ---------- Nagrody i rzeczy ----------
        Transform IconView(string mesh, Action<MeshBuilder> b) => Art.Part("Przedmiot", Room.Root, Art.Mesh(mesh, b), Vector3.zero).transform;
        Prop AddProp(Vector3 p, string label, Transform view, Action<Prop> use, int price = 0, string icon = null, Color? tint = null, string caption = null, float bob = 0.12f) { var pr = new Prop { pos = p, label = label, view = view, use = use, price = price, icon = icon, tint = tint ?? Color.white, caption = caption, bob = bob }; view.localPosition = p; Room.Props.Add(pr); return pr; }
        Transform Gem(int color) => IconView("klejnot" + color, b => b.Glow(true).C(color).Prism(0, 0.16f, 0, 6, 0.24f, 0, 0.36f).Prism(0, -0.12f, 0, 6, 0, 0.24f, 0.24f).C(P.White).Prism(0, 0.12f, 0, 6, 0.1f, 0.02f, 0.5f));

        void SpawnReward(Reward r, int school, bool good)
        {
            var p = Room.NearestFloor(Vector3.zero); Fx.Ring(p, 2.5f, P.Gold, 0.5f); Prop pr = null;
            switch (r)
            {
                case Reward.Boon: { var sc = (School)Mathf.Clamp(school, 0, (int)School.Count); int col = sc == School.Count ? P.Gold : Boons.SchoolColor[(int)sc]; pr = AddProp(p, "Weź dar", Gem(col), x => OfferBoons(sc, good ? Rarity.Rare : Rarity.Common, x), 0, sc == School.Count ? "ult" : Boons.SchoolIcon[(int)sc], P.Colors[col], sc == School.Count ? "Dar mocy" : Lang.F("Dar: {0}", Lang.T(Boons.SchoolName[(int)sc]))); break; }
                case Reward.Gold: Hazards.Drop(p, 0, Mathf.RoundToInt(Balance.GoldReward(Run.Depth) * (1 + Player.Stats[Stat.GoldFind])), 14); break;
                case Reward.Gear: DropGear(p, good ? 2 : 1); break;
                case Reward.Heart: pr = AddProp(p, "Weź", IconView("sercemax", b => b.Glow(true).C(P.BloodHot).Ball(0, 0, 0, 0.26f, 8, 1.2f)), x => { Run.boons.Add(new OwnedBoon { id = "b_hp", power = 1f, count = 1 }); MergeBoons(); Player.Refresh(); Player.Heal(20); Used(x); }, 0, "heart", P.Colors[P.BloodHot], "+18 maks. zdrowia"); break;
                case Reward.Spell: { SpellDef s; do s = Spells.All[rng.Next(1, Spells.All.Length)]; while ((int)s.kind == Run.spell); pr = AddProp(p, "Obejrzyj", Gem(s.color), x => Ui.ShowSpell(s, x), 0, s.icon, P.Colors[s.color], s.name); break; }
                case Reward.Souls: Souls(8 + Run.act * 3, p); break;
                case Reward.Potion: pr = AddProp(p, "Weź", Bottle(), x => { Run.potions++; Player.Heal(15); Used(x); }, 0, "potion", P.Colors[P.BloodHot], "Mikstura"); break;
            }
        }
        void MergeBoons() { for (int i = Run.boons.Count - 1; i > 0; i--) { var a = Run.boons[i]; var b = Run.boons.Find(x => x.id == a.id); if (b != a) { b.power += a.power; b.count += a.count; Run.boons.RemoveAt(i); } } }
        Transform Bottle() => IconView("butelka", b => b.Glow(true).C(P.BloodHot).Prism(0, -0.05f, 0, 7, 0.2f, 0.12f, 0.3f).Glow(false).C(P.Wood).Prism(0, 0.17f, 0, 6, 0.06f, 0.06f, 0.14f));

        public void DropGear(Vector3 p, int minRarity) { var gear = Loot.Roll(rng, Run.Depth, Player.Stats[Stat.Luck], minRarity); PlaceGear(gear, Room.NearestFloor(p + new Vector3(0.6f, 0, -0.4f)), 0); }
        void PlaceGear(Gear gear, Vector3 p, int price)
        {
            var col = Boons.RarityColor[gear.rarity]; int pc = gear.rarity == 0 ? P.Steel : gear.rarity == 1 ? P.Ice : gear.rarity == 2 ? P.ShadeHot : P.Gold;
            AddProp(p, price > 0 ? "Obejrzyj" : "Podnieś", IconView("lup" + gear.slot + pc, b => { b.C(P.Leather).Box(0, 0, 0, 0.42f, 0.3f, 0.32f, 0.85f).C(P.Gold).Box(0, 0, 0.16f, 0.1f, 0.12f, 0.04f).Glow(true).C(pc).Box(0, 0.17f, 0, 0.44f, 0.05f, 0.34f); }), x => Ui.ShowGear(gear, x), price, Loot.SlotIcon[gear.slot], col, Lang.Gear(gear.name));
        }

        /// <summary>Oznacza rzecz jako zużytą i otwiera drzwi, jeśli była główną nagrodą.</summary>
        public void Used(Prop p)
        {
            p.used = true; if (p.view != null) p.view.gameObject.SetActive(false); near = null; Fx.Bits(p.pos + Vector3.up, P.Gold, 14, 3.5f, 0.6f, 0.11f, 2); Sfx.Play("pickup");
            if (Cleared) Room.OpenDoors();
        }
        public bool Pay(int price) { if (Run.gold < price) { Ui.Toast("Za mało złota", P.Colors[P.Danger]); Sfx.Play("deny", 0.6f); return false; } Run.gold -= price; if (price > 0) Sfx.Play("coin"); return true; }

        public void OfferBoons(School sc, Rarity min, Prop source, int price = 0)
        {
            var offers = Boons.Roll(rng, Run, sc, Player.Stats[Stat.Luck] + Run.act * 0.05f, 3, min); if (offers.Count == 0) offers = Boons.Roll(rng, Run, School.Count, 0);
            Ui.ShowBoons(offers, sc, min, source, price);
        }
        public void TakeBoon(Offer o, Prop source, int price) { if (!Pay(price)) return; Boons.Take(Run, o); Player.Refresh(); Used(source); Resume(); Sfx.Play("boon"); Ui.Toast(o.def.name, Boons.RarityColor[(int)o.rarity]); }
        public void Equip(Gear gear, Prop source) { if (!Pay(source.price)) return; Run.gear.RemoveAll(x => x.slot == gear.slot); Run.gear.Add(gear); Player.Refresh(); Used(source); Resume(); Sfx.Play("equip"); }
        public void Scrap(Gear gear, Prop source) { Run.gold += Loot.Scrap(gear); Used(source); Resume(); Sfx.Play("coin"); }
        public void Learn(SpellDef s, Prop source) { if (!Pay(source.price)) return; Run.spell = (int)s.kind; Player.Refresh(); Player.SpellReady = 0; Ui.RefreshSpell(); Used(source); Resume(); Sfx.Play("boon"); }

        void FillCalmRoom(RoomKind kind)
        {
            Vector3 At(float x, float z) => Room.NearestFloor(new Vector3(x - (kind == RoomKind.Shop ? 1.2f : 0), 0, z - (kind == RoomKind.Shop ? 1.2f : 0))); int d = Run.Depth;
            switch (kind)
            {
                case RoomKind.Shop:
                    PlaceGear(Loot.Roll(rng, d, Player.Stats[Stat.Luck], 1), At(-4.4f, 4.4f), 70 + d * 5); PlaceGear(Loot.Roll(rng, d, Player.Stats[Stat.Luck], 2), At(-2.2f, 2.2f), 115 + d * 7);
                    int bp = 85 + d * 5; AddProp(At(0, 0), "Kup dar", Gem(P.Gold), x => OfferBoons(School.Count, Rarity.Rare, x, x.price), bp, "ult", P.Colors[P.Gold], "Dar mocy");
                    AddProp(At(2.2f, -2.2f), "Kup", Bottle(), x => { if (Pay(x.price)) { Run.potions++; Used(x); } }, 45 + d * 2, "potion", P.Colors[P.BloodHot], "Mikstura"); AddProp(At(4.4f, -4.4f), "Kup", IconView("serceheal", b => b.Glow(true).C(P.Heal).Ball(0, 0, 0, 0.22f, 7, 1.2f)), x => { if (Pay(x.price)) { Player.Heal(Player.MaxHp * 0.35f); Used(x); } }, 35 + d * 2, "heart", P.Colors[P.Heal], "Leczenie 35%"); break;
                case RoomKind.Rest:
                    AddProp(At(0, 1), "Odpocznij", IconView("ognisko", b => { b.C(P.Wood); for (int i = 0; i < 5; i++) b.At(0, 0.1f, 0, 0, i * 72, 0).Box(0, 0, 0.2f, 0.12f, 0.12f, 0.6f); b.Origin().Glow(true).C(P.Fire).Prism(0, 0.4f, 0, 7, 0.24f, 0, 0.8f).C(P.FireHot).Prism(0, 0.3f, 0.02f, 6, 0.15f, 0, 0.5f); }), x => Ui.ShowRest(x), 0, "rest", P.Colors[P.Fire], "Ognisko", 0); break;
                case RoomKind.Treasure:
                    AddProp(At(0, 1), "Otwórz", IconView("skrzynia", b => b.C(P.Wood).Box(0, 0.3f, 0, 1f, 0.6f, 0.66f).C(P.Rust).Box(0, 0.68f, 0, 1.04f, 0.2f, 0.7f, 0.8f).C(P.Gold).Box(0, 0.5f, 0.34f, 0.2f, 0.24f, 0.05f).Box(-0.36f, 0.4f, 0, 0.1f, 0.84f, 0.72f).Box(0.36f, 0.4f, 0, 0.1f, 0.84f, 0.72f)), x => { Used(x); Cam.Flash(x.pos, P.Gold, 20); Hazards.Drop(x.pos, 0, 25 + d * 3, 10); DropGear(x.pos, 2); Sfx.Play("chest"); }, 0, "chest", P.Colors[P.Gold], "Skrzynia", 0); break;
                case RoomKind.Altar:
                    AddProp(At(0, 1), "Złóż ofiarę", IconView("oltarz", b => b.C(P.Wall2).Box(0, 0.35f, 0, 1.3f, 0.7f, 0.8f, 0.9f).C(P.CapeDark).Box(0, 0.74f, 0, 1.36f, 0.08f, 0.86f).Glow(true).C(P.BloodHot).Prism(0, 0.95f, 0, 6, 0.12f, 0.26f, 0.2f).Prism(-0.5f, 0.86f, 0.2f, 5, 0.04f, 0, 0.2f).Prism(0.5f, 0.86f, 0.2f, 5, 0.04f, 0, 0.2f)), x => Ui.ShowAltar(x), 0, "altar", P.Colors[P.BloodHot], "Ołtarz krwi", 0); break;
            }
        }

        public Prop Near => near;
        void Interact()
        {
            near = null; float bd = 1.7f; foreach (var p in Room.Props) if (!p.used) { float d = Actor.Flat(p.pos - Player.Pos).magnitude; if (d < bd) { bd = d; near = p; } }
            if (near != null && InputHub.TakeUse()) near.use(near);
        }

        // ---------- Pauza ----------
        public void Choice() { State = State.Choice; InputHub.Clear(); Sfx.Play("open", 0.5f); }
        public void Resume() { if (State == State.Choice || State == State.Paused) { State = State.Playing; InputHub.Clear(); Ui.ClosePanels(); } }
        public void Pause() { if (State != State.Playing || transition != null) return; State = State.Paused; InputHub.Clear(); Ui.ShowPause(); }
        void Back() { if (State == State.Playing) Pause(); else if (State == State.Paused) Resume(); else Ui.Back(); }
        public void Abandon() { Save.Meta.bestDepth = Mathf.Max(Save.Meta.bestDepth, Run.Depth); Save.EndRun(); Fade(ShowTitle); }
        void OnApplicationPause(bool paused) { if (!paused || I != this) return; Pause(); Save.WriteMeta(); }
        void OnApplicationQuit() => Save.WriteMeta();
    }
}
