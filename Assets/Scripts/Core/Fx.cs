using System.Collections.Generic;
using UnityEngine;

namespace Krypta
{
    /// <summary>
    /// Cząsteczki, smugi cięć, kręgi i liczby obrażeń. Wszystkie cząsteczki to jedna siatka,
    /// czyli jedno rysowanie na klatkę, dzięki czemu telefon się nie grzeje.
    /// </summary>
    public sealed class Fx
    {
        struct Bit { public Vector3 pos, vel; public float life, max, size, gravity; public int color; }
        sealed class Sweep { public MeshRenderer r; public float t, max; public Color color; public Vector3 from, to; public float spin; }

        readonly List<Bit> bits = new List<Bit>(512);
        readonly List<Sweep> sweeps = new List<Sweep>();
        readonly Stack<Sweep> free = new Stack<Sweep>();
        readonly Mesh mesh; readonly Transform root;
        readonly List<Vector3> v = new List<Vector3>(2048); readonly List<Vector2> u = new List<Vector2>(2048); readonly List<int> tri = new List<int>(3072);
        const int Max = 420;

        public Fx(Transform host)
        {
            root = new GameObject("Efekty").transform; root.SetParent(host, false);
            mesh = new Mesh { name = "Czasteczki" }; mesh.MarkDynamic();
            var go = new GameObject("Czasteczki"); go.transform.SetParent(root, false);
            go.AddComponent<MeshFilter>().sharedMesh = mesh;
            var r = go.AddComponent<MeshRenderer>(); r.sharedMaterial = Art.Glow;
            r.shadowCastingMode = UnityEngine.Rendering.ShadowCastingMode.Off;
        }

        public void Clear()
        {
            bits.Clear(); mesh.Clear();
            foreach (var s in sweeps) { s.r.gameObject.SetActive(false); free.Push(s); }
            sweeps.Clear();
        }

        public void Bits(Vector3 p, int color, int count, float speed, float life = 0.45f, float size = 0.13f, float gravity = 9f, float up = 1f)
        {
            if (Save.Meta.quality == 0) count = (count + 1) / 2;
            for (int i = 0; i < count && bits.Count < Max; i++)
            {
                var d = Random.insideUnitSphere; d.y = Mathf.Abs(d.y) * up;
                float l = life * Random.Range(0.6f, 1.2f);
                bits.Add(new Bit { pos = p + d * 0.2f, vel = d * speed, life = l, max = l, size = size * Random.Range(0.6f, 1.3f), gravity = gravity, color = color });
            }
        }

        /// <summary>Cząsteczka z zadanym ruchem, np. iskra pochodni albo dusza lecąca do gracza.</summary>
        public void Mote(Vector3 p, Vector3 vel, int color, float life, float size)
        {
            if (bits.Count < Max) bits.Add(new Bit { pos = p, vel = vel, life = life, max = life, size = size, gravity = 0, color = color });
        }

        Sweep Get(Mesh m, Vector3 p, Quaternion q, Color c, float life)
        {
            Sweep s;
            if (free.Count > 0) { s = free.Pop(); s.r.gameObject.SetActive(true); s.r.GetComponent<MeshFilter>().sharedMesh = m; }
            else { s = new Sweep { r = Art.Part("Smuga", root, m, p, false) }; s.r.sharedMaterials = new[] { Art.Fade }; }
            s.r.transform.position = p; s.r.transform.rotation = q; s.t = 0; s.max = life; s.color = c; s.spin = 0; s.from = s.to = Vector3.one;
            sweeps.Add(s); Paint(s);
            return s;
        }

        public void Slash(Vector3 p, Vector3 dir, float range, float arc, int color, bool mirror, float power = 1f)
        {
            int a = Mathf.RoundToInt(Mathf.Clamp(arc, 30, 360) / 15) * 15;
            var m = Art.Mesh("luk" + a, b => b.C(P.White).Arc(0.5f, 1f, a, Mathf.Max(4, a / 15)));
            var q = Quaternion.LookRotation(dir) * Quaternion.Euler(0, mirror ? 35 : -35, mirror ? 8 : -8);
            var col = P.Colors[color] * (1.15f * power); col.a = 0.9f;
            var s = Get(m, p + Vector3.up * 0.85f, q, col, 0.17f);
            s.spin = mirror ? -420 : 420; s.from = Vector3.one * (range * 0.8f); s.to = Vector3.one * (range * 1.08f);
        }

