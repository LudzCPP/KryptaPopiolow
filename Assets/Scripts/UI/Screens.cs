using System;
using System.Collections.Generic;
using UnityEngine;
using UnityEngine.UI;

namespace Krypta
{
    /// <summary>Ekrany: tytuł, bronie, ulepszenia, wybór darów, pauza, koniec wyprawy.</summary>
    public sealed partial class Ui
    {
        static readonly Vector2 Mid = new Vector2(0.5f, 0.5f), TopMid = new Vector2(0.5f, 1), BotMid = new Vector2(0.5f, 0), LeftMid = new Vector2(0, 0.5f);
        CanvasGroup openGroup; RectTransform openRoot; float openT; Action back; int page;

        RectTransform Open(Action onBack, float dim = 0.72f)
        {
            ClosePanels(); back = onBack; var r = Full("Panel", panels); var i = r.gameObject.AddComponent<Image>(); i.color = new Color(0.02f, 0.015f, 0.04f, dim); openGroup = r.gameObject.AddComponent<CanvasGroup>(); openGroup.alpha = 0; openT = 0;
            var inner = Full("Treść", r); inner.anchorMin = safe.anchorMin; inner.anchorMax = safe.anchorMax; openRoot = inner; return inner;
        }
        public void ClosePanels() { for (int i = panels.childCount - 1; i >= 0; i--) { var c = panels.GetChild(i).gameObject; c.SetActive(false); UnityEngine.Object.Destroy(c); } openGroup = null; openRoot = null; back = null; }
        public void Back() { back?.Invoke(); }
        void Animate(float dt) { if (openGroup == null) return; openT = Mathf.Min(1, openT + dt * 5); float k = 1 - (1 - openT) * (1 - openT); openGroup.alpha = k; openRoot.localScale = Vector3.one * (0.96f + 0.04f * k); }
        public bool PanelOpen => openGroup != null;
        static string C(string s, Color c) => "<color=#" + ColorUtility.ToHtmlStringRGB(c) + ">" + s + "</color>";
        void Purse(RectTransform r) { Img(r, "soul", P.Colors[P.Soul], Vector2.one, new Vector2(-190, -40), new Vector2(56, 56)); Label(r, Save.Meta.souls.ToString(), 48, Paper, Vector2.one, new Vector2(-40, -38), new Vector2(140, 60), TextAnchor.MiddleLeft); }
        static void Header(RectTransform r, string t, string sub = null) { Label(r, t, 66, Gold, TopMid, new Vector2(0, -34), new Vector2(1300, 84), TextAnchor.MiddleCenter, true); if (sub != null) Label(r, sub, 36, Dim, TopMid, new Vector2(0, -118), new Vector2(1300, 48), TextAnchor.MiddleCenter); }

        // ---------- Tytuł ----------
        public void ShowTitle()
        {
            hud.gameObject.SetActive(false); var r = Open(null, 0f); openGroup.GetComponent<Image>().raycastTarget = false; var m = Save.Meta;
            var shade = Img(r, "fade_left", new Color(0.02f, 0.015f, 0.04f, 0.92f), LeftMid, Vector2.zero, Vector2.zero); shade.preserveAspect = false; shade.rectTransform.anchorMin = new Vector2(-0.1f, -0.1f); shade.rectTransform.anchorMax = new Vector2(0.62f, 1.1f); shade.rectTransform.offsetMin = shade.rectTransform.offsetMax = Vector2.zero;
            Label(r, "KRYPTA", 132, Paper, LeftMid, new Vector2(110, 390), new Vector2(1000, 150), TextAnchor.MiddleLeft, true); Label(r, "POPIOŁÓW", 132, Gold, LeftMid, new Vector2(110, 262), new Vector2(1000, 150), TextAnchor.MiddleLeft, true);
            float y = Save.Run.active ? 120 : 90; void Row(string t, Action a, bool main = false) { Btn(r, t, LeftMid, new Vector2(110, y), new Vector2(520, main ? 118 : 100), a, main, main ? 48 : 42); y -= main ? 132 : 114; }
            if (Save.Run.active) { Row("Kontynuuj", () => g.ContinueRun(), true); Row("Nowa wyprawa", () => ShowWeapons()); } else Row("Nowa wyprawa", () => ShowWeapons(), true);
            Row("Ołtarz dusz", ShowMeta); Row("Ustawienia", () => ShowSettings(ShowTitle));
            Img(r, "soul", P.Colors[P.Soul], LeftMid, new Vector2(116, y - 14), new Vector2(50, 50)); Label(r, Lang.F("{0} dusz     Wyprawy: {1}     Zwycięstwa: {2}", m.souls.ToString(), m.runs.ToString(), m.wins.ToString()), 36, Dim, LeftMid, new Vector2(180, y - 14), new Vector2(900, 50), TextAnchor.MiddleLeft);
        }

