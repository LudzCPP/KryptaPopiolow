using System;
using System.Collections.Generic;
using UnityEngine;

namespace Krypta
{
    public enum RoomKind { Combat, Elite, Shop, Rest, Treasure, Altar, Boss }
    public enum Reward { None, Boon, Gold, Gear, Heart, Spell, Souls, Potion }
    public enum Cell : byte { Floor, Wall, Pit, Spikes }

    public sealed class Door
    {
        public Vector3 pos; public DoorData data; public bool open; public Transform gate; public float slide; public MeshRenderer glow;
    }

    /// <summary>Rzecz, przy której pojawia się przycisk akcji: skrzynia, ołtarz, towar, łup.</summary>
    public sealed class Prop
    {
        public Vector3 pos; public string label; public int price; public bool used, auto; public Transform view; public Action<Prop> use; public string icon; public Color tint = Color.white; public string caption; public float bob = 0.12f;
    }

    public sealed class Urn { public Vector3 pos; public Transform view; }

    /// <summary>Jeden losowo zbudowany pokój: siatka pól, wygląd, kolizje i szukanie drogi.</summary>
    public sealed class Room
    {
        public readonly int W, H, Act;
        public readonly Cell[,] Grid;
        public readonly Transform Root;
        public readonly List<Door> Doors = new List<Door>();
        public readonly List<Prop> Props = new List<Prop>();
        public readonly List<Urn> Urns = new List<Urn>();
        public Vector3 Entry;
        readonly List<Vector3> torches = new List<Vector3>();
        readonly List<Vector3> spikePads = new List<Vector3>();
        readonly System.Random rng;
        Transform spikeRoot; float emberTimer; public float SpikeClock;
        int[,] dist; readonly Queue<int> queue = new Queue<int>();

        public Room(Transform host, System.Random rng, int act, RoomKind kind)
        {
            this.rng = rng; Act = act;
            bool calm = kind == RoomKind.Shop || kind == RoomKind.Rest || kind == RoomKind.Treasure || kind == RoomKind.Altar;
            W = kind == RoomKind.Boss ? 19 : calm ? 13 : 16 + rng.Next(4);
            H = kind == RoomKind.Boss ? 19 : calm ? 12 : 14 + rng.Next(4);
            Grid = new Cell[W, H]; dist = new int[W, H];
            Root = new GameObject("Pokój").transform; Root.SetParent(host, false);
            Entry = Center(2, 2);
            if (kind == RoomKind.Boss) { foreach (var p in new[] { (4, 4), (W - 5, 4), (4, H - 5), (W - 5, H - 5) }) Grid[p.Item1, p.Item2] = Cell.Wall; }
            else if (!calm) Layout();
            FillUnreachable();
            Build(kind);
        }

        // ---------- Układ ----------
        void Layout()
        {
            int style = rng.Next(5);
            // Symetria środkowa daje układ, który wygląda na zaprojektowany.
            void Put(int x, int y, Cell c)
            {
                for (int k = 0; k < 2; k++)
                {
                    int px = k == 0 ? x : W - 1 - x, py = k == 0 ? y : H - 1 - y;
                    if (px < 1 || py < 1 || px >= W - 1 || py >= H - 1) continue;
                    if ((px < 5 && py < 5) || NearDoor(px, py)) continue;
                    Grid[px, py] = c;
                }
            }
            if (style == 0) for (int x = 4; x < W - 3; x += 5) for (int y = 4; y < H - 3; y += 5) Put(x, y, Cell.Wall);
            if (style == 1) { int cx = W / 2 - 2, cy = H / 2 - 1; for (int x = 0; x < 4; x++) for (int y = 0; y < 3; y++) Put(cx + x, cy + y, Cell.Pit); }
            if (style == 2) for (int i = 0; i < 4; i++) { Put(4 + i, H / 2 + 2, Cell.Wall); if (i < 2) Put(W / 2 + 2, 4 + i, Cell.Pit); }
            if (style == 3) for (int i = 0; i < 3; i++) { Put(5 + i, 5, Cell.Pit); Put(5, 5 + i, Cell.Pit); }
            if (style == 4) for (int i = 0; i < 5; i++) Put(3 + rng.Next(W - 6), 3 + rng.Next(H - 6), Cell.Wall);
            for (int i = 0; i < 3; i++) Put(3 + rng.Next(W - 6), 3 + rng.Next(H - 6), Cell.Wall);
            if (rng.Next(100) < 45) for (int i = 0; i < 3; i++) { int x = 4 + rng.Next(W - 8), y = 4 + rng.Next(H - 8); Put(x, y, Cell.Spikes); Put(x + 1, y, Cell.Spikes); }
        }

