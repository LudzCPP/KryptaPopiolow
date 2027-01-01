using System.Collections.Generic;
using UnityEngine;

namespace Krypta
{
    /// <summary>
    /// Buduje kanciaste modele low-poly z kodu. Kolor to pole palety, więc cały model
    /// (a nawet cały pokój) używa jednego materiału. Glow kieruje ściany do świecącej podsiatki.
    /// </summary>
    public sealed class MeshBuilder
    {
        readonly List<Vector3> verts = new List<Vector3>();
        readonly List<Vector3> normals = new List<Vector3>();
        readonly List<Vector2> uvs = new List<Vector2>();
        readonly List<int> lit = new List<int>();
        readonly List<int> glowTris = new List<int>();

        Matrix4x4 m = Matrix4x4.identity;
        bool glow;
        Vector2 uv;

        public MeshBuilder C(int color) { uv = P.UV(color); return this; }
        public MeshBuilder Glow(bool on) { glow = on; return this; }
        public MeshBuilder At(float x, float y, float z, float rx = 0, float ry = 0, float rz = 0)
        {
            m = Matrix4x4.TRS(new Vector3(x, y, z), Quaternion.Euler(rx, ry, rz), Vector3.one);
            return this;
        }
        public MeshBuilder Origin() { m = Matrix4x4.identity; return this; }

        // Punkty podajemy lokalnie. Ściana jest odwracana tak, by patrzyła od punktu "inside".
        void Tri(Vector3 a, Vector3 b, Vector3 c, Vector3 inside)
        {
            a = m.MultiplyPoint3x4(a); b = m.MultiplyPoint3x4(b); c = m.MultiplyPoint3x4(c);
            inside = m.MultiplyPoint3x4(inside);
            var n = Vector3.Cross(b - a, c - a);
            if (n.sqrMagnitude < 1e-12f) return;
            if (Vector3.Dot(n, (a + b + c) / 3f - inside) < 0) { var t = b; b = c; c = t; n = -n; }
            n.Normalize();
            int i = verts.Count;
            verts.Add(a); verts.Add(b); verts.Add(c);
            for (int k = 0; k < 3; k++) { normals.Add(n); uvs.Add(uv); }
            var list = glow ? glowTris : lit;
            list.Add(i); list.Add(i + 1); list.Add(i + 2);
        }

        void Quad(Vector3 a, Vector3 b, Vector3 c, Vector3 d, Vector3 inside) { Tri(a, b, c, inside); Tri(a, c, d, inside); }

        /// <summary>Pudełko o środku (x,y,z). taper zwęża górę: 1 to zwykły sześcian, 0 to ostrosłup.</summary>
        public MeshBuilder Box(float x, float y, float z, float w, float h, float d, float taper = 1f)
        {
            var c = new Vector3(x, y, z);
            float hx = w / 2, hy = h / 2, hz = d / 2, tx = hx * taper, tz = hz * taper;
            var b0 = c + new Vector3(-hx, -hy, -hz); var b1 = c + new Vector3(hx, -hy, -hz);
            var b2 = c + new Vector3(hx, -hy, hz); var b3 = c + new Vector3(-hx, -hy, hz);
            var t0 = c + new Vector3(-tx, hy, -tz); var t1 = c + new Vector3(tx, hy, -tz);
            var t2 = c + new Vector3(tx, hy, tz); var t3 = c + new Vector3(-tx, hy, tz);
            Quad(b0, b1, b2, b3, c); Quad(t0, t1, t2, t3, c);
            Quad(b0, b1, t1, t0, c); Quad(b1, b2, t2, t1, c); Quad(b2, b3, t3, t2, c); Quad(b3, b0, t0, t3, c);
            return this;
        }

        /// <summary>Pionowy graniastosłup lub stożek: n boków, promień dołu r0, promień góry r1.</summary>
        public MeshBuilder Prism(float x, float y, float z, int n, float r0, float r1, float h, float turn = 0)
        {
            var c = new Vector3(x, y, z);
            Vector3 lo = c + Vector3.down * (h / 2), hi = c + Vector3.up * (h / 2);
            for (int i = 0; i < n; i++)
            {
                float a = (i + turn) * Mathf.PI * 2 / n, b = (i + 1 + turn) * Mathf.PI * 2 / n;
                var da = new Vector3(Mathf.Cos(a), 0, Mathf.Sin(a)); var db = new Vector3(Mathf.Cos(b), 0, Mathf.Sin(b));
                Quad(lo + da * r0, lo + db * r0, hi + db * r1, hi + da * r1, c);
                Tri(lo, lo + da * r0, lo + db * r0, c);
                Tri(hi, hi + da * r1, hi + db * r1, c);
            }
            return this;
        }

        public MeshBuilder Ball(float x, float y, float z, float r, int n = 7, float sy = 1f)
        {
            var c = new Vector3(x, y, z);
            int rows = Mathf.Max(3, n / 2 + 1);
            for (int j = 0; j < rows; j++)
                for (int i = 0; i < n; i++)
                    Quad(S(i, j), S(i + 1, j), S(i + 1, j + 1), S(i, j + 1), c);
            return this;

            Vector3 S(int i, int j)
            {
                float a = i * Mathf.PI * 2 / n, p = j * Mathf.PI / rows;
                return c + new Vector3(Mathf.Cos(a) * Mathf.Sin(p), Mathf.Cos(p) * sy, Mathf.Sin(a) * Mathf.Sin(p)) * r;
            }
        }

        /// <summary>Płaski łuk (wycinek pierścienia) patrzący w górę. Kąt 0 to przód (+z).</summary>
        public MeshBuilder Arc(float inner, float outer, float degrees, int seg)
        {
            for (int i = 0; i < seg; i++)
            {
                float a = Mathf.Deg2Rad * (-degrees / 2 + degrees * i / seg), b = Mathf.Deg2Rad * (-degrees / 2 + degrees * (i + 1) / seg);
                var da = new Vector3(Mathf.Sin(a), 0, Mathf.Cos(a)); var db = new Vector3(Mathf.Sin(b), 0, Mathf.Cos(b));
                var below = (da + db) * (inner + outer) * 0.25f + Vector3.down;
                Quad(da * inner, db * inner, db * outer, da * outer, below);
            }
            return this;
        }

        public MeshBuilder FlatRect(float w, float zFrom, float zTo)
        {
            Quad(new Vector3(-w / 2, 0, zFrom), new Vector3(w / 2, 0, zFrom), new Vector3(w / 2, 0, zTo), new Vector3(-w / 2, 0, zTo), new Vector3(0, -1, (zFrom + zTo) / 2));
            return this;
        }

        public Mesh Build(string name)
        {
            var mesh = new Mesh { name = name };
            if (verts.Count > 65000) mesh.indexFormat = UnityEngine.Rendering.IndexFormat.UInt32;
            mesh.SetVertices(verts); mesh.SetNormals(normals); mesh.SetUVs(0, uvs);
            if (glowTris.Count == 0) { mesh.subMeshCount = 1; mesh.SetTriangles(lit, 0); }
            else { mesh.subMeshCount = 2; mesh.SetTriangles(lit, 0); mesh.SetTriangles(glowTris, 1); }
            mesh.RecalculateBounds();
            return mesh;
        }
    }
}