        static string CurseText(int c)
        {
            if (c == 0) return Lang.F("Klątwa {0}: brak", "0");
            string Pct(float v) => Mathf.RoundToInt(v * c * 100).ToString();
            return Lang.F("Klątwa {0}: wrogowie +{1}, dusze +{2}%", c.ToString(), Lang.F("{0}% zdrowia i +{1}% obrażeń", Pct(Balance.CurseHp), Pct(Balance.CurseDamage)), Pct(Balance.CurseSouls));
        }

        void ShowWeapons()
        {
            var r = Open(ShowTitle); Header(r, "Wybierz broń"); Purse(r); var m = Save.Meta;
            for (int i = 0; i < Weapons.All.Length; i++)
            {
                int k = i; var w = Weapons.All[i]; bool own = m.weapons[i], on = m.weapon == i; var c = Panel(r, Mid, new Vector2((i - 1.5f) * 440, 34), new Vector2(420, 640), on ? Gold : Line);
                Img(c, "w_" + w.id, own ? Paper : Dim, TopMid, new Vector2(0, -34), new Vector2(140, 140)); Label(c, w.name, 34, on ? Gold : Paper, TopMid, new Vector2(0, -186), new Vector2(390, 50), TextAnchor.MiddleCenter, true); Label(c, w.text, 32, Paper, TopMid, new Vector2(0, -246), new Vector2(370, 130), TextAnchor.UpperCenter);
                Label(c, C(Lang.T(w.skillName), P.Colors[P.FireHot]) + "\n" + Lang.T(w.skillText), 31, Dim, TopMid, new Vector2(0, -384), new Vector2(370, 140), TextAnchor.UpperCenter);
                if (on) Label(c, "Wybrana", 38, Gold, BotMid, new Vector2(0, 40), new Vector2(360, 60), TextAnchor.MiddleCenter, true);
                else if (own) Btn(c, "Wybierz", BotMid, new Vector2(0, 26), new Vector2(340, 90), () => { m.weapon = k; Save.WriteMeta(); g.PreviewWeapon(); ShowWeapons(); });
                else { var b = Btn(c, Lang.F("{0} dusz", w.cost.ToString()), BotMid, new Vector2(0, 26), new Vector2(340, 90), () => { m.souls -= w.cost; m.weapons[k] = true; m.weapon = k; Save.WriteMeta(); g.PreviewWeapon(); Sfx.Play("boon"); ShowWeapons(); }); b.interactable = m.souls >= w.cost; }
            }
            if (m.maxCurse > 0)
            {
                Label(r, CurseText(m.curse), 34, Paper, BotMid, new Vector2(-520, 58), new Vector2(560, 50), TextAnchor.MiddleCenter);
                Btn(r, "-", BotMid, new Vector2(-860, 38), new Vector2(90, 90), () => { m.curse = Mathf.Max(0, m.curse - 1); ShowWeapons(); }); Btn(r, "+", BotMid, new Vector2(-180, 38), new Vector2(90, 90), () => { m.curse = Mathf.Min(m.maxCurse, m.curse + 1); ShowWeapons(); });
            }
            Btn(r, "Powrót", BotMid, new Vector2(m.maxCurse > 0 ? 130 : -250, 30), new Vector2(m.maxCurse > 0 ? 300 : 420, 108), ShowTitle); Btn(r, "Wyrusz", BotMid, new Vector2(m.maxCurse > 0 ? 530 : 250, 30), new Vector2(420, 108), () => g.NewRun(), true, 48);
        }

