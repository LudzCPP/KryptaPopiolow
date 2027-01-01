using System;
using System.Collections.Generic;
using UnityEngine;

namespace Krypta
{
    /// <summary>Materiały, siatki, ikony i czcionki. Jedno miejsce, z którego gra bierze wygląd.</summary>
    public static class Art
    {
        public static Material Lit, Glow, Flash, Frozen, Fade;
        public static Material[] LitGlow, FlashPair, FrozenPair;
        public static Font Title, Body;

        static readonly Dictionary<string, Mesh> meshes = new Dictionary<string, Mesh>();
        static readonly Dictionary<string, Sprite> sprites = new Dictionary<string, Sprite>();
        static MaterialPropertyBlock block;
        static readonly int BaseColor = Shader.PropertyToID("_BaseColor");

        public static void Init()
        {
            meshes.Clear(); sprites.Clear();
            block = new MaterialPropertyBlock();
            P.Init();
            Lit = Load("KryptaLit", "Universal Render Pipeline/Simple Lit");
            Glow = Load("KryptaGlow", "Universal Render Pipeline/Unlit");
            Fade = Load("KryptaFade", "Universal Render Pipeline/Unlit");
            Glow.SetColor(BaseColor, new Color(1.22f, 1.22f, 1.22f, 1f));
            Flash = new Material(Glow); Flash.SetTexture("_BaseMap", null); Flash.SetColor(BaseColor, new Color(1.15f, 1.08f, 1f, 1f));
            Frozen = new Material(Lit); Frozen.SetColor(BaseColor, new Color(0.7f, 1.1f, 1.45f, 1f));
            LitGlow = new[] { Lit, Glow }; FlashPair = new[] { Flash, Flash }; FrozenPair = new[] { Frozen, Glow };
            Title = Resources.Load<Font>("Fonts/Cinzel-Bold");
            Body = Resources.Load<Font>("Fonts/AlegreyaSans-Bold");
            var fallback = Title == null || Body == null ? Resources.GetBuiltinResource<Font>("LegacyRuntime.ttf") : null;
            if (Title == null) Title = fallback;
            if (Body == null) Body = fallback;
        }

        // Kopiujemy materiał, żeby zmiany w trakcie gry nie zapisały się w plikach projektu.
        static Material Load(string name, string shader)
        {
            var source = Resources.Load<Material>("Materials/" + name);
            var mat = source != null ? new Material(source) : new Material(Shader.Find(shader));
            mat.SetTexture("_BaseMap", P.Texture);
            return mat;
        }

        public static Mesh Mesh(string key, Action<MeshBuilder> build)
        {
            if (meshes.TryGetValue(key, out var mesh) && mesh != null) return mesh;
            var b = new MeshBuilder();
            build(b);
            return meshes[key] = b.Build(key);
        }

        public static MeshRenderer Part(string name, Transform parent, Mesh mesh, Vector3 pos, bool shadow = true)
        {
            var go = new GameObject(name);
            go.transform.SetParent(parent, false);
            go.transform.localPosition = pos;
            go.AddComponent<MeshFilter>().sharedMesh = mesh;
            var r = go.AddComponent<MeshRenderer>();
            r.sharedMaterials = Mats(mesh);
            r.shadowCastingMode = shadow ? UnityEngine.Rendering.ShadowCastingMode.On : UnityEngine.Rendering.ShadowCastingMode.Off;
            return r;
        }

        static Material[] single;
        public static Material[] Mats(Mesh mesh)
        {
            if (mesh.subMeshCount > 1) return LitGlow;
            if (single == null || single[0] != Lit) single = new[] { Lit };
            return single;
        }

        /// <summary>Ustawia kolor z przezroczystością bez tworzenia kopii materiału.</summary>
        public static void Tint(Renderer r, Color c)
        {
            block.SetColor(BaseColor, c);
            r.SetPropertyBlock(block);
        }

        public static Sprite Icon(string id)
        {
            if (sprites.TryGetValue(id, out var s) && s != null) return s;
            var tex = Resources.Load<Texture2D>("Icons/" + id);
            if (tex == null) { Debug.LogWarning("Brak ikony: " + id); return null; }
            // Panele mają stałe rogi (9-slice), reszta to zwykłe obrazki.
            var border = id.StartsWith("panel") ? new Vector4(28, 28, 28, 28) : Vector4.zero;
            s = Sprite.Create(tex, new Rect(0, 0, tex.width, tex.height), new Vector2(0.5f, 0.5f), 100, 0, SpriteMeshType.FullRect, border);
            return sprites[id] = s;
        }
    }
}
