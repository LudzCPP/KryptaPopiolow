using System;
using System.Collections.Generic;
using UnityEngine;
using UnityEngine.EventSystems;
using UnityEngine.UI;
#if ENABLE_INPUT_SYSTEM
using UnityEngine.InputSystem.UI;
#endif

namespace Krypta
{
    /// <summary>Budowa interfejsu i HUD. Ekrany (menu, wybory) są w pliku Screens.cs.</summary>
    public sealed partial class Ui
    {
        static readonly Color Ink = P.FromHex("0F0C16"), Paper = P.FromHex("EFE6D2"), Dim = P.FromHex("A79F92"), Gold = P.FromHex("F0B541"), Line = P.FromHex("6E5C3C");
        readonly Game g; readonly Canvas canvas; readonly RectTransform root, safe, world, hud, panels; readonly Image fade; readonly CanvasGroup fadeGroup, hudGroup; float fadeT = 1;

        sealed class Num { public Text t; public Vector3 pos; public float age, size; public Vector2 drift; }
        sealed class Bar { public RectTransform r; public Image back, ghost, fill; public Text name; }
        sealed class Tag { public RectTransform r; public Image icon, back; public Text caption, price; }
        sealed class Slot { public RectTransform r; public Image icon, cool, ring; public Text count; public TouchButton button; }

        readonly List<Num> nums = new List<Num>(); readonly Stack<Num> freeNums = new Stack<Num>(); readonly List<Bar> bars = new List<Bar>(); readonly List<Tag> tags = new List<Tag>();
        Image hpFill, hpGhost, shieldFill, rageFill, bossFill, bossGhost; Text hpText, goldText, soulText, goalText, comboText, bossName, fpsText, useText, stepText; RectTransform bossRoot, useRoot, comboRoot; TouchStick stick;
        Slot attack, dash, skill, spell, ult, potion; readonly List<Image> steps = new List<Image>(); float hpShown = 1, bossShown = 1, fpsT; int fpsN;
        Text toast, banner, bannerSub; CanvasGroup toastG, bannerG; float toastT, bannerT; Rect lastSafe;

        public Ui(Game game, Transform host)
        {
            g = game;
            var go = new GameObject("Interfejs"); go.transform.SetParent(host, false);
            canvas = go.AddComponent<Canvas>(); canvas.renderMode = RenderMode.ScreenSpaceOverlay; canvas.sortingOrder = 10;
            var sc = go.AddComponent<CanvasScaler>(); sc.uiScaleMode = CanvasScaler.ScaleMode.ScaleWithScreenSize; sc.referenceResolution = new Vector2(1920, 1080); sc.screenMatchMode = CanvasScaler.ScreenMatchMode.Expand;
            go.AddComponent<GraphicRaycaster>(); root = go.GetComponent<RectTransform>();
            var ev = new GameObject("EventSystem"); ev.transform.SetParent(host, false); ev.AddComponent<EventSystem>().pixelDragThreshold = 6;
#if ENABLE_INPUT_SYSTEM
            ev.AddComponent<InputSystemUIInputModule>().AssignDefaultActions();
#else
            ev.AddComponent<StandaloneInputModule>();
#endif
            world = Full("Świat", root); world.gameObject.AddComponent<Canvas>(); // osobne płótno: ruch liczb nie przebudowuje HUD
            safe = Full("BezpiecznyObszar", root); hud = Full("HUD", safe); hudGroup = hud.gameObject.AddComponent<CanvasGroup>(); panels = Full("Panele", root);
            BuildHud();
            banner = Label(root, "", 92, Gold, new Vector2(0.5f, 0.5f), new Vector2(0, 190), new Vector2(1700, 130), TextAnchor.MiddleCenter, true); bannerSub = Label(banner.rectTransform, "", 40, Paper, new Vector2(0.5f, 0.5f), new Vector2(0, 88), new Vector2(1200, 60), TextAnchor.MiddleCenter); bannerG = banner.gameObject.AddComponent<CanvasGroup>(); bannerG.alpha = 0; bannerG.blocksRaycasts = false;
            toast = Label(root, "", 50, Paper, new Vector2(0.5f, 0.5f), new Vector2(0, 300), new Vector2(1400, 80), TextAnchor.MiddleCenter, true); toastG = toast.gameObject.AddComponent<CanvasGroup>(); toastG.alpha = 0; toastG.blocksRaycasts = false;
            fade = Img(root, null, P.FromHex("050408"), new Vector2(0.5f, 0.5f), Vector2.zero, Vector2.zero); Stretch(fade.rectTransform); fade.raycastTarget = false; fadeGroup = fade.gameObject.AddComponent<CanvasGroup>(); fadeGroup.blocksRaycasts = false;
        }

