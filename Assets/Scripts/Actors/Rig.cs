using System.Collections.Generic;
using UnityEngine;

namespace Krypta
{
    public enum Pose { None, Swing, Overhead, Thrust, Cast, Shoot, Spin, Leap }

    /// <summary>Model postaci złożony z części i animowany z kodu, bez plików animacji.</summary>
    public sealed class Rig
    {
        public readonly Transform Root;
        readonly Transform body, head, armL, armR, legL, legR, weapon, tail;
        readonly List<MeshRenderer> parts = new List<MeshRenderer>(); readonly List<Material[]> normal = new List<Material[]>();
        readonly float hip, restWeapon; readonly bool floats, beast; readonly string kind;
        float phase, flash, hurt, recoil; bool frozen; int look;
        public Pose Pose; public float PoseT, PoseHit = 0.4f; public bool Mirror; public float Speed; public float Rise = 0; public float Death = -1; public float Scale = 1; public Vector3 LeanDir;
        public Vector3 WeaponTip => weapon != null ? weapon.TransformPoint(new Vector3(0, -0.9f, 0)) : Root.position + Vector3.up;

        public Rig(Transform host, string kind, float scale)
        {
            this.kind = kind; Scale = scale;
            Root = new GameObject("Postać " + kind).transform; Root.SetParent(host, false); Root.localScale = Vector3.one * scale;
            floats = kind == "ghost" || kind == "mother" || kind == "cultist" || kind == "shaman"; beast = kind == "hound";
            hip = beast ? 0.62f : floats ? 0.72f : 0.7f;
            body = Node("body", Root, new Vector3(0, hip, 0), Body);
            head = Node("head", body, beast ? new Vector3(0, 0.12f, 0.62f) : new Vector3(0, kind == "brute" ? 0.62f : 0.66f, 0.02f), Head);
            float sh = kind == "brute" ? 0.46f : 0.33f;
            if (beast)
            {
                legL = Node("legA", Root, new Vector3(-0.2f, hip, 0.38f), Leg); legR = Node("legB", Root, new Vector3(0.2f, hip, 0.38f), Leg);
                armL = Node("legC", Root, new Vector3(-0.2f, hip, -0.38f), Leg); armR = Node("legD", Root, new Vector3(0.2f, hip, -0.38f), Leg);
            }
            else
            {
                armL = Node("armL", body, new Vector3(-sh, 0.5f, 0), b => Arm(b, false)); armR = Node("armR", body, new Vector3(sh, 0.5f, 0), b => Arm(b, true));
                if (!floats) { legL = Node("legL", Root, new Vector3(-0.15f, hip, 0), Leg); legR = Node("legR", Root, new Vector3(0.15f, hip, 0), Leg); }
                weapon = Node("weapon", armR, new Vector3(0, -0.5f, 0.02f), Weapon);
            }
            if (kind.StartsWith("hero")) tail = Node("cape", body, new Vector3(0, 0.56f, -0.17f), b => b.C(P.Cape).At(0, -0.42f, -0.05f, 6).Box(0, 0, 0, 0.62f, 0.9f, 0.05f, 0.62f).C(P.CapeDark).Box(0, -0.4f, 0, 0.64f, 0.1f, 0.06f));
            restWeapon = kind == "archer" ? 0 : kind == "hero_staff" || kind == "cultist" || kind == "shaman" ? 20 : kind == "hero_axe" || kind == "brute" ? -125 : -70;
        }

        Transform Node(string name, Transform parent, Vector3 pos, System.Action<MeshBuilder> build)
        {
            var mesh = Art.Mesh("rig." + kind + "." + name, build); var r = Art.Part(name, parent, mesh, pos);
            parts.Add(r); normal.Add(Art.Mats(mesh)); return r.transform;
        }