        bool NearDoor(int x, int y) => y >= H - 3 && (Mathf.Abs(x - W / 4) < 2 || Mathf.Abs(x - (W - 1 - W / 4)) < 2) || x >= W - 3 && Mathf.Abs(y - H / 2) < 2;

        void FillUnreachable()
        {
            Flood(Entry);
            for (int x = 0; x < W; x++) for (int y = 0; y < H; y++) if (Walk(x, y) && dist[x, y] < 0) Grid[x, y] = Cell.Wall;
        }

        // ---------- Pola i kolizje ----------
        public Vector3 Center(int x, int y) => new Vector3(x - W / 2f + 0.5f, 0, y - H / 2f + 0.5f);
        public void ToCell(Vector3 p, out int x, out int y) { x = Mathf.Clamp(Mathf.FloorToInt(p.x + W / 2f), 0, W - 1); y = Mathf.Clamp(Mathf.FloorToInt(p.z + H / 2f), 0, H - 1); }
        bool Walk(int x, int y) => x >= 0 && y >= 0 && x < W && y < H && Grid[x, y] != Cell.Wall && Grid[x, y] != Cell.Pit;
        bool Solid(int x, int y, bool overPits) => x < 0 || y < 0 || x >= W || y >= H || Grid[x, y] == Cell.Wall || !overPits && Grid[x, y] == Cell.Pit;
        public bool Blocked(Vector3 p) => Solid(Mathf.FloorToInt(p.x + W / 2f), Mathf.FloorToInt(p.z + H / 2f), true);
        public bool IsPit(Vector3 p) { ToCell(p, out int x, out int y); return Grid[x, y] == Cell.Pit; }
        public bool OnFloor(Vector3 p) { int x = Mathf.FloorToInt(p.x + W / 2f), y = Mathf.FloorToInt(p.z + H / 2f); return Walk(x, y); }

        public Vector3 Move(Vector3 p, Vector3 delta, float r, bool overPits, bool ghost = false)
        {
            float len = delta.magnitude; int steps = Mathf.Max(1, Mathf.CeilToInt(len / 0.25f)); delta /= steps;
            for (int i = 0; i < steps; i++) { p += delta; p.y = 0; if (!ghost) p = Push(p, r, overPits); }
            p.x = Mathf.Clamp(p.x, -W / 2f + r, W / 2f - r); p.z = Mathf.Clamp(p.z, -H / 2f + r, H / 2f - r);
            return p;
        }

        // Wypycha koło z zajętych pól siatki. Prosta i przewidywalna fizyka bez Rigidbody.
        Vector3 Push(Vector3 p, float r, bool overPits)
        {
            int x0 = Mathf.FloorToInt(p.x - r + W / 2f), x1 = Mathf.FloorToInt(p.x + r + W / 2f), y0 = Mathf.FloorToInt(p.z - r + H / 2f), y1 = Mathf.FloorToInt(p.z + r + H / 2f);
            for (int x = x0; x <= x1; x++)
                for (int y = y0; y <= y1; y++)
                {
                    if (!Solid(x, y, overPits)) continue;
                    float minX = x - W / 2f, minZ = y - H / 2f;
                    float nx = Mathf.Clamp(p.x, minX, minX + 1), nz = Mathf.Clamp(p.z, minZ, minZ + 1), dx = p.x - nx, dz = p.z - nz, d2 = dx * dx + dz * dz;
                    if (d2 >= r * r) continue;
                    if (d2 > 1e-6f) { float d = Mathf.Sqrt(d2); p.x = nx + dx / d * r; p.z = nz + dz / d * r; }
                    else
                    {
                        // Środek wewnątrz pola: wyjdź najbliższą krawędzią.
                        float l = p.x - minX, rr = minX + 1 - p.x, b = p.z - minZ, t = minZ + 1 - p.z, m = Mathf.Min(Mathf.Min(l, rr), Mathf.Min(b, t));
                        if (m == l) p.x = minX - r; else if (m == rr) p.x = minX + 1 + r; else if (m == b) p.z = minZ - r; else p.z = minZ + 1 + r;
                    }
                }
            return p;
        }

