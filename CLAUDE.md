# Krypta Popiołów: notatka dla Claude

Roguelike hack'n'slash na telefon, Unity 6.7 LTS + URP, po polsku. Właściciel: Kacper. Opis plików i sterowania: `README.md`.
W tekstach gry i odpowiedziach nie używamy długich myślników.

## Dwie wersje, jedno źródło
- Źródło to wyłącznie C# w `Assets/Scripts`. Zmiany w rozgrywce, liczbach i interfejsie robimy tylko tam.
- Wersja przeglądarkowa: `Web/site`. Plik `Web/site/game.js` jest generowany, nie edytujemy go ręcznie.
- `Web/site/engine.js` to zamiennik silnika Unity (three.js, canvas 2D, dotyk, dźwięk, zapis w localStorage).

## Po każdej zmianie w C#
1. `Web/build.sh`: tłumaczy C# na JavaScript (Roslyn, `Web/tool/T.cs`).
2. `Web/simulate.sh fuzz 3000` oraz `Web/simulate.sh bal 12 0.6 0 v`: bot sprawdza błędy i balans na atrapie silnika `Web/sim/Fake.cs`.
3. Opublikuj `game.js` w istniejącym artefakcie, nie twórz nowego: https://claude.ai/artifact/Sdi3HSrVkq52cpZdfxQzyF
4. `Web/test/play.py`: opcjonalny test w Chromium (Playwright, `npm i three@0.187.0` w `Web`).

## Zasady
- Gra jest po polsku i angielsku. W kodzie piszemy po polsku, a każdy nowy napis dopisujemy do tabeli `Pairs` w `Core/Lang.cs`. Napisy z liczbami składamy przez `Lang.F("... {0}", ...)`, nie przez dodawanie.
- Użycie nowego API Unity wymaga dopisania go w `Web/sim/Fake.cs` i `Web/site/engine.js`.
- Nowa ikona lub dźwięk: plik w `Assets/Resources`, a dla przeglądarki także `Web/site/icons.png` + `icons.json` albo `Web/site/audio/*.mp3`.
- Dwa statyczne przeciążenia z tą samą nazwą i `Random.Range(int, int)` tłumacz obsługuje, pętle `goto` i LINQ nie.
- Gra buduje wszystko z kodu (`Game.cs` startuje sam), bez prefabów. Konfigurację projektu robi `Assets/Editor/ProjectSetup.cs`.

## Stan na 31.12.2026
- Nie potwierdzono jeszcze uruchomienia w edytorze Unity ani na prawdziwym telefonie. Przeszły testy bota i przeglądarki.
- Cel bota: bez ulepszeń rzadko wygrywa, z ulepszeniami coraz częściej. Bronie wyrównane 1.01.2027: bot 0.6 wygrywa 7-9% bez ulepszeń i 60-67% na poziomie 2 (150 wypraw na broń; 12 to za mało, żeby oceniać balans).
- Klątwy z pełnymi ulepszeniami, średnio dla broni: poziom 3 ok. 65%, 6 ok. 39%, 10 ok. 10% wygranych bota.
- Plany: Google Play, reklamy za nagrodę (drugie życie, podwojenie dusz), zakup usuwający reklamy.