        void ShowMeta()
        {
            var r = Open(ShowTitle); Header(r, "Ołtarz dusz", "Ulepszenia zostają na zawsze"); Purse(r); var m = Save.Meta;
            for (int i = 0; i < MetaShop.All.Length; i++)
            {
                int k = i; var u = MetaShop.All[i]; int lv = m.upgrades[i]; bool max = lv >= u.max; int price = u.Price(lv); var c = Panel(r, Mid, new Vector2((i % 4 - 1.5f) * 440, i < 4 ? 150 : -190), new Vector2(420, 320), max ? Gold : Line);
                Img(c, u.icon, max ? Gold : Paper, new Vector2(0, 1), new Vector2(26, -26), new Vector2(84, 84)); Label(c, u.name, 38, Paper, new Vector2(0, 1), new Vector2(126, -24), new Vector2(280, 48), TextAnchor.MiddleLeft, true); Label(c, Lang.F("Poziom {0}/{1}", lv.ToString(), u.max.ToString()), 32, Dim, new Vector2(0, 1), new Vector2(126, -72), new Vector2(280, 40), TextAnchor.MiddleLeft); Label(c, u.text, 33, Paper, TopMid, new Vector2(0, -124), new Vector2(370, 80), TextAnchor.MiddleCenter);
                var b = Btn(c, max ? "Maksimum" : Lang.F("{0} dusz", price.ToString()), BotMid, new Vector2(0, 22), new Vector2(360, 84), () => { m.souls -= price; m.upgrades[k]++; Save.WriteMeta(); Sfx.Play("boon"); ShowMeta(); }, false, 36); b.interactable = !max && m.souls >= price;
            }
            Btn(r, "Powrót", BotMid, new Vector2(0, 26), new Vector2(420, 104), ShowTitle);
        }

        void ShowSettings(Action done)
        {
            var r = Open(done, 0.8f); var m = Save.Meta; var c = Panel(r, Mid, Vector2.zero, new Vector2(1120, 1024)); Label(c, "Ustawienia", 62, Gold, TopMid, new Vector2(0, -26), new Vector2(900, 80), TextAnchor.MiddleCenter, true); float y = -128;
            void Row(string name, string value, Action less, Action more) { Label(c, name, 40, Paper, new Vector2(0, 1), new Vector2(70, y - 16), new Vector2(480, 60), TextAnchor.MiddleLeft); Btn(c, "-", new Vector2(1, 1), new Vector2(-400, y), new Vector2(92, 88), () => { less(); Redo(); }); Label(c, value, 38, Gold, new Vector2(1, 1), new Vector2(-172, y - 16), new Vector2(218, 60), TextAnchor.MiddleCenter); Btn(c, "+", new Vector2(1, 1), new Vector2(-64, y), new Vector2(92, 88), () => { more(); Redo(); }); y -= 104; }
            void Redo() { Save.WriteMeta(); Game.ApplyQuality(); ShowSettings(done); }
            string Pct(float v) => Mathf.RoundToInt(v * 100) + "%"; float St(float v, float d) => Mathf.Clamp01(Mathf.Round((v + d) * 10) / 10);
            Row("Muzyka", Pct(m.music), () => m.music = St(m.music, -0.1f), () => m.music = St(m.music, 0.1f)); Row("Efekty dźwiękowe", Pct(m.sfx), () => m.sfx = St(m.sfx, -0.1f), () => m.sfx = St(m.sfx, 0.1f)); Row("Wstrząsy ekranu", Pct(m.shake), () => m.shake = St(m.shake, -0.2f), () => m.shake = St(m.shake, 0.2f));
            Row("Jakość grafiki", new[] { "Niska", "Średnia", "Wysoka" }[Mathf.Clamp(m.quality, 0, 2)], () => m.quality = Mathf.Max(0, m.quality - 1), () => m.quality = Mathf.Min(2, m.quality + 1)); Row("Wibracje", m.vibration ? "Tak" : "Nie", () => m.vibration = false, () => m.vibration = true); Row("Licznik klatek", m.showFps ? "Tak" : "Nie", () => m.showFps = false, () => m.showFps = true);
            Row("Język", Lang.En ? "English" : "Polski", () => m.lang = Lang.En ? 1 : 2, () => m.lang = Lang.En ? 1 : 2);
            Btn(c, "Gotowe", BotMid, new Vector2(0, 28), new Vector2(420, 104), done, true);
        }

