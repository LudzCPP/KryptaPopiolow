#!/bin/bash
# Buduje wersję przeglądarkową (Web/site/game.js) ze skryptów C#. Wymaga .NET SDK 8.
set -e; cd "$(dirname "$0")"; ROOT="$(cd .. && pwd)"
dotnet build tool -c Release -v q --nologo; dotnet tool/bin/Release/net8.0/tool.dll "$ROOT/Assets/Scripts" sim/Fake.cs site/game.js