        // ---------- Cegiełki ----------
        static RectTransform Rect(string name, Transform parent) { var go = new GameObject(name, typeof(RectTransform)); go.transform.SetParent(parent, false); return go.GetComponent<RectTransform>(); }
        static void Stretch(RectTransform r) { r.anchorMin = Vector2.zero; r.anchorMax = Vector2.one; r.offsetMin = r.offsetMax = Vector2.zero; }
        static RectTransform Full(string name, Transform parent) { var r = Rect(name, parent); Stretch(r); return r; }
        static void Put(RectTransform r, Vector2 anchor, Vector2 pos, Vector2 size) { r.anchorMin = r.anchorMax = r.pivot = anchor; r.anchoredPosition = pos; r.sizeDelta = size; }

        static Image Img(Transform parent, string icon, Color c, Vector2 anchor, Vector2 pos, Vector2 size)
        {
            var r = Rect(icon ?? "Tło", parent); Put(r, anchor, pos, size); var i = r.gameObject.AddComponent<Image>(); i.color = c; i.raycastTarget = false;
            if (icon != null) { i.sprite = Art.Icon(icon); if (icon.StartsWith("panel")) i.type = Image.Type.Sliced; else i.preserveAspect = true; }
            return i;
        }
        static Text Label(Transform parent, string text, int size, Color c, Vector2 anchor, Vector2 pos, Vector2 box, TextAnchor align, bool title = false)
        {
            var r = Rect("Tekst", parent); Put(r, anchor, pos, box); var t = r.gameObject.AddComponent<Text>(); t.font = title ? Art.Title : Art.Body; t.fontSize = size; t.color = c; t.alignment = align; t.text = Lang.T(text); t.raycastTarget = false; t.horizontalOverflow = HorizontalWrapMode.Wrap; t.verticalOverflow = VerticalWrapMode.Overflow; t.lineSpacing = 0.95f;
            var s = r.gameObject.AddComponent<Shadow>(); s.effectColor = new Color(0.02f, 0.015f, 0.04f, 0.85f); s.effectDistance = new Vector2(2, -3); return t;
        }
        static RectTransform Panel(Transform parent, Vector2 anchor, Vector2 pos, Vector2 size, Color? edge = null, float alpha = 0.94f)
        {
            var c = Ink; c.a = alpha; var i = Img(parent, "panel", c, anchor, pos, size); i.raycastTarget = true; var l = Img(i.transform, "panel_line", edge ?? Line, new Vector2(0.5f, 0.5f), Vector2.zero, Vector2.zero); Stretch(l.rectTransform); return i.rectTransform;
        }
        static Button Btn(Transform parent, string text, Vector2 anchor, Vector2 pos, Vector2 size, Action act, bool main = false, int font = 40, string sound = "click")
        {
            var i = Img(parent, "panel", main ? P.FromHex("8E1F2F") : P.FromHex("2A2438"), anchor, pos, size); i.raycastTarget = true; var l = Img(i.transform, "panel_line", main ? Gold : Line, new Vector2(0.5f, 0.5f), Vector2.zero, Vector2.zero); Stretch(l.rectTransform);
            var b = i.gameObject.AddComponent<Button>(); b.targetGraphic = i; var col = b.colors; col.pressedColor = new Color(0.65f, 0.65f, 0.65f); col.disabledColor = new Color(0.55f, 0.55f, 0.55f, 0.7f); b.colors = col; b.onClick.AddListener(() => { Sfx.Play(sound, 0.5f); act?.Invoke(); });
            if (!string.IsNullOrEmpty(text)) { var t = Label(i.transform, text, font, Paper, new Vector2(0.5f, 0.5f), Vector2.zero, Vector2.zero, TextAnchor.MiddleCenter, true); Stretch(t.rectTransform); }
            return b;
        }
        static void Set(Text t, string s) { s = Lang.T(s); if (t.text != s) t.text = s; }