        // ---------- Wybory w trakcie wyprawy ----------
        void Card(RectTransform r, float x, string icon, Color tint, string top, string name, string body, string foot, Action act, float h = 600)
        {
            var c = Panel(r, Mid, new Vector2(x, -10), new Vector2(520, h), tint); var b = c.gameObject.AddComponent<Button>(); b.targetGraphic = c.GetComponent<Image>(); b.onClick.AddListener(() => act()); var col = b.colors; col.pressedColor = new Color(0.7f, 0.7f, 0.7f); b.colors = col;
            Img(c, "circle", new Color(tint.r * 0.25f, tint.g * 0.25f, tint.b * 0.25f, 1), TopMid, new Vector2(0, -34), new Vector2(156, 156)); Img(c, icon, tint, TopMid, new Vector2(0, -62), new Vector2(100, 100)); Label(c, top, 32, tint, TopMid, new Vector2(0, -200), new Vector2(480, 40), TextAnchor.MiddleCenter);
            Label(c, name, 40, Paper, TopMid, new Vector2(0, -238), new Vector2(490, 92), TextAnchor.MiddleCenter, true); Label(c, body, 36, Paper, TopMid, new Vector2(0, -338), new Vector2(460, 200), TextAnchor.UpperCenter); if (foot != null) Label(c, foot, 32, Dim, BotMid, new Vector2(0, 26), new Vector2(480, 40), TextAnchor.MiddleCenter);
        }

        public Action<int> Pick; // używane też przez testy automatyczne
        public void ShowBoons(List<Offer> offers, School sc, Rarity min, Prop source, int price)
        {
            g.Choice(); var r = Open(() => g.Resume()); Header(r, sc == School.Count ? "Wybierz dar" : Lang.F("Dar mocy: {0}", Lang.T(Boons.SchoolName[(int)sc])), price > 0 ? Lang.F("Cena: {0} zł. Masz {1}", price.ToString(), g.Run.gold.ToString()) : null);
            for (int i = 0; i < offers.Count; i++) { var o = offers[i]; var rc = Boons.RarityColor[(int)o.rarity]; Card(r, (i - (offers.Count - 1) / 2f) * 550, Boons.SchoolIcon[(int)o.def.school], rc, C(Lang.T(Boons.SchoolName[(int)o.def.school]), P.Colors[Boons.SchoolColor[(int)o.def.school]]) + "  " + Lang.T(Boons.RarityName[(int)o.rarity]), o.def.name, Boons.Text(o.def, o.power), o.owned > 0 ? "Wzmacnia posiadany dar" : "Nowy", () => g.TakeBoon(o, source, price)); }
            Pick = i => g.TakeBoon(offers[Mathf.Clamp(i, 0, offers.Count - 1)], source, price);
            var b = Btn(r, Lang.F("Losuj ponownie ({0})", g.Run.rerolls.ToString()), BotMid, new Vector2(-260, 34), new Vector2(480, 104), () => { g.Run.rerolls--; g.OfferBoons(sc, min, source, price); }, false, 38); b.interactable = g.Run.rerolls > 0; Btn(r, "Później", BotMid, new Vector2(260, 34), new Vector2(480, 104), () => g.Resume(), false, 38);
        }

        public void ShowGear(Gear gear, Prop source)
        {
            g.Choice(); var r = Open(() => g.Resume()); var old = g.Run.gear.Find(x => x.slot == gear.slot); Header(r, Loot.SlotName[gear.slot], source.price > 0 ? Lang.F("Cena: {0} zł. Masz {1}", source.price.ToString(), g.Run.gold.ToString()) : null);
            Card(r, old != null ? -290 : 0, Loot.SlotIcon[gear.slot], Boons.RarityColor[gear.rarity], Lang.F("Znalezisko  {0}", Lang.T(Boons.RarityName[gear.rarity])), Lang.Gear(gear.name), Loot.Describe(gear), "Dotknij, aby założyć", () => g.Equip(gear, source), 690);
            if (old != null) Card(r, 290, Loot.SlotIcon[old.slot], Boons.RarityColor[old.rarity], Lang.F("Teraz nosisz  {0}", Lang.T(Boons.RarityName[old.rarity])), Lang.Gear(old.name), Loot.Describe(old), "Dotknij, aby zachować", () => g.Resume(), 690);
            Pick = i => g.Equip(gear, source); bool shop = source.price > 0; Btn(r, shop ? "Kup i załóż" : "Załóż", BotMid, new Vector2(shop ? -230 : -460, 34), new Vector2(430, 104), () => g.Equip(gear, source), true, 40); if (!shop) Btn(r, Lang.F("Rozbij na {0} złota", Loot.Scrap(gear).ToString()), BotMid, new Vector2(0, 34), new Vector2(460, 104), () => g.Scrap(gear, source), false, 36); Btn(r, "Zostaw", BotMid, new Vector2(shop ? 230 : 460, 34), new Vector2(430, 104), () => g.Resume(), false, 40);
        }

