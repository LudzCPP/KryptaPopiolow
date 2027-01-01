using UnityEngine;

namespace Krypta
{
    public enum HitKind { Basic, Skill, Spell, Dash, Status, Proc }

    /// <summary>Wspólna część gracza i wrogów: pozycja, zdrowie, odrzut i stany.</summary>
    public abstract class Actor
    {
        public Vector3 Pos, Facing = Vector3.forward, Knock; public float Radius = 0.4f, Hp, MaxHp; public Rig Rig; public bool Alive = true;
        public float BurnTime, BurnDps, BleedTime, BleedDps, ChillTime, FreezeTime, FreezeLock, StunTime; public int Chill; protected float statusTick;
        protected readonly Game g;
        protected Actor(Game game) { g = game; }

        public static Vector3 Flat(Vector3 v) { v.y = 0; return v; }
        public Vector3 To(Actor o) => Flat(o.Pos - Pos);
        public float Dist(Actor o) => To(o).magnitude;
        /// <summary>Promień do kolizji ze ścianami. Mniejszy od pola, żeby duzi wrogowie mieścili się w przejściach.</summary>
        public float Girth => Mathf.Min(Radius, 0.45f);
        public bool Frozen => FreezeTime > 0;
        public float Slow => Frozen || StunTime > 0 ? 0 : 1 - 0.1f * Mathf.Min(Chill, 4);

        protected void TurnTo(Vector3 dir, float degPerSec, float dt)
        {
            dir.y = 0; if (dir.sqrMagnitude < 0.0001f) return;
            Facing = Vector3.RotateTowards(Facing, dir.normalized, degPerSec * Mathf.Deg2Rad * dt, 0); Facing.y = 0; Facing.Normalize();
        }
    }
}
