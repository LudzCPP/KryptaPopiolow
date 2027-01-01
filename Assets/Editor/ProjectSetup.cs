using System.IO;
using UnityEditor;
using UnityEditor.Build;
using UnityEditor.SceneManagement;
using UnityEngine;
using UnityEngine.Rendering;
using UnityEngine.Rendering.Universal;

namespace Krypta.EditorTools
{
    /// <summary>
    /// Przy pierwszym otwarciu projektu sam ustawia grafikę, materiały, scenę i opcje telefonu.
    /// Można też uruchomić ręcznie z menu Krypta.
    /// </summary>
    [InitializeOnLoad]
    public static class ProjectSetup
    {
        const string Scene = "Assets/Scenes/Gra.unity", Settings = "Assets/Settings", Materials = "Assets/Resources/Materials";

        static ProjectSetup() { EditorApplication.delayCall += () => { if (!File.Exists(Scene) && !Application.isBatchMode && !EditorApplication.isPlayingOrWillChangePlaymode) Run(); }; }

        [MenuItem("Krypta/1. Skonfiguruj projekt")]
        public static void Run()
        {
            if (EditorApplication.isPlayingOrWillChangePlaymode) return;
            AssetDatabase.ImportAsset("Assets/Resources", ImportAssetOptions.ImportRecursive | ImportAssetOptions.ForceUpdate);
            Folder("Assets", "Settings"); Folder("Assets", "Scenes"); Folder("Assets/Resources", "Materials");
            Pipeline(); MakeMaterials(); MakeScene(); Player(); AssetDatabase.SaveAssets(); AssetDatabase.Refresh();
            Debug.Log("Krypta Popiołów: projekt gotowy. Naciśnij Play.");
            InputBackend();
        }

        static void Folder(string parent, string name) { if (!AssetDatabase.IsValidFolder(parent + "/" + name)) AssetDatabase.CreateFolder(parent, name); }

        static void Pipeline()
        {
            string path = Settings + "/KryptaURP.asset", rendererPath = Settings + "/KryptaRenderer.asset";
            var rp = AssetDatabase.LoadAssetAtPath<UniversalRenderPipelineAsset>(path);
            if (rp == null)
            {
                var data = ScriptableObject.CreateInstance<UniversalRendererData>();
                AssetDatabase.CreateAsset(data, rendererPath);
                ResourceReloader.ReloadAllNullIn(data, UniversalRenderPipelineAsset.packagePath);
                data.postProcessData = AssetDatabase.LoadAssetAtPath<PostProcessData>("Packages/com.unity.render-pipelines.universal/Runtime/Data/PostProcessData.asset");
                EditorUtility.SetDirty(data);
                rp = UniversalRenderPipelineAsset.Create(data);
                AssetDatabase.CreateAsset(rp, path);
            }
            rp.supportsHDR = true; rp.msaaSampleCount = 2; rp.shadowDistance = 36; rp.shadowCascadeCount = 1; rp.maxAdditionalLightsCount = 3;
            var so = new SerializedObject(rp);
            SetInt(so, "m_MainLightShadowmapResolution", 2048); SetBool(so, "m_SoftShadowsSupported", true);
            so.ApplyModifiedPropertiesWithoutUndo(); EditorUtility.SetDirty(rp);

            GraphicsSettings.defaultRenderPipeline = rp;
            int level = QualitySettings.GetQualityLevel();
            for (int i = 0; i < QualitySettings.names.Length; i++) { QualitySettings.SetQualityLevel(i, false); QualitySettings.renderPipeline = rp; QualitySettings.vSyncCount = 0; }
            QualitySettings.SetQualityLevel(level, true);
        }
        static void SetInt(SerializedObject o, string n, int v) { var p = o.FindProperty(n); if (p != null) p.intValue = v; }
        static void SetBool(SerializedObject o, string n, bool v) { var p = o.FindProperty(n); if (p != null) p.boolValue = v; }

        static Material Mat(string name, string shader)
        {
            string path = Materials + "/" + name + ".mat"; var s = Shader.Find(shader); var m = AssetDatabase.LoadAssetAtPath<Material>(path);
            if (m == null) { m = new Material(s); AssetDatabase.CreateAsset(m, path); } else m.shader = s;
            EditorUtility.SetDirty(m); return m;
        }

        static void MakeMaterials()
        {
            var lit = Mat("KryptaLit", "Universal Render Pipeline/Simple Lit"); lit.SetFloat("_Smoothness", 0.1f); lit.SetColor("_BaseColor", Color.white);
            var glow = Mat("KryptaGlow", "Universal Render Pipeline/Unlit"); glow.SetColor("_BaseColor", Color.white);
            var fade = Mat("KryptaFade", "Universal Render Pipeline/Unlit");
            fade.SetFloat("_Surface", 1); fade.SetFloat("_Blend", 0); fade.SetFloat("_SrcBlend", (float)BlendMode.SrcAlpha); fade.SetFloat("_DstBlend", (float)BlendMode.OneMinusSrcAlpha);
            fade.SetFloat("_SrcBlendAlpha", (float)BlendMode.One); fade.SetFloat("_DstBlendAlpha", (float)BlendMode.OneMinusSrcAlpha); fade.SetFloat("_ZWrite", 0); fade.SetFloat("_Cull", (float)CullMode.Off);
            fade.EnableKeyword("_SURFACE_TYPE_TRANSPARENT"); fade.SetOverrideTag("RenderType", "Transparent"); fade.renderQueue = (int)RenderQueue.Transparent; fade.SetShaderPassEnabled("ShadowCaster", false); fade.SetShaderPassEnabled("DepthOnly", false);
        }

