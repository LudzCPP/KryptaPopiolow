using System.Collections.Generic;
using UnityEngine;

namespace Krypta
{
    /// <summary>Efekty dźwiękowe z pulą źródeł oraz muzyka z płynnym przejściem.</summary>
    public static class Sfx
    {
        static AudioSource[] pool; static AudioSource musicA, musicB;
        static int next; static string track = ""; static float fade = 1f;
        static readonly Dictionary<string, AudioClip> clips = new Dictionary<string, AudioClip>();
        static readonly Dictionary<string, float> last = new Dictionary<string, float>();

        public static void Init(Transform host)
        {
            clips.Clear(); last.Clear(); track = ""; next = 0; fade = 1f;
            var go = new GameObject("Audio"); go.transform.SetParent(host, false);
            pool = new AudioSource[14];
            for (int i = 0; i < pool.Length; i++) { pool[i] = go.AddComponent<AudioSource>(); pool[i].playOnAwake = false; }
            musicA = go.AddComponent<AudioSource>(); musicB = go.AddComponent<AudioSource>();
            musicA.loop = musicB.loop = true; musicA.playOnAwake = musicB.playOnAwake = false;
        }

        static AudioClip Clip(string id)
        {
            if (!clips.TryGetValue(id, out var c)) clips[id] = c = Resources.Load<AudioClip>("Audio/" + id);
            return c;
        }

        public static void Play(string id, float volume = 1f, float pitch = 1f, float spread = 0.08f)
        {
            float now = Time.unscaledTime;
            if (last.TryGetValue(id, out var t) && now - t < 0.045f && now >= t) return; // bez kilkunastu tych samych dźwięków naraz
            last[id] = now;
            var clip = Clip(id);
            if (clip == null || Save.Meta.sfx <= 0.01f) return;
            var s = pool[next]; next = (next + 1) % pool.Length;
            s.pitch = pitch + Random.Range(-spread, spread);
            s.PlayOneShot(clip, volume * Save.Meta.sfx);
        }

        public static void Music(string id)
        {
            if (track == id) return;
            track = id;
            var t = musicA; musicA = musicB; musicB = t;
            musicA.clip = string.IsNullOrEmpty(id) ? null : Clip(id); musicA.volume = 0; fade = 0;
            if (musicA.clip != null) musicA.Play();
        }

        public static void Tick(float dt, bool ducked)
        {
            fade = Mathf.MoveTowards(fade, 1f, dt / 1.5f);
            float v = Save.Meta.music * (ducked ? 0.28f : 0.55f);
            musicA.volume = v * fade;
            musicB.volume = v * (1 - fade);
            if (fade >= 1f && musicB.isPlaying) musicB.Stop();
        }
    }
}