        public bool Sight(Vector3 a, Vector3 b)
        {
            var d = b - a; d.y = 0; int n = Mathf.CeilToInt(d.magnitude / 0.4f);
            for (int i = 1; i < n; i++) if (Blocked(a + d * (i / (float)n))) return false;
            return true;
        }

        public Vector3 NearestFloor(Vector3 p)
        {
            var best = Entry; float bd = 1e9f;
            for (int x = 0; x < W; x++) for (int y = 0; y < H; y++) if (Walk(x, y)) { var c = Center(x, y); float d = (c - p).sqrMagnitude; if (d < bd) { bd = d; best = c; } }
            return best;
        }

        public Vector3 RandomFloor(Vector3 avoid, float minDist)
        {
            for (int i = 0; i < 60; i++)
            {
                int x = UnityEngine.Random.Range(1, W - 1), y = UnityEngine.Random.Range(1, H - 1);
                if (Grid[x, y] == Cell.Floor && (Center(x, y) - avoid).sqrMagnitude > minDist * minDist) return Center(x, y);
            }
            return NearestFloor(-avoid);
        }

        // ---------- Szukanie drogi: jedno przeszukanie od gracza wystarcza wszystkim wrogom ----------
        public void Flood(Vector3 target)
        {
            for (int x = 0; x < W; x++) for (int y = 0; y < H; y++) dist[x, y] = -1;
            ToCell(target, out int tx, out int ty);
            if (!Walk(tx, ty)) { var n = NearestWalk(target); ToCell(n, out tx, out ty); }
            queue.Clear(); queue.Enqueue(ty * W + tx); dist[tx, ty] = 0;
            while (queue.Count > 0)
            {
                int i = queue.Dequeue(), x = i % W, y = i / W, d = dist[x, y] + 1;
                Visit(x + 1, y, d); Visit(x - 1, y, d); Visit(x, y + 1, d); Visit(x, y - 1, d);
            }
        }
        Vector3 NearestWalk(Vector3 p) => NearestFloor(p);
        void Visit(int x, int y, int d) { if (Walk(x, y) && dist[x, y] < 0) { dist[x, y] = d; queue.Enqueue(y * W + x); } }

        public Vector3 PathDir(Vector3 from, Vector3 target, float r)
        {
            var direct = target - from; direct.y = 0;
            if (direct.sqrMagnitude < 2.5f || ClearWalk(from, target, r)) return direct.normalized;
            ToCell(from, out int x, out int y);
            int best = dist[x, y] < 0 ? int.MaxValue : dist[x, y]; var pick = from;
            for (int dx = -1; dx <= 1; dx++)
                for (int dy = -1; dy <= 1; dy++)
                {
                    int nx = x + dx, ny = y + dy;
                    if (dx == 0 && dy == 0 || !Walk(nx, ny) || dist[nx, ny] < 0) continue;
                    if (dx != 0 && dy != 0 && (!Walk(x + dx, y) || !Walk(x, y + dy))) continue;
                    if (dist[nx, ny] < best) { best = dist[nx, ny]; pick = Center(nx, ny); }
                }
            var dir = pick - from; dir.y = 0;
            return dir.sqrMagnitude < 0.001f ? direct.normalized : dir.normalized;
        }