        // ---------- Wygląd części ----------
        void Body(MeshBuilder b)
        {
            switch (kind)
            {
                case "skeleton": case "archer":
                    b.C(P.Bone).Box(0, 0.02f, 0, 0.34f, 0.16f, 0.2f).Box(0, 0.22f, 0, 0.09f, 0.3f, 0.09f).C(P.BoneDark).Box(0, 0.3f, 0.02f, 0.38f, 0.06f, 0.24f).C(P.Bone).Box(0, 0.4f, 0.02f, 0.44f, 0.07f, 0.26f).Box(0, 0.51f, 0.01f, 0.46f, 0.08f, 0.24f);
                    if (kind == "skeleton") b.C(P.SteelDark).Box(0.33f, 0.55f, 0, 0.22f, 0.12f, 0.26f, 0.7f).C(P.Leather).Box(0, -0.12f, 0, 0.36f, 0.2f, 0.22f, 1.1f);
                    else b.C(P.Moss).Box(0, 0.42f, -0.02f, 0.5f, 0.36f, 0.27f, 0.75f).C(P.Leather).At(0.14f, 0.35f, -0.2f, 0, 0, 20).Box(0, 0, 0, 0.13f, 0.5f, 0.12f).C(P.Bone).Box(0, 0.32f, 0, 0.08f, 0.14f, 0.08f).Origin(); break;
                case "king":
                    b.C(P.Bone).Box(0, 0.02f, 0, 0.38f, 0.18f, 0.24f).Box(0, 0.22f, 0, 0.12f, 0.3f, 0.12f).C(P.SteelDark).Box(0, 0.42f, 0, 0.62f, 0.36f, 0.38f, 1.12f).C(P.Gold).Box(0, 0.25f, 0, 0.6f, 0.05f, 0.4f).Box(-0.4f, 0.6f, 0, 0.3f, 0.12f, 0.36f, 0.6f).Box(0.4f, 0.6f, 0, 0.3f, 0.12f, 0.36f, 0.6f).C(P.Robe).Box(0, 0.05f, -0.26f, 0.66f, 1.1f, 0.06f, 0.85f).Box(0, -0.16f, 0.12f, 0.24f, 0.4f, 0.05f).Glow(true).C(P.Ice).Box(0, 0.45f, 0.2f, 0.12f, 0.12f, 0.05f).Glow(false); break;
                case "ghoul":
                    b.At(0, 0.02f, 0, 18).C(P.Ghoul).Box(0, 0.02f, 0, 0.32f, 0.2f, 0.24f).Box(0, 0.3f, 0, 0.48f, 0.42f, 0.32f, 0.9f).C(P.BoneDark); for (int i = 0; i < 3; i++) b.Box(0, 0.14f + i * 0.16f, -0.18f, 0.06f, 0.08f, 0.1f); b.Origin(); break;
                case "brute":
                    b.C(P.Meat).Box(0, 0.1f, 0.02f, 0.72f, 0.42f, 0.56f, 1.1f).Box(0, 0.44f, 0, 0.8f, 0.34f, 0.52f, 0.72f).C(P.Leather).Box(0, 0.02f, 0.27f, 0.5f, 0.6f, 0.08f, 0.75f).Box(0, -0.1f, 0, 0.78f, 0.1f, 0.6f).C(P.Blood).Box(0.08f, 0.04f, 0.32f, 0.18f, 0.16f, 0.02f).C(P.SteelDark).Box(-0.44f, 0.56f, 0, 0.32f, 0.16f, 0.4f, 0.6f); break;
                case "bomber":
                    b.C(P.Ghoul).Ball(0, 0.26f, 0, 0.4f, 8).Glow(true).C(P.Fire).Ball(0.18f, 0.36f, 0.25f, 0.13f, 6).Ball(-0.2f, 0.18f, 0.26f, 0.1f, 6).Ball(0.05f, 0.42f, -0.26f, 0.14f, 6).Glow(false); break;
                case "ghost":
                    b.C(P.Ghost).Prism(0, 0.36f, 0, 7, 0.34f, 0.22f, 0.44f).Prism(0, -0.08f, -0.05f, 7, 0.16f, 0.34f, 0.44f).Prism(0, -0.42f, -0.14f, 6, 0.02f, 0.16f, 0.26f).Glow(true).C(P.Ice).Ball(0, 0.36f, 0.16f, 0.1f, 6).Glow(false); break;
                case "cultist": case "shaman":
                    int r = kind == "cultist" ? P.Robe : P.Cloth, d = kind == "cultist" ? P.RobeDark : P.Leather;
                    b.C(r).Prism(0, -0.32f, 0, 8, 0.42f, 0.24f, 0.72f).Prism(0, 0.28f, 0, 8, 0.25f, 0.29f, 0.5f).C(d).Prism(0, 0.03f, 0, 8, 0.27f, 0.27f, 0.09f).Box(0, -0.3f, 0.3f, 0.16f, 0.6f, 0.08f, 0.8f);
                    if (kind == "shaman") b.C(P.Bone).Box(0, 0.46f, 0.24f, 0.4f, 0.06f, 0.06f).Box(-0.12f, 0.36f, 0.27f, 0.05f, 0.16f, 0.05f).Box(0.12f, 0.36f, 0.27f, 0.05f, 0.16f, 0.05f); break;
                case "mother":
                    b.C(P.CapeDark).Prism(0, -0.3f, 0, 9, 0.62f, 0.26f, 0.8f).C(P.Blood).Prism(0, -0.62f, 0, 9, 0.7f, 0.6f, 0.14f).C(P.Flesh).Prism(0, 0.3f, 0, 8, 0.22f, 0.3f, 0.5f).C(P.CapeDark).Box(0, 0.4f, 0, 0.56f, 0.26f, 0.36f, 0.85f).Glow(true).C(P.BloodHot).Ball(0, 0.4f, 0.2f, 0.09f, 6).Glow(false).C(P.CapeDark).At(-0.4f, 0.5f, -0.25f, 0, 0, 40).Box(0, 0.3f, 0, 0.1f, 0.9f, 0.05f, 0.2f).At(0.4f, 0.5f, -0.25f, 0, 0, -40).Box(0, 0.3f, 0, 0.1f, 0.9f, 0.05f, 0.2f).Origin(); break;
                case "lord":
                    b.C(P.Hood).Box(0, 0.02f, 0, 0.44f, 0.22f, 0.3f).Box(0, 0.38f, 0, 0.64f, 0.5f, 0.42f, 1.12f).Glow(true).C(P.Fire).Box(0, 0.4f, 0.225f, 0.08f, 0.36f, 0.04f).Box(0.13f, 0.44f, 0.22f, 0.18f, 0.05f, 0.04f).Box(-0.13f, 0.34f, 0.22f, 0.18f, 0.05f, 0.04f).Glow(false).C(P.SteelDark).Box(-0.44f, 0.62f, 0, 0.34f, 0.2f, 0.42f, 0.5f).Box(0.44f, 0.62f, 0, 0.34f, 0.2f, 0.42f, 0.5f).C(P.Hood).Box(0, 0.02f, -0.27f, 0.7f, 1.2f, 0.07f, 0.8f); break;
                case "hound":
                    b.C(P.Hound).Box(0, 0, 0.05f, 0.42f, 0.4f, 0.95f, 0.85f).Box(0, 0.05f, 0.42f, 0.5f, 0.46f, 0.36f, 0.8f).Glow(true).C(P.Lava).Box(0, 0.21f, 0.05f, 0.08f, 0.08f, 0.8f).Glow(false).C(P.Hound).At(0, 0.12f, -0.5f, -50).Box(0, 0, -0.18f, 0.09f, 0.09f, 0.42f).Origin(); break;
                default: // bohater
                    b.C(P.Leather).Box(0, 0.02f, 0, 0.36f, 0.2f, 0.24f).C(P.SteelDark).Box(0, 0.34f, 0, 0.42f, 0.46f, 0.28f, 1.16f).C(P.Steel).Box(0, 0.42f, 0.13f, 0.3f, 0.26f, 0.06f, 0.85f).C(P.Gold).Box(0, 0.11f, 0, 0.4f, 0.06f, 0.28f).C(P.Steel).Box(-0.33f, 0.56f, 0, 0.24f, 0.15f, 0.3f, 0.65f).Box(0.33f, 0.56f, 0, 0.24f, 0.15f, 0.3f, 0.65f).C(P.Cape).Box(0, 0.6f, -0.02f, 0.44f, 0.12f, 0.32f).Box(0, -0.18f, 0.1f, 0.2f, 0.34f, 0.05f).Box(0, -0.18f, -0.1f, 0.24f, 0.34f, 0.05f); break;
            }
        }