        // ---------- HUD ----------
        void BuildHud()
        {
            Vector2 tl = new Vector2(0, 1), tr = Vector2.one, br = new Vector2(1, 0), tc = new Vector2(0.5f, 1), bl = Vector2.zero;
            // Pole joysticka zajmuje lewą część ekranu, reszta HUD leży nad nim.
            var area = Rect("PoleJoysticka", hud); area.anchorMin = Vector2.zero; area.anchorMax = new Vector2(0.46f, 0.82f); area.offsetMin = area.offsetMax = Vector2.zero; var hit = area.gameObject.AddComponent<Image>(); hit.color = new Color(0, 0, 0, 0);
            var bas = Img(area, "ring", new Color(1, 1, 1, 0.75f), bl, new Vector2(270, 250), new Vector2(300, 300)); bas.rectTransform.pivot = new Vector2(0.5f, 0.5f); var knob = Img(bas.transform, "circle", new Color(0.94f, 0.9f, 0.82f, 0.9f), new Vector2(0.5f, 0.5f), Vector2.zero, new Vector2(130, 130));
            stick = area.gameObject.AddComponent<TouchStick>(); stick.Setup(area, bas.rectTransform, knob.rectTransform, bas.gameObject.AddComponent<CanvasGroup>());

            var hp = Panel(hud, tl, new Vector2(28, -24), new Vector2(560, 64), null, 0.8f); hpGhost = Fill(hp, P.FromHex("F4D9A0"), 8); hpFill = Fill(hp, P.FromHex("B8263A"), 8); shieldFill = Fill(hp, new Color(0.45f, 0.8f, 1f, 0.75f), 8); hpText = Label(hp, "", 38, Color.white, new Vector2(0.5f, 0.5f), new Vector2(0, 1), new Vector2(500, 56), TextAnchor.MiddleCenter);
            var rage = Panel(hud, tl, new Vector2(28, -94), new Vector2(430, 32), null, 0.8f); rageFill = Fill(rage, P.FromHex("FF7A2A"), 7);
            Img(hud, "gold", Gold, tl, new Vector2(34, -136), new Vector2(46, 46)); goldText = Label(hud, "0", 40, Paper, tl, new Vector2(88, -134), new Vector2(160, 50), TextAnchor.MiddleLeft);
            Img(hud, "soul", P.Colors[P.Soul], tl, new Vector2(232, -136), new Vector2(46, 46)); soulText = Label(hud, "0", 40, Paper, tl, new Vector2(286, -134), new Vector2(160, 50), TextAnchor.MiddleLeft);

            stepText = Label(hud, "", 34, Paper, tc, new Vector2(0, -18), new Vector2(700, 44), TextAnchor.MiddleCenter, true);
            for (int i = 0; i < Balance.StepsPerAct; i++) steps.Add(Img(hud, i == Balance.StepsPerAct - 1 ? "skull" : "circle", Dim, tc, new Vector2((i - (Balance.StepsPerAct - 1) / 2f) * 42, i == Balance.StepsPerAct - 1 ? -64 : -72), i == Balance.StepsPerAct - 1 ? new Vector2(38, 38) : new Vector2(20, 20)));
            goalText = Label(hud, "", 34, Dim, tc, new Vector2(0, -108), new Vector2(900, 44), TextAnchor.MiddleCenter);
            bossRoot = Rect("Boss", hud); Put(bossRoot, tc, new Vector2(0, -112), new Vector2(860, 96)); bossName = Label(bossRoot, "", 38, Paper, tc, Vector2.zero, new Vector2(860, 46), TextAnchor.MiddleCenter, true); var bb = Panel(bossRoot, tc, new Vector2(0, -50), new Vector2(860, 38), P.FromHex("8E1F2F"), 0.85f); bossGhost = Fill(bb, P.FromHex("F4D9A0"), 7); bossFill = Fill(bb, P.FromHex("C41E3A"), 7);

            var pause = Btn(hud, "", tr, new Vector2(-28, -24), new Vector2(104, 92), () => g.Pause()); Img(pause.transform, "pause", Paper, new Vector2(0.5f, 0.5f), Vector2.zero, new Vector2(52, 52)); fpsText = Label(hud, "", 28, Dim, tr, new Vector2(-150, -30), new Vector2(120, 40), TextAnchor.MiddleRight);
            comboRoot = Rect("Seria", hud); Put(comboRoot, tr, new Vector2(-36, -150), new Vector2(340, 90)); comboText = Label(comboRoot, "", 56, Gold, tr, Vector2.zero, new Vector2(340, 80), TextAnchor.MiddleRight, true);

            attack = MakeSlot(br, new Vector2(-190, 190), 250, "w_sword", null, 150); attack.button.Down = () => InputHub.AttackHeld = true; attack.button.Up = () => InputHub.AttackHeld = false;
            dash = MakeSlot(br, new Vector2(-420, 130), 158, "dash", InputHub.PressDash); skill = MakeSlot(br, new Vector2(-405, 315), 158, "spin", InputHub.PressSkill); spell = MakeSlot(br, new Vector2(-245, 430), 158, "orb", InputHub.PressSpell);
            ult = MakeSlot(br, new Vector2(-85, 490), 150, "ult", InputHub.PressUlt); potion = MakeSlot(br, new Vector2(-590, 105), 122, "potion", InputHub.PressPotion);
            var use = Btn(hud, "", new Vector2(0.5f, 0), new Vector2(0, 56), new Vector2(460, 104), InputHub.PressUse, true, 42, "click"); useRoot = use.GetComponent<RectTransform>(); useText = Label(useRoot, "", 42, Paper, new Vector2(0.5f, 0.5f), Vector2.zero, new Vector2(440, 90), TextAnchor.MiddleCenter, true);
        }

