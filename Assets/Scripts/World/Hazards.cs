using System;
using System.Collections.Generic;
using UnityEngine;

namespace Krypta
{
    /// <summary>Zapowiedź ataku na podłodze. Gracz zawsze widzi, gdzie za chwilę uderzy cios.</summary>
    public sealed class Omen { public Vector3 pos, dir; public float radius, width, length, t, delay; public bool line, friendly; public int color; public Action fire; public Actor owner; public MeshRenderer back, fill; public Transform follow; }

    public sealed class Shot { public Vector3 pos, vel; public float radius, damage, life, homing, knock; public bool friendly, pierce; public int color; public HitKind kind; public Transform view; public List<Actor> hit; public Actor owner; public Action<Vector3> burst; }

    public sealed class Ground { public Vector3 pos; public float radius, life, dps, tick; public bool friendly; public int color; public MeshRenderer view; }

    public sealed class Coin { public Vector3 pos, vel; public int kind, amount; public float age; public Transform view; }

    /// <summary>Wszystko, co lata, leży i wybucha: pociski, zapowiedzi, plamy ognia, monety.</summary>
    public sealed class Hazards
    {
        readonly Game g; readonly Transform root;
        public readonly List<Omen> Omens = new List<Omen>(); public readonly List<Shot> Shots = new List<Shot>(); public readonly List<Ground> Grounds = new List<Ground>(); public readonly List<Coin> Coins = new List<Coin>();
        readonly Dictionary<string, Stack<Transform>> pool = new Dictionary<string, Stack<Transform>>();

        public Hazards(Game game, Transform host) { g = game; root = new GameObject("Zagrożenia").transform; root.SetParent(host, false); }

        Transform Take(string key, Func<Transform> make)
        {
            if (pool.TryGetValue(key, out var s) && s.Count > 0) { var t = s.Pop(); t.gameObject.SetActive(true); return t; }
            var n = make(); n.name = key; return n;
        }
        void Give(Transform t) { if (t == null) return; t.gameObject.SetActive(false); if (!pool.TryGetValue(t.name, out var s)) pool[t.name] = s = new Stack<Transform>(); s.Push(t); }

        MeshRenderer Decal(string key, Action<MeshBuilder> build) => Take(key, () => { var r = Art.Part(key, root, Art.Mesh(key, build), Vector3.zero, false); r.sharedMaterials = new[] { Art.Fade }; return r.transform; }).GetComponent<MeshRenderer>();
        MeshRenderer Disc() => Decal("dysk", b => b.C(P.White).Arc(0, 1, 360, 28));
        MeshRenderer Strip() => Decal("pas", b => b.C(P.White).FlatRect(1, 0, 1));

        public Omen Circle(Vector3 p, float radius, float delay, Actor owner, Action fire, int color = P.Danger, bool friendly = false)
        {
            var o = new Omen { pos = p, radius = radius, delay = delay, fire = fire, owner = owner, color = color, friendly = friendly, back = Disc(), fill = Disc() };
            Place(o); Omens.Add(o); return o;
        }
        public Omen Line(Vector3 p, Vector3 dir, float width, float length, float delay, Actor owner, Action fire, int color = P.Danger)
        {
            var o = new Omen { line = true, pos = p, dir = dir, width = width, length = length, delay = delay, fire = fire, owner = owner, color = color, back = Strip(), fill = Strip() };
            Place(o); Omens.Add(o); return o;
        }
        void Place(Omen o)
        {
            float k = Mathf.Clamp01(o.t / o.delay);
            foreach (var r in new[] { o.back, o.fill })
            {
                var t = r.transform; bool f = r == o.fill; t.position = o.pos + Vector3.up * (f ? 0.075f : 0.06f);
                t.rotation = o.line ? Quaternion.LookRotation(o.dir) : Quaternion.identity;
                t.localScale = o.line ? new Vector3(o.width, 1, f ? Mathf.Max(0.01f, o.length * k) : o.length) : Vector3.one * (f ? Mathf.Max(0.01f, o.radius * k) : o.radius);
                Art.Tint(r, P.A(o.color, f ? 0.5f : 0.28f));
            }
        }
        public bool Inside(Omen o, Vector3 p, float r)
        {
            var d = p - o.pos; d.y = 0;
            if (!o.line) return d.magnitude < o.radius + r * 0.5f;
            float z = Vector3.Dot(d, o.dir), x = Mathf.Abs(Vector3.Dot(d, new Vector3(o.dir.z, 0, -o.dir.x)));
            return z > -r * 0.5f && z < o.length + r * 0.5f && x < o.width / 2 + r * 0.5f;
        }

