'use strict';
/* MIKU 專業 DSP: its card in MIKU's DSP panel (MikuExt dspPanel). The stage runs after MIKU's channel tools, before
 * the volume and the limiter; its settings are the module's own (ext.prodsp.get / set). */
(() => {
  const TR = {
    en: {
      '專業 DSP': 'Pro DSP', '線性相位 EQ': 'Linear-phase EQ', '分聲道 EQ': 'Per-channel EQ', 'IR 摺積': 'IR convolution', '多頻段壓縮': 'Multiband compressor',
      '把上面參數等化器的曲線改用線性相位 FIR 執行：不改變相位，但聲音會晚一點出來（約 {0} ms）。': 'Runs the parametric EQ above as a linear-phase FIR: no phase change, but the sound comes a little later (about {0} ms).',
      '每一段只作用在一個聲道：左、右、中央（M）或兩側（S）。': 'Each band works on one channel only: left, right, mid (M) or side (S).',
      '新增頻段': 'Add band', '匯入 REW / Equalizer APO': 'Import REW / Equalizer APO', '刪除': 'Remove',
      '用脈衝響應（.wav）模擬房間、喇叭或耳機的聲音，或做校正。': 'Uses an impulse response (.wav) to model or correct a room, speakers or headphones.',
      '選擇檔案': 'Choose file', '未選擇': 'None chosen', '增益': 'Gain', '低 / 中分頻': 'Low / mid crossover', '中 / 高分頻': 'Mid / high crossover',
      '起始': 'Attack', '釋放': 'Release', '低頻': 'Low', '中頻': 'Mid', '高頻': 'High', '門檻': 'Threshold', '比例': 'Ratio', '補償': 'Makeup',
      '低、中、高三段各自壓縮，控制動態而不讓整體一起忽大忽小。': 'Compresses low, mid and high separately: tames dynamics without the whole mix pumping.',
      '自動防削波': 'Automatic clipping protection', '延遲 {0} ms': 'Delay {0} ms', '頻率': 'Frequency', '類型': 'Type', '聲道': 'Channel',
      '分聲道 EQ · {0} 段': 'Per-channel EQ · {0} bands', '沒有找到濾波器': 'No filters found', '已匯入 {0} 段': 'Imported {0} bands',
    },
    'zh-Hans': {
      '專業 DSP': '专业 DSP', '線性相位 EQ': '线性相位 EQ', '分聲道 EQ': '分声道 EQ', 'IR 摺積': 'IR 卷积', '多頻段壓縮': '多频段压缩',
      '把上面參數等化器的曲線改用線性相位 FIR 執行：不改變相位，但聲音會晚一點出來（約 {0} ms）。': '把上面参数均衡器的曲线改用线性相位 FIR 执行：不改变相位，但声音会晚一点出来（约 {0} ms）。',
      '每一段只作用在一個聲道：左、右、中央（M）或兩側（S）。': '每一段只作用在一个声道：左、右、中央（M）或两侧（S）。',
      '新增頻段': '新增频段', '匯入 REW / Equalizer APO': '导入 REW / Equalizer APO', '刪除': '删除',
      '用脈衝響應（.wav）模擬房間、喇叭或耳機的聲音，或做校正。': '用脉冲响应（.wav）模拟房间、音箱或耳机的声音，或做校正。',
      '選擇檔案': '选择文件', '未選擇': '未选择', '增益': '增益', '低 / 中分頻': '低 / 中分频', '中 / 高分頻': '中 / 高分频',
      '起始': '起始', '釋放': '释放', '低頻': '低频', '中頻': '中频', '高頻': '高频', '門檻': '阈值', '比例': '比例', '補償': '补偿',
      '低、中、高三段各自壓縮，控制動態而不讓整體一起忽大忽小。': '低、中、高三段各自压缩，控制动态而不让整体一起忽大忽小。',
      '自動防削波': '自动防削波', '延遲 {0} ms': '延迟 {0} ms', '頻率': '频率', '類型': '类型', '聲道': '声道',
      '分聲道 EQ · {0} 段': '分声道 EQ · {0} 段', '沒有找到濾波器': '没有找到滤波器', '已匯入 {0} 段': '已导入 {0} 段',
    },
    ja: {
      '專業 DSP': 'Pro DSP', '線性相位 EQ': 'リニアフェーズ EQ', '分聲道 EQ': 'チャンネル別 EQ', 'IR 摺積': 'IR 畳み込み', '多頻段壓縮': 'マルチバンドコンプ',
      '把上面參數等化器的曲線改用線性相位 FIR 執行：不改變相位，但聲音會晚一點出來（約 {0} ms）。': '上のパラメトリック EQ をリニアフェーズ FIR で処理します。位相は変わりませんが、音が少し遅れます（約 {0} ms）。',
      '每一段只作用在一個聲道：左、右、中央（M）或兩側（S）。': '各バンドは 1 つのチャンネルだけに効きます：左、右、ミッド（M）、サイド（S）。',
      '新增頻段': 'バンドを追加', '匯入 REW / Equalizer APO': 'REW / Equalizer APO から読み込む', '刪除': '削除',
      '用脈衝響應（.wav）模擬房間、喇叭或耳機的聲音，或做校正。': 'インパルス応答（.wav）で部屋・スピーカー・ヘッドホンの音を再現、または補正します。',
      '選擇檔案': 'ファイルを選択', '未選擇': '未選択', '增益': 'ゲイン', '低 / 中分頻': '低 / 中クロスオーバー', '中 / 高分頻': '中 / 高クロスオーバー',
      '起始': 'アタック', '釋放': 'リリース', '低頻': '低域', '中頻': '中域', '高頻': '高域', '門檻': 'スレッショルド', '比例': 'レシオ', '補償': 'メイクアップ',
      '低、中、高三段各自壓縮，控制動態而不讓整體一起忽大忽小。': '低・中・高域を別々に圧縮し、全体が揺れずにダイナミクスを整えます。',
      '自動防削波': '自動クリップ防止', '延遲 {0} ms': '遅延 {0} ms', '頻率': '周波数', '類型': 'タイプ', '聲道': 'チャンネル',
      '分聲道 EQ · {0} 段': 'チャンネル別 EQ · {0} バンド', '沒有找到濾波器': 'フィルターが見つかりません', '已匯入 {0} 段': '{0} バンドを読み込みました',
    },
  };
  // the stage's lines in the signal path (made by the module on the host side)
  const PATH = {
    en: { '線性相位 EQ': 'Linear-phase EQ', '多頻段壓縮': 'Multiband compressor', 'MIKU 專業 DSP': 'MIKU Pro DSP', '延遲 {0} ms（播放時間與歌詞已扣除）': 'Delay {0} ms (taken off the play time and lyrics)' },
    'zh-Hans': { '線性相位 EQ': '线性相位 EQ', '多頻段壓縮': '多频段压缩', 'MIKU 專業 DSP': 'MIKU 专业 DSP', '延遲 {0} ms（播放時間與歌詞已扣除）': '延迟 {0} ms（播放时间与歌词已扣除）' },
    ja: { '線性相位 EQ': 'リニアフェーズ EQ', '多頻段壓縮': 'マルチバンドコンプ', 'MIKU 專業 DSP': 'MIKU Pro DSP', '延遲 {0} ms（播放時間與歌詞已扣除）': '遅延 {0} ms（再生時間と歌詞から差し引き済み）' },
  };
  if (typeof I18N_DICT !== 'undefined') for (const k of Object.keys(TR)) if (I18N_DICT[k]) Object.assign(I18N_DICT[k], TR[k], PATH[k]);

  const TYPES = [['PK', T('峰值')], ['LSC', T('低架')], ['HSC', T('高架')], ['LP', T('低通')], ['HP', T('高通')]];
  const CHS = [['L', 'L'], ['R', 'R'], ['M', 'M'], ['S', 'S']];
  const hz = f => f >= 1000 ? (f / 1000).toFixed(f >= 10000 ? 1 : 2).replace(/\.?0+$/, '') + ' kHz' : Math.round(f) + ' Hz';
  const db = v => `${v > 0 ? '+' : ''}${(+v).toFixed(1)} dB`;
  const fToPos = f => Math.round(Math.log(Math.min(22000, Math.max(10, f)) / 10) / Math.log(2200) * 1000), posToF = p => Math.round(10 * Math.pow(2200, p / 1000));

  // REW / Equalizer APO filter text → bands on one channel ("Channel: L"; all channels: on L and on R)
  function parseFilters(text) {
    const out = []; let chans = ['L', 'R'];
    for (const line of String(text).split(/\r?\n/)) {
      const ch = line.match(/^\s*Channel\s*:\s*(.+)$/i);
      if (ch) { const c = ch[1].toUpperCase().split(/\s+/).filter(x => ['L', 'R'].includes(x)); chans = c.length ? c : ['L', 'R']; continue; }
      const m = line.match(/Filter\s*\d*\s*:\s*ON\s+(PK|PEQ|LSC?|HSC?|LPQ?|HPQ?)\b(.*)$/i);
      if (!m) continue;
      const t = m[1].toUpperCase(), rest = m[2];
      const fc = +(rest.match(/Fc\s+([\d.]+)\s*Hz/i) || [])[1], gain = +(rest.match(/Gain\s+(-?[\d.]+)\s*dB/i) || [])[1] || 0;
      const q = +(rest.match(/\bQ\s+([\d.]+)/i) || [])[1] || 0.707;
      if (!(fc > 0)) continue;
      const type = t === 'PEQ' ? 'PK' : t.startsWith('LS') ? 'LSC' : t.startsWith('HS') ? 'HSC' : t.startsWith('LP') ? 'LP' : t.startsWith('HP') ? 'HP' : 'PK';
      for (const c of chans) out.push({ on: true, type, ch: c, fc, gain, q });
    }
    return out.slice(0, 32);
  }

  MikuExt.register({
    id: 'prodsp',
    async init(api) {
      let s = null, status = [], ready = false;
      const load = async () => { const r = await api.rpc('get'); s = r.settings; ready = r.ready !== false; status = r.status || []; };
      try { await load(); } catch (e) { console.error('[prodsp]', e); return; }
      let timer = 0;
      const send = () => { clearTimeout(timer); timer = setTimeout(async () => { try { const r = await api.rpc('set', { settings: s }); if (r && r.status) status = r.status; } catch (e) { console.error('[prodsp]', e); } }, 60); };
      const rate = () => (App.state.signal && App.state.signal.outputRate) || 48000;
      // the linear-phase FIR's delay (native/prodsp_math.h linearPhaseTaps: a power of two, at least a third of a second)
      const lpMs = () => { let n = 4096; while (n < rate() / 3) n *= 2; return Math.round(1000 * (Math.min(n, 131072) / 2 + 512) / rate()); };

      api.dspPanel({
        active() {
          if (!s || !s.on) return [];
          const r = [], n = s.bands.filter(b => b.on && (b.gain || b.type === 'LP' || b.type === 'HP')).length;
          if (n) r.push(T`分聲道 EQ · ${n} 段`);
          if (s.linearPhase) r.push(T('線性相位 EQ'));
          if (s.ir.on && s.ir.path) r.push(T('IR 摺積'));
          if (s.comp.on) r.push(T('多頻段壓縮'));
          return r;
        },
        draw(box, ui) {
          if (!s) return;
          const set = (fn, redraw) => { fn(s); send(); if (redraw) ui.redraw(); };
          const on = ui.live && s.on && ready;
          const st = status.find(x => x && (x.error || x.latency)) || {};
          const kids = [];
          if (st.error) kids.push(h('div', { class: 'dsp-hint', style: { color: 'var(--danger, #e66)', marginTop: 0 } }, st.error));
          const opt = (name, desc, val, toggle) => h('div', { class: 'dsp-row dsp-opt' }, h('div', { class: 'dsp-opt-t' }, h('span', { class: 'dsp-opt-n' }, name), h('small', { class: 'muted' }, desc)), ui.sw(val, toggle));

          /* linear-phase EQ */
          kids.push(opt(T('線性相位 EQ'), T`把上面參數等化器的曲線改用線性相位 FIR 執行：不改變相位，但聲音會晚一點出來（約 ${lpMs()} ms）。`, s.linearPhase, v => set(x => { x.linearPhase = v; })));

          /* per-channel bands */
          kids.push(h('div', { class: 'dsp-sub' }, T('分聲道 EQ'), h('small', { class: 'muted' }, T('每一段只作用在一個聲道：左、右、中央（M）或兩側（S）。'))));
          s.bands.forEach((b, i) => {
            const sel = (list, v, f) => { const e = h('select', { class: 'sel', onchange: () => set(x => f(x.bands[i], e.value), true) }); list.forEach(([k, n]) => e.append(h('option', { value: k, selected: k === v }, n))); return e; };
            kids.push(h('div', { class: 'dsp-row prodsp-band' },
              ui.sw(b.on, v => set(x => { x.bands[i].on = v; })),
              sel(CHS, b.ch, (x, v) => x.ch = v), sel(TYPES, b.type, (x, v) => x.type = v),
              h('span', { class: 'grow' }), h('button', { class: 'btn small ghost', title: T('刪除'), onclick: () => set(x => { x.bands.splice(i, 1); }, true) }, T('刪除'))));
            kids.push(ui.slide(T('頻率'), 0, 1000, 1, fToPos(b.fc), v => hz(posToF(v)), v => { s.bands[i].fc = posToF(v); send(); }));
            if (b.type !== 'LP' && b.type !== 'HP') kids.push(ui.slide(T('增益'), -15, 15, 0.1, b.gain, db, v => { s.bands[i].gain = v; send(); }));
            kids.push(ui.slide('Q', 0.1, 10, 0.01, b.q, v => (+v).toFixed(2), v => { s.bands[i].q = v; send(); }));
          });
          kids.push(h('div', { class: 'chips', style: { margin: '6px 0 2px' } },
            s.bands.length < 32 ? h('button', { class: 'chip', onclick: () => set(x => { x.bands.push({ on: true, type: 'PK', ch: 'L', fc: 1000, gain: 0, q: 1 }); }, true) }, T('新增頻段')) : null,
            h('button', { class: 'chip', onclick: async () => {
              try {
                const r = await api.rpc('pickText'); if (!r || !r.text) return;
                const bands = parseFilters(r.text);
                if (!bands.length) return toast(T('沒有找到濾波器'));
                set(x => { x.bands = bands; }, true);
                toast(T`已匯入 ${bands.length} 段`);
              } catch (e) { console.error('[prodsp]', e); }
            } }, T('匯入 REW / Equalizer APO'))));

          /* impulse response */
          const irKids = [h('div', { class: 'dsp-hint', style: { marginTop: 0 } }, T('用脈衝響應（.wav）模擬房間、喇叭或耳機的聲音，或做校正。')),
            h('div', { class: 'dsp-row' }, h('span', { class: 'dsp-lbl grow' }, s.ir.path ? s.ir.path.split(/[\\/]/).pop() : T('未選擇')),
              h('button', { class: 'btn small', onclick: async () => { try { const r = await api.rpc('pickIr'); if (r && r.path) set(x => { x.ir.path = r.path; x.ir.on = true; x.on = true; }, true); } catch (e) { console.error('[prodsp]', e); } } }, T('選擇檔案')))];
          if (s.ir.on) irKids.push(ui.slide(T('增益'), -24, 12, 0.5, s.ir.gain, db, v => { s.ir.gain = v; send(); }));

          /* compressor */
          const c = s.comp, compKids = [h('div', { class: 'dsp-hint', style: { marginTop: 0 } }, T('低、中、高三段各自壓縮，控制動態而不讓整體一起忽大忽小。'))];
          if (c.on) {
            compKids.push(ui.slide(T('低 / 中分頻'), 40, 2000, 10, c.lo, hz, v => { c.lo = v; send(); }), ui.slide(T('中 / 高分頻'), 500, 16000, 50, c.hi, hz, v => { c.hi = v; send(); }),
              ui.slide(T('起始'), 0.1, 200, 0.1, c.attack, v => `${(+v).toFixed(1)} ms`, v => { c.attack = v; send(); }),
              ui.slide(T('釋放'), 5, 2000, 5, c.release, v => `${Math.round(v)} ms`, v => { c.release = v; send(); }));
            [T('低頻'), T('中頻'), T('高頻')].forEach((n, i) => {
              const b = c.bands[i];
              compKids.push(h('div', { class: 'dsp-sub' }, n),
                ui.slide(T('門檻'), -60, 0, 0.5, b.threshold, v => `${(+v).toFixed(1)} dB`, v => { b.threshold = v; send(); }),
                ui.slide(T('比例'), 1, 20, 0.1, b.ratio, v => `${(+v).toFixed(1)}:1`, v => { b.ratio = v; send(); }),
                ui.slide(T('補償'), -12, 12, 0.5, b.makeup, db, v => { b.makeup = v; send(); }));
            });
          }

          kids.push(opt(T('自動防削波'), '', s.autoPreamp, v => set(x => { x.autoPreamp = v; })));
          const head = st.latency > 0 ? h('small', { class: 'muted' }, T`延遲 ${Math.round(1000 * st.latency / rate())} ms`) : null;
          box.append(ui.card(on, h('span', null, T('專業 DSP'), ' ', head || ''), ui.sw(s.on, v => set(x => { x.on = v; if (v && !App.settings.dsp.enabled) { App.settings.dsp.enabled = true; Host.call('dsp', App.settings.dsp); } })), ...kids));
          box.append(ui.card(on && s.ir.on, T('IR 摺積'), ui.sw(s.ir.on, v => set(x => { x.ir.on = v; if (v) x.on = true; })), ...irKids));
          box.append(ui.card(on && c.on, T('多頻段壓縮'), ui.sw(c.on, v => set(x => { x.comp.on = v; if (v) x.on = true; })), ...compKids));
        },
      });
      // the stage's state (delay, an IR that did not load) after a change
      api.on && api.on('status', st => { status = st || []; });
    },
  });
})();
