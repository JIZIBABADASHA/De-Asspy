# MIKU 專業 DSP

MIKU 的擴充模組：單聲道／Mid／Side 頻段、把 MIKU 的 EQ 改成線性相位 FIR、IR 卷積、三段壓縮器。
放在 MIKU repo 的 `Extensions/ProDsp/`（git submodule），MIKU 編譯時會一起編譯。

## 結構

```
native/        共用引擎（C++17）與版本化 C ABI（prodsp.h）：每個播放內核用同一份
  CMakeLists.txt   prodsp.dll / libprodsp.dylib
  prodsp_wasm.cpp  WebAssembly 版（Web Audio）
src/ProDsp/    Windows 擴充組件（IMikuExtension + IDspStageProvider，P/Invoke 呼叫 prodsp.dll）
miku/          macOS 擴充模組（extension.js）與 WebAssembly 包裝（prodsp-wasm.js）
web/           擴充的頁面（manifest.json，接上 MIKU 的 DSP 面板時加入）
```

## 訊號位置與延遲

在 MIKU 的 EQ、交叉饋送、聲道矩陣與聲道延遲之後，音量與限制器之前，每個內核都一樣。
每首歌從播放開始固定延遲 400 frames，IR 開關都在同一個延遲上淡入淡出。線性相位需要更長的延遲時，只用一種明確的靜音過渡：
靜音長度等於延遲增加量，內容從停下的地方接著播。延遲只在 seek 或新串流時縮短。細節見 `native/prodsp.h`。

## 建置

- Windows：`dotnet msbuild -t:MikuDeploy`（MIKU 會自動執行），需要 CMake 與 MSVC
- macOS：`cmake -S native -B build -DCMAKE_OSX_ARCHITECTURES="arm64;x86_64" && cmake --build build`
- WebAssembly：`clang++ --target=wasm32-wasi -O2 -std=c++17 -fno-exceptions -mexec-model=reactor native/prodsp.cpp native/prodsp_wasm.cpp -o miku/prodsp.wasm`（加上 `-Wl,--export=prodsp_*` 各函式）