        public Shot Shoot(Vector3 p, Vector3 dir, float speed, float damage, bool friendly, int color, Actor owner, float radius = 0.24f, float life = 4f, HitKind kind = HitKind.Basic)
        {
            string key = "pocisk" + color + (friendly ? "a" : "b");
            var view = Take(key, () => Art.Part(key, root, Art.Mesh(key, b => b.Glow(true).C(color).At(0, 0, 0, 90).Prism(0, -0.1f, 0, 6, 0, 0.16f, 0.36f).Prism(0, 0.15f, 0, 6, 0.16f, 0.02f, 0.14f).C(P.White).Prism(0, 0.1f, 0, 5, 0.07f, 0.09f, 0.18f)), Vector3.zero, false).transform);
            // Siatka wyłącznie ze świecącą częścią i tak ma dwie podsiatki, więc materiały pasują.
            view.localScale = Vector3.one * (radius / 0.2f);
            var s = new Shot { pos = p + Vector3.up * 0.8f, vel = dir.normalized * speed, radius = radius, damage = damage, friendly = friendly, color = color, owner = owner, life = life, kind = kind, view = view, knock = 2f };
            view.position = s.pos; view.rotation = Quaternion.LookRotation(dir);
            Shots.Add(s); return s;
        }

        public void Pool(Vector3 p, float radius, float life, float dps, bool friendly, int color)
        {
            // Zbyt wiele plam naraz zabija czytelność i wydajność.
            if (Grounds.Count > 26) { Give(Grounds[0].view.transform); Grounds.RemoveAt(0); }
            var gr = new Ground { pos = p, radius = radius, life = life, dps = dps, friendly = friendly, color = color, view = Disc() };
            gr.view.transform.position = p + Vector3.up * 0.05f; gr.view.transform.rotation = Quaternion.identity; gr.view.transform.localScale = Vector3.one * radius; Art.Tint(gr.view, P.A(color, 0.3f));
            Grounds.Add(gr);
        }

        /// <summary>kind: 0 złoto, 1 zdrowie, 2 dusze</summary>
        public void Drop(Vector3 p, int kind, int amount, int pieces = 1)
        {
            for (int i = 0; i < pieces; i++)
            {
                int part = amount / pieces + (i < amount % pieces ? 1 : 0); if (part <= 0) continue;
                string key = kind == 0 ? "moneta" : kind == 1 ? "serce" : "dusza";
                var view = Take(key, () => Art.Part(key, root, Art.Mesh(key, b => { if (kind == 0) b.C(P.Gold).At(0, 0, 0, 90).Prism(0, 0, 0, 8, 0.13f, 0.13f, 0.05f); else b.Glow(true).C(kind == 1 ? P.BloodHot : P.Soul).Ball(0, 0, 0, kind == 1 ? 0.16f : 0.12f, 6, 1.3f); }), Vector3.zero, false).transform);
                var d = UnityEngine.Random.insideUnitCircle;
                Coins.Add(new Coin { pos = p + Vector3.up * 0.5f, vel = new Vector3(d.x * 3, UnityEngine.Random.Range(3f, 5f), d.y * 3), kind = kind, amount = part, view = view });
            }
        }