        bool ClearWalk(Vector3 a, Vector3 b, float r)
        {
            var d = b - a; d.y = 0; float len = d.magnitude; if (len > 9) return false;
            var side = new Vector3(-d.z, 0, d.x) / Mathf.Max(len, 0.01f) * r; int n = Mathf.CeilToInt(len / 0.4f);
            for (int i = 1; i <= n; i++) { var p = a + d * (i / (float)n); if (!OnFloor(p + side) || !OnFloor(p - side)) return false; }
            return true;
        }

        // ---------- Wygląd ----------
        void Build(RoomKind kind)
        {
            int[] floor = Act == 0 ? new[] { P.Floor1A, P.Floor1B, P.Floor1C } : Act == 1 ? new[] { P.Floor2A, P.Floor2B, P.Floor2C } : new[] { P.Floor3A, P.Floor3B, P.Floor3C };
            int wall = Act == 0 ? P.Wall1 : Act == 1 ? P.Wall2 : P.Wall3, top = Act == 0 ? P.Wall1Top : Act == 1 ? P.Wall2Top : P.Wall3Top, trim = Act == 0 ? P.Trim1 : Act == 1 ? P.Trim2 : P.Trim3;
            var m = new MeshBuilder();
            float R(float a, float b) => a + (float)rng.NextDouble() * (b - a);

            for (int x = 0; x < W; x++)
                for (int y = 0; y < H; y++)
                {
                    var c = Center(x, y); var cell = Grid[x, y];
                    if (cell == Cell.Pit) { m.Glow(Act == 2).C(Act == 2 ? P.Lava : P.Pit).Box(c.x, -1.35f, c.z, 1, 0.1f, 1).Glow(false); continue; }
                    int col = floor[rng.Next(10) < 5 ? 0 : rng.Next(3)];
                    bool path = kind == RoomKind.Boss && (new Vector2(c.x, c.z)).magnitude < 5.5f && (new Vector2(c.x, c.z)).magnitude > 4.4f;
                    m.C(path ? trim : col).Box(c.x, -0.7f + R(-0.025f, 0.02f), c.z, 0.965f, 1.4f, 0.965f);
                    if (cell == Cell.Wall)
                    {
                        bool pillar = !IsWall(x + 1, y) && !IsWall(x - 1, y) && !IsWall(x, y + 1) && !IsWall(x, y - 1);
                        if (pillar)
                        {
                            float h = R(1.1f, 1.9f);
                            m.C(top).Box(c.x, 0.14f, c.z, 1, 0.28f, 1, 0.9f).C(wall).Prism(c.x, 0.28f + h / 2, c.z, 8, 0.36f, 0.31f, h).C(top).Prism(c.x, 0.28f + h, c.z, 8, 0.33f, R(0.38f, 0.44f), 0.18f);
                        }
                        else { float h = R(0.85f, 1.1f); m.C(wall).Box(c.x, h / 2, c.z, 1, h, 1, 0.97f).C(top).Box(c.x, h + 0.04f, c.z, 1.04f, 0.1f, 1.04f); }
                    }
                    else if (cell == Cell.Spikes) { spikePads.Add(c); m.C(P.SteelDark).Box(c.x, 0.015f, c.z, 0.86f, 0.05f, 0.86f); }
                    else if (rng.Next(100) < 5) Clutter(m, c, R);
                }

            // Wysokie ściany z tyłu, niskie murki z przodu, żeby nic nie zasłaniało gracza.
            for (int x = 0; x < W; x++) { var c = Center(x, H - 1); WallPiece(m, c.x, H / 2f + 0.5f, wall, top, trim, x, false, R); m.C(top).Box(c.x, -0.05f, -H / 2f - 0.25f, 0.98f, 0.62f + R(0, 0.1f), 0.5f); }
            for (int y = 0; y < H; y++) { var c = Center(W - 1, y); WallPiece(m, W / 2f + 0.5f, c.z, wall, top, trim, y, true, R); m.C(top).Box(-W / 2f - 0.25f, -0.05f, c.z, 0.5f, 0.62f + R(0, 0.1f), 0.98f); }
            m.C(wall).Box(W / 2f + 0.5f, 1.7f, H / 2f + 0.5f, 1.2f, 3.8f, 1.2f).C(trim).Box(W / 2f + 0.5f, 3.65f, H / 2f + 0.5f, 1.35f, 0.2f, 1.35f);

            var mesh = m.Build("Pokój");
            Art.Part("Bryła", Root, mesh, Vector3.zero);
            roomMesh = mesh;

            // Ciepłe plamy światła pod pochodniami: tania imitacja lamp.
            foreach (var t in torches)
            {
                var g = Art.Part("Poświata", Root, Art.Mesh("dysk", b => b.C(P.White).Arc(0, 1, 360, 28)), new Vector3(Mathf.Min(t.x, W / 2f - 0.4f), 0.045f, Mathf.Min(t.z, H / 2f - 0.4f)), false);
                g.transform.localScale = Vector3.one * 2.1f; g.sharedMaterials = new[] { Art.Fade };
                Art.Tint(g, P.A(Act == 2 ? P.ShadeHot : P.Fire, 0.13f));
            }
            BuildSpikes();
            if (kind == RoomKind.Combat || kind == RoomKind.Elite) for (int i = 0; i < 4 + rng.Next(4); i++) AddUrn();
        }
        Mesh roomMesh;
        bool IsWall(int x, int y) => x >= 0 && y >= 0 && x < W && y < H && Grid[x, y] == Cell.Wall;

