using System;
using UnityEngine;
using UnityEngine.EventSystems;

namespace Krypta
{
    /// <summary>Pływający joystick: pojawia się tam, gdzie położysz lewy kciuk.</summary>
    public sealed class TouchStick : MonoBehaviour, IPointerDownHandler, IDragHandler, IPointerUpHandler
    {
        public RectTransform Area, Base, Knob; public CanvasGroup Group; Vector2 home, origin; int finger = int.MinValue; const float Radius = 125f;

        public void Setup(RectTransform area, RectTransform bas, RectTransform knob, CanvasGroup group) { Area = area; Base = bas; Knob = knob; Group = group; home = bas.anchoredPosition; group.alpha = 0.45f; }
        bool Local(PointerEventData e, out Vector2 p) => RectTransformUtility.ScreenPointToLocalPointInRectangle(Area, e.position, e.pressEventCamera, out p);

        public void OnPointerDown(PointerEventData e)
        {
            if (finger != int.MinValue || !Local(e, out var p)) return;
            finger = e.pointerId; origin = p - Area.rect.min; Base.anchoredPosition = origin; Knob.anchoredPosition = Vector2.zero; Group.alpha = 0.9f;
        }
        public void OnDrag(PointerEventData e)
        {
            if (e.pointerId != finger || !Local(e, out var p)) return;
            var d = p - Area.rect.min - origin;
            if (d.magnitude > Radius) { origin += d.normalized * (d.magnitude - Radius); Base.anchoredPosition = origin; d = d.normalized * Radius; } // podstawa podąża za kciukiem
            Knob.anchoredPosition = d; var v = d / Radius; InputHub.Stick = v.magnitude < 0.14f ? Vector2.zero : v;
        }
        public void OnPointerUp(PointerEventData e) { if (e.pointerId == finger) Release(); }
        void OnDisable() { if (Base != null) Release(); }
        public void Release() { finger = int.MinValue; InputHub.Stick = Vector2.zero; Base.anchoredPosition = home; Knob.anchoredPosition = Vector2.zero; Group.alpha = 0.45f; }
    }

    /// <summary>Przycisk reagujący już przy dotknięciu, a nie przy puszczeniu palca.</summary>
    public sealed class TouchButton : MonoBehaviour, IPointerDownHandler, IPointerUpHandler
    {
        public Action Down, Up; float pulse;
        public void OnPointerDown(PointerEventData e) { pulse = 1; Down?.Invoke(); }
        public void OnPointerUp(PointerEventData e) => Up?.Invoke();
        void OnDisable() => Up?.Invoke();
        void Update() { if (pulse <= 0) return; pulse = Mathf.Max(0, pulse - Time.unscaledDeltaTime * 6); transform.localScale = Vector3.one * (1 - 0.1f * pulse); }
    }
}
