using System;
using System.Collections.Generic;
using UnityEngine;

namespace Krypta
{
    public enum School { Fire, Frost, Storm, Blood, Shadow, Steel, Count }
    public enum Rarity { Common, Rare, Epic, Legendary }

    public sealed class BoonDef
    {
        public string id, name, perkText; public School school; public (Stat, float)[] mods;
        public Perk perk = Perk.Count; public float perkValue; public bool percent; public bool legendary; public Perk needs = Perk.Count;

        public string Describe(float power)
        {
            var parts = new List<string>();
            foreach (var m in mods) parts.Add(StatInfo.Text(m.Item1, m.Item2 * power));
            if (perk != Perk.Count) parts.Add(Lang.T(perkText).Replace("{0}", Mathf.RoundToInt(perkValue * power * (percent ? 100 : 1)).ToString()));
            return string.Join("\n", parts);
        }
    }

    public struct Offer { public BoonDef def; public Rarity rarity; public float power; public int owned; }

    /// <summary>Dary sześciu mocy. Nowy dar to jedna linijka w tabeli All.</summary>
    public static class Boons
    {
        public static readonly string[] SchoolName = { "Ogień", "Mróz", "Burza", "Krew", "Cień", "Stal" };
        public static readonly string[] SchoolIcon = { "fire", "frost", "bolt", "blood", "shadow", "steel" };
        public static readonly int[] SchoolColor = { P.Fire, P.Ice, P.BoltHot, P.BloodHot, P.ShadeHot, P.Steel };
        public static readonly string[] RarityName = { "Zwykły", "Rzadki", "Epicki", "Legendarny" };
        public static readonly Color[] RarityColor = { P.FromHex("C9C3B5"), P.FromHex("5AB8F0"), P.FromHex("C58BFF"), P.FromHex("FFB03A") };
        static readonly float[] RarityPower = { 1f, 1.5f, 2.1f, 1f };

        static BoonDef S(School s, string id, string name, params (Stat, float)[] mods) => new BoonDef { school = s, id = id, name = name, mods = mods };
        static BoonDef K(School s, string id, string name, Perk p, float v, bool percent, string text, params (Stat, float)[] mods) => new BoonDef { school = s, id = id, name = name, perk = p, perkValue = v, percent = percent, perkText = text, mods = mods };
        static BoonDef L(School s, string id, string name, Perk p, float v, bool percent, string text, params (Stat, float)[] mods) { var d = K(s, id, name, p, v, percent, text, mods); d.legendary = true; return d; }

