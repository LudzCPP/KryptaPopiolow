using System.Collections.Generic;
using UnityEngine;

namespace Krypta
{
    public enum Stat { Hp, Damage, Haste, Speed, Crit, CritDamage, Leech, Armor, DashCount, DashCooldown, SkillCooldown, SkillDamage, Burn, Chill, Shock, Bleed, StatusPower, Thorns, GoldFind, RageGain, Dodge, HealPower, Luck, RoomHeal, Count }

    public enum Perk { DashFire, DashFrost, DashShock, DashShade, KillExplode, KillHeal, FinisherWave, LowHpPower, Ambush, Execute, Shatter, BurnSpread, ChainMore, Orbit, Revenge, UltHeal, CritBleed, Barrier, GoldPower, PotionRage, SpellEcho, ComboCrit, Count }

    public static class StatInfo
    {
        static readonly string[] Names =
        {
            "zdrowia", "obrażeń", "szybkości ataku", "szybkości ruchu", "szansy na trafienie krytyczne", "obrażeń krytycznych", "obrażeń zamienianych w zdrowie", "redukcji obrażeń",
            "zryw", "szybsze odnawianie zrywu", "szybsze odnawianie umiejętności", "obrażeń umiejętności", "szansy na podpalenie", "szansy na wychłodzenie", "szansy na porażenie", "szansy na krwawienie",
            "siły podpaleń i krwawień", "obrażeń oddawanych atakującym", "znajdowanego złota", "zdobywanego gniewu", "szansy na unik", "siły leczenia", "szansy na lepsze dary", "zdrowia po każdym pokoju"
        };
        static bool Flat(Stat s) => s == Stat.Hp || s == Stat.DashCount || s == Stat.Thorns || s == Stat.RoomHeal;

        public static string Text(Stat s, float v)
        {
            if (Flat(s)) return "+" + Mathf.RoundToInt(v) + " " + Lang.T(Names[(int)s]);
            float p = v * 100;
            string sign = s == Stat.DashCooldown || s == Stat.SkillCooldown ? "" : "+";
            return sign + (p < 9.95f && Mathf.Abs(p - Mathf.Round(p)) > 0.05f ? Lang.Dec(p.ToString("0.#")) : Mathf.RoundToInt(p).ToString()) + "% " + Lang.T(Names[(int)s]);
        }
    }

    /// <summary>Zsumowane statystyki gracza. Liczone od nowa po każdej zmianie ekwipunku lub darów.</summary>
    public sealed class StatSheet
    {
        readonly float[] stats = new float[(int)Stat.Count];
        readonly float[] perks = new float[(int)Perk.Count];
        public float this[Stat s] => stats[(int)s];
        public float this[Perk p] => perks[(int)p];

        public void Recalculate(RunData run, MetaData meta)
        {
            System.Array.Clear(stats, 0, stats.Length); System.Array.Clear(perks, 0, perks.Length);
            stats[(int)Stat.Crit] = 0.05f; stats[(int)Stat.CritDamage] = 0.6f; stats[(int)Stat.DashCount] = 1;
            for (int i = 0; i < MetaShop.All.Length; i++) { var u = MetaShop.All[i]; if (u.stat != Stat.Count) stats[(int)u.stat] += u.perLevel * meta.upgrades[i]; }
            foreach (var b in run.boons)
            {
                var d = Boons.Get(b.id); if (d == null) continue;
                foreach (var m in d.mods) stats[(int)m.Item1] += m.Item2 * b.power;
                if (d.perk != Perk.Count) perks[(int)d.perk] += d.perkValue * b.power;
            }
            foreach (var g in run.gear)
            {
                foreach (var m in g.mods) if (m.stat >= 0 && m.stat < stats.Length) stats[m.stat] += m.value;
                if (g.perk >= 0 && g.perk < perks.Length) perks[g.perk] += g.perkValue;
            }
            // Limity, żeby żadna kombinacja nie psuła gry.
            Cap(Stat.Armor, 0.6f); Cap(Stat.Dodge, 0.45f); Cap(Stat.DashCooldown, 0.6f); Cap(Stat.SkillCooldown, 0.6f); Cap(Stat.Leech, 0.12f); Cap(Stat.Speed, 0.6f); Cap(Stat.Haste, 1.2f);
        }
        void Cap(Stat s, float max) { if (stats[(int)s] > max) stats[(int)s] = max; }
    }
}