        void Head(MeshBuilder b)
        {
            void Skull(int eye) { b.C(P.Bone).Box(0, 0.2f, 0, 0.3f, 0.26f, 0.3f, 0.85f).Box(0, 0.05f, 0.04f, 0.2f, 0.1f, 0.2f).C(P.Black).Box(-0.07f, 0.18f, 0.145f, 0.085f, 0.09f, 0.04f).Box(0.07f, 0.18f, 0.145f, 0.085f, 0.09f, 0.04f).Glow(true).C(eye).Box(-0.07f, 0.18f, 0.16f, 0.045f, 0.045f, 0.03f).Box(0.07f, 0.18f, 0.16f, 0.045f, 0.045f, 0.03f).Glow(false); }
            void Hood(int c, int eye) { b.C(c).Prism(0, 0.2f, -0.02f, 7, 0.25f, 0.13f, 0.38f).Box(0, 0.36f, -0.1f, 0.2f, 0.14f, 0.24f, 0.3f).C(P.Black).Box(0, 0.16f, 0.15f, 0.24f, 0.24f, 0.12f, 0.8f).Glow(true).C(eye).Box(-0.055f, 0.18f, 0.215f, 0.055f, 0.03f, 0.02f).Box(0.055f, 0.18f, 0.215f, 0.055f, 0.03f, 0.02f).Glow(false); }
            switch (kind)
            {
                case "skeleton": Skull(P.Fire); b.C(P.SteelDark).Box(0, 0.32f, -0.01f, 0.34f, 0.1f, 0.34f, 0.75f); break;
                case "archer": Skull(P.Heal); b.C(P.Moss).Box(0, 0.28f, -0.05f, 0.36f, 0.2f, 0.34f, 0.6f); break;
                case "king": Skull(P.IceHot); b.C(P.Gold).Prism(0, 0.36f, 0, 8, 0.19f, 0.21f, 0.09f); for (int i = 0; i < 6; i++) { float a = i * Mathf.PI / 3; b.Prism(Mathf.Cos(a) * 0.19f, 0.48f, Mathf.Sin(a) * 0.19f, 4, 0.045f, 0, 0.18f); } break;
                case "ghoul": b.C(P.Ghoul).Box(0, 0.1f, 0.1f, 0.28f, 0.26f, 0.32f, 0.8f).Box(0, -0.02f, 0.18f, 0.2f, 0.08f, 0.2f).C(P.Bone).Box(0, 0.03f, 0.27f, 0.17f, 0.05f, 0.03f).Glow(true).C(P.Danger).Box(-0.08f, 0.14f, 0.255f, 0.05f, 0.04f, 0.03f).Box(0.08f, 0.14f, 0.255f, 0.05f, 0.04f, 0.03f).Glow(false); break;
                case "brute": b.C(P.Cloth).Box(0, 0.12f, 0.06f, 0.32f, 0.32f, 0.32f, 0.8f).C(P.Black).Box(0, 0.13f, 0.22f, 0.24f, 0.06f, 0.03f).Glow(true).C(P.Danger).Box(-0.06f, 0.13f, 0.235f, 0.04f, 0.03f, 0.02f).Box(0.06f, 0.13f, 0.235f, 0.04f, 0.03f, 0.02f).Glow(false); break;
                case "bomber": b.C(P.Ghoul).Box(0, 0.08f, 0.05f, 0.24f, 0.2f, 0.24f, 0.8f).Glow(true).C(P.FireHot).Box(-0.06f, 0.1f, 0.165f, 0.05f, 0.05f, 0.02f).Box(0.06f, 0.1f, 0.165f, 0.05f, 0.05f, 0.02f).Glow(false); break;
                case "ghost": Hood(P.Ghost, P.IceHot); break;
                case "cultist": Hood(P.Robe, P.ShadeHot); break;
                case "shaman": Skull(P.Heal); b.C(P.BoneDark).At(-0.16f, 0.32f, 0, 0, 0, 35).Prism(0, 0.16f, 0, 5, 0.05f, 0, 0.4f).At(0.16f, 0.32f, 0, 0, 0, -35).Prism(0, 0.16f, 0, 5, 0.05f, 0, 0.4f).Origin().C(P.Cloth).Box(0, 0.24f, -0.1f, 0.38f, 0.3f, 0.24f, 0.7f); break;
                case "mother": b.C(P.Flesh).Box(0, 0.16f, 0.02f, 0.26f, 0.3f, 0.26f, 0.85f).C(P.CapeDark).Box(0, 0.26f, -0.06f, 0.34f, 0.24f, 0.28f, 0.7f).Box(0, -0.05f, -0.15f, 0.36f, 0.6f, 0.1f, 0.8f).Glow(true).C(P.BloodHot).Box(-0.06f, 0.16f, 0.15f, 0.06f, 0.03f, 0.02f).Box(0.06f, 0.16f, 0.15f, 0.06f, 0.03f, 0.02f).Glow(false).C(P.Gold); for (int i = -2; i <= 2; i++) b.At(i * 0.09f, 0.38f, 0, 0, 0, -i * 16).Prism(0, 0.12f, 0, 4, 0.03f, 0, 0.3f - Mathf.Abs(i) * 0.05f); b.Origin(); break;
                case "lord": b.C(P.Hood).Box(0, 0.16f, 0, 0.32f, 0.34f, 0.32f, 0.8f).C(P.SteelDark).Box(0, 0.3f, 0.02f, 0.36f, 0.1f, 0.36f).Glow(true).C(P.FireHot).Box(0, 0.17f, 0.15f, 0.22f, 0.045f, 0.04f).C(P.Fire).Prism(0, 0.5f, -0.03f, 6, 0.12f, 0, 0.36f).Prism(0.1f, 0.42f, -0.02f, 5, 0.07f, 0, 0.24f).Prism(-0.1f, 0.42f, -0.02f, 5, 0.07f, 0, 0.24f).Glow(false).C(P.BoneDark).At(-0.18f, 0.3f, 0, 0, 0, 50).Prism(0, 0.2f, 0, 5, 0.06f, 0, 0.44f).At(0.18f, 0.3f, 0, 0, 0, -50).Prism(0, 0.2f, 0, 5, 0.06f, 0, 0.44f).Origin(); break;
                case "hound": b.C(P.Hound).Box(0, 0.06f, 0.08f, 0.3f, 0.28f, 0.32f, 0.85f).Box(0, 0, 0.32f, 0.2f, 0.16f, 0.26f, 0.85f).C(P.BoneDark).At(-0.12f, 0.2f, 0, -30).Prism(0, 0.08f, 0, 4, 0.05f, 0, 0.24f).At(0.12f, 0.2f, 0, -30).Prism(0, 0.08f, 0, 4, 0.05f, 0, 0.24f).Origin().Glow(true).C(P.FireHot).Box(-0.09f, 0.1f, 0.245f, 0.06f, 0.05f, 0.03f).Box(0.09f, 0.1f, 0.245f, 0.06f, 0.05f, 0.03f).C(P.Lava).Box(0, -0.03f, 0.455f, 0.12f, 0.04f, 0.02f).Glow(false); break;
                default: Hood(P.Cape, P.FireHot); break;
            }
        }