        public void ShowSpell(SpellDef s, Prop source)
        {
            g.Choice(); var r = Open(() => g.Resume()); var old = g.Player.Spell; bool has = old.kind != SpellKind.None; Header(r, "Zaklęcie"); string D(SpellDef d) => Lang.T(d.text) + "\n" + C(Lang.F("Odnowienie: {0} s", Lang.Dec(d.cooldown.ToString("0.#"))), Dim);
            Card(r, has ? -290 : 0, s.icon, P.Colors[s.color], "Znalezione", s.name, D(s), "Dotknij, aby poznać", () => g.Learn(s, source)); if (has) Card(r, 290, old.icon, P.Colors[old.color], "Znasz teraz", old.name, D(old), "Dotknij, aby zachować", () => { g.Used(source); g.Resume(); });
            Pick = i => g.Learn(s, source); Btn(r, "Później", BotMid, new Vector2(0, 34), new Vector2(430, 104), () => g.Resume());
        }

        public void ShowRest(Prop p)
        {
            g.Choice(); var r = Open(() => g.Resume()); Header(r, "Ognisko", "Wybierz jedno"); var run = g.Run; var pl = g.Player;
            Action heal = () => { pl.Heal(pl.MaxHp * 0.45f); g.Used(p); g.Resume(); }, temper = () => { if (run.boons.Count == 0) { Toast("Nie masz jeszcze darów", Paper); return; } var b = run.boons[UnityEngine.Random.Range(0, run.boons.Count)]; var d = Boons.Get(b.id); if (d != null && b.id != "t_dash") b.power += d.legendary ? 0.5f : 1.2f; pl.Refresh(); g.Used(p); g.Resume(); Toast(Lang.F("Wzmocniono: {0}", d == null ? "" : Lang.T(d.name)), Gold); }, brew = () => { run.potions += 2; g.Used(p); g.Resume(); };
            Card(r, -550, "heart", P.Colors[P.Heal], "Odpoczynek", "Ogrzej się", "Odzyskaj 45% zdrowia", null, heal, 520); Card(r, 0, "steel", P.Colors[P.Fire], "Hartowanie", "Wzmocnij dar", "Losowy posiadany dar staje się dużo silniejszy", null, temper, 520); Card(r, 550, "potion", P.Colors[P.BloodHot], "Warzenie", "Zapas", "+2 mikstury", null, brew, 520);
            Pick = i => { if (pl.Hp < pl.MaxHp * 0.6f) heal(); else temper(); if (g.State == State.Choice) heal(); }; Btn(r, "Później", BotMid, new Vector2(0, 34), new Vector2(430, 104), () => g.Resume());
        }

        public void ShowAltar(Prop p)
        {
            g.Choice(); var r = Open(() => g.Resume()); Header(r, "Ołtarz krwi", "Zdrowie za moc"); var pl = g.Player; int cost = Mathf.RoundToInt(pl.MaxHp * 0.3f);
            Action blood = () => { if (pl.Hp <= cost + 1) { Toast("Masz za mało zdrowia", P.Colors[P.Danger]); return; } pl.Hp -= cost; g.Resume(); p.label = "Odbierz dar"; p.use = x => g.OfferBoons(School.Count, Rarity.Epic, x); p.use(p); }, souls = () => { if (pl.Hp <= cost / 2f + 1) { Toast("Masz za mało zdrowia", P.Colors[P.Danger]); return; } pl.Hp -= cost / 2f; g.Hazards.Drop(p.pos, 2, 10 + g.Run.act * 4, 6); g.Used(p); g.Resume(); };
            Card(r, -290, "altar", P.Colors[P.BloodHot], "Wielka ofiara", "Pakt", Lang.F("Tracisz {0} zdrowia i wybierasz epicki dar", cost.ToString()), null, blood, 520); Card(r, 290, "soul", P.Colors[P.Soul], "Mała ofiara", "Danina", Lang.F("Tracisz {0} zdrowia i zyskujesz {1} dusz", Mathf.RoundToInt(cost / 2f).ToString(), (10 + g.Run.act * 4).ToString()), null, souls, 520);
            Pick = i => { if (pl.Hp > cost * 2) blood(); else { g.Used(p); g.Resume(); } }; Btn(r, "Odejdź", BotMid, new Vector2(0, 34), new Vector2(430, 104), () => { g.Used(p); g.Resume(); });
        }