        void Clutter(MeshBuilder m, Vector3 c, Func<float, float, float> R)
        {
            float a = R(0, 360);
            switch (rng.Next(4))
            {
                case 0: m.At(c.x, 0, c.z, 0, a).C(P.BoneDark).Box(0, 0.05f, 0, 0.42f, 0.06f, 0.07f).Box(0.1f, 0.05f, 0.18f, 0.07f, 0.06f, 0.36f).Ball(-0.2f, 0.11f, 0.2f, 0.12f, 6).Origin(); break;
                case 1: m.C(P.Bone).Prism(c.x, 0.13f, c.z, 6, 0.07f, 0.06f, 0.26f).Prism(c.x + 0.18f, 0.08f, c.z + 0.1f, 6, 0.06f, 0.05f, 0.16f).Glow(true).C(P.FireHot).Prism(c.x, 0.32f, c.z, 5, 0.035f, 0, 0.12f).Prism(c.x + 0.18f, 0.21f, c.z + 0.1f, 5, 0.03f, 0, 0.1f).Glow(false); break;
                case 2: for (int i = 0; i < 4; i++) m.At(c.x + R(-0.3f, 0.3f), 0, c.z + R(-0.3f, 0.3f), 0, R(0, 90)).C(P.Wall1 + Act * 6).Box(0, 0.08f, 0, R(0.12f, 0.3f), 0.18f, R(0.12f, 0.26f), 0.7f); m.Origin(); break;
                default: m.At(c.x, 0.02f, c.z, 0, a).C(Act == 1 ? P.CapeDark : P.Moss).Prism(0, 0, 0, 7, R(0.25f, 0.42f), 0.2f, 0.03f).Origin(); break;
            }
        }

