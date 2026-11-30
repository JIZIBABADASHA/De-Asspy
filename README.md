# De-Asspy (MIKU Pro DSP)

An extension for MIKU: EQ bands on L, R, mid or side, MIKU's EQ as a linear-phase FIR, impulse-response convolution and
a three-band compressor. It sits in the MIKU repository at `Extensions/De-Asspy/` (a git submodule) and is built with MIKU.

## Layout

```
native/        the shared engine (C++17) behind a versioned C ABI (prodsp.h): every playback core runs the same code
  CMakeLists.txt   prodsp.dll / libprodsp.dylib
  prodsp_wasm.cpp  the WebAssembly build (Web Audio)
src/ProDsp/    the Windows extension assembly (IMikuExtension + IDspStageProvider, P/Invoke into prodsp.dll)
miku/          the macOS module (extension.js) and the WebAssembly wrapper (prodsp-wasm.js)
web/           the extension's page (manifest.json; added with MIKU's DSP panel hooks)
```

## Where it runs, and its delay

After MIKU's EQ, crossfeed, channel matrix and channel delay, before the volume and the limiter, in every core.
From the start of every stream the output is 512 frames late, so an impulse response switches on and off in place.
When the linear-phase EQ needs a longer delay it grows through one explicit muted transition, exactly as long as the
growth, and playback resumes where it stopped. The delay only shrinks at a seek or a new stream. See `native/prodsp.h`.

## Building

- Windows: `dotnet msbuild -t:MikuDeploy` (MIKU runs it), with CMake and MSVC
- macOS: `cmake -S native -B build -DCMAKE_OSX_ARCHITECTURES="arm64;x86_64" && cmake --build build`
- WebAssembly: `clang++ --target=wasm32-wasi -O2 -std=c++17 -fno-exceptions -mexec-model=reactor native/prodsp.cpp native/prodsp_wasm.cpp -o miku/prodsp.wasm`, plus `-Wl,--export=prodsp_<name>` for each function
