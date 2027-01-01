using System;
using System.Collections.Generic;
using System.IO;
using UnityEngine;

namespace Krypta
{
    [Serializable] public class OwnedBoon { public string id; public float power; public int count; }
    [Serializable] public class Mod { public int stat; public float value; }
    [Serializable] public class Gear { public int slot; public int rarity; public string name; public List<Mod> mods = new List<Mod>(); public int perk = -1; public float perkValue; }
    [Serializable] public class DoorData { public int kind; public int reward; public int school; }

    /// <summary>Postęp stały: zostaje po śmierci.</summary>
    [Serializable] public class MetaData
    {
        public int version = 1, souls, weapon, curse, maxCurse, runs, wins, bestDepth, kills, quality = 1, lang;
        public int[] upgrades = new int[16];
        public bool[] weapons = new bool[8];
        public float music = 0.7f, sfx = 0.9f, shake = 1f;
        public bool vibration = true, showFps, tutorialDone;
    }

    /// <summary>Stan jednej wyprawy. Zapisujemy go przy wejściu do każdego pokoju.</summary>
    [Serializable] public class RunData
    {
        public bool active;
        public int seed, act, step, gold, potions, weapon, spell, rerolls, revives, kills, soulsEarned, curse, damageTaken;
        public float hp, rage, time;
        public DoorData room = new DoorData();
        public List<OwnedBoon> boons = new List<OwnedBoon>();
        public List<Gear> gear = new List<Gear>();
        public int Depth => act * Balance.StepsPerAct + step;
    }

    public static class Save
    {
        public static MetaData Meta = new MetaData();
        public static RunData Run = new RunData();

        static string PathOf(string n) => Path.Combine(Application.persistentDataPath, n);

        public static void Load()
        {
            Meta = Read<MetaData>("meta.json"); Run = Read<RunData>("run.json");
            if (Meta.upgrades == null || Meta.upgrades.Length < 16) Array.Resize(ref Meta.upgrades, 16);
            if (Meta.weapons == null || Meta.weapons.Length < 8) Array.Resize(ref Meta.weapons, 8);
            Meta.weapons[0] = true;
            Meta.weapon = Mathf.Clamp(Meta.weapon, 0, Weapons.All.Length - 1);
        }

        static T Read<T>(string file) where T : class, new()
        {
            string p = PathOf(file), tmp = p + ".tmp"; T d = TryRead<T>(p);
            if (d != null) return d;
            // Brak głównego pliku albo jest uszkodzony: gra mogła zostać przerwana w trakcie podmiany, więc odzyskujemy plik tymczasowy.
            d = TryRead<T>(tmp);
            if (d == null) return new T();
            try { Swap(tmp, p); } catch (Exception e) { Debug.LogWarning("Nie udało się odtworzyć " + file + ": " + e.Message); }
            return d;
        }

        static T TryRead<T>(string path) where T : class, new()
        {
            try { if (File.Exists(path)) return JsonUtility.FromJson<T>(File.ReadAllText(path)); }
            catch (Exception e) { Debug.LogWarning("Nie udało się wczytać " + path + ": " + e.Message); }
            return null;
        }

        static void Swap(string tmp, string p) { if (File.Exists(p)) File.Delete(p); File.Move(tmp, p); }

        // Najpierw plik tymczasowy, potem podmiana. Gdy coś przerwie podmianę, Read odzyska plik tymczasowy.
        static void Write(string file, object data)
        {
            try
            {
                string p = PathOf(file), tmp = p + ".tmp";
                File.WriteAllText(tmp, JsonUtility.ToJson(data));
                Swap(tmp, p);
            }
            catch (Exception e) { Debug.LogWarning("Nie udało się zapisać " + file + ": " + e.Message); }
        }

        public static void WriteMeta() => Write("meta.json", Meta);
        public static void WriteRun() => Write("run.json", Run);
        public static void EndRun() { Run.active = false; WriteRun(); WriteMeta(); }
    }
}
