using UnityEngine;
using UnityEngine.Rendering;
using UnityEngine.Rendering.Universal;

namespace Krypta
{
    /// <summary>Izometryczna kamera, światło i postprocessing.</summary>
    public sealed class CameraRig
    {
        public const float Yaw = 45f;
        public static readonly Vector3 Right = new Vector3(0.7071f, 0, -0.7071f), Up = new Vector3(0.7071f, 0, 0.7071f);

        public readonly Camera Cam;
        public readonly Light Sun, Torch, Burst;
        readonly Transform t;
        Vector3 focus; float shake, zoom = 1f, zoomTarget = 1f, orbit, burstLife;
        readonly Bloom bloom; readonly Vignette vignette; readonly ColorAdjustments grade;
        float hurt;

        public CameraRig(Transform host)
        {
            foreach (var c in Camera.allCameras) c.gameObject.SetActive(false);
            var go = new GameObject("Kamera"); go.transform.SetParent(host, false); go.tag = "MainCamera";
            t = go.transform;
            Cam = go.AddComponent<Camera>();
            Cam.fieldOfView = 32; Cam.nearClipPlane = 3; Cam.farClipPlane = 70;
            Cam.clearFlags = CameraClearFlags.SolidColor; Cam.backgroundColor = P.FromHex("08070C");
            Cam.allowHDR = true;
            go.AddComponent<AudioListener>();
            var extra = Cam.GetUniversalAdditionalCameraData();
            extra.renderPostProcessing = true;

            Sun = MakeLight(host, "Księżyc", LightType.Directional, P.FromHex("BFCBFF"), 1.05f);
            Sun.transform.rotation = Quaternion.Euler(52, 5, 0);
            Sun.shadows = LightShadows.Soft; Sun.shadowStrength = 0.75f;
            Torch = MakeLight(host, "Pochodnia", LightType.Point, P.FromHex("FFB46B"), 9f); Torch.range = 8.5f;
            Burst = MakeLight(host, "Błysk", LightType.Point, Color.white, 0f); Burst.range = 7f;

            var vol = new GameObject("Postprocessing").AddComponent<Volume>();
            vol.transform.SetParent(host, false); vol.isGlobal = true;
            var profile = ScriptableObject.CreateInstance<VolumeProfile>(); vol.profile = profile;
            bloom = profile.Add<Bloom>(true); bloom.threshold.Override(1.05f); bloom.intensity.Override(0.55f); bloom.scatter.Override(0.6f);
            vignette = profile.Add<Vignette>(true); vignette.intensity.Override(0.28f); vignette.smoothness.Override(0.45f); vignette.color.Override(Color.black);
            grade = profile.Add<ColorAdjustments>(true); grade.postExposure.Override(0.15f); grade.contrast.Override(10f); grade.saturation.Override(8f);
            var tone = profile.Add<Tonemapping>(true); tone.mode.Override(TonemappingMode.Neutral);
        }

        static Light MakeLight(Transform host, string name, LightType type, Color c, float power)
        {
            var go = new GameObject(name); go.transform.SetParent(host, false);
            var l = go.AddComponent<Light>(); l.type = type; l.color = c; l.intensity = power; l.shadows = LightShadows.None;
            return l;
        }

        /// <summary>Nastrój aktu: chłodna krypta, krwawe katakumby, fioletowa otchłań.</summary>
        public void SetMood(int act)
        {
            string[] sun = { "C3CFF2", "F6CDBB", "D2C4F4" }, sky = { "4A5068", "5C4A4E", "504A6C" }, mid = { "343745", "3C3136", "373148" }, low = { "221E22", "261A1A", "1E1828" }, fog = { "0C0E18", "160A0D", "100A20" };
            Sun.color = P.FromHex(sun[act]);
            RenderSettings.ambientMode = AmbientMode.Trilight;
            RenderSettings.ambientSkyColor = P.FromHex(sky[act]); RenderSettings.ambientEquatorColor = P.FromHex(mid[act]); RenderSettings.ambientGroundColor = P.FromHex(low[act]);
            RenderSettings.fog = true; RenderSettings.fogMode = FogMode.Linear; RenderSettings.fogColor = P.FromHex(fog[act]);
            RenderSettings.fogStartDistance = 27; RenderSettings.fogEndDistance = 52;
            Cam.backgroundColor = P.FromHex(fog[act]);
        }

        public void Shake(float power) => shake = Mathf.Min(1f, Mathf.Max(shake, power));
        public void Hurt() => hurt = 1f;
        public void Zoom(float z) => zoomTarget = z;
        public void Snap(Vector3 p) { focus = p; shake = 0; }

        public void Flash(Vector3 p, int color, float power)
        {
            Burst.transform.position = p + Vector3.up * 1.2f; Burst.color = P.Colors[color]; Burst.intensity = power; burstLife = power;
        }

        public void Tick(float dt, Vector3 target, Room room, bool title)
        {
            if (room != null && !title)
            {
                // Kamera nie wyjeżdża daleko poza pokój.
                target.x = Mathf.Clamp(target.x, -room.W / 2f + 5f, room.W / 2f - 4f);
                target.z = Mathf.Clamp(target.z, -room.H / 2f + 5f, room.H / 2f - 4f);
            }
            focus = Vector3.Lerp(focus, target, 1 - Mathf.Exp(-6f * dt));
            zoom = Mathf.Lerp(zoom, zoomTarget, 1 - Mathf.Exp(-3f * dt));
            shake = Mathf.MoveTowards(shake, 0, dt * 2.4f); hurt = Mathf.MoveTowards(hurt, 0, dt * 2f);
            float s = shake * shake * 0.6f * Save.Meta.shake, now = Time.unscaledTime * 28f;
            var off = new Vector3(Mathf.PerlinNoise(now, 0) - 0.5f, Mathf.PerlinNoise(0, now) - 0.5f, Mathf.PerlinNoise(now, now) - 0.5f) * (s * 2f);
            orbit = title ? orbit + dt * 5f : 0f;
            var rot = Quaternion.Euler(title ? 16f : 50f, Yaw + Mathf.Sin(orbit * 0.03f) * (title ? 25f : 0f), 0);
            float dist = title ? 9f : 21f * zoom;
            t.rotation = rot;
            // Na ekranie tytułowym bohater stoi po prawej, a menu po lewej.
            t.position = focus - rot * Vector3.right * (title ? 1.9f : 0f) + Vector3.up * (title ? 1.1f : 0.6f) - rot * Vector3.forward * dist + off;
            Torch.transform.position = target + new Vector3(0, 2.6f, 0);
            burstLife = Mathf.MoveTowards(burstLife, 0, dt * 60f); Burst.intensity = burstLife;
            vignette.intensity.value = 0.28f + hurt * 0.22f;
            vignette.color.value = Color.Lerp(Color.black, P.Colors[P.Blood], hurt);
        }
    }
}