        void WallPiece(MeshBuilder m, float x, float z, int wall, int top, int trim, int i, bool side, Func<float, float, float> R)
        {
            float h = 3f, w = side ? 1f : 0.985f, d = side ? 0.985f : 1f;
            m.C(wall).Box(x, h / 2 - 0.7f, z, w, h + 1.4f, d);
            m.C(top).Box(x - (side ? 0.06f : 0), 0.22f, z - (side ? 0 : 0.06f), side ? 1f : 1f, 0.44f, side ? 1f : 1f);
            m.C(top).Box(x, h + 0.05f + R(-0.05f, 0.1f), z, w * 1.06f, 0.24f, d * 1.06f);
            if (i % 4 == 1)
            {
                float px = x - (side ? 0.58f : 0), pz = z - (side ? 0 : 0.58f);
                m.C(top).Box(px, h / 2, pz, 0.42f, h, 0.42f, 0.92f).C(trim).Box(px, h + 0.02f, pz, 0.54f, 0.16f, 0.54f).Box(px, 0.5f, pz, 0.5f, 0.1f, 0.5f);
            }
            if (i % 4 == 3 && !(side ? Mathf.Abs(i - H / 2) < 2 : Mathf.Abs(i - W / 4) < 2 || Mathf.Abs(i - (W - 1 - W / 4)) < 2))
            {
                float tx = x - (side ? 0.68f : 0), tz = z - (side ? 0 : 0.68f);
                m.C(P.SteelDark).Prism(tx, 1.55f, tz, 6, 0.05f, 0.13f, 0.4f).Glow(true).C(P.Fire).Prism(tx, 1.92f, tz, 6, 0.11f, 0, 0.36f).C(P.FireHot).Prism(tx, 1.86f, tz, 5, 0.07f, 0, 0.22f).Glow(false);
                torches.Add(new Vector3(tx, 2f, tz));
            }
            else if (i % 4 == 3)
            {
                // miejsce na drzwi, bez ozdób
            }
            else if (i % 8 == 5) { float bx = x - (side ? 0.53f : 0), bz = z - (side ? 0 : 0.53f); m.C(Act == 2 ? P.Robe : P.CapeDark).Box(bx, 1.75f, bz, side ? 0.05f : 0.62f, 1.5f, side ? 0.62f : 0.05f).C(trim).Box(bx, 2.52f, bz, side ? 0.1f : 0.74f, 0.08f, side ? 0.74f : 0.1f); }
        }

        void BuildSpikes()
        {
            if (spikePads.Count == 0) return;
            spikeRoot = new GameObject("Kolce").transform; spikeRoot.SetParent(Root, false);
            var mesh = Art.Mesh("kolce", b => { b.C(P.Steel); for (int i = 0; i < 9; i++) b.Prism((i % 3 - 1) * 0.27f, 0.22f, (i / 3 - 1) * 0.27f, 4, 0.075f, 0, 0.46f); });
            foreach (var p in spikePads) Art.Part("Kolec", spikeRoot, mesh, p);
        }

        void AddUrn()
        {
            int x = 1 + rng.Next(W - 2), y = 1 + rng.Next(H - 2);
            if (Grid[x, y] != Cell.Floor || NearDoor(x, y) || x < 4 && y < 4) return;
            var p = Center(x, y);
            var mesh = Art.Mesh("urna", b => b.C(P.Rust).Prism(0, 0.12f, 0, 7, 0.16f, 0.27f, 0.24f).Prism(0, 0.36f, 0, 7, 0.27f, 0.13f, 0.24f).C(P.Trim2).Prism(0, 0.52f, 0, 7, 0.13f, 0.18f, 0.1f));
            Urns.Add(new Urn { pos = p, view = Art.Part("Urna", Root, mesh, p).transform });
        }

        public void AddDoors(List<DoorData> list)
        {
            var spots = new[] { new Vector3(Center(W / 4, 0).x, 0, H / 2f), new Vector3(Center(W - 1 - W / 4, 0).x, 0, H / 2f), new Vector3(W / 2f, 0, Center(0, H / 2).z) };
            if (list.Count == 1) spots[0] = new Vector3(0, 0, H / 2f);
            var gateMesh = Art.Mesh("brama", b => { b.C(P.SteelDark); for (int i = -2; i <= 2; i++) b.Box(i * 0.3f, 1.1f, 0, 0.09f, 2.2f, 0.09f); b.Box(0, 0.7f, 0, 1.5f, 0.1f, 0.06f).Box(0, 1.6f, 0, 1.5f, 0.1f, 0.06f); });
            for (int i = 0; i < list.Count && i < 3; i++)
            {
                bool side = spots[i].x >= W / 2f - 0.01f;
                var holder = new GameObject("Drzwi").transform; holder.SetParent(Root, false); holder.localPosition = spots[i]; if (side) holder.localRotation = Quaternion.Euler(0, 90, 0);
                int color = ColorOf(list[i]);
                var frame = Art.Mesh("rama" + Act, b => b.C(P.Pit).Box(0, 1.15f, -0.08f, 1.6f, 2.3f, 0.02f).C(P.Trim1 + Act * 6).Box(-0.92f, 1.2f, -0.12f, 0.28f, 2.4f, 0.36f).Box(0.92f, 1.2f, -0.12f, 0.28f, 2.4f, 0.36f).Box(0, 2.52f, -0.12f, 2.3f, 0.32f, 0.42f).C(P.Wall1Top + Act * 6).Box(0, 0.04f, -0.55f, 1.9f, 0.08f, 0.9f));
                Art.Part("Rama", holder, frame, Vector3.zero);
                var gate = Art.Part("Krata", holder, gateMesh, new Vector3(0, 0, -0.18f));
                var glow = Art.Part("Światło", holder, Art.Mesh("drzwiglow", b => b.C(P.White).FlatRect(1.7f, -2.2f, -0.1f)), new Vector3(0, 0.09f, 0), false);
                glow.sharedMaterials = new[] { Art.Fade }; Art.Tint(glow, P.A(color, 0f));
                Doors.Add(new Door { pos = holder.localPosition + (side ? Vector3.left : Vector3.back) * 0.8f, data = list[i], gate = gate.transform, glow = glow });
            }
        }