        static Image Fill(RectTransform parent, Color c, float pad) { var r = Rect("Pasek", parent); r.anchorMin = Vector2.zero; r.anchorMax = Vector2.one; r.offsetMin = new Vector2(pad, pad); r.offsetMax = new Vector2(-pad, -pad); var i = r.gameObject.AddComponent<Image>(); i.sprite = Art.Icon("solid"); i.color = c; i.type = Image.Type.Filled; i.fillMethod = Image.FillMethod.Horizontal; i.raycastTarget = false; return i; }

        Slot MakeSlot(Vector2 anchor, Vector2 center, float size, string icon, Action press, float iconSize = 0)
        {
            var s = new Slot(); var back = Img(hud, "circle", new Color(0.07f, 0.055f, 0.11f, 0.78f), anchor, center, new Vector2(size, size)); s.r = back.rectTransform; s.r.pivot = new Vector2(0.5f, 0.5f); s.r.anchoredPosition = center; back.raycastTarget = true;
            s.icon = Img(s.r, icon, Paper, new Vector2(0.5f, 0.5f), Vector2.zero, Vector2.one * (iconSize > 0 ? iconSize : size * 0.58f)); s.cool = Img(s.r, "circle", new Color(0.02f, 0.02f, 0.05f, 0.72f), new Vector2(0.5f, 0.5f), Vector2.zero, Vector2.one * size); s.cool.type = Image.Type.Filled; s.cool.fillMethod = Image.FillMethod.Radial360; s.cool.fillOrigin = 2; s.cool.fillClockwise = false; s.cool.fillAmount = 0;
            s.ring = Img(s.r, "ring", Line, new Vector2(0.5f, 0.5f), Vector2.zero, Vector2.one * (size + 8)); s.count = Label(s.r, "", 38, Gold, new Vector2(1, 0), new Vector2(4, -4), new Vector2(70, 50), TextAnchor.MiddleRight); s.button = back.gameObject.AddComponent<TouchButton>(); s.button.Down = press; return s;
        }