        void Arm(MeshBuilder b, bool right)
        {
            switch (kind)
            {
                case "skeleton": case "archer": case "king": b.C(P.Bone).Box(0, -0.12f, 0, 0.08f, 0.26f, 0.08f).C(P.BoneDark).Box(0, -0.36f, 0, 0.07f, 0.24f, 0.07f).C(P.Bone).Box(0, -0.5f, 0, 0.11f, 0.1f, 0.11f); if (kind == "archer" && !right) b.C(P.Wood).At(0, -0.52f, 0.02f).Box(0, 0.03f, 0.06f, 0.05f, 0.05f, 0.4f).Box(0, -0.03f, 0.36f, 0.05f, 0.05f, 0.28f).Box(0, -0.03f, -0.24f, 0.05f, 0.05f, 0.28f).Origin(); break;
                case "ghoul": b.C(P.Ghoul).Box(0, -0.16f, 0.02f, 0.13f, 0.34f, 0.13f).Box(0, -0.44f, 0.06f, 0.11f, 0.32f, 0.11f).C(P.Bone); for (int i = -1; i <= 1; i++) b.Prism(i * 0.045f, -0.66f, 0.08f, 4, 0, 0.025f, 0.16f); break;
                case "brute": b.C(P.Meat).Box(0, -0.16f, 0, 0.27f, 0.4f, 0.28f, 1.1f).Box(0, -0.44f, 0.02f, 0.24f, 0.28f, 0.24f).C(P.Leather).Box(0, -0.42f, 0.02f, 0.27f, 0.12f, 0.27f); break;
                case "bomber": b.C(P.Ghoul).Box(0, -0.18f, 0, 0.09f, 0.4f, 0.09f); break;
                case "ghost": b.C(P.Ghost).Box(0, -0.2f, 0.02f, 0.12f, 0.46f, 0.12f, 0.8f).C(P.IceHot).Box(0, -0.46f, 0.04f, 0.09f, 0.12f, 0.08f); break;
                case "cultist": b.C(P.Robe).Prism(0, -0.2f, 0, 6, 0.13f, 0.08f, 0.46f).C(P.Flesh).Box(0, -0.46f, 0, 0.08f, 0.1f, 0.08f); break;
                case "shaman": b.C(P.Cloth).Prism(0, -0.2f, 0, 6, 0.12f, 0.08f, 0.42f).C(P.Bone).Box(0, -0.46f, 0, 0.09f, 0.12f, 0.09f); break;
                case "mother": b.C(P.Flesh).Box(0, -0.24f, 0, 0.09f, 0.52f, 0.09f).C(P.Blood); for (int i = -1; i <= 1; i++) b.Prism(i * 0.04f, -0.6f, 0.02f, 4, 0, 0.02f, 0.24f); break;
                case "lord": b.C(P.Hood).Box(0, -0.18f, 0, 0.19f, 0.4f, 0.2f).C(P.SteelDark).Box(0, -0.42f, 0, 0.21f, 0.24f, 0.22f).Glow(true).C(P.Fire).Box(0, -0.3f, 0.09f, 0.12f, 0.04f, 0.04f).Glow(false); break;
                default: b.C(P.Leather).Box(0, -0.16f, 0, 0.13f, 0.3f, 0.14f).C(P.Steel).Box(0, -0.36f, 0, 0.15f, 0.2f, 0.16f, 0.9f).C(P.Leather).Box(0, -0.49f, 0, 0.12f, 0.1f, 0.12f); if (!right && kind == "hero_daggers") Blade(b, 0.55f, 0.07f, P.ShadeHot, -0.5f); break;
            }
        }