        static void MakeScene()
        {
            if (!File.Exists(Scene))
            {
                if (!EditorSceneManager.SaveCurrentModifiedScenesIfUserWantsTo()) return;
                var s = EditorSceneManager.NewScene(NewSceneSetup.EmptyScene, NewSceneMode.Single);
                // Mgła musi być włączona w zapisanej scenie, inaczej Unity wytnie ją z shaderów przy budowaniu.
                RenderSettings.fog = true; RenderSettings.fogMode = FogMode.Linear; RenderSettings.skybox = null; RenderSettings.ambientMode = AmbientMode.Trilight;
                new GameObject("Gra uruchamia się sama z Game.cs po naciśnięciu Play");
                EditorSceneManager.SaveScene(s, Scene);
            }
            EditorBuildSettings.scenes = new[] { new EditorBuildSettingsScene(Scene, true) };
        }

        static void Player()
        {
            PlayerSettings.productName = "Krypta Popiołów"; PlayerSettings.companyName = "LudzCPP"; PlayerSettings.bundleVersion = "1.0.0"; PlayerSettings.colorSpace = ColorSpace.Linear;
            PlayerSettings.defaultInterfaceOrientation = UIOrientation.AutoRotation; PlayerSettings.allowedAutorotateToPortrait = false; PlayerSettings.allowedAutorotateToPortraitUpsideDown = false; PlayerSettings.allowedAutorotateToLandscapeLeft = true; PlayerSettings.allowedAutorotateToLandscapeRight = true;
            foreach (var t in new[] { NamedBuildTarget.Android, NamedBuildTarget.iOS }) PlayerSettings.SetApplicationIdentifier(t, "com.ludzcpp.kryptapopiolow");
            PlayerSettings.SetScriptingBackend(NamedBuildTarget.Android, ScriptingImplementation.IL2CPP); PlayerSettings.Android.targetArchitectures = AndroidArchitecture.ARM64;
            var icon = AssetDatabase.LoadAssetAtPath<Texture2D>("Assets/Art/AppIcon.png"); if (icon != null) PlayerSettings.SetIcons(NamedBuildTarget.Unknown, new[] { icon }, IconKind.Any);
        }

        // Nowy system sterowania wymaga jednorazowego restartu edytora.
        static void InputBackend()
        {
            var all = AssetDatabase.LoadAllAssetsAtPath("ProjectSettings/ProjectSettings.asset"); if (all.Length == 0) return;
            var so = new SerializedObject(all[0]); var p = so.FindProperty("activeInputHandler"); if (p == null || p.intValue == 1) return;
            p.intValue = 1; so.ApplyModifiedPropertiesWithoutUndo(); AssetDatabase.SaveAssets();
            if (EditorUtility.DisplayDialog("Krypta Popiołów", "Projekt jest skonfigurowany. Edytor musi się raz uruchomić ponownie, żeby włączyć sterowanie.", "Uruchom ponownie", "Później")) EditorApplication.OpenProject(Directory.GetCurrentDirectory());
        }

        [MenuItem("Krypta/2. Zbuduj APK na Androida")]
        public static void BuildApk()
        {
            if (!BuildPipeline.IsBuildTargetSupported(BuildTargetGroup.Android, BuildTarget.Android)) { EditorUtility.DisplayDialog("Brak modułu Android", "W Unity Hub otwórz Installs, kliknij trybik przy tej wersji, wybierz Add modules i zaznacz Android Build Support razem z SDK, NDK i OpenJDK.", "OK"); return; }
            Directory.CreateDirectory("Builds"); EditorUserBuildSettings.buildAppBundle = false;
            var report = BuildPipeline.BuildPlayer(new BuildPlayerOptions { scenes = new[] { Scene }, locationPathName = "Builds/KryptaPopiolow.apk", target = BuildTarget.Android, targetGroup = BuildTargetGroup.Android, options = BuildOptions.None });
            if (report.summary.result == UnityEditor.Build.Reporting.BuildResult.Succeeded) EditorUtility.RevealInFinder("Builds/KryptaPopiolow.apk");
        }

        [MenuItem("Krypta/Usuń zapis gry")]
        public static void WipeSave() { foreach (var f in new[] { "meta.json", "run.json", "meta.json.tmp", "run.json.tmp" }) { var p = Path.Combine(Application.persistentDataPath, f); if (File.Exists(p)) File.Delete(p); } Debug.Log("Zapis usunięty."); }
        [MenuItem("Krypta/Dodaj 500 dusz (test)")]
        public static void AddSouls() { Save.Load(); Save.Meta.souls += 500; Save.WriteMeta(); Debug.Log("Dodano 500 dusz."); }
    }

    /// <summary>Ustawienia importu ikon i dźwięków.</summary>
    sealed class ImportRules : AssetPostprocessor
    {
        void OnPreprocessTexture()
        {
            if (!assetPath.StartsWith("Assets/Resources/Icons")) return; var t = (TextureImporter)assetImporter;
            t.alphaIsTransparency = true; t.mipmapEnabled = true; t.npotScale = TextureImporterNPOTScale.None; t.textureCompression = TextureImporterCompression.Uncompressed; t.wrapMode = TextureWrapMode.Clamp; t.maxTextureSize = 512;
        }
        void OnPreprocessAudio()
        {
            if (!assetPath.StartsWith("Assets/Resources/Audio")) return; var a = (AudioImporter)assetImporter; bool music = assetPath.Contains("music_"); var s = a.defaultSampleSettings;
            s.loadType = music ? AudioClipLoadType.Streaming : AudioClipLoadType.DecompressOnLoad; s.compressionFormat = music ? AudioCompressionFormat.Vorbis : AudioCompressionFormat.ADPCM; s.quality = 0.6f; a.defaultSampleSettings = s; a.forceToMono = !music;
        }
    }
}