        public void Tick(float dt)
        {
            var pl = g.Player;
            for (int i = Omens.Count - 1; i >= 0; i--)
            {
                var o = Omens[i]; if (o == null) continue;
                bool dead = o.owner != null && !o.owner.Alive && !o.friendly;
                o.t += dt; if (o.follow != null) o.pos = new Vector3(o.follow.position.x, 0, o.follow.position.z);
                if (!dead && o.t < o.delay) { Place(o); continue; }
                Omens.RemoveAt(i); Give(o.back.transform); Give(o.fill.transform);
                if (!dead) o.fire?.Invoke();
            }
            for (int i = Shots.Count - 1; i >= 0; i--)
            {
                if (i >= Shots.Count) continue;
                var s = Shots[i]; s.life -= dt;
                if (s.homing > 0)
                {
                    Vector3 want = Vector3.zero;
                    if (!s.friendly) want = pl.Pos - s.pos; else { var e = g.Nearest(s.pos, 6); if (e != null) want = e.Pos - s.pos; }
                    want.y = 0; if (want != Vector3.zero) s.vel = Vector3.RotateTowards(s.vel, want.normalized * s.vel.magnitude, s.homing * dt, 0);
                }
                s.pos += s.vel * dt; s.view.position = s.pos; s.view.rotation = Quaternion.LookRotation(s.vel);
                if (UnityEngine.Random.value < dt * 22) g.Fx.Mote(s.pos, UnityEngine.Random.insideUnitSphere * 0.5f, s.color, 0.3f, 0.07f);
                bool end = s.life <= 0;
                if (!end && g.Room.Blocked(s.pos)) { end = true; g.Fx.Bits(s.pos, s.color, 4, 2.5f, 0.25f, 0.08f); }
                if (!end && s.friendly)
                {
                    g.BreakUrns(s.pos, 0.6f);
                    foreach (var e in g.Enemies)
                    {
                        if (!e.Hittable || s.hit != null && s.hit.Contains(e) || Flat(e.Pos - s.pos).magnitude > e.Radius + s.radius + 0.1f) continue;
                        g.Hurt(e, s.damage, s.kind, s.vel.normalized, s.knock);
                        if (s.burst != null) { s.burst(s.pos); end = true; break; }
                        if (!s.pierce) { end = true; break; }
                        (s.hit ?? (s.hit = new List<Actor>())).Add(e);
                    }
                }
                else if (!end && pl.Alive && Flat(pl.Pos - s.pos).magnitude < pl.Radius + s.radius * 0.8f && !pl.Untouchable)
                { g.HurtPlayer(s.damage, s.pos, s.owner); end = true; }
                if (end) { int at = Shots.IndexOf(s); if (at >= 0) { Shots.RemoveAt(at); Give(s.view); } }
            }
            for (int i = Grounds.Count - 1; i >= 0; i--)
            {
                var gr = Grounds[i]; gr.life -= dt; gr.tick -= dt;
                if (gr.life <= 0) { Give(gr.view.transform); Grounds.RemoveAt(i); continue; }
                if (gr.life < 0.6f) Art.Tint(gr.view, P.A(gr.color, 0.3f * gr.life / 0.6f));
                if (UnityEngine.Random.value < dt * 9) { var c = UnityEngine.Random.insideUnitCircle * gr.radius; g.Fx.Mote(gr.pos + new Vector3(c.x, 0.1f, c.y), Vector3.up * UnityEngine.Random.Range(0.8f, 1.8f), gr.color, 0.5f, 0.1f); }
                if (gr.tick > 0) continue;
                gr.tick = 0.4f;
                if (gr.friendly) { for (int k = g.Enemies.Count - 1; k >= 0; k--) { var e = g.Enemies[k]; if (e.Hittable && !e.Def.flying && Flat(e.Pos - gr.pos).magnitude < gr.radius + e.Radius) g.Hurt(e, gr.dps * 0.4f, HitKind.Status, Vector3.zero, 0); } }
                else if (pl.Alive && !pl.Untouchable && Flat(pl.Pos - gr.pos).magnitude < gr.radius + 0.1f) g.HurtPlayer(gr.dps * 0.4f, gr.pos, null, true);
            }
            for (int i = Coins.Count - 1; i >= 0; i--)
            {
                var c = Coins[i]; c.age += dt; var to = pl.Pos + Vector3.up * 0.7f - c.pos;
                bool pull = c.age > 0.5f && (to.magnitude < 3.2f || g.Cleared || c.kind == 2);
                if (pull) { c.vel = Vector3.Lerp(c.vel, to.normalized * 15f, 1 - Mathf.Exp(-7 * dt)); c.pos += c.vel * dt; }
                else { c.vel.y -= 14 * dt; c.pos += c.vel * dt; if (c.pos.y < 0.2f) { c.pos.y = 0.2f; c.vel = new Vector3(c.vel.x * 0.5f, -c.vel.y * 0.4f, c.vel.z * 0.5f); } var q = g.Room.Move(c.pos, Vector3.zero, 0.15f, false); c.pos.x = q.x; c.pos.z = q.z; }
                c.view.position = c.pos; c.view.Rotate(0, 240 * dt, 0, Space.World);
                if (c.age > 0.35f && to.magnitude < 0.75f || c.age > 14f) { g.Collect(c); Give(c.view); Coins.RemoveAt(i); }
            }
        }

        public void Clear(bool collect)
        {
            foreach (var o in Omens) { Give(o.back.transform); Give(o.fill.transform); } Omens.Clear();
            foreach (var s in Shots) Give(s.view); Shots.Clear();
            foreach (var x in Grounds) Give(x.view.transform); Grounds.Clear();
            foreach (var c in Coins) { if (collect) g.Collect(c); Give(c.view); } Coins.Clear();
        }
        /// <summary>Usuwa wrogie pociski, np. po śmierci bossa.</summary>
        public void ClearHostile() { for (int i = Shots.Count - 1; i >= 0; i--) if (!Shots[i].friendly) { Give(Shots[i].view); Shots.RemoveAt(i); } for (int i = Grounds.Count - 1; i >= 0; i--) if (!Grounds[i].friendly) Grounds[i].life = Mathf.Min(Grounds[i].life, 0.5f); }

        static Vector3 Flat(Vector3 v) { v.y = 0; return v; }
    }
}
