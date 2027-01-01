#!/bin/bash
# Bot gra bez Unity. Przykłady: simulate.sh bal 12 0.6 0 v   (12 wypraw na broń, zręczność 0.6, ulepszenia 0)   |   simulate.sh fuzz 3000
set -e; cd "$(dirname "$0")"; export KRYPTA="$(cd .. && pwd)"
dotnet build sim -c Release -v q --nologo; dotnet sim/bin/Release/net8.0/sim.dll "$@"
