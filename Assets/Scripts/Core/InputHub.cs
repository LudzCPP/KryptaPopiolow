using UnityEngine;
#if ENABLE_INPUT_SYSTEM
using UnityEngine.InputSystem;
#endif

namespace Krypta
{
    /// <summary>Łączy dotyk z klawiaturą, żeby grę dało się testować w edytorze.</summary>
    public static class InputHub
    {
        public static Vector2 Stick;          // ustawia joystick dotykowy
        public static bool AttackHeld;        // ustawia przycisk ataku
        static float dash, skill, spell, ult, potion, use;

        public static Vector2 Move { get; private set; }
        public static bool Attack { get; private set; }

        public static void PressDash() => dash = 0.22f;
        public static void PressSkill() => skill = 0.22f;
        public static void PressSpell() => spell = 0.22f;
        public static void PressUlt() => ult = 0.22f;
        public static void PressPotion() => potion = 0.12f;
        public static void PressUse() => use = 0.12f;

        // Naciśnięcie czeka chwilę w buforze, więc przycisk wciśnięty odrobinę za wcześnie też zadziała.
        public static bool TakeDash() => Take(ref dash);
        public static bool TakeSkill() => Take(ref skill);
        public static bool TakeSpell() => Take(ref spell);
        public static bool TakeUlt() => Take(ref ult);
        public static bool TakePotion() => Take(ref potion);
        public static bool TakeUse() => Take(ref use);
        static bool Take(ref float t) { if (t <= 0) return false; t = 0; return true; }

        public static void Clear() { Stick = Vector2.zero; AttackHeld = false; Move = Vector2.zero; Attack = false; dash = skill = spell = ult = potion = use = 0; }

        public static bool BackPressed()
        {
#if ENABLE_INPUT_SYSTEM
            return Keyboard.current != null && Keyboard.current.escapeKey.wasPressedThisFrame; // na Androidzie to przycisk Wstecz
#else
            return false;
#endif
        }

        public static void Tick(float dt)
        {
            dash -= dt; skill -= dt; spell -= dt; ult -= dt; potion -= dt; use -= dt;
            var v = Stick; bool attack = AttackHeld;
#if ENABLE_INPUT_SYSTEM
            var k = Keyboard.current;
            if (k != null)
            {
                var w = Vector2.zero;
                if (k.wKey.isPressed || k.upArrowKey.isPressed) w.y += 1;
                if (k.sKey.isPressed || k.downArrowKey.isPressed) w.y -= 1;
                if (k.dKey.isPressed || k.rightArrowKey.isPressed) w.x += 1;
                if (k.aKey.isPressed || k.leftArrowKey.isPressed) w.x -= 1;
                if (w != Vector2.zero) v = w.normalized;
                if (k.jKey.isPressed) attack = true;
                if (k.spaceKey.wasPressedThisFrame) PressDash();
                if (k.kKey.wasPressedThisFrame) PressSkill();
                if (k.lKey.wasPressedThisFrame) PressSpell();
                if (k.iKey.wasPressedThisFrame) PressUlt();
                if (k.qKey.wasPressedThisFrame) PressPotion();
                if (k.eKey.wasPressedThisFrame) PressUse();
            }
#endif
            Move = Vector2.ClampMagnitude(v, 1f); Attack = attack;
        }
    }
}