        public void Tick(float dt)
        {
            Safe(); fadeT = Mathf.Min(1, fadeT + dt / 0.64f); fadeGroup.alpha = Mathf.Sin(fadeT * Mathf.PI);
            toastT -= dt; toastG.alpha = Mathf.Clamp01(toastT * 3); bannerT -= dt; float bk = Mathf.Clamp01((2.6f - bannerT) * 3); bannerG.alpha = Mathf.Clamp01(bannerT * 2) * bk; banner.rectTransform.localScale = Vector3.one * (1.12f - 0.12f * bk);
            if (Save.Meta.showFps) { fpsN++; fpsT += Time.unscaledDeltaTime; if (fpsT > 0.5f) { Set(fpsText, Mathf.RoundToInt(fpsN / fpsT) + " fps"); fpsT = 0; fpsN = 0; } } else Set(fpsText, "");
            Animate(dt); bool play = g.State != State.Title && g.Player != null && g.Room != null; if (play && PanelOpen) play = false; world.gameObject.SetActive(play); hudGroup.alpha = PanelOpen ? 0 : 1; if (!play) return;
            Numbers(g.State == State.Paused || g.State == State.Choice ? 0 : dt); Bars(); Tags(); if (hud.gameObject.activeSelf) Hud(dt);
        }

        void Safe()
        {
            var a = Screen.safeArea; if (a == lastSafe || Screen.width <= 0) return; lastSafe = a; var s = new Vector2(Screen.width, Screen.height); var min = a.min; var max = a.max; min.x /= s.x; min.y /= s.y; max.x /= s.x; max.y /= s.y; safe.anchorMin = min; safe.anchorMax = max;
        }

        void Hud(float dt)
        {
            var p = g.Player; var r = g.Run; float k = p.Hp / p.MaxHp; hpFill.fillAmount = Mathf.MoveTowards(hpFill.fillAmount, k, dt * 3); hpShown = k > hpShown ? k : Mathf.MoveTowards(hpShown, k, dt * 0.5f); hpGhost.fillAmount = hpShown; shieldFill.fillAmount = Mathf.Clamp01(p.Shield / p.MaxHp); Set(hpText, Mathf.CeilToInt(p.Hp) + (p.Shield > 0.5f ? " (+" + Mathf.CeilToInt(p.Shield) + ")" : "") + " / " + Mathf.RoundToInt(p.MaxHp));
            rageFill.fillAmount = p.UltLeft > 0 ? p.UltLeft / Balance.UltTime : p.Rage / 100; rageFill.color = p.UltLeft > 0 || p.Rage >= 100 ? Color.Lerp(P.Colors[P.Fire], P.Colors[P.FireHot], Mathf.PingPong(Time.unscaledTime * 3, 1)) : P.FromHex("C25A20"); Set(goldText, r.gold.ToString()); Set(soulText, Save.Meta.souls.ToString());
            Set(stepText, Balance.ActName[r.act]); for (int i = 0; i < steps.Count; i++) steps[i].color = i < r.step ? Gold : i == r.step ? Color.white : new Color(0.6f, 0.57f, 0.52f, 0.5f);
            Enemy boss = null; foreach (var e in g.Enemies) if (e.Def.boss && e.Alive) boss = e; bossRoot.gameObject.SetActive(boss != null); goalText.gameObject.SetActive(boss == null); Set(goalText, g.Goal());
            if (boss != null) { Set(bossName, boss.Def.name); bossFill.fillAmount = boss.Hp / boss.MaxHp; bossGhost.fillAmount = boss.ShownHp / boss.MaxHp; }
            comboRoot.gameObject.SetActive(p.Combo >= 3); if (p.Combo >= 3) { Set(comboText, Lang.F("Seria {0}", p.Combo.ToString())); comboText.color = Color.Lerp(Dim, Gold, p.ComboLeft / 1.5f); comboRoot.localScale = Vector3.one * (1 + 0.18f * Mathf.Clamp01((p.ComboLeft - 2.35f) * 4)); }
            Show(dash, p.Dashes > 0 ? 0 : 1 - p.DashReady / p.DashCd, p.MaxDashes > 1 ? p.Dashes.ToString() : "", P.Colors[P.IceHot]); Show(skill, p.SkillReady / p.SkillCd, "", P.Colors[P.FireHot]); Show(spell, p.SpellReady / p.SpellCd, "", P.Colors[p.Spell.color]);
            spell.r.gameObject.SetActive(p.Spell.kind != SpellKind.None); Show(ult, 1 - p.Rage / 100, "", P.Colors[P.Fire]); Show(potion, r.potions > 0 ? 0 : 1, r.potions.ToString(), P.Colors[P.BloodHot]);
            var near = g.Near; bool use = near != null && g.State == State.Playing; if (useRoot.gameObject.activeSelf != use) useRoot.gameObject.SetActive(use); if (use) Set(useText, Lang.T(near.label) + (near.price > 0 ? "  " + Lang.F("{0} zł.", near.price.ToString()) : ""));
        }
        void Show(Slot s, float cool, string count, Color ready) { cool = Mathf.Clamp01(cool); s.cool.fillAmount = cool; s.icon.color = cool <= 0.001f ? ready : new Color(0.6f, 0.57f, 0.55f, 0.8f); s.ring.color = cool <= 0.001f ? Gold : Line; Set(s.count, count); }

