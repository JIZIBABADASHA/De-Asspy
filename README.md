# De-Asspy (MIKU Pro DSP)

An extension for MIKU: EQ bands on L, R, mid or side, MIKU's EQ as a linear-phase FIR, impulse-response convolution and
a three-band compressor. It sits in the MIKU repository at `Extensions/De-Asspy/` (a git submodule) and is built with MIKU.

## Layout

```
native/        the shared engine (C++17) behind a versioned C ABI (prodsp.h): every playback core runs the same code
  CMakeLists.txt   prodsp.dll / libprodsp.dylib
  prodsp_wasm.cpp  the WebAssembly build (Web Audio); build-wasm.sh makes it
src/ProDsp/    the Windows extension assembly (IMikuExtension + IDspStageProvider, P/Invoke into prodsp.dll)
miku/          the macOS module (extension.js), the WebAssembly wrapper (prodsp-wasm.js) and its kernel worker
               (prodsp-worker.js)
web/           the extension's page (manifest.json; added with MIKU's DSP panel hooks)
```

## Where it runs, and its delay

After MIKU's EQ, crossfeed, channel matrix and channel delay, before the volume and the limiter, in every core.
From the start of every stream the output is 512 frames late, so an impulse response switches on and off in place.
When the linear-phase EQ needs a longer delay it grows through one explicit muted transition, exactly as long as the
growth, and playback resumes where it stopped. The delay only shrinks at a seek or a new stream. See `native/prodsp.h`.

## Building

- Windows: `dotnet msbuild -t:MikuDeploy` (MIKU runs it), with MSVC and CMake (on PATH, or Visual Studio's own, found with vswhere)
- macOS: `miku/pack-mac.sh <out>` (MIKU's mac/build/build.sh runs it) writes `<out>/<arm64|x64>/prodsp/`: the module,
  its page, `libprodsp.dylib` and `prodsp.wasm`
- WebAssembly: `native/build-wasm.sh` (clang with the wasm32-wasi target; on a Mac, Homebrew's
  `llvm lld wasi-libc wasi-runtimes`) makes `miku/prodsp.wasm`. Without it the module still packs, and MIKU's Web Audio
  output plays without the stage

## Web Audio

An AudioWorklet runs `miku/prodsp-wasm.js` (`ProDspWasm`). Building a kernel (the linear-phase EQ, a long impulse
response) takes about a second in WebAssembly, so it never happens in the worklet: `miku/prodsp-worker.js` builds it
in a worker (`ProDspBuilder`), and the worklet takes the result in over the following audio callbacks, 64 KB at a
time, then switches to it the same way as the native cores. Measured at 192 kHz / 128 frames with a 262,144-tap IR,
the linear-phase EQ and 10 bands: no audio callback above 0.39 ms (the budget is 0.667 ms).

MIKU's engine page hands the worker an impulse response as the file's bytes; the worker reads it with `decodeWav`, the
same reader as the native engine (prodsp_math.h), so the engine resamples it itself and every core hears the same IR.
