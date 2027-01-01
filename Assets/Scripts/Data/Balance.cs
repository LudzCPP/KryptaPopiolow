using UnityEngine;

namespace Krypta
{
    /// <summary>Najważniejsze liczby balansu w jednym miejscu.</summary>
    public static class Balance
    {
        public const int Acts = 3, StepsPerAct = 7;      // 6 pokoi i boss na akt
        public const float PlayerHp = 100, PlayerSpeed = 5.4f;
        public const float DashTime = 0.17f, DashSpeed = 19f, DashCooldown = 1.5f;
        public const float UltTime = 7f;
        // Klątwa: o ile mocniejsi są wrogowie i ile więcej dusz za każdy poziom.
        public const float CurseHp = 0.07f, CurseDamage = 0.06f, CurseSouls = 0.15f;
        public static float EnemyHp(int depth, int curse) => (1 + 0.13f * depth + 0.0105f * depth * depth) * (1 + CurseHp * curse);
        public static float EnemyDamage(int depth, int curse) => (1 + 0.065f * depth) * (1 + CurseDamage * curse);
        public static int WaveBudget(int depth) => 6 + Mathf.RoundToInt(depth * 0.5f);
        public static int Waves(int depth) => depth < 1 ? 2 : depth < 9 ? 3 : 4;
        public static int GoldReward(int depth) => 45 + depth * 5;
        public static readonly string[] ActName = { "Krypta", "Krwawe Katakumby", "Otchłań" };
    }
}