        void Leg(MeshBuilder b)
        {
            switch (kind)
            {
                case "skeleton": case "archer": case "king": b.C(P.Bone).Box(0, -0.18f, 0, 0.09f, 0.34f, 0.09f).C(P.BoneDark).Box(0, -0.48f, 0, 0.08f, 0.3f, 0.08f).C(kind == "archer" ? P.Bone : P.SteelDark).Box(0, -0.64f, 0.05f, 0.13f, 0.11f, 0.24f); break;
                case "ghoul": case "bomber": b.C(P.Ghoul).Box(0, -0.2f, 0.04f, 0.15f, 0.36f, 0.16f).Box(0, -0.48f, 0, 0.11f, 0.3f, 0.11f).Box(0, -0.65f, 0.06f, 0.14f, 0.09f, 0.26f); break;
                case "brute": b.C(P.Leather).Box(0, -0.2f, 0, 0.27f, 0.4f, 0.3f).C(P.Meat).Box(0, -0.48f, 0, 0.22f, 0.24f, 0.24f).C(P.Leather).Box(0, -0.63f, 0.04f, 0.26f, 0.13f, 0.36f); break;
                case "hound": b.C(P.Hound).Box(0, -0.16f, 0, 0.14f, 0.36f, 0.18f).Box(0, -0.42f, 0.03f, 0.1f, 0.3f, 0.1f).C(P.Black).Box(0, -0.57f, 0.07f, 0.14f, 0.09f, 0.2f); break;
                case "lord": b.C(P.Hood).Box(0, -0.2f, 0, 0.21f, 0.38f, 0.23f).C(P.SteelDark).Box(0, -0.46f, 0.01f, 0.2f, 0.28f, 0.22f).Box(0, -0.63f, 0.06f, 0.22f, 0.13f, 0.34f); break;
                default: b.C(P.Hood).Box(0, -0.17f, 0, 0.17f, 0.36f, 0.18f).C(P.Leather).Box(0, -0.48f, 0.01f, 0.16f, 0.3f, 0.18f).Box(0, -0.63f, 0.06f, 0.17f, 0.13f, 0.29f); break;
            }
        }

