namespace Krypta
{
    public struct Swing { public float time, hit, range, arc, damage, knock; public bool mirror, thrust; public Swing(float time, float hit, float range, float arc, float damage, float knock, bool mirror = false, bool thrust = false) { this.time = time; this.hit = hit; this.range = range; this.arc = arc; this.damage = damage; this.knock = knock; this.mirror = mirror; this.thrust = thrust; } }
    public enum WeaponSkill { Whirl, Quake, ShadowDance, Meteor }

    public sealed class WeaponDef
    {
        public string id, name, text, skillName, skillText; public int cost; public Swing[] combo; public WeaponSkill skill; public float skillCooldown; public bool ranged;
    }

    public static class Weapons
    {
        public static readonly WeaponDef[] All =
        {
            new WeaponDef { id = "sword", name = "Miecz Popiołów", text = "Zrównoważony. Trzy szybkie cięcia, ostatnie najmocniejsze.", cost = 0, skill = WeaponSkill.Whirl, skillCooldown = 6.5f, skillName = "Wir ostrza", skillText = "Obracasz się i tniesz wszystko dookoła. Możesz się ruszać.",
                combo = new[] { new Swing(0.36f, 0.12f, 2.5f, 130, 17, 3f), new Swing(0.36f, 0.12f, 2.5f, 130, 18, 3f, true), new Swing(0.5f, 0.2f, 2.9f, 170, 31, 7f) } },
            new WeaponDef { id = "axe", name = "Topór Kata", text = "Powolny i potężny. Szerokie zamachy odrzucają grupy wrogów.", cost = 60, skill = WeaponSkill.Quake, skillCooldown = 8f, skillName = "Trzęsienie", skillText = "Uderzasz w ziemię, ranisz i ogłuszasz wrogów wokół.",
                combo = new[] { new Swing(0.6f, 0.26f, 2.7f, 170, 30, 8f), new Swing(0.72f, 0.34f, 2.9f, 220, 43, 11f, true) } },
            new WeaponDef { id = "daggers", name = "Kły Nocy", text = "Bardzo szybkie, krótki zasięg. Świetne do krytyków i podpaleń.", cost = 120, skill = WeaponSkill.ShadowDance, skillCooldown = 7f, skillName = "Taniec cieni", skillText = "Przeskakujesz między wrogami, zadając 6 ciosów.",
                combo = new[] { new Swing(0.21f, 0.06f, 1.8f, 100, 10, 1.2f), new Swing(0.21f, 0.06f, 1.8f, 100, 10, 1.2f, true), new Swing(0.21f, 0.06f, 1.8f, 100, 11, 1.2f), new Swing(0.32f, 0.1f, 2.2f, 80, 24, 4f, true, true) } },
            new WeaponDef { id = "staff", name = "Kostur Zmierzchu", text = "Walka na dystans. Trzeci strzał rozdziela się na trzy.", cost = 200, skill = WeaponSkill.Meteor, skillCooldown = 7.5f, skillName = "Meteor", skillText = "Zrzucasz meteor na najbliższą grupę wrogów.", ranged = true,
                combo = new[] { new Swing(0.4f, 0.13f, 9, 0, 10, 2f), new Swing(0.4f, 0.13f, 9, 0, 10, 2f, true), new Swing(0.52f, 0.18f, 9, 0, 10, 3f) } }
        };
    }

    public enum SpellKind { None, FireNova, IceSpikes, ChainBolt, BloodBlades, Shroud, BoneLance }

    public sealed class SpellDef { public SpellKind kind; public string name, text, icon; public float cooldown, damage; public int color; }

    public static class Spells
    {
        public static readonly SpellDef[] All =
        {
            new SpellDef { kind = SpellKind.None, name = "Brak zaklęcia", text = "", icon = "orb", cooldown = 1, color = P.Steel },
            new SpellDef { kind = SpellKind.FireNova, name = "Ognista nova", text = "Wybuch ognia wokół ciebie. Zawsze podpala.", icon = "nova", cooldown = 9, damage = 38, color = P.Fire },
            new SpellDef { kind = SpellKind.IceSpikes, name = "Lodowe kolce", text = "Kolce rosną przed tobą i zamrażają wrogów.", icon = "frost", cooldown = 10, damage = 34, color = P.Ice },
            new SpellDef { kind = SpellKind.ChainBolt, name = "Łańcuch gromów", text = "Piorun przeskakuje po 6 wrogach.", icon = "bolt", cooldown = 8, damage = 30, color = P.BoltHot },
            new SpellDef { kind = SpellKind.BloodBlades, name = "Krwawe ostrza", text = "Przez 7 sekund krążą wokół ciebie trzy ostrza.", icon = "blades", cooldown = 13, damage = 14, color = P.BloodHot },
            new SpellDef { kind = SpellKind.Shroud, name = "Całun cienia", text = "2,5 sekundy nietykalności, a kolejny cios jest krytyczny.", icon = "shroud", cooldown = 13, damage = 0, color = P.ShadeHot },
            new SpellDef { kind = SpellKind.BoneLance, name = "Kościana włócznia", text = "Przebija wszystkich wrogów w linii.", icon = "lance", cooldown = 7, damage = 55, color = P.Bone }
        };
    }

    public sealed class MetaUpgrade { public string name, text; public string icon; public int max, cost; public Stat stat = Stat.Count; public float perLevel; public int Price(int level) => cost * (level + 1); }

    public static class MetaShop
    {
        public const int Potion = 3, Reroll = 4, Purse = 5, Revive = 6;
        public static readonly MetaUpgrade[] All =
        {
            new MetaUpgrade { name = "Witalność", text = "+10 zdrowia", icon = "heart", max = 6, cost = 12, stat = Stat.Hp, perLevel = 10 },
            new MetaUpgrade { name = "Siła", text = "+5% obrażeń", icon = "steel", max = 6, cost = 14, stat = Stat.Damage, perLevel = 0.05f },
            new MetaUpgrade { name = "Hart", text = "+3% redukcji obrażeń", icon = "armor", max = 4, cost = 18, stat = Stat.Armor, perLevel = 0.03f },
            new MetaUpgrade { name = "Alchemia", text = "+1 mikstura na start", icon = "potion", max = 2, cost = 40 },
            new MetaUpgrade { name = "Los", text = "+1 ponowne losowanie", icon = "reroll", max = 3, cost = 25 },
            new MetaUpgrade { name = "Sakwa", text = "+40 złota na start", icon = "gold", max = 3, cost = 15 },
            new MetaUpgrade { name = "Drugie życie", text = "Raz na wyprawę wstajesz z martwych", icon = "ult", max = 1, cost = 150 },
            new MetaUpgrade { name = "Fortuna", text = "+4% szansy na lepsze dary", icon = "soul", max = 4, cost = 22, stat = Stat.Luck, perLevel = 0.04f }
        };
    }
}