        // ---------- Napisy w świecie ----------
        bool Project(Vector3 p, out Vector2 at) { var s = g.Cam.Cam.WorldToScreenPoint(p); at = new Vector2(s.x, s.y) / canvas.scaleFactor; return s.z > 0; }
        public void Number(Vector3 p, string text, Color c, float size)
        {
            if (nums.Count > 34) { freeNums.Push(nums[0]); nums[0].t.gameObject.SetActive(false); nums.RemoveAt(0); }
            Num n; if (freeNums.Count > 0) n = freeNums.Pop(); else { n = new Num { t = Label(world, "", 44, c, Vector2.zero, Vector2.zero, new Vector2(300, 70), TextAnchor.MiddleCenter, false) }; n.t.rectTransform.pivot = new Vector2(0.5f, 0.5f); }
            n.t.gameObject.SetActive(true); n.t.text = Lang.T(text); n.t.color = c; n.pos = p; n.age = 0; n.size = size; n.drift = new Vector2(UnityEngine.Random.Range(-50, 50), 120); nums.Add(n); Place(n);
        }
        void Place(Num n) { if (Project(n.pos, out var at)) n.t.rectTransform.anchoredPosition = at + n.drift * (n.age * (1.6f - n.age)); float pop = n.age < 0.1f ? 0.6f + n.age * 7f : Mathf.Lerp(1.3f, 1f, (n.age - 0.1f) * 6); n.t.rectTransform.localScale = Vector3.one * (n.size * pop); var c = n.t.color; c.a = Mathf.Clamp01((0.75f - n.age) * 4); n.t.color = c; }
        void Numbers(float dt) { for (int i = nums.Count - 1; i >= 0; i--) { var n = nums[i]; n.age += dt; if (n.age > 0.75f) { n.t.gameObject.SetActive(false); freeNums.Push(n); nums.RemoveAt(i); } else Place(n); } }

        void Bars()
        {
            int k = 0;
            foreach (var e in g.Enemies)
            {
                if (e.Def.boss || !e.Hittable || e.BarTime <= 0 && !e.Elite || !Project(e.Pos + Vector3.up * (2.05f * e.Def.scale * (e.Elite ? 1.2f : 1)), out var at)) continue;
                if (k == bars.Count) { var b = new Bar(); b.back = Img(world, "solid", new Color(0.03f, 0.02f, 0.05f, 0.85f), Vector2.zero, Vector2.zero, new Vector2(104, 14)); b.r = b.back.rectTransform; b.r.pivot = new Vector2(0.5f, 0.5f); b.back.preserveAspect = false; b.ghost = Fill(b.r, P.FromHex("F4D9A0"), 2); b.fill = Fill(b.r, P.FromHex("D8324A"), 2); b.name = Label(b.r, "", 28, Paper, new Vector2(0.5f, 1), new Vector2(0, 38), new Vector2(420, 34), TextAnchor.MiddleCenter); bars.Add(b); }
                var u = bars[k++]; if (!u.r.gameObject.activeSelf) u.r.gameObject.SetActive(true); u.r.anchoredPosition = at; u.r.sizeDelta = e.Elite ? new Vector2(170, 18) : new Vector2(96, 13); u.fill.fillAmount = e.Hp / e.MaxHp; u.ghost.fillAmount = e.ShownHp / e.MaxHp;
                Set(u.name, e.Elite ? Lang.T(Affixes.Name[(int)e.Affix]) + " " + Lang.T(e.Def.name).ToLower() : ""); if (e.Elite) u.name.color = P.Colors[Affixes.Color[(int)e.Affix]];
            }
            for (; k < bars.Count; k++) if (bars[k].r.gameObject.activeSelf) bars[k].r.gameObject.SetActive(false);
        }