        static void Blade(MeshBuilder b, float len, float w, int edge, float y) { b.C(P.Leather).Box(0, y, 0, 0.05f, 0.16f, 0.05f).C(P.Gold).Box(0, y - 0.09f, 0, 0.05f, 0.05f, w * 2.6f).C(P.Steel).Box(0, y - 0.12f - len / 2, 0, 0.035f, len, w * 1.5f).Glow(true).C(edge).Box(0, y - 0.12f - len / 2, 0, 0.045f, len * 0.86f, w * 0.35f).Glow(false).C(P.Steel).At(0, y - 0.12f - len, 0, 180).Prism(0, 0.07f, 0, 4, w, 0, 0.16f).Origin(); }

        void Weapon(MeshBuilder b)
        {
            switch (kind)
            {
                case "hero_axe": b.C(P.Wood).Prism(0, -0.35f, 0, 6, 0.035f, 0.035f, 1.3f).C(P.Steel).Box(0, -0.85f, 0.2f, 0.06f, 0.46f, 0.3f, 0.7f).Box(0, -0.85f, -0.13f, 0.05f, 0.2f, 0.16f).Glow(true).C(P.Fire).Box(0, -0.85f, 0.37f, 0.03f, 0.42f, 0.05f).Glow(false); break;
                case "hero_daggers": Blade(b, 0.55f, 0.07f, P.ShadeHot, 0); break;
                case "hero_staff": b.C(P.Wood).Prism(0, -0.05f, 0, 6, 0.035f, 0.035f, 1.6f).C(P.Gold).Prism(0, -0.8f, 0, 6, 0.09f, 0.05f, 0.12f).Glow(true).C(P.ShadeHot).Ball(0, -0.96f, 0, 0.13f, 7).Glow(false); break;
                case "skeleton": b.C(P.Leather).Box(0, 0, 0, 0.05f, 0.16f, 0.05f).C(P.Rust).Box(0, -0.08f, 0, 0.05f, 0.04f, 0.2f).C(P.SteelDark).Box(0, -0.42f, 0, 0.035f, 0.66f, 0.1f, 0.6f); break;
                case "king": b.C(P.Gold).Box(0, -0.06f, 0, 0.07f, 0.06f, 0.42f).C(P.Leather).Box(0, 0.06f, 0, 0.06f, 0.24f, 0.06f).C(P.Steel).Box(0, -0.62f, 0, 0.05f, 1.1f, 0.2f, 1.3f).Glow(true).C(P.Ice).Box(0, -0.62f, 0, 0.065f, 0.95f, 0.05f).Glow(false); break;
                case "brute": b.C(P.Wood).Box(0, 0, 0, 0.07f, 0.3f, 0.07f).C(P.Steel).Box(0, -0.42f, 0.08f, 0.05f, 0.62f, 0.34f).C(P.Blood).Box(0, -0.42f, 0.25f, 0.06f, 0.56f, 0.05f); break;
                case "lord": b.C(P.Hood).Box(0, 0.05f, 0, 0.07f, 0.3f, 0.07f).Box(0, -0.1f, 0, 0.09f, 0.08f, 0.44f).Glow(true).C(P.Fire).Box(0, -0.68f, 0, 0.05f, 1.12f, 0.2f, 1.2f).C(P.FireHot).Box(0, -0.68f, 0, 0.065f, 1f, 0.07f).Glow(false); break;
                case "cultist": b.C(P.Wood).Prism(0, -0.02f, 0, 5, 0.03f, 0.03f, 1.3f).Glow(true).C(P.ShadeHot).Ball(0, -0.72f, 0, 0.1f, 6).Glow(false); break;
                case "shaman": b.C(P.Wood).Prism(0, -0.02f, 0, 5, 0.03f, 0.03f, 1.4f).C(P.Bone).Box(0, -0.76f, 0, 0.18f, 0.2f, 0.18f, 0.8f).Glow(true).C(P.Heal).Box(-0.05f, -0.76f, 0.09f, 0.04f, 0.04f, 0.03f).Box(0.05f, -0.76f, 0.09f, 0.04f, 0.04f, 0.03f).Glow(false); break;
                default: b.C(P.Black).Box(0, 0, 0, 0.01f, 0.01f, 0.01f); break;
            }
        }