        public static readonly BoonDef[] All =
        {
            // Ogień: podpalenia i wybuchy
            S(School.Fire, "f_burn", "Żar w ostrzu", (Stat.Burn, 0.18f)),
            S(School.Fire, "f_power", "Gorączka", (Stat.Damage, 0.06f), (Stat.StatusPower, 0.18f)),
            S(School.Fire, "f_skill", "Kowal popiołów", (Stat.SkillDamage, 0.22f)),
            K(School.Fire, "f_dash", "Płonące kroki", Perk.DashFire, 14, false, "Zryw zostawia ogień zadający {0} obrażeń na sekundę"),
            K(School.Fire, "f_spread", "Zaraza płomieni", Perk.BurnSpread, 0.35f, true, "Podpalony wróg po śmierci podpala innych. {0}% szansy na każdego w pobliżu", (Stat.Burn, 0.06f)),
            L(School.Fire, "f_leg", "Serce wulkanu", Perk.KillExplode, 40, false, "Zabici wrogowie wybuchają za {0} obrażeń"),
            // Mróz: kontrola
            S(School.Frost, "i_chill", "Lodowaty dotyk", (Stat.Chill, 0.2f)),
            S(School.Frost, "i_armor", "Szronowy pancerz", (Stat.Armor, 0.06f), (Stat.Hp, 8)),
            S(School.Frost, "i_cd", "Zimna krew", (Stat.SkillCooldown, 0.12f)),
            K(School.Frost, "i_dash", "Oddech zimy", Perk.DashFrost, 10, false, "Zryw wychładza pobliskich wrogów i zadaje {0} obrażeń"),
            K(School.Frost, "i_barrier", "Tarcza z lodu", Perk.Barrier, 14, false, "Na początku pokoju dostajesz tarczę: {0} punktów"),
            L(School.Frost, "i_leg", "Kruszenie", Perk.Shatter, 0.6f, true, "Zamrożeni wrogowie dostają {0}% więcej obrażeń", (Stat.Chill, 0.1f)),
            // Burza: szybkość i łańcuchy
            S(School.Storm, "s_shock", "Iskra", (Stat.Shock, 0.17f)),
            S(School.Storm, "s_haste", "Tempo burzy", (Stat.Haste, 0.09f)),
            S(School.Storm, "s_speed", "Wiatr w płaszczu", (Stat.Speed, 0.06f), (Stat.DashCooldown, 0.08f)),
            K(School.Storm, "s_dash", "Piorunujący zryw", Perk.DashShock, 16, false, "Zryw razi do 3 wrogów za {0} obrażeń"),
            K(School.Storm, "s_chain", "Rozgałęzienie", Perk.ChainMore, 1, false, "Porażenie przeskakuje na dodatkowych wrogów: {0}", (Stat.Shock, 0.06f)),
            L(School.Storm, "s_leg", "Echo gromu", Perk.SpellEcho, 0.5f, true, "Zaklęcie uderza drugi raz z {0}% mocy"),
            // Krew: życie i ryzyko
            S(School.Blood, "b_bleed", "Głębokie rany", (Stat.Bleed, 0.18f)),
            S(School.Blood, "b_leech", "Pragnienie", (Stat.Leech, 0.012f)),
            S(School.Blood, "b_hp", "Żywotność", (Stat.Hp, 18)),
            K(School.Blood, "b_low", "Furia rannego", Perk.LowHpPower, 0.22f, true, "Poniżej połowy zdrowia zadajesz {0}% więcej obrażeń"),
            K(School.Blood, "b_kill", "Danina", Perk.KillHeal, 1.2f, false, "Zabicie wroga leczy {0} zdrowia"),
            L(School.Blood, "b_leg", "Krwotok", Perk.CritBleed, 1, true, "Każde trafienie krytyczne wywołuje krwawienie", (Stat.Crit, 0.08f)),
            // Cień: krytyki i uniki
            S(School.Shadow, "c_crit", "Czuły punkt", (Stat.Crit, 0.07f)),
            S(School.Shadow, "c_critd", "Okrucieństwo", (Stat.CritDamage, 0.25f)),
            S(School.Shadow, "c_dodge", "Mgła", (Stat.Dodge, 0.05f)),
            K(School.Shadow, "c_dash", "Pozostawiony cień", Perk.DashShade, 26, false, "W miejscu zrywu po chwili wybucha cień: {0} obrażeń"),
            K(School.Shadow, "c_ambush", "Zasadzka", Perk.Ambush, 0.3f, true, "{0}% więcej obrażeń wrogom z ponad 80% zdrowia"),
            L(School.Shadow, "c_leg", "Wyrok", Perk.Execute, 0.18f, true, "Zwykli wrogowie poniżej {0}% zdrowia giną od trafienia"),
            // Stal: broń i wytrwałość
            S(School.Steel, "t_dmg", "Ostrzenie", (Stat.Damage, 0.1f)),
            S(School.Steel, "t_rage", "Bojowy szał", (Stat.RageGain, 0.2f), (Stat.Damage, 0.03f)),
            S(School.Steel, "t_heal", "Opatrunek", (Stat.RoomHeal, 3), (Stat.HealPower, 0.1f)),
            K(School.Steel, "t_wave", "Fala uderzeniowa", Perk.FinisherWave, 0.5f, true, "Ostatni cios serii wysyła falę za {0}% obrażeń"),
            K(School.Steel, "t_revenge", "Odwet", Perk.Revenge, 22, false, "Po otrzymaniu ciosu odpychasz wrogów i zadajesz {0} obrażeń", (Stat.Thorns, 4)),
            L(School.Steel, "t_leg", "Taniec stali", Perk.Orbit, 13, false, "Krążą wokół ciebie dwa ostrza zadające {0} obrażeń"),
            S(School.Steel, "t_dash", "Lekki krok", (Stat.DashCount, 1)),
            K(School.Shadow, "c_combo", "Rytm zabójcy", Perk.ComboCrit, 0.006f, true, "Każde trafienie w serii daje szansę na cios krytyczny. Przy serii 10: +{1}%")
        };

        static Dictionary<string, BoonDef> map;
        public static BoonDef Get(string id)
        {
            if (map == null) { map = new Dictionary<string, BoonDef>(); foreach (var b in All) map[b.id] = b; }
            return id != null && map.TryGetValue(id, out var d) ? d : null;
        }

        public static string Text(BoonDef d, float power)
        {
            var t = d.Describe(power);
            return t.Replace("{1}", Mathf.RoundToInt(d.perkValue * power * 1000).ToString());
        }

        /// <summary>Losuje trzy różne dary z jednej mocy (lub z dowolnej, gdy school = Count).</summary>
        public static List<Offer> Roll(System.Random rng, RunData run, School school, float luck, int count = 3, Rarity min = Rarity.Common)
        {
            var pool = new List<BoonDef>();
            foreach (var b in All)
            {
                if (school != School.Count && b.school != school) continue;
                var owned = run.boons.Find(x => x.id == b.id);
                if (b.legendary && (owned != null || run.Depth < 3)) continue;
                if (b.id == "t_dash" && owned != null && owned.count >= 2) continue;
                pool.Add(b);
            }
            var result = new List<Offer>();
            while (result.Count < count && pool.Count > 0)
            {
                var d = pool[rng.Next(pool.Count)];
                // Legendarne dary trafiają się rzadko, więc zwykle losujemy jeszcze raz.
                if (d.legendary && rng.NextDouble() > 0.28 + luck && pool.Exists(x => !x.legendary)) continue;
                pool.Remove(d);
                double r = rng.NextDouble() - luck * 0.5;
                var rarity = d.legendary ? Rarity.Legendary : r < 0.1 ? Rarity.Epic : r < 0.38 ? Rarity.Rare : Rarity.Common;
                if (!d.legendary && rarity < min) rarity = min;
                var own = run.boons.Find(x => x.id == d.id);
                result.Add(new Offer { def = d, rarity = rarity, power = d.id == "t_dash" ? 1 : RarityPower[(int)rarity], owned = own?.count ?? 0 });
            }
            return result;
        }

        public static void Take(RunData run, Offer o)
        {
            var own = run.boons.Find(x => x.id == o.def.id);
            if (own == null) run.boons.Add(new OwnedBoon { id = o.def.id, power = o.power, count = 1 });
            else { own.power += o.power; own.count++; }
        }
    }
}
