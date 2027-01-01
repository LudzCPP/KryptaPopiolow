using UnityEngine;

namespace Krypta
{
    /// <summary>Jedna paleta dla całej gry. Zmień kolor tutaj, a zmieni się wszędzie.</summary>
    public static class P
    {
        // Każda nazwa to numer pola w małej teksturze palety 8x8.
        public const int Black = 0, Bone = 1, BoneDark = 2, Steel = 3, SteelDark = 4, Leather = 5, Wood = 6, Gold = 7;
        public const int Floor1A = 8, Floor1B = 9, Floor1C = 10, Wall1 = 11, Wall1Top = 12, Trim1 = 13;
        public const int Floor2A = 14, Floor2B = 15, Floor2C = 16, Wall2 = 17, Wall2Top = 18, Trim2 = 19;
        public const int Floor3A = 20, Floor3B = 21, Floor3C = 22, Wall3 = 23, Wall3Top = 24, Trim3 = 25;
        public const int Cape = 26, CapeDark = 27, Hood = 28, Flesh = 29, Ghoul = 30, Robe = 31, RobeDark = 32, Meat = 33;
        public const int Fire = 34, FireHot = 35, Ice = 36, IceHot = 37, Bolt = 38, BoltHot = 39, Blood = 40, BloodHot = 41;
        public const int Shade = 42, ShadeHot = 43, Heal = 44, White = 45, Danger = 46, Ghost = 47, Pit = 48, Lava = 49;
        public const int Hound = 50, Moss = 51, Cloth = 52, Rust = 53, Soul = 54;

        static readonly string[] Hex =
        {
            "0D0B12","D9CDB0","9C8E74","9AA3B5","4B5266","5A3D2E","6B4A32","F0B541",
            "5A5C68","64666F","4E505C","5C5E70","82869A","9A8A66",
            "5E5250","685A56","524745","6A5452","927470","B08448",
            "4C495C","575368","403D50","575070","7E74A0","B98A4A",
            "8E1F2F","5C1522","34303F","C99A7C","7F9468","5B2E6E","38204A","A84A48",
            "FF7A2A","FFC35A","5AB8F0","C4F0FF","B48CFF","E8DCFF","C41E3A","FF5A6A",
            "6A3FC0","B07CFF","5FD98A","FFFFFF","FF3B30","A8D8E8","08070C","FF5A1F",
            "3A2226","4C6B4A","7A6A55","8A4B2F","7FE8FF"
        };

        public static Color[] Colors { get; private set; }
        public static Texture2D Texture { get; private set; }

        public static void Init()
        {
            Colors = new Color[64];
            for (int i = 0; i < 64; i++) Colors[i] = i < Hex.Length ? FromHex(Hex[i]) : Color.magenta;
            Texture = new Texture2D(8, 8, TextureFormat.RGBA32, false);
            Texture.filterMode = FilterMode.Point;
            Texture.wrapMode = TextureWrapMode.Clamp;
            Texture.SetPixels(Colors);
            Texture.Apply();
        }

        public static Vector2 UV(int c) => new Vector2((c % 8 + 0.5f) / 8f, (c / 8 + 0.5f) / 8f);

        public static Color FromHex(string h)
        {
            int v = System.Convert.ToInt32(h, 16);
            return new Color(((v >> 16) & 255) / 255f, ((v >> 8) & 255) / 255f, (v & 255) / 255f, 1f);
        }

        public static Color A(int c, float a) { var k = Colors[c]; k.a = a; return k; }
    }
}
