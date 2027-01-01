# Krypta Popiołów

Roguelike hack'n'slash 3D na telefon (Unity 6.7 LTS, URP). Widok izometryczny, ekran poziomy, sterowanie dotykiem.

## Uruchomienie

1. W Unity Hub: **Installs > Install Editor**, wybierz **Unity 6.7 LTS** (6000.7.x). Zaznacz **Android Build Support** razem z **SDK & NDK Tools** i **OpenJDK**.
2. Rozpakuj ten folder w miejscu z krótką ścieżką, np. `C:\Gry\KryptaPopiolow`.
3. W Hubie: **Projects > Add > Add project from disk** i wskaż folder `KryptaPopiolow`. Jeśli Hub zgłosi inną poprawkę wersji (np. 6000.7.2), wybierz swoją.
4. Pierwsze otwarcie trwa kilka minut. Projekt sam utworzy grafikę URP, materiały i scenę, a potem poprosi o jeden restart edytora. Zgódź się.
5. Otwórz `Assets/Scenes/Gra` i naciśnij **Play**. W oknie Game ustaw proporcje poziome, np. 2400x1080.

Gdyby konfiguracja nie ruszyła sama: menu **Krypta > 1. Skonfiguruj projekt**.

## Wgranie na telefon

1. W telefonie włącz opcje programisty i debugowanie USB.
2. Menu **Krypta > 2. Zbuduj APK na Androida**. Plik trafi do `Builds/KryptaPopiolow.apk`. Pierwsza budowa trwa najdłużej.
3. Skopiuj APK na telefon i zainstaluj albo użyj **File > Build Profiles > Android > Build And Run**.

iPhone wymaga komputera Mac z Xcode.

## Sterowanie

| Akcja | Telefon | Klawiatura |
|---|---|---|
| Ruch | lewy kciuk | WASD |
| Atak | duży przycisk (można trzymać) | J |
| Zryw | strzałka | Spacja |
| Umiejętność broni | przycisk nad zrywem | K |
| Zaklęcie | przycisk nad atakiem | L |
| Gniew | słońce | I |
| Mikstura | butelka | Q |
| Akcja (kup, otwórz) | przycisk na dole | E |
| Pauza | ikona w rogu | Esc |

## Gdzie co zmieniać

| Chcę zmienić | Plik w `Assets/Scripts` |
|---|---|
| trudność, zdrowie, liczbę wrogów | `Data/Balance.cs` |
| dary (nowy dar to jedna linijka) | `Data/Boons.cs` |
| bronie, zaklęcia, stałe ulepszenia | `Data/Weapons.cs` |
| wrogów i bossów (liczby) | `Data/EnemyData.cs` |
| zachowanie wrogów / bossów | `Actors/Enemy.cs`, `Actors/Boss.cs` |
| ekwipunek | `Data/Loot.cs` |
| kolory całej gry | `Core/Palette.cs` |
| wygląd postaci | `Actors/Rig.cs` |
| układ pokoi | `World/Room.cs` |
| przebieg wyprawy, nagrody, sklep | `Game.cs` |
| menu i HUD | `UI/Screens.cs`, `UI/Ui.cs` |
| teksty angielskie | `Core/Lang.cs` |

Do testów: menu **Krypta > Dodaj 500 dusz** i **Usuń zapis gry**.

## Jak to działa

- Nie trzeba niczego ustawiać na scenie. `Game.cs` uruchamia się sam i buduje resztę z kodu.
- Modele powstają w `MeshBuilder.cs`, animacje w `Rig.cs`. Żeby podmienić postać na własny model, zacznij od `Rig.cs`.
- Kolizje i szukanie drogi liczy siatka pokoju (`Room.cs`), bez Rigidbody i NavMesh.
- Cała gra korzysta z jednej tekstury palety i kilku materiałów, więc jest lekka dla telefonu.
- Zapis: `meta.json` (postęp stały) i `run.json` (wyprawa) w `Application.persistentDataPath`.

## Przed publikacją w Google Play

Zmień identyfikator `com.ludzcpp.kryptapopiolow` i nazwę firmy w Player Settings, utwórz własny klucz (Publishing Settings > Keystore) i zbuduj plik AAB.

## Licencje

Czcionki Cinzel i Alegreya Sans: SIL Open Font License (teksty w `Assets/Resources/Fonts`). Ikony, dźwięki, muzyka i modele powstały specjalnie dla tego projektu.
