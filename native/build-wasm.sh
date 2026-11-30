#!/bin/sh
# The WebAssembly build for Web Audio: miku/prodsp.wasm (needs clang with the wasm32-wasi target and its sysroot).
set -e
cd "$(dirname "$0")/.."
E=""
for f in abi create destroy configure bypass input_gain process reset latency max_gain_db active kernel_build kernel_free prepare alloc free; do
  E="$E -Wl,--export=prodsp_$f"
done
${CXX:-clang++} --target=wasm32-wasi -O2 -std=c++17 -fno-exceptions -mexec-model=reactor -mbulk-memory \
  -Wl,--gc-sections -Wl,--strip-all $E native/prodsp.cpp native/prodsp_wasm.cpp -o "${1:-miku/prodsp.wasm}"
