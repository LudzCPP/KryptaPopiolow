using System.Collections.Generic;
using UnityEngine;

namespace Krypta
{
    /// <summary>Język gry. W kodzie piszemy po polsku, a angielski pochodzi z tabeli Pairs (polski, angielski).</summary>
    public static class Lang
    {
        /// <summary>Save.Meta.lang: 0 = według systemu, 1 = polski, 2 = angielski.</summary>
        public static bool En => Save.Meta.lang == 0 ? Application.systemLanguage != SystemLanguage.Polish : Save.Meta.lang == 2;
        static Dictionary<string, string> map;

        /// <summary>Tłumaczy cały napis. Nieznany napis zostaje bez zmian.</summary>
        public static string T(string pl)
        {
            if (!En || string.IsNullOrEmpty(pl)) return pl;
            if (map == null) { map = new Dictionary<string, string>(); for (int i = 0; i < Pairs.Length; i += 2) map[Pairs[i]] = Pairs[i + 1]; }
            return map.TryGetValue(pl, out var s) ? s : pl;
        }

        /// <summary>Tłumaczy szablon i wstawia wartości w miejsca {0}, {1}, {2}.</summary>
        public static string F(string pl, string a, string b = "", string c = "") => T(pl).Replace("{0}", a).Replace("{1}", b).Replace("{2}", c);

        /// <summary>Przecinek lub kropka w ułamku, zależnie od języka gry.</summary>
        public static string Dec(string s) => En ? s.Replace(',', '.') : s.Replace('.', ',');

        /// <summary>Nazwa ekwipunku jest zapisana po polsku w pliku wyprawy, więc tłumaczymy ją przy wyświetlaniu.</summary>
        public static string Gear(string name)
        {
            string whole = T(name); if (!En || whole != name) return whole;
            int i = name.IndexOf(' '); return i < 0 ? name : T(name.Substring(0, i)) + " " + T(name.Substring(i + 1));
        }

