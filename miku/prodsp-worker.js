'use strict';
// Web Audio: builds the stage's kernels off the audio thread (see prodsp-wasm.js). Messages in:
//   { wasm }                                        prodsp.wasm (bytes or a compiled module), once
//   { id, rate, settings, hostEq, ir }              build; ir: { samples, frames, channels, rate } or null
// out: { id, blob, error } with blob transferred, for ProDspWasm.setKernel(id, blob, error) in the worklet.
// Only the newest request is built: one that a newer one overtook while waiting is skipped.
importScripts('prodsp-wasm.js');
let builder = null, next = null, busy = false;
function run() {
  if (busy || !next || !builder) return;
  const m = next; next = null; busy = true;
  let r;
  try { r = builder.build(m.rate, m.settings, m.hostEq, m.ir); } catch (e) { r = { blob: null, error: String(e && e.message || e) }; }
  postMessage({ id: m.id, blob: r.blob, error: r.error }, r.blob ? [r.blob] : []);
  busy = false;
  setTimeout(run, 0);
}
onmessage = e => {
  const m = e.data || {};
  if (m.wasm) { builder = new ProDspBuilder(m.wasm); run(); return; }
  next = m; setTimeout(run, 0);
};