        public static int ColorOf(DoorData d)
        {
            switch ((RoomKind)d.kind) { case RoomKind.Boss: return P.Danger; case RoomKind.Shop: return P.Gold; case RoomKind.Rest: return P.Heal; case RoomKind.Altar: return P.BloodHot; case RoomKind.Treasure: return P.Gold; }
            switch ((Reward)d.reward) { case Reward.Boon: return d.school < (int)School.Count ? Boons.SchoolColor[d.school] : P.Gold; case Reward.Gold: return P.Gold; case Reward.Heart: return P.BloodHot; case Reward.Spell: return P.ShadeHot; case Reward.Souls: return P.Soul; case Reward.Potion: return P.BloodHot; default: return P.Bone; }
        }

        public void OpenDoors() { foreach (var d in Doors) d.open = true; }
        public bool SpikesUp => SpikeClock % 3.2f > 2.2f;

        public void Tick(float dt, Fx fx)
        {
            SpikeClock += dt;
            foreach (var d in Doors)
                if (d.open && d.slide < 1) { d.slide = Mathf.Min(1, d.slide + dt * 1.6f); d.gate.localPosition = new Vector3(0, -2.4f * d.slide * d.slide, -0.18f); Art.Tint(d.glow, P.A(ColorOf(d.data), 0.4f * d.slide)); }
            if (spikeRoot != null)
            {
                float k = SpikeClock % 3.2f, h = k > 2.2f ? 0f : k > 1.6f ? -0.34f : -0.5f; var p = spikeRoot.localPosition;
                p.y = Mathf.MoveTowards(p.y, h, dt * 6f); spikeRoot.localPosition = p;
            }
            foreach (var pr in Props) if (!pr.used && pr.view != null && pr.bob > 0) { pr.view.localPosition = pr.pos + Vector3.up * (0.85f + Mathf.Sin(SpikeClock * 2.4f + pr.pos.x) * pr.bob); pr.view.Rotate(0, 60 * dt, 0); }
            emberTimer -= dt;
            if (emberTimer <= 0 && torches.Count > 0)
            {
                emberTimer = 0.09f; var t = torches[UnityEngine.Random.Range(0, torches.Count)];
                fx.Mote(t + UnityEngine.Random.insideUnitSphere * 0.08f, new Vector3(UnityEngine.Random.Range(-0.3f, 0.3f), UnityEngine.Random.Range(0.9f, 1.7f), UnityEngine.Random.Range(-0.3f, 0.1f)), UnityEngine.Random.value < 0.5f ? P.Fire : P.FireHot, 0.6f, 0.07f);
            }
        }

        public void Destroy()
        {
            Root.gameObject.SetActive(false);
            UnityEngine.Object.Destroy(roomMesh); UnityEngine.Object.Destroy(Root.gameObject);
        }
    }
}