        static readonly string[] Pairs =
        {
            // Tytuł i menu
            "KRYPTA", "CRYPT OF", "POPIOŁÓW", "ASHES", "Kontynuuj", "Continue", "Nowa wyprawa", "New run", "Ołtarz dusz", "Soul altar", "Ustawienia", "Settings",
            "{0} dusz     Wyprawy: {1}     Zwycięstwa: {2}", "{0} souls     Runs: {1}     Wins: {2}", "{0} dusz", "{0} souls", "Wybierz broń", "Choose your weapon", "Wybrana", "Selected", "Wybierz", "Select",
            "Klątwa {0}: brak", "Curse {0}: none", "Klątwa {0}: wrogowie +{1}, dusze +{2}%", "Curse {0}: enemies +{1}, souls +{2}%", "{0}% zdrowia i +{1}% obrażeń", "{0}% health and +{1}% damage",
            "Powrót", "Back", "Wyrusz", "Set out", "Ulepszenia zostają na zawsze", "Upgrades are permanent", "Poziom {0}/{1}", "Level {0}/{1}", "Maksimum", "Maxed",
            "Muzyka", "Music", "Efekty dźwiękowe", "Sound effects", "Wstrząsy ekranu", "Screen shake", "Jakość grafiki", "Graphics quality", "Niska", "Low", "Średnia", "Medium", "Wysoka", "High",
            "Wibracje", "Vibration", "Licznik klatek", "FPS counter", "Język", "Language", "Tak", "Yes", "Nie", "No", "Gotowe", "Done",
            // Bronie
            "Miecz Popiołów", "Ashen Sword", "Zrównoważony. Trzy szybkie cięcia, ostatnie najmocniejsze.", "Balanced. Three quick cuts, the last one hits hardest.", "Wir ostrza", "Bladestorm", "Obracasz się i tniesz wszystko dookoła. Możesz się ruszać.", "Spin and cut everything around you. You can move.",
            "Topór Kata", "Headsman's Axe", "Powolny i potężny. Szerokie zamachy odrzucają grupy wrogów.", "Slow and mighty. Wide swings knock back groups.", "Trzęsienie", "Earthshaker", "Uderzasz w ziemię, ranisz i ogłuszasz wrogów wokół.", "Slam the ground to hurt and stun nearby enemies.",
            "Kły Nocy", "Night Fangs", "Bardzo szybkie, krótki zasięg. Świetne do krytyków i podpaleń.", "Very fast, short reach. Great for crits and burns.", "Taniec cieni", "Shadow Dance", "Przeskakujesz między wrogami, zadając 6 ciosów.", "Leap between enemies and strike 6 times.",
            "Kostur Zmierzchu", "Dusk Staff", "Walka na dystans. Trzeci strzał rozdziela się na trzy.", "Ranged. Every third shot splits into three.", "Meteor", "Meteor", "Zrzucasz meteor na najbliższą grupę wrogów.", "Drop a meteor on the nearest group of enemies.",
            // Zaklęcia
            "Brak zaklęcia", "No spell", "Ognista nova", "Fire Nova", "Wybuch ognia wokół ciebie. Zawsze podpala.", "A burst of fire around you. Always ignites.", "Lodowe kolce", "Ice Spikes", "Kolce rosną przed tobą i zamrażają wrogów.", "Spikes erupt ahead of you and freeze enemies.",
            "Łańcuch gromów", "Chain Lightning", "Piorun przeskakuje po 6 wrogach.", "Lightning jumps between 6 enemies.", "Krwawe ostrza", "Blood Blades", "Przez 7 sekund krążą wokół ciebie trzy ostrza.", "Three blades circle you for 7 seconds.",
            "Całun cienia", "Shadow Shroud", "2,5 sekundy nietykalności, a kolejny cios jest krytyczny.", "Untouchable for 2.5 seconds, and your next hit is critical.", "Kościana włócznia", "Bone Lance", "Przebija wszystkich wrogów w linii.", "Pierces every enemy in a line.",
            // Stałe ulepszenia
            "Witalność", "Vitality", "+10 zdrowia", "+10 health", "Siła", "Strength", "+5% obrażeń", "+5% damage", "Hart", "Fortitude", "+3% redukcji obrażeń", "+3% damage reduction", "Alchemia", "Alchemy", "+1 mikstura na start", "+1 starting potion",
            "Los", "Fate", "+1 ponowne losowanie", "+1 reroll", "Sakwa", "Purse", "+40 złota na start", "+40 starting gold", "Drugie życie", "Second life", "Raz na wyprawę wstajesz z martwych", "Once per run, rise from the dead", "Fortuna", "Fortune", "+4% szansy na lepsze dary", "+4% chance of better boons",
            // Statystyki
            "zdrowia", "health", "obrażeń", "damage", "szybkości ataku", "attack speed", "szybkości ruchu", "movement speed", "szansy na trafienie krytyczne", "critical chance", "obrażeń krytycznych", "critical damage", "obrażeń zamienianych w zdrowie", "of damage returned as health", "redukcji obrażeń", "damage reduction",
            "zryw", "dash", "szybsze odnawianie zrywu", "faster dash recharge", "szybsze odnawianie umiejętności", "faster skill recharge", "obrażeń umiejętności", "skill damage", "szansy na podpalenie", "chance to ignite", "szansy na wychłodzenie", "chance to chill", "szansy na porażenie", "chance to shock", "szansy na krwawienie", "chance to cause bleeding",
            "siły podpaleń i krwawień", "burn and bleed power", "obrażeń oddawanych atakującym", "damage dealt back to attackers", "znajdowanego złota", "gold found", "zdobywanego gniewu", "rage gained", "szansy na unik", "dodge chance", "siły leczenia", "healing power", "szansy na lepsze dary", "chance of better boons", "zdrowia po każdym pokoju", "health after every room",
            // Moce i rzadkość
            "Ogień", "Fire", "Mróz", "Frost", "Burza", "Storm", "Krew", "Blood", "Cień", "Shadow", "Stal", "Steel", "Zwykły", "Common", "Rzadki", "Rare", "Epicki", "Epic", "Legendarny", "Legendary",
            // Dary
            "Żar w ostrzu", "Ember Edge", "Gorączka", "Fever", "Kowal popiołów", "Ash Smith", "Płonące kroki", "Burning Steps", "Zryw zostawia ogień zadający {0} obrażeń na sekundę", "Dashing leaves fire that deals {0} damage per second", "Zaraza płomieni", "Plague of Flames", "Podpalony wróg po śmierci podpala innych. {0}% szansy na każdego w pobliżu", "Burning enemies ignite others on death. {0}% chance for each one nearby", "Serce wulkanu", "Volcano Heart", "Zabici wrogowie wybuchają za {0} obrażeń", "Slain enemies explode for {0} damage",
            "Lodowaty dotyk", "Icy Touch", "Szronowy pancerz", "Frost Armor", "Zimna krew", "Cold Blood", "Oddech zimy", "Winter's Breath", "Zryw wychładza pobliskich wrogów i zadaje {0} obrażeń", "Dashing chills nearby enemies and deals {0} damage", "Tarcza z lodu", "Ice Shield", "Na początku pokoju dostajesz tarczę: {0} punktów", "Start each room with a {0} point shield", "Kruszenie", "Shatter", "Zamrożeni wrogowie dostają {0}% więcej obrażeń", "Frozen enemies take {0}% more damage",
            "Iskra", "Spark", "Tempo burzy", "Storm Tempo", "Wiatr w płaszczu", "Wind in the Cloak", "Piorunujący zryw", "Thunder Dash", "Zryw razi do 3 wrogów za {0} obrażeń", "Dashing shocks up to 3 enemies for {0} damage", "Rozgałęzienie", "Forked Bolt", "Porażenie przeskakuje na dodatkowych wrogów: {0}", "Shock jumps to extra enemies: {0}", "Echo gromu", "Thunder Echo", "Zaklęcie uderza drugi raz z {0}% mocy", "Your spell strikes again at {0}% power",
            "Głębokie rany", "Deep Wounds", "Pragnienie", "Thirst", "Żywotność", "Vigor", "Furia rannego", "Wounded Fury", "Poniżej połowy zdrowia zadajesz {0}% więcej obrażeń", "Below half health you deal {0}% more damage", "Danina", "Tribute", "Zabicie wroga leczy {0} zdrowia", "Killing an enemy heals {0} health", "Krwotok", "Hemorrhage", "Każde trafienie krytyczne wywołuje krwawienie", "Every critical hit causes bleeding",
            "Czuły punkt", "Weak Spot", "Okrucieństwo", "Cruelty", "Mgła", "Mist", "Pozostawiony cień", "Shadow Left Behind", "W miejscu zrywu po chwili wybucha cień: {0} obrażeń", "A shadow explodes where you dashed from: {0} damage", "Zasadzka", "Ambush", "{0}% więcej obrażeń wrogom z ponad 80% zdrowia", "{0}% more damage to enemies above 80% health", "Wyrok", "Verdict", "Zwykli wrogowie poniżej {0}% zdrowia giną od trafienia", "Normal enemies below {0}% health die when hit",
            "Ostrzenie", "Whetstone", "Bojowy szał", "Battle Frenzy", "Opatrunek", "Bandage", "Fala uderzeniowa", "Shockwave", "Ostatni cios serii wysyła falę za {0}% obrażeń", "The last hit of a combo sends a wave for {0}% damage", "Odwet", "Retribution", "Po otrzymaniu ciosu odpychasz wrogów i zadajesz {0} obrażeń", "When hit, push enemies away and deal {0} damage", "Taniec stali", "Dance of Steel", "Krążą wokół ciebie dwa ostrza zadające {0} obrażeń", "Two blades circle you, dealing {0} damage", "Lekki krok", "Light Step",
            "Rytm zabójcy", "Killer's Rhythm", "Każde trafienie w serii daje szansę na cios krytyczny. Przy serii 10: +{1}%", "Each hit in a combo adds critical chance. At combo 10: +{1}%",
            // Ekwipunek
            "Zbroja", "Armor", "Pierścień", "Ring", "Amulet", "Amulet", "Kolczuga", "Chainmail", "Napierśnik", "Breastplate", "Całun", "Shroud", "Karacena", "Scale Mail", "Sygnet", "Signet", "Obręcz", "Band", "Talizman", "Talisman", "Medalion", "Medallion",
            "zmarłych królów", "of Dead Kings", "nocnej straży", "of the Night Watch", "popiołu", "of Ash", "ostatniej świecy", "of the Last Candle", "zapomnianych", "of the Forgotten", "czarnego księżyca", "of the Black Moon", "milczących", "of the Silent", "głodnej ziemi", "of the Hungry Earth", "grabarza", "of the Gravedigger",
            "Skóra Leszego", "Leshy's Hide", "Pancerz Świtu", "Dawn Plate", "Łza Kata", "Headsman's Tear", "Pazur Wampira", "Vampire's Claw", "Chciwość", "Greed", "Serce Burzy", "Heart of the Storm", "Popielne Oko", "Ashen Eye", "Flakon Szału", "Vial of Frenzy", "Wieniec Umarłych", "Wreath of the Dead",
            "Po otrzymaniu ciosu zadajesz wokół {0} obrażeń", "When hit, deal {0} damage around you", "Tarcza {0} na początku pokoju", "{0} point shield at the start of each room", "Dobijasz zwykłych wrogów poniżej {0} zdrowia", "Finish off normal enemies below {0} health", "+10% obrażeń za każde 100 złota (do 40%)", "+10% damage per 100 gold (up to 40%)", "Zaklęcie uderza drugi raz z {0} mocy", "Your spell strikes again at {0} power", "Mikstura napełnia pasek gniewu", "Potions fill your rage bar", "Gniew leczy {0} zdrowia", "Rage heals {0} of your health",
            // Wrogowie
            "Szkielet", "Skeleton", "Łucznik", "Archer", "Ghul", "Ghoul", "Kultysta", "Cultist", "Nosiciel zarazy", "Plague Bearer", "Rzeźnik", "Butcher", "Upiór", "Wraith", "Szaman kości", "Bone Shaman", "Ogar otchłani", "Abyss Hound", "Król Szkieletów", "Skeleton King", "Matka Krwi", "Blood Mother", "Władca Popiołów", "Lord of Ashes",
            "Szybki", "Swift", "Płonący", "Burning", "Wampiryczny", "Vampiric", "Opancerzony", "Armored", "Wybuchowy", "Volatile", "{0} wpada w szał!", "{0} is enraged!",
            // Wybory w trakcie wyprawy
            "Wybierz dar", "Choose a boon", "Dar mocy: {0}", "Boon of power: {0}", "Cena: {0} zł. Masz {1}", "Price: {0} g. You have {1}", "Wzmacnia posiadany dar", "Strengthens a boon you own", "Nowy", "New", "Losuj ponownie ({0})", "Reroll ({0})", "Później", "Later",
            "Znalezisko  {0}", "Found  {0}", "Dotknij, aby założyć", "Tap to equip", "Teraz nosisz  {0}", "Equipped  {0}", "Dotknij, aby zachować", "Tap to keep", "Kup i załóż", "Buy and equip", "Załóż", "Equip", "Rozbij na {0} złota", "Scrap for {0} gold", "Zostaw", "Leave it",
            "Zaklęcie", "Spell", "Odnowienie: {0} s", "Cooldown: {0} s", "Znalezione", "Found", "Dotknij, aby poznać", "Tap to learn", "Znasz teraz", "You know", "Ognisko", "Campfire", "Wybierz jedno", "Choose one", "Nie masz jeszcze darów", "You have no boons yet", "Wzmocniono: {0}", "Strengthened: {0}",
            "Odpoczynek", "Rest", "Ogrzej się", "Warm up", "Odzyskaj 45% zdrowia", "Recover 45% health", "Hartowanie", "Tempering", "Wzmocnij dar", "Strengthen a boon", "Losowy posiadany dar staje się dużo silniejszy", "A random boon you own becomes much stronger", "Warzenie", "Brewing", "Zapas", "Supplies", "+2 mikstury", "+2 potions",
            "Ołtarz krwi", "Blood altar", "Zdrowie za moc", "Health for power", "Masz za mało zdrowia", "Not enough health", "Odbierz dar", "Claim boon", "Wielka ofiara", "Great sacrifice", "Pakt", "Pact", "Tracisz {0} zdrowia i wybierasz epicki dar", "Lose {0} health and choose an epic boon", "Mała ofiara", "Small sacrifice", "Tracisz {0} zdrowia i zyskujesz {1} dusz", "Lose {0} health and gain {1} souls", "Odejdź", "Walk away",
            // Pauza i koniec
            "Pauza", "Paused", "Obrażenia +{0}%     Krytyk {1}%", "Damage +{0}%     Crit {1}%", "     Redukcja {0}%     Szybkość ataku +{1}%", "     Reduction {0}%     Attack speed +{1}%", "{0}: brak", "{0}: none", "Nie masz jeszcze darów. Zdobędziesz je po pokonaniu wrogów.", "You have no boons yet. Defeat enemies to earn them.", "Dary {0}/{1}", "Boons {0}/{1}", "Wznów", "Resume", "Zakończ", "End run", "Zapis gry powstaje przy wejściu do każdego pokoju.", "The game saves whenever you enter a room.",
            "Zakończyć wyprawę?", "End this run?", "Stracisz dary, złoto i ekwipunek. Zdobyte dusze zostaną.", "You will lose boons, gold and gear. Souls you earned stay.", "Wróć", "Go back", "ZWYCIĘSTWO", "VICTORY", "POLEGŁEŚ", "YOU DIED", "Władca Popiołów upadł. Odblokowano wyższą klątwę.", "The Lord of Ashes has fallen. A higher curse is unlocked.", "{0}, pokój {1} z {2}", "{0}, room {1} of {2}",
            "Czas", "Time", "Pokonani wrogowie", "Enemies slain", "Zebrane dary", "Boons collected", "Zdobyte dusze", "Souls earned", "Jeszcze raz", "Play again",
            // Ekran gry
            "Krypta", "The Crypt", "Krwawe Katakumby", "Blood Catacombs", "Otchłań", "The Abyss", "Akt I", "Act I", "Akt II", "Act II", "Akt III", "Act III", "Strażnik aktu", "Guardian of the act", "Wybierz drzwi", "Choose a door", "Fala {0}/{1}  Wrogowie: {2}", "Wave {0}/{1}  Enemies: {2}", "Seria {0}", "Combo {0}", "{0} zł.", "{0} g",
            "Kupiec", "Merchant", "Skarb", "Treasure", "Elita: {0}", "Elite: {0}", "Następny akt", "Next act", "Złoto", "Gold", "Ekwipunek", "Gear", "Zdrowie", "Health", "Dusze", "Souls", "Mikstura", "Potion",
            "Weź dar", "Take boon", "Dar mocy", "Boon of power", "Dar: {0}", "Boon: {0}", "Weź", "Take", "+18 maks. zdrowia", "+18 max health", "Obejrzyj", "Inspect", "Podnieś", "Pick up", "Kup dar", "Buy boon", "Kup", "Buy", "Leczenie 35%", "Heal 35%", "Odpocznij", "Rest", "Otwórz", "Open", "Skrzynia", "Chest", "Złóż ofiarę", "Make an offering",
            "Gniew gotowy!", "Rage ready!", "GNIEW POPIOŁÓW", "WRATH OF ASHES", "Brak mikstur", "No potions left", "Masz pełne zdrowie", "You are at full health", "Unik", "Dodge", "DRUGIE ŻYCIE", "SECOND LIFE", "Za mało złota", "Not enough gold",
            // Wskazówki
            "Przesuń lewy kciuk, aby biec", "Slide your left thumb to run", "Przytrzymaj duży przycisk, aby atakować", "Hold the big button to attack", "Zryw omija ciosy i przelatuje nad przepaścią", "Dash to dodge hits and cross pits", "Czerwone pola na podłodze to zapowiedź ataku", "Red areas on the floor warn of an attack",
            "WASD lub strzałki: bieg", "WASD or arrow keys: run", "Przytrzymaj J: atak. K: umiejętność, L: zaklęcie", "Hold J: attack. K: skill, L: spell", "Spacja: zryw, omija ciosy i przepaście", "Space: dash through hits and over pits", "Q: mikstura, E: użyj, I: gniew", "Q: potion, E: use, I: rage"
        };
    }
}
