namespace Krypta
{
    public enum Brain { Melee, Archer, Leaper, Caster, Ghost, Brute, Bomber, Shaman, Charger, BossKing, BossMother, BossLord }

    public sealed class EnemyDef
    {
        public string id, name; public Brain brain; public float hp, speed, damage, radius = 0.4f, scale = 1f, range = 1.6f, cooldown = 1.4f, windup = 0.5f; public int cost = 1, minDepth, blood = P.Bone; public bool flying, boss;
    }

    public static class Bestiary
    {
        public static readonly EnemyDef[] All =
        {
            new EnemyDef { id = "skeleton", name = "Szkielet", brain = Brain.Melee, hp = 38, speed = 2.7f, damage = 9, range = 1.7f, cost = 1 },
            new EnemyDef { id = "archer", name = "Łucznik", brain = Brain.Archer, hp = 28, speed = 2.3f, damage = 9, range = 8f, cooldown = 2.3f, windup = 0.7f, cost = 1 },
            new EnemyDef { id = "ghoul", name = "Ghul", brain = Brain.Leaper, hp = 32, speed = 3.6f, damage = 8, range = 3.6f, cooldown = 1.7f, windup = 0.42f, cost = 1, minDepth = 1, blood = P.Ghoul },
            new EnemyDef { id = "cultist", name = "Kultysta", brain = Brain.Caster, hp = 40, speed = 2f, damage = 10, range = 7.5f, cooldown = 2.8f, windup = 0.8f, cost = 2, minDepth = 2, blood = P.Shade },
            new EnemyDef { id = "bomber", name = "Nosiciel zarazy", brain = Brain.Bomber, hp = 26, speed = 3.4f, damage = 20, range = 1.5f, windup = 0.75f, cost = 1, minDepth = 4, blood = P.Fire },
            new EnemyDef { id = "brute", name = "Rzeźnik", brain = Brain.Brute, hp = 125, speed = 1.9f, damage = 20, radius = 0.65f, scale = 1.45f, range = 2.3f, cooldown = 2.3f, windup = 0.85f, cost = 4, minDepth = 5, blood = P.Blood },
            new EnemyDef { id = "ghost", name = "Upiór", brain = Brain.Ghost, hp = 36, speed = 2.5f, damage = 11, range = 1.7f, cooldown = 1.8f, windup = 0.5f, cost = 2, minDepth = 7, flying = true, blood = P.Ghost },
            new EnemyDef { id = "shaman", name = "Szaman kości", brain = Brain.Shaman, hp = 52, speed = 2.1f, damage = 8, range = 7f, cooldown = 4.2f, windup = 0.9f, cost = 3, minDepth = 8, blood = P.Heal },
            new EnemyDef { id = "hound", name = "Ogar otchłani", brain = Brain.Charger, hp = 58, speed = 3.2f, damage = 14, radius = 0.5f, scale = 1.1f, range = 6.5f, cooldown = 2.6f, windup = 0.6f, cost = 2, minDepth = 10, blood = P.Lava }
        };

        public static readonly EnemyDef[] Bosses =
        {
            new EnemyDef { id = "king", name = "Król Szkieletów", brain = Brain.BossKing, hp = 1000, speed = 2.6f, damage = 11.5f, radius = 0.85f, scale = 2f, range = 3f, cooldown = 1.5f, windup = 0.65f, boss = true },
            new EnemyDef { id = "mother", name = "Matka Krwi", brain = Brain.BossMother, hp = 1000, speed = 2.3f, damage = 9.5f, radius = 0.85f, scale = 1.9f, range = 6f, cooldown = 1.5f, windup = 0.7f, boss = true, blood = P.Blood },
            new EnemyDef { id = "lord", name = "Władca Popiołów", brain = Brain.BossLord, hp = 1500, speed = 2.9f, damage = 12, radius = 0.9f, scale = 2.1f, range = 3.4f, cooldown = 1.25f, windup = 0.6f, boss = true, blood = P.Fire }
        };

        public static EnemyDef Get(string id) { foreach (var e in All) if (e.id == id) return e; return All[0]; }
    }

    public enum Affix { None, Swift, Burning, Vampiric, Armored, Volatile, Count }
    public static class Affixes
    {
        public static readonly string[] Name = { "", "Szybki", "Płonący", "Wampiryczny", "Opancerzony", "Wybuchowy" };
        public static readonly int[] Color = { P.Bone, P.BoltHot, P.Fire, P.BloodHot, P.Steel, P.Danger };
    }
}