        // ---------- Pauza i koniec ----------
        public void ShowPause() { page = 0; Pause(); }
        void Pause()
        {
            var r = Open(() => g.Resume(), 0.84f); var run = g.Run; var pl = g.Player; Label(r, "Pauza", 62, Gold, new Vector2(0, 1), new Vector2(60, -30), new Vector2(500, 80), TextAnchor.MiddleLeft, true);
            string stats = Lang.F("Obrażenia +{0}%     Krytyk {1}%", Mathf.RoundToInt(pl.Stats[Stat.Damage] * 100).ToString(), Mathf.RoundToInt(pl.Stats[Stat.Crit] * 100).ToString()) + Lang.F("     Redukcja {0}%     Szybkość ataku +{1}%", Mathf.RoundToInt(pl.Stats[Stat.Armor] * 100).ToString(), Mathf.RoundToInt(pl.Stats[Stat.Haste] * 100).ToString()); Label(r, stats, 32, Paper, new Vector2(0, 1), new Vector2(60, -112), new Vector2(1300, 44), TextAnchor.MiddleLeft);
            for (int i = 0; i < 3; i++) { var gr = run.gear.Find(x => x.slot == i); var c = Panel(r, new Vector2(0, 1), new Vector2(60 + i * 450, -166), new Vector2(436, 246), gr != null ? Boons.RarityColor[gr.rarity] : Line); Img(c, Loot.SlotIcon[i], gr != null ? Boons.RarityColor[gr.rarity] : Dim, new Vector2(0, 1), new Vector2(18, -18), new Vector2(60, 60)); Label(c, gr != null ? Lang.Gear(gr.name) : Lang.F("{0}: brak", Lang.T(Loot.SlotName[i])), 30, Paper, new Vector2(0, 1), new Vector2(90, -14), new Vector2(330, 70), TextAnchor.MiddleLeft); if (gr != null) Label(c, Loot.Describe(gr), 26, Dim, new Vector2(0, 1), new Vector2(20, -84), new Vector2(404, 156), TextAnchor.UpperLeft); }
            const int per = 9; int pages = Mathf.Max(1, (run.boons.Count + per - 1) / per); page = (page % pages + pages) % pages;
            if (run.boons.Count == 0) Label(r, "Nie masz jeszcze darów. Zdobędziesz je po pokonaniu wrogów.", 34, Dim, new Vector2(0, 1), new Vector2(60, -450), new Vector2(1300, 50), TextAnchor.MiddleLeft);
            for (int i = 0; i < per && page * per + i < run.boons.Count; i++) { var b = run.boons[page * per + i]; var d = Boons.Get(b.id); if (d == null) continue; var c = Panel(r, new Vector2(0, 1), new Vector2(60 + i % 3 * 450, -424 - i / 3 * 178), new Vector2(436, 168), P.Colors[Boons.SchoolColor[(int)d.school]], 0.85f); Img(c, Boons.SchoolIcon[(int)d.school], P.Colors[Boons.SchoolColor[(int)d.school]], new Vector2(0, 1), new Vector2(16, -14), new Vector2(46, 46)); Label(c, Lang.T(d.name) + (b.count > 1 ? "  x" + b.count : ""), 32, Paper, new Vector2(0, 1), new Vector2(72, -14), new Vector2(350, 44), TextAnchor.MiddleLeft); Label(c, Boons.Text(d, b.power), 26, Dim, new Vector2(0, 1), new Vector2(18, -66), new Vector2(404, 104), TextAnchor.UpperLeft); }
            if (pages > 1) Btn(r, Lang.F("Dary {0}/{1}", (page + 1).ToString(), pages.ToString()), Vector2.zero, new Vector2(60, 18), new Vector2(436, 84), () => { page++; Pause(); }, false, 34);
            Vector2 a = new Vector2(1, 0.5f); Btn(r, "Wznów", a, new Vector2(-60, 160), new Vector2(400, 124), () => g.Resume(), true, 48); Btn(r, "Ustawienia", a, new Vector2(-60, 20), new Vector2(400, 104), () => ShowSettings(Pause)); Btn(r, "Zakończ", a, new Vector2(-60, -100), new Vector2(400, 104), Confirm); Label(r, "Zapis gry powstaje przy wejściu do każdego pokoju.", 28, Dim, a, new Vector2(-60, -230), new Vector2(400, 110), TextAnchor.UpperCenter);
        }
        void Confirm() { var r = Open(Pause, 0.86f); var c = Panel(r, Mid, Vector2.zero, new Vector2(1000, 440)); Label(c, "Zakończyć wyprawę?", 54, Gold, TopMid, new Vector2(0, -44), new Vector2(940, 70), TextAnchor.MiddleCenter, true); Label(c, "Stracisz dary, złoto i ekwipunek. Zdobyte dusze zostaną.", 36, Paper, TopMid, new Vector2(0, -136), new Vector2(880, 100), TextAnchor.MiddleCenter); Btn(c, "Zakończ", BotMid, new Vector2(-230, 40), new Vector2(420, 108), () => g.Abandon(), true); Btn(c, "Wróć", BotMid, new Vector2(230, 40), new Vector2(420, 108), Pause); }

