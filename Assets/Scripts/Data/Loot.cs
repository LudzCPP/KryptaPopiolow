using System.Collections.Generic;
using UnityEngine;

namespace Krypta
{
    /// <summary>Losowy ekwipunek z cechami, jak w klasycznych hack'n'slashach.</summary>
    public static class Loot
    {
        public static readonly string[] SlotName = { "Zbroja", "Pierścień", "Amulet" };
        public static readonly string[] SlotIcon = { "armor", "gring", "amulet" };

        static readonly (Stat, float)[][] Pools =
        {
            new[] { (Stat.Hp, 14f), (Stat.Armor, 0.04f), (Stat.Thorns, 5f), (Stat.RoomHeal, 2f), (Stat.Dodge, 0.03f), (Stat.Speed, 0.04f) },
            new[] { (Stat.Damage, 0.07f), (Stat.Crit, 0.05f), (Stat.CritDamage, 0.18f), (Stat.Haste, 0.06f), (Stat.Leech, 0.008f), (Stat.Bleed, 0.1f), (Stat.Burn, 0.1f) },
            new[] { (Stat.SkillDamage, 0.14f), (Stat.SkillCooldown, 0.08f), (Stat.StatusPower, 0.14f), (Stat.RageGain, 0.16f), (Stat.GoldFind, 0.15f), (Stat.Chill, 0.1f), (Stat.Shock, 0.1f), (Stat.Luck, 0.05f) }
        };
        static readonly string[][] Nouns = { new[] { "Kolczuga", "Napierśnik", "Całun", "Karacena" }, new[] { "Pierścień", "Sygnet", "Obręcz" }, new[] { "Amulet", "Talizman", "Medalion" } };
        static readonly string[] Of = { "zmarłych królów", "nocnej straży", "popiołu", "ostatniej świecy", "zapomnianych", "czarnego księżyca", "milczących", "głodnej ziemi", "grabarza" };

        struct Unique { public int slot; public string name; public Perk perk; public float value; public Unique(int s, string n, Perk p, float v) { slot = s; name = n; perk = p; value = v; } }
        static readonly Unique[] Uniques =
        {
            new Unique(0, "Skóra Leszego", Perk.Revenge, 40), new Unique(0, "Pancerz Świtu", Perk.Barrier, 35),
            new Unique(1, "Łza Kata", Perk.Execute, 0.15f), new Unique(1, "Pazur Wampira", Perk.KillHeal, 2.5f), new Unique(1, "Chciwość", Perk.GoldPower, 0.001f),
            new Unique(2, "Serce Burzy", Perk.SpellEcho, 0.5f), new Unique(2, "Popielne Oko", Perk.KillExplode, 45), new Unique(2, "Flakon Szału", Perk.PotionRage, 1), new Unique(2, "Wieniec Umarłych", Perk.UltHeal, 0.25f)
        };

        public static string PerkText(int perk, float v)
        {
            string p = Mathf.RoundToInt(v * 100) + "%", n = Mathf.RoundToInt(v).ToString();
            switch ((Perk)perk)
            {
                case Perk.Revenge: return Lang.F("Po otrzymaniu ciosu zadajesz wokół {0} obrażeń", n);
                case Perk.Barrier: return Lang.F("Tarcza {0} na początku pokoju", n);
                case Perk.Execute: return Lang.F("Dobijasz zwykłych wrogów poniżej {0} zdrowia", p);
                case Perk.KillHeal: return Lang.F("Zabicie wroga leczy {0} zdrowia", Lang.Dec(v.ToString("0.#")));
                case Perk.GoldPower: return Lang.T("+10% obrażeń za każde 100 złota (do 40%)");
                case Perk.SpellEcho: return Lang.F("Zaklęcie uderza drugi raz z {0} mocy", p);
                case Perk.KillExplode: return Lang.F("Zabici wrogowie wybuchają za {0} obrażeń", n);
                case Perk.PotionRage: return Lang.T("Mikstura napełnia pasek gniewu");
                case Perk.UltHeal: return Lang.F("Gniew leczy {0} zdrowia", p);
                default: return "";
            }
        }

        public static Gear Roll(System.Random rng, int depth, float luck, int minRarity = 0)
        {
            double r = rng.NextDouble() - luck * 0.4 - depth * 0.006;
            int rarity = Mathf.Max(minRarity, r < 0.05 ? 3 : r < 0.22 ? 2 : r < 0.55 ? 1 : 0);
            int slot = rng.Next(3);
            var g = new Gear { slot = slot, rarity = rarity };
            var nouns = Nouns[slot];
            g.name = nouns[rng.Next(nouns.Length)] + " " + Of[rng.Next(Of.Length)];
            var pool = new List<(Stat, float)>(Pools[slot]);
            int count = 1 + Mathf.Min(rarity, 2);
            float scale = 1f + depth * 0.035f;
            for (int i = 0; i < count && pool.Count > 0; i++)
            {
                var m = pool[rng.Next(pool.Count)]; pool.Remove(m);
                float v = m.Item2 * scale * (0.85f + (float)rng.NextDouble() * 0.4f) * (1 + rarity * 0.12f);
                if (m.Item2 >= 1) v = Mathf.Max(1, Mathf.Round(v));
                g.mods.Add(new Mod { stat = (int)m.Item1, value = v });
            }
            if (rarity == 3)
            {
                var fits = System.Array.FindAll(Uniques, u => u.slot == slot); var pick = fits[rng.Next(fits.Length)];
                g.name = pick.name; g.perk = (int)pick.perk; g.perkValue = pick.value;
            }
            return g;
        }

        public static string Describe(Gear g)
        {
            var lines = new List<string>();
            foreach (var m in g.mods) lines.Add(StatInfo.Text((Stat)m.stat, m.value));
            if (g.perk >= 0) lines.Add(PerkText(g.perk, g.perkValue));
            return string.Join("\n", lines);
        }

        public static int Scrap(Gear g) => 15 + g.rarity * 15;
    }
}