        // ---------- Animacja ----------
        public void Flash(Vector3 dir) { flash = 0.09f; hurt = 1f; LeanDir = dir; }
        public void Kick() => recoil = 1f;
        public void Frozen(bool on) => frozen = on;

        void Materials()
        {
            int want = flash > 0 ? 1 : frozen ? 2 : 0; if (want == look) return; look = want;
            for (int i = 0; i < parts.Count; i++) { int n = normal[i].Length; parts[i].sharedMaterials = want == 0 ? normal[i] : want == 1 ? (n > 1 ? Art.FlashPair : flashOne ?? (flashOne = new[] { Art.Flash })) : (n > 1 ? Art.FrozenPair : frozenOne ?? (frozenOne = new[] { Art.Frozen })); }
        }
        Material[] flashOne, frozenOne;

        static float Smooth(float t) { t = Mathf.Clamp01(t); return t * t * (3 - 2 * t); }

        public void Tick(float dt, Vector3 pos, Vector3 facing)
        {
            flash -= dt; hurt = Mathf.MoveTowards(hurt, 0, dt * 5f); recoil = Mathf.MoveTowards(recoil, 0, dt * 6f); Materials();
            if (frozen) dt = 0;
            phase += dt * (Speed > 0.05f ? 3.5f + Speed * 7.5f : 1.9f);
            float s = Mathf.Sin(phase), move = Mathf.Clamp01(Speed);
            float bob = floats ? Mathf.Sin(phase * 0.6f) * 0.07f : move > 0.05f ? Mathf.Abs(Mathf.Cos(phase)) * 0.07f * move : Mathf.Sin(phase) * 0.018f;
            var yaw = facing.sqrMagnitude > 0.001f ? Quaternion.LookRotation(facing) : Root.rotation;

            if (Death >= 0)
            {
                Death += dt; float k = Smooth(Death / 0.35f), sink = Mathf.Max(0, Death - 0.75f);
                Root.position = pos + Vector3.up * (0.12f * k * Scale - sink * 1.4f); Root.rotation = yaw * Quaternion.Euler(-86 * k, 0, 0); return;
            }
            Root.position = pos + Vector3.up * (Rise * Scale * 1.7f); Root.rotation = yaw;
            var lean = Vector3.zero;
            if (hurt > 0) { var l = Root.InverseTransformDirection(LeanDir); lean = new Vector3(l.z, 0, -l.x) * hurt * 22f; }

            // Domyślna poza chodu.
            float legSwing = s * 38 * move, armSwing = s * 26 * move, bx = move * 9, by = s * 5 * move;
            Vector3 aR = new Vector3(8 - armSwing, 0, 7), aL = new Vector3(8 + armSwing, 0, -7); float wx = restWeapon; float hop = 0;
            if (kind == "ghoul") { aR = new Vector3(-28 - armSwing, 0, 4); aL = new Vector3(-28 + armSwing, 0, -4); }
            if (kind == "bomber") { aR = new Vector3(-150 + s * 20, 0, 12); aL = new Vector3(-150 - s * 20, 0, -12); }
            if (kind == "ghost") { aR = new Vector3(-55 + s * 8, 0, 8); aL = new Vector3(-55 - s * 8, 0, -8); }
            if (kind == "archer") aL = new Vector3(-20 + armSwing, 0, -7);
            float wind = Smooth(PoseT / Mathf.Max(0.01f, PoseHit)), strike = PoseT < PoseHit ? 0 : Smooth((PoseT - PoseHit) / 0.22f), rest = Smooth((PoseT - 0.72f) / 0.28f), w = Mathf.Max(wind, strike) * (1 - rest);
            float side = Mirror ? -1 : 1;
            switch (Pose)
            {
                case Pose.Swing: { float y = Mathf.Lerp(85 * side, -95 * side, strike); aR = Vector3.Lerp(aR, new Vector3(-86, y, 0), w); aL = Vector3.Lerp(aL, new Vector3(30, 0, -35), w); wx = Mathf.Lerp(wx, 0, w); by = Mathf.Lerp(by, Mathf.Lerp(38 * side, -34 * side, strike), w); bx += 10 * strike * (1 - rest); break; }
                case Pose.Overhead: { float x = Mathf.Lerp(-195, -48, strike); aR = Vector3.Lerp(aR, new Vector3(x, -8, 0), w); aL = Vector3.Lerp(aL, new Vector3(x, 8, 0), w * 0.85f); wx = Mathf.Lerp(wx, -8, w); bx = Mathf.Lerp(bx, Mathf.Lerp(-14, 30, strike), w); break; }
                case Pose.Thrust: aR = Vector3.Lerp(aR, new Vector3(-88, 0, 0), w); wx = Mathf.Lerp(wx, 0, w); by = Mathf.Lerp(by, Mathf.Lerp(40, -22, strike), w); bx += 16 * strike * (1 - rest); if (kind == "ghoul") aL = aR; break;
                case Pose.Cast: aR = Vector3.Lerp(aR, new Vector3(Mathf.Lerp(-165, -80, strike), 0, 10), w); aL = Vector3.Lerp(aL, new Vector3(Mathf.Lerp(-150, -80, strike), 0, -10), w); bx = Mathf.Lerp(bx, Mathf.Lerp(-12, 12, strike), w); break;
                case Pose.Shoot: aL = Vector3.Lerp(aL, new Vector3(-90, 0, 0), w); aR = Vector3.Lerp(aR, new Vector3(-90, Mathf.Lerp(-30, 30, wind), 0), w); by = Mathf.Lerp(by, -30, w); break;
                case Pose.Spin: aR = new Vector3(-88, 78, 0); aL = new Vector3(-80, -70, 0); wx = 0; Root.rotation = yaw * Quaternion.Euler(0, PoseT * 360 * 4, 0); break;
                case Pose.Leap: hop = strike > 0 ? Mathf.Sin(Mathf.Clamp01((PoseT - PoseHit) / (1 - PoseHit)) * Mathf.PI) * 0.55f : -0.12f * wind; aR = Vector3.Lerp(aR, new Vector3(-130, 0, 12), w); aL = Vector3.Lerp(aL, new Vector3(-130, 0, -12), w); bx = Mathf.Lerp(bx, 38, strike * (1 - rest)); break;
            }
            body.localPosition = new Vector3(0, hip + bob + hop, 0);
            body.localRotation = Quaternion.Euler(lean.x + bx * (beast ? 0.2f : 1) - recoil * 6, beast ? 0 : by, lean.z);
            head.localRotation = Quaternion.Euler(-bx * 0.6f, -by * 0.7f, 0);
            if (beast) { float g = s * 34 * move; legL.localRotation = Quaternion.Euler(g, 0, 0); legR.localRotation = Quaternion.Euler(-g, 0, 0); armL.localRotation = Quaternion.Euler(-g, 0, 0); armR.localRotation = Quaternion.Euler(g, 0, 0); return; }
            armR.localRotation = Quaternion.Euler(aR); armL.localRotation = Quaternion.Euler(aL);
            if (weapon != null) weapon.localRotation = Quaternion.Euler(wx, 0, 0);
            if (legL != null) { legL.localRotation = Quaternion.Euler(legSwing, 0, 0); legR.localRotation = Quaternion.Euler(-legSwing, 0, 0); legL.localPosition = new Vector3(-0.15f, hip + hop, 0); legR.localPosition = new Vector3(0.15f, hip + hop, 0); }
            if (tail != null) tail.localRotation = Quaternion.Euler(8 + move * 34 + s * 5, 0, s * 3);
        }

        public void Destroy() { if (Root != null) Object.Destroy(Root.gameObject); }
    }
}