        public void ShowEnd(bool won)
        {
            hud.gameObject.SetActive(false); var r = Open(() => g.Fade(g.ShowTitle), 0.8f); var run = g.Run; Label(r, won ? "ZWYCIĘSTWO" : "POLEGŁEŚ", 120, won ? Gold : P.Colors[P.Blood], Mid, new Vector2(0, 340), new Vector2(1500, 150), TextAnchor.MiddleCenter, true);
            Label(r, won ? "Władca Popiołów upadł. Odblokowano wyższą klątwę." : Lang.F("{0}, pokój {1} z {2}", Lang.T(Balance.ActName[run.act]), (run.step + 1).ToString(), Balance.StepsPerAct.ToString()), 42, Paper, Mid, new Vector2(0, 240), new Vector2(1400, 60), TextAnchor.MiddleCenter); int t = Mathf.RoundToInt(run.time); string[,] rows = { { "Czas", t / 60 + ":" + (t % 60).ToString("00") }, { "Pokonani wrogowie", run.kills.ToString() }, { "Zebrane dary", run.boons.Count.ToString() }, { "Zdobyte dusze", "+" + run.soulsEarned } };
            var c = Panel(r, Mid, new Vector2(0, 10), new Vector2(860, 340)); for (int i = 0; i < 4; i++) { Label(c, rows[i, 0], 40, Dim, new Vector2(0, 1), new Vector2(60, -30 - i * 72), new Vector2(500, 60), TextAnchor.MiddleLeft); Label(c, rows[i, 1], 42, i == 3 ? P.Colors[P.Soul] : Paper, Vector2.one, new Vector2(-60, -30 - i * 72), new Vector2(300, 60), TextAnchor.MiddleRight); }
            Btn(r, "Jeszcze raz", Mid, new Vector2(-250, -300), new Vector2(460, 124), () => g.NewRun(), true, 46); Btn(r, "Menu", Mid, new Vector2(250, -300), new Vector2(460, 124), () => g.Fade(g.ShowTitle), false, 46);
        }

        public void ShowHud()
        {
            ClosePanels(); hud.gameObject.SetActive(true); string[] ic = { "spin", "quake", "dance", "meteor" }; skill.icon.sprite = Art.Icon(ic[(int)g.Player.Weapon.skill]); attack.icon.sprite = Art.Icon("w_" + g.Player.Weapon.id); spell.icon.sprite = Art.Icon(g.Player.Spell.icon); hpShown = g.Player.Hp / g.Player.MaxHp;
        }
        public void RefreshSpell() => spell.icon.sprite = Art.Icon(g.Player.Spell.icon);

        public void Tutorial()
        {
            string[] touch = { "Przesuń lewy kciuk, aby biec", "Przytrzymaj duży przycisk, aby atakować", "Zryw omija ciosy i przelatuje nad przepaścią", "Czerwone pola na podłodze to zapowiedź ataku" };
            string[] keys = { "WASD lub strzałki: bieg", "Przytrzymaj J: atak. K: umiejętność, L: zaklęcie", "Spacja: zryw, omija ciosy i przepaście", "Q: mikstura, E: użyj, I: gniew", "Czerwone pola na podłodze to zapowiedź ataku" }; var tips = Application.isMobilePlatform ? touch : keys;
            for (int i = 0; i < tips.Length; i++) { var s = tips[i]; g.After(2.8f + i * 3.2f, () => { Toast(s, Paper); toastT = 2.9f; }); }
        }
    }
}
