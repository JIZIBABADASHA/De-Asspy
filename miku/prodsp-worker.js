'use strict';
// Web Audio: builds the stage's kernels off the audio thread (see prodsp-wasm.js). Messages in:
//   { wasm }                                        prodsp.wasm (bytes or a compiled module), once
//   { id, rate, settings, hostEq, irId, irBytes }   build; irBytes: the IR file (.wav) when irId is new to this worker,
//                                                   or { ir: { samples, frames, channels, rate } } decoded already
// out: { id, blob, error } with blob transferred, for ProDspWasm.setKernel(id, blob, error) in the worklet.
// Only the newest request is built: one that a newer one overtook while waiting is skipped.
// (Loaded as a file it takes prodsp-wasm.js from beside it; a page may also make it from both scripts in one Blob.)
if (typeof ProDspBuilder === 'undefined') importScripts('prodsp-wasm.js');
let builder = null, next = null, busy = false;
const irs = new Map();   // irId -> { bytes } as it came, then { ir } decoded (null: not a readable WAV); the newest two
function keep(m) {
  if (!m.irId || !m.irBytes) return;
  irs.delete(m.irId); irs.set(m.irId, { bytes: m.irBytes });
  while (irs.size > 2) irs.delete(irs.keys().next().value);
}
function irOf(m) {
  if (m.ir) return { ir: m.ir, error: '' };
  if (!m.irId) return { ir: null, error: '' };
  const e = irs.get(m.irId);
  if (!e) return { ir: null, error: 'IR file not loaded' };
  if (e.bytes) { e.ir = decodeWav(e.bytes); e.bytes = null; }
  return { ir: e.ir, error: e.ir ? '' : 'not a readable WAV file' };
}
function run() {
  if (busy || !next || !builder) return;
  const m = next; next = null; busy = true;
  let r;
  try {
    const { ir, error } = irOf(m);
    r = builder.build(m.rate, m.settings, m.hostEq, ir);
    if (error) r.error = r.error || error;
  } catch (e) { r = { blob: null, error: String(e && e.message || e) }; }
  postMessage({ id: m.id, blob: r.blob, error: r.error }, r.blob ? [r.blob] : []);
  busy = false;
  setTimeout(run, 0);
}
onmessage = e => {
  const m = e.data || {};
  if (m.wasm) { builder = new ProDspBuilder(m.wasm); run(); return; }
  keep(m);   // (a request overtaken while waiting still hands over its IR file)
  next = m; setTimeout(run, 0);
};