        public void Ring(Vector3 p, float radius, int color, float life = 0.35f, float thickness = 0.18f)
        {
            int k = Mathf.RoundToInt(thickness * 100);
            var m = Art.Mesh("krag" + k, b => b.C(P.White).Arc(1f - thickness, 1f, 360, 36));
            var col = P.Colors[color] * 1.15f; col.a = 0.85f;
            var s = Get(m, p + Vector3.up * 0.08f, Quaternion.identity, col, life);
            s.from = Vector3.one * (radius * 0.15f); s.to = Vector3.one * radius;
        }

        public void Line(Vector3 a, Vector3 b, int color, float width = 0.14f, float life = 0.16f)
        {
            var d = b - a; if (d.sqrMagnitude < 0.01f) return;
            var m = Art.Mesh("linia", x => x.C(P.White).FlatRect(1, 0, 1));
            var col = P.Colors[color] * 1.25f; col.a = 1f;
            var s = Get(m, a, Quaternion.LookRotation(d), col, life);
            s.from = new Vector3(width, 1, d.magnitude); s.to = new Vector3(width * 0.2f, 1, d.magnitude);
        }

        /// <summary>Łamana błyskawica między dwoma punktami.</summary>
        public void Lightning(Vector3 a, Vector3 b, int color)
        {
            var prev = a; int n = 4;
            for (int i = 1; i <= n; i++)
            {
                var p = Vector3.Lerp(a, b, i / (float)n);
                if (i < n) p += Random.insideUnitSphere * 0.35f;
                Line(prev, p, color); prev = p;
            }
        }

        static void Paint(Sweep s)
        {
            float k = s.max <= 0 ? 1 : s.t / s.max;
            s.r.transform.localScale = Vector3.Lerp(s.from, s.to, 1 - (1 - k) * (1 - k) * (1 - k));
            var c = s.color; c.a *= 1 - k * k; Art.Tint(s.r, c);
        }

        public void Tick(float dt, Camera cam)
        {
            for (int i = sweeps.Count - 1; i >= 0; i--)
            {
                var s = sweeps[i]; s.t += dt;
                if (s.t >= s.max) { s.r.gameObject.SetActive(false); free.Push(s); sweeps.RemoveAt(i); continue; }
                if (s.spin != 0) s.r.transform.Rotate(0, s.spin * dt, 0, Space.Self);
                Paint(s);
            }
            v.Clear(); u.Clear(); tri.Clear();
            Vector3 right = cam.transform.right, upv = cam.transform.up;
            for (int i = bits.Count - 1; i >= 0; i--)
            {
                var b = bits[i]; b.life -= dt;
                if (b.life <= 0) { bits[i] = bits[bits.Count - 1]; bits.RemoveAt(bits.Count - 1); continue; }
                b.vel.y -= b.gravity * dt; b.pos += b.vel * dt;
                if (b.pos.y < 0.05f) { b.pos.y = 0.05f; b.vel.y *= -0.35f; b.vel.x *= 0.6f; b.vel.z *= 0.6f; }
                bits[i] = b;
                float s = b.size * Mathf.Min(1, b.life / b.max * 1.6f); int n = v.Count; var uv = P.UV(b.color);
                v.Add(b.pos - right * s); v.Add(b.pos + upv * s); v.Add(b.pos + right * s); v.Add(b.pos - upv * s);
                u.Add(uv); u.Add(uv); u.Add(uv); u.Add(uv);
                tri.Add(n); tri.Add(n + 1); tri.Add(n + 2); tri.Add(n); tri.Add(n + 2); tri.Add(n + 3);
            }
            mesh.Clear(); mesh.SetVertices(v); mesh.SetUVs(0, u); mesh.SetTriangles(tri, 0, false);
            mesh.bounds = new Bounds(Vector3.zero, Vector3.one * 80);
        }
    }
}
