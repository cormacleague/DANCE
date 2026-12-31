#!/bin/sh
# Builds vtl/core.js from vtl/dance.cpp and vtl/src with Emscripten (made with 4.0.9). Usage: sh vtl/build.sh
# The result holds the WebAssembly code as text, so that it also loads from a folder and in a worker.
set -e
cd "$(dirname "$0")"
{
  echo '// Built by vtl/build.sh from vtl/dance.cpp and vtl/src. Do not edit. Contains VocalTractLab, Copyright (C) 2020 Peter Birkholz,'
  echo '// GPL-3.0-or-later, and parts of Emscripten, MIT. See THIRD_PARTY_NOTICES.md and docs/vocaltractlab.md.'
} > core.head
em++ dance.cpp src/*.cpp -Isrc -std=c++17 -O3 -w -ffunction-sections \
  -sSINGLE_FILE -sMODULARIZE -sEXPORT_NAME=VtlCore -sENVIRONMENT=web,worker,node -sALLOW_MEMORY_GROWTH -sSTACK_SIZE=1MB \
  -sFILESYSTEM=0 -sEXPORTED_FUNCTIONS=_vtl_render,_vtl_stride,_malloc,_free -sEXPORTED_RUNTIME_METHODS=HEAPF64,HEAPF32,HEAP32 \
  -o core.tmp.js
cat core.head core.tmp.js > core.js
rm core.head core.tmp.js