        void Tags()
        {
            int k = 0;
            foreach (var d in g.Room.Doors) { if (!d.open) continue; DoorText(d.data, out var icon, out var text); Put(d.pos + Vector3.up * 3.1f, icon, P.Colors[Room.ColorOf(d.data)], text, 0); }
            foreach (var p in g.Room.Props) if (!p.used && p.caption != null) Put(p.pos + Vector3.up * 1.75f, p.icon, p.tint, p.caption, p.price);
            for (; k < tags.Count; k++) if (tags[k].r.gameObject.activeSelf) tags[k].r.gameObject.SetActive(false);

            void Put(Vector3 pos, string icon, Color tint, string caption, int price)
            {
                if (!Project(pos, out var at)) return;
                // Napis zawsze mieści się na ekranie i nie wchodzi pod paski u góry.
                float cw = Screen.width / canvas.scaleFactor, ch = Screen.height / canvas.scaleFactor; at.x = Mathf.Clamp(at.x, 260, cw - 260); at.y = Mathf.Min(at.y, ch - (at.x < cw * 0.28f ? 250 : 215));
                if (k == tags.Count) { var t = new Tag(); t.back = Img(world, "circle", new Color(0.05f, 0.04f, 0.08f, 0.82f), Vector2.zero, Vector2.zero, new Vector2(92, 92)); t.r = t.back.rectTransform; t.r.pivot = new Vector2(0.5f, 0.5f); t.icon = Img(t.r, "orb", Color.white, new Vector2(0.5f, 0.5f), Vector2.zero, new Vector2(58, 58)); t.caption = Label(t.r, "", 32, Paper, new Vector2(0.5f, 0), new Vector2(0, -44), new Vector2(275, 42), TextAnchor.UpperCenter); t.price = Label(t.r, "", 34, Gold, new Vector2(0.5f, 1), new Vector2(0, 42), new Vector2(240, 42), TextAnchor.MiddleCenter); tags.Add(t); }
                var u = tags[k++]; if (!u.r.gameObject.activeSelf) u.r.gameObject.SetActive(true); u.r.anchoredPosition = at; var sp = Art.Icon(icon); if (u.icon.sprite != sp) u.icon.sprite = sp; u.icon.color = tint; Set(u.caption, caption); Set(u.price, price > 0 ? Lang.F("{0} zł.", price.ToString()) : ""); u.price.color = price > g.Run.gold ? P.Colors[P.Danger] : Gold;
            }
        }

        static void DoorText(DoorData d, out string icon, out string text)
        {
            switch ((RoomKind)d.kind) { case RoomKind.Shop: icon = "shop"; text = "Kupiec"; return; case RoomKind.Rest: icon = "rest"; text = "Ognisko"; return; case RoomKind.Altar: icon = "altar"; text = "Ołtarz krwi"; return; case RoomKind.Treasure: icon = "chest"; text = "Skarb"; return; case RoomKind.Boss: icon = "skull"; text = "Boss"; return; }
            switch ((Reward)d.reward) { case Reward.Boon: bool any = d.school >= (int)School.Count; icon = any ? "ult" : Boons.SchoolIcon[d.school]; text = any ? "Następny akt" : Boons.SchoolName[d.school]; break; case Reward.Gold: icon = "gold"; text = "Złoto"; break; case Reward.Gear: icon = "armor"; text = "Ekwipunek"; break; case Reward.Heart: icon = "heart"; text = "Zdrowie"; break; case Reward.Spell: icon = "orb"; text = "Zaklęcie"; break; case Reward.Souls: icon = "soul"; text = "Dusze"; break; default: icon = "potion"; text = "Mikstura"; break; }
            if ((RoomKind)d.kind == RoomKind.Elite) text = Lang.F("Elita: {0}", Lang.T(text));
        }

        public void Toast(string text, Color c) { toast.text = Lang.T(text); toast.color = c; toastT = 1.5f; }
        public void Banner(string text, string sub) { banner.text = Lang.T(text); bannerSub.text = Lang.T(sub); bannerT = 2.6f; }
        public void Fade() => fadeT = 0;
    }
}
