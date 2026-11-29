/* DTI232 final — static tables (.dpt placeholders) + interactive steppers. Needs final-engines.js (FE) and final-data-*.js (FINAL). */
(function () {
  const E = window.FE, INF = Infinity, T = (FINAL.tables = {});
  const fmt = x => x === INF ? '∞' : (x == null ? '' : x);
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const $ = (el, s) => el.querySelector(s);

  /* ---------- helpers ---------- */
  function mat(F, rl, cl, o) {
    o = o || {};
    let h = '<div class="scroll"><table class="t"><tr><th class="rl">' + (o.corner || '') + '</th>' + cl.map(c => '<th>' + c + '</th>').join('') + '</tr>';
    F.forEach((row, i) => { h += '<tr><th class="rl">' + rl[i] + '</th>'; row.forEach((v, j) => {
      const k = i + ',' + j; let c = o.path && o.path.has(k) ? 'c-path' : (o.fill && o.fill.has(k) ? 'c-fill' : '');
      h += '<td class="' + c + '">' + fmt(v) + '</td>'; }); h += '</tr>'; });
    return h + '</table></div>';
  }
  const pset = p => new Set(p.map(x => x[0] + ',' + x[1]));
  const range = (a, b) => { const r = []; for (let i = a; i <= b; i++) r.push(i); return r; };
  const mk = (n, w, v) => ({ n, w, v });
  const KB = [mk('A', 1, 1), mk('B', 3, 4), mk('C', 4, 5), mk('D', 5, 7)];
  const KE = [mk('P', 2, 3), mk('Q', 3, 4), mk('R', 4, 5), mk('S', 5, 8)];
  const knapT = (it, W) => { const r = E.knap(it, W); return '<p class="note">แถว = ของ i ชิ้นแรก • คอลัมน์ = ความจุ w • กรอบเขียว = เส้นทางย้อนรอย (เลือก ' + r.pick.join(', ') + ')</p>' +
    mat(r.F, ['0 (ยังไม่มีของ)'].concat(it.map(x => x.n + ' (หนัก ' + x.w + ', ค่า ' + x.v + ')')), range(0, W), { path: pset(r.path), corner: 'i \\ w' }); };
  T.knapBook = () => knapT(KB, 7); T.knapEx = () => knapT(KE, 8);
  const coinT = (coins, Tt) => { const r = E.coin(coins, Tt);
    return mat([r.F, r.ch.map(x => x == null ? '—' : x)], ['F[x] = ' + (coins[0].p == null ? 'เหรียญน้อยสุด' : 'ต้นทุนต่ำสุด'), 'choice[x]'], range(0, Tt), { corner: 'x' }) +
      '<p class="note">ย้อนจาก x = ' + Tt + ': ' + r.used.join(' + ') + ' (F = ' + r.best + ')</p>'; };
  T.coinBook = () => coinT([{ d: 1 }, { d: 3 }, { d: 4 }], 10);
  T.doseBook = () => coinT([{ d: 1, p: 1 }, { d: 3, p: 2 }, { d: 4, p: 5 }], 6);
  const lcsT = (A, B) => { const r = E.lcs(A, B); return mat(r.F, ['∅'].concat(A.split('')), ['∅'].concat(B.split('')), { path: pset(r.path), corner: 'A \\ B' }) + '<p class="note">กรอบเขียว = ย้อนรอย • LCS = ' + r.lcs + ' (ยาว ' + r.len + ')</p>'; };
  T.lcsBook = () => lcsT('ABC', 'AC'); T.lcsEx = () => lcsT('AGCAT', 'GAC');
  const editT = (A, B) => { const r = E.edit(A, B); return mat(r.F, ['∅'].concat(A.split('')), ['∅'].concat(B.split('')), { path: pset(r.path), corner: 'A \\ B' }) + '<p class="note">กรอบเขียว = ย้อนรอย • ' + r.ops.join(' → ') + ' (รวม ' + r.dist + ' ครั้ง)</p>'; };
  T.editBook = () => editT('CAT', 'CUT'); T.editEx = () => editT('FARM', 'FRAME');
  const gridT = G => { const r = E.grid(G);
    return '<div class="two"><div><b>ค่าผ่านช่อง</b>' + mat(G, G.map((_, i) => 'แถว ' + (i + 1)), G[0].map((_, j) => j + 1)) + '</div><div><b>ต้นทุนสะสมต่ำสุด F</b>' + mat(r.F, G.map((_, i) => 'แถว ' + (i + 1)), G[0].map((_, j) => j + 1), { path: pset(r.path) }) + '</div></div>'; };
  T.gridBook = () => gridT([[1, 3, 1], [1, 5, 1], [4, 2, 1]]); T.gridEx = () => gridT([[2, 1, 3, 4], [5, 2, 1, 2], [3, 4, 2, 1]]);
  const wisT = jobs => { const r = E.wis(jobs); let h = '<div class="scroll"><table class="t"><tr><th class="rl">j</th>' + ['0'].concat(r.jobs.map((_, i) => i + 1)).map(x => '<th>' + x + '</th>').join('') + '</tr>';
    h += '<tr><th class="rl">งาน [เริ่ม,จบ] คะแนน</th><td>—</td>' + r.jobs.map(j => '<td>' + j.n + ' [' + j.s + ',' + j.f + '] ' + j.v + '</td>').join('') + '</tr>';
    h += '<tr><th class="rl">p(j)</th><td>—</td>' + r.p.map(x => '<td>' + x + '</td>').join('') + '</tr>';
    h += '<tr><th class="rl">F[j]</th>' + r.F.map(x => '<td class="c-fill">' + x + '</td>').join('') + '</tr></table></div><p class="note">เลือกงาน: ' + r.pick.join(', ') + ' = ' + r.best + ' คะแนน</p>'; return h; };
  T.wisBook = () => wisT([{ n: 'A', s: 0, f: 2, v: 3 }, { n: 'B', s: 1, f: 3, v: 4 }, { n: 'C', s: 2, f: 4, v: 4 }]);
  T.wisEx = () => wisT([{ n: 'A', s: 0, f: 3, v: 5 }, { n: 'B', s: 1, f: 4, v: 6 }, { n: 'C', s: 3, f: 5, v: 5 }, { n: 'D', s: 4, f: 7, v: 8 }, { n: 'E', s: 5, f: 9, v: 3 }]);
  const bfT = (V, ed, s) => { const r = E.bf(V, ed, s); return mat(r.F, r.F.map((_, k) => 'ใช้ ≤ ' + k + ' เส้น'), V, { corner: 'k \\ จุด' }) + '<p class="note">' + (r.negCycle ? 'พบวงจรลบ (แถวสุดท้ายยังลด)' : 'ไม่มีวงจรลบ (แถว ' + V.length + ' = แถว ' + (V.length - 1) + ')') + '</p>'; };
  T.bfBook = () => bfT(['S', 'A', 'B'], [{ u: 'S', v: 'A', w: 2 }, { u: 'S', v: 'B', w: 5 }, { u: 'A', v: 'B', w: -1 }], 'S');
  T.bfEx = () => bfT(['S', 'A', 'B', 'C'], [{ u: 'S', v: 'A', w: 4 }, { u: 'S', v: 'B', w: 5 }, { u: 'B', v: 'A', w: -2 }, { u: 'A', v: 'C', w: 3 }, { u: 'B', v: 'C', w: 6 }], 'S');

  const DB = { V: ['A', 'B', 'C', 'D'], ed: [['A', 'B', 4], ['A', 'C', 1], ['C', 'B', 2], ['B', 'D', 1], ['C', 'D', 5]] };
  const DC = { V: ['A', 'B', 'C', 'D', 'E', 'F'], ed: [['A', 'B', 7], ['A', 'C', 9], ['A', 'F', 14], ['B', 'C', 10], ['B', 'D', 15], ['C', 'D', 11], ['C', 'F', 2], ['D', 'E', 6], ['F', 'E', 9]] };
  const mkE = a => a.map(x => ({ u: x[0], v: x[1], w: x[2] }));
  const dijT = G => { const r = E.dijkstra(G.V, mkE(G.ed), G.V[0]); let h = '<div class="scroll"><table class="t"><tr><th>รอบ</th><th>จุดที่ยืนยัน (done)</th>' + G.V.map(v => '<th>d[' + v + ']</th>').join('') + '<th>parent</th></tr>';
    r.steps.forEach((s, i) => { if (s.kind === 'stop') return; h += '<tr><td>' + (i === 0 ? 'เริ่ม' : i) + '</td><td>' + (s.u != null ? '<b>' + G.V[s.u] + '</b>' : '—') + '</td>' + s.d.map(x => '<td>' + fmt(x) + '</td>').join('') + '<td class="note">' + s.par.map((p, j) => p == null ? '' : G.V[j] + '←' + G.V[p]).filter(Boolean).join(' ') + '</td></tr>'; });
    return h + '</table></div><p class="note">เส้นทางไป ' + G.V[G.V.length - 1] + ': ' + r.pathTo(G.V[G.V.length - 1]).join(' → ') + ' ต้นทุน ' + r.d[G.V.length - 1] + '</p>'; };
  T.dijBook = () => dijT(DB); T.dijEx = () => dijT(DC);
  const AS = { V: ['S', 'A', 'B', 'C', 'G'], ed: [['S', 'A', 2], ['S', 'B', 1], ['A', 'G', 4], ['B', 'C', 2], ['C', 'G', 2]], h: { S: 0, A: 3, B: 3, C: 1, G: 0 } };
  T.astarBook = () => { const r = E.astar(AS.V, mkE(AS.ed), AS.h, 'S', 'G'); let h = '<div class="scroll"><table class="t"><tr><th>นำออกจากชุดรอสำรวจ</th><th>g</th><th>h</th><th>f</th><th>ผล / เพิ่มเข้าชุดรอ</th></tr>';
    r.steps.forEach(s => { if (s.kind === 'init' || s.kind === 'nopath') return; const u = s.u, nm = AS.V[u]; const gg = s.kind === 'goal' ? s.g[u] : (s.rel ? null : null);
      if (s.kind === 'goal') h += '<tr><td><b>' + nm + '</b></td><td>' + s.g[u] + '</td><td>' + AS.h[nm] + '</td><td>' + s.f[u] + '</td><td class="ok">เป้าหมาย → คืนเส้นทาง ' + r.path.join('–') + ' (ต้นทุน ' + r.cost + ')</td></tr>';
      else { const gi = s.kind === 'pick' ? (s.f[u] - AS.h[nm]) : 0; h += '<tr><td><b>' + nm + '</b>' + (s.ties.length > 1 ? ' <span class="note">(f เท่ากัน: ' + s.ties.join('/') + ' → ดัชนีต่ำก่อน)</span>' : '') + '</td><td>' + gi + '</td><td>' + AS.h[nm] + '</td><td>' + s.f[u] + '</td><td>' + (s.rel.filter(x => x.upd).map(x => 'เพิ่ม/ปรับ ' + AS.V[x.v] + '(g=' + x.nw + ', h=' + x.hv + ', f=' + (x.nw + x.hv) + ')').join('; ') || 'ไม่มีการปรับ') + '</td></tr>'; } });
    return h + '</table></div>'; };
  T.huffEx1 = () => huffHtml([{ s: 'ก', f: 6 }, { s: 'ข', f: 3 }, { s: 'ค', f: 2 }, { s: 'ง', f: 2 }, { s: 'จ', f: 1 }]);

  /* ---------- Huffman html + tree ---------- */
  function treeSvg(root) {
    const leaves = []; (function c(n) { if (n.leaf) leaves.push(n); else { c(n.l); c(n.r); } })(root);
    let li = 0, maxD = 0; const pos = new Map();
    (function lay(n, d) { maxD = Math.max(maxD, d); if (n.leaf) pos.set(n, [li++ * 62 + 34, d * 58 + 24]); else { lay(n.l, d + 1); lay(n.r, d + 1); const a = pos.get(n.l), b = pos.get(n.r); pos.set(n, [(a[0] + b[0]) / 2, d * 58 + 24]); } })(root, 0);
    let ln = '', nd = '';
    (function dr(n) { if (n.leaf) return; [[n.l, '0'], [n.r, '1']].forEach(([c, b]) => { const p = pos.get(n), q = pos.get(c); ln += '<line x1="' + p[0] + '" y1="' + p[1] + '" x2="' + q[0] + '" y2="' + q[1] + '" stroke="var(--graphite)" stroke-width="1.5"/><text x="' + ((p[0] + q[0]) / 2 + (b === '0' ? -8 : 8)) + '" y="' + ((p[1] + q[1]) / 2) + '" font-size="12" font-weight="700" fill="var(--warn)" text-anchor="middle">' + b + '</text>'; dr(c); }); })(root);
    pos.forEach((p, n) => { nd += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="' + (n.leaf ? 17 : 15) + '" fill="' + (n.leaf ? 'var(--cur)' : 'var(--paper)') + '" stroke="var(--ink)" stroke-width="1.5"/><text x="' + p[0] + '" y="' + (p[1] + 4) + '" font-size="11" text-anchor="middle" fill="' + (n.leaf ? 'var(--curink)' : 'var(--ink)') + '">' + (n.leaf ? n.s + ':' + n.f : n.f) + '</text>'; });
    const w = leaves.length * 62 + 12, h = maxD * 58 + 50;
    return '<div class="scroll"><svg viewBox="0 0 ' + w + ' ' + h + '" width="' + Math.min(w, 560) + '" role="img" aria-label="ต้นไม้ฮัฟแมน" style="max-width:100%;height:auto">' + ln + nd + '</svg></div>';
  }
  function huffHtml(syms) {
    const r = E.huffman(syms); let h = '<table class="tbl2"><tr><th>ครั้ง</th><th>กลุ่มที่เลือก (ซ้าย=มากกว่า)</th><th>ผลรวม</th><th>เหลือหลังรวม</th></tr>';
    r.steps.forEach((s, i) => { h += '<tr><td>' + (i + 1) + '</td><td>' + s.left.s + '(' + s.left.f + ') + ' + s.right.s + '(' + s.right.f + ')</td><td>' + s.m.f + '</td><td>' + (s.rest.concat([s.m.s + ':' + s.m.f]).join(', ')) + '</td></tr>'; });
    h += '</table>' + treeSvg(r.root) + '<table class="tbl2"><tr><th>สัญลักษณ์</th><th>ความถี่</th><th>รหัส</th><th>ความถี่ × ยาว</th></tr>';
    syms.forEach(x => { h += '<tr><td>' + x.s + '</td><td>' + x.f + '</td><td><code>' + r.codes[x.s] + '</code></td><td>' + x.f + '×' + r.codes[x.s].length + ' = ' + x.f * r.codes[x.s].length + '</td></tr>'; });
    h += '<tr><th colspan="3">รวม (' + r.total + ' ตัวอักษร)</th><th>' + r.bits + ' บิต</th></tr></table><p><b>เทียบรหัสยาวเท่ากัน:</b> ⌈log₂ ' + syms.length + '⌉ = ' + r.fixedLen + ' บิต × ' + r.total + ' = <b>' + r.fixed + ' บิต</b> ⇒ ประหยัด ' + (r.fixed - r.bits) + ' บิต (' + (100 * (r.fixed - r.bits) / r.fixed).toFixed(1) + '%)</p>';
    return h;
  }

  FINAL.fillTables = function (root) { (root || document).querySelectorAll('.dpt').forEach(d => { if (d.dataset.done) return; const f = T[d.dataset.k]; if (f) { d.innerHTML = f(); d.dataset.done = 1; } }); };

  /* ================== generic stepper controls ================== */
  function ctl(el, n, draw, opt) {
    opt = opt || {}; let k = opt.start || 0, timer = null; const bar = document.createElement('div'); bar.className = 'bar';
    bar.innerHTML = '<button class="btn" data-a="first" aria-label="เริ่มใหม่">⏮</button><button class="btn" data-a="prev">◀ ย้อน</button><button class="btn main" data-a="next">ถัดไป ▶</button><button class="btn" data-a="last">ท้ายสุด ⏭</button><button class="btn" data-a="play">▶▶ เล่นอัตโนมัติ</button><span class="sp"></span><span class="note" data-a="cnt"></span>';
    el.appendChild(bar); const body = document.createElement('div'); el.appendChild(body);
    function go(i) { k = Math.max(0, Math.min(n() - 1, i)); body.innerHTML = draw(k); bar.querySelector('[data-a=cnt]').textContent = 'ขั้นที่ ' + (k + 1) + ' / ' + n(); bar.querySelector('[data-a=prev]').disabled = k === 0; bar.querySelector('[data-a=next]').disabled = k === n() - 1; }
    function stop() { if (timer) { clearInterval(timer); timer = null; bar.querySelector('[data-a=play]').textContent = '▶▶ เล่นอัตโนมัติ'; } }
    bar.addEventListener('click', e => { const a = e.target.dataset.a; if (!a) return;
      if (a === 'first') { stop(); go(0); } else if (a === 'prev') { stop(); go(k - 1); } else if (a === 'next') { stop(); go(k + 1); } else if (a === 'last') { stop(); go(n() - 1); }
      else if (a === 'play') { if (timer) stop(); else { if (k >= n() - 1) go(0); bar.querySelector('[data-a=play]').textContent = '⏸ หยุด'; timer = setInterval(() => { if (k >= n() - 1) stop(); else go(k + 1); }, 1100); } } });
    return { go, reset: () => { stop(); go(0); }, get k() { return k; } };
  }
  const say = (tag, html) => '<div class="say"><span class="tag">' + tag + '</span><div>' + html + '</div></div>';

  /* ================== DP stepper ================== */
  function dpModel(kind, p) {
    if (kind === 'knap') { const it = p.items, W = p.W, r = E.knap(it, W), rows = ['0'].concat(it.map(x => x.n + ' (' + x.w + ',' + x.v + ')')), cols = range(0, W);
      const F0 = rows.map((_, i) => cols.map((_, w) => (i === 0 || w === 0) ? 0 : null));
      const cells = r.cells.filter(c => c.c > 0).map(c => { const it0 = it[c.r - 1];
        const txt = !c.can ? it0.n + ' หนัก ' + it0.w + ' &gt; ความจุ ' + c.c + ' ใส่ไม่ได้ → คัดจากบน F[' + (c.r - 1) + '][' + c.c + '] = ' + c.skip
          : 'ไม่เลือก ' + it0.n + ' → F[' + (c.r - 1) + '][' + c.c + '] = ' + c.skip + ' • เลือก ' + it0.n + ' → ' + it0.v + ' + F[' + (c.r - 1) + '][' + (c.c - it0.w) + '] = ' + it0.v + ' + ' + (c.take - it0.v) + ' = ' + c.take + ' ⇒ เอาค่ามากกว่า = <b>' + c.v + '</b> (' + (c.took ? 'เลือก ' + it0.n : 'ไม่เลือก ' + it0.n) + ')';
        return { r: c.r, c: c.c, v: c.v, deps: c.deps, txt }; });
      return { rows, cols, F0, cells, path: r.path, ans: 'คุณค่ารวมสูงสุด <b>' + r.best + '</b> เลือก: <b>' + (r.pick.join(', ') || '(ไม่เลือก)') + '</b> (ย้อนจากช่อง F[' + it.length + '][' + W + '])', title: 'F[i][w] = คุณค่ามากสุดจากของ i ชิ้นแรก ความจุ w' }; }
    if (kind === 'coin') { const r = E.coin(p.coins, p.T), cost = p.coins[0].p != null, cols = range(0, p.T);
      const cells = r.cells.map(c => ({ r: 0, c: c.c, v: c.v, deps: c.deps, txt: c.opts.length ? c.opts.map(o => 'ใช้ ' + o.d + (cost ? ' (ต้นทุน ' + o.p + ')' : '') + ' → F[' + o.from + '] + ' + (cost ? o.p : 1) + ' = ' + fmt(o.val)).join(' • ') + ' ⇒ ต่ำสุด <b>' + fmt(c.v) + '</b>' + (c.choice != null ? ' (เลือก ' + c.choice + ')' : '') : 'ไม่มีเหรียญที่ ≤ ' + c.c + ' → ∞' }));
      return { rows: ['F[x]'], cols, F0: [cols.map((_, x) => x === 0 ? 0 : null)], cells, path: [[0, p.T]], ans: r.best < INF ? (cost ? 'ต้นทุนต่ำสุด <b>' : 'เหรียญน้อยสุด <b>') + r.best + '</b>: ย้อนด้วย choice ได้ <b>' + r.used.join(' + ') + '</b>' : 'ทอนไม่ได้', title: 'F[x] = ' + (cost ? 'ต้นทุนต่ำสุด' : 'จำนวนเหรียญน้อยสุด') + 'ที่รวมได้ x พอดี' }; }
    if (kind === 'lcs') { const A = p.A, B = p.B, r = E.lcs(A, B);
      return { rows: ['∅'].concat(A.split('')), cols: ['∅'].concat(B.split('')), F0: range(0, A.length).map(i => range(0, B.length).map(j => (i === 0 || j === 0) ? 0 : null)),
        cells: r.cells.map(c => ({ r: c.r, c: c.c, v: c.v, deps: c.deps, txt: c.match ? 'A[' + c.r + '] = B[' + c.c + '] = ' + c.a + ' ตรงกัน → F[' + (c.r - 1) + '][' + (c.c - 1) + '] + 1 = <b>' + c.v + '</b>' : 'A[' + c.r + '] = ' + c.a + ' ≠ B[' + c.c + '] = ' + c.b + ' → max(บน ' + r.F[c.r - 1][c.c] + ', ซ้าย ' + r.F[c.r][c.c - 1] + ') = <b>' + c.v + '</b>' })),
        path: r.path, ans: 'LCS ยาว <b>' + r.len + '</b> : <b>' + r.lcs + '</b> (ย้อนแนวทแยงเมื่ออักษรตรงกัน)', title: 'F[i][j] = ความยาว LCS ของส่วนต้น A ยาว i กับ B ยาว j' }; }
    if (kind === 'edit') { const A = p.A, B = p.B, r = E.edit(A, B);
      return { rows: ['∅'].concat(A.split('')), cols: ['∅'].concat(B.split('')), F0: range(0, A.length).map(i => range(0, B.length).map(j => (i === 0 ? j : (j === 0 ? i : null)))),
        cells: r.cells.map(c => ({ r: c.r, c: c.c, v: c.v, deps: c.deps, txt: 'ลบ ' + c.a + ' → ' + c.del + ' • เพิ่ม ' + c.b + ' → ' + c.ins + ' • ' + (c.same ? 'ตรงกัน (' + c.a + ') ใช้ทแยง → ' : 'แทน ' + c.a + ' ด้วย ' + c.b + ' → ') + c.rep + ' ⇒ ต่ำสุด <b>' + c.v + '</b>' })),
        path: r.path, ans: 'แก้น้อยสุด <b>' + r.dist + '</b> ครั้ง: ' + r.ops.join(' → '), title: 'F[i][j] = จำนวนครั้งน้อยสุดที่แปลงส่วนต้น A ยาว i เป็นส่วนต้น B ยาว j' }; }
    if (kind === 'grid') { const G = p.G, r = E.grid(G);
      return { rows: G.map((_, i) => 'แถว ' + (i + 1)), cols: G[0].map((_, j) => j + 1), F0: G.map(row => row.map(() => null)),
        cells: r.cells.map(c => ({ r: c.r, c: c.c, v: c.v, deps: c.deps, txt: c.deps.length ? 'ค่าผ่านช่อง ' + c.g + ' + min(' + [c.up != null ? 'บน ' + c.up : null, c.left != null ? 'ซ้าย ' + c.left : null].filter(Boolean).join(', ') + ') = <b>' + c.v + '</b> (เป็นต้นทุนสะสมถึงช่องนี้)' : 'จุดเริ่ม = ค่าผ่านช่อง <b>' + c.v + '</b>' })),
        path: r.path, ans: 'ต้นทุนต่ำสุด <b>' + r.best + '</b> เส้นทางตามกรอบเขียว', title: 'F[r][c] = ต้นทุนสะสมต่ำสุดถึงช่อง (รวมค่าผ่านช่องนั้น) เดินได้เฉพาะขวา/ลง', cellFmt: (r2, c2) => '' }; }
    if (kind === 'wis') { const r = E.wis(p.jobs), cols = range(0, r.jobs.length);
      return { rows: ['F[j]'], cols: cols.map(j => j === 0 ? '0' : j + ':' + r.jobs[j - 1].n + '[' + r.jobs[j - 1].s + ',' + r.jobs[j - 1].f + '] ' + r.jobs[j - 1].v + ' p=' + r.p[j - 1]), F0: [cols.map(j => j === 0 ? 0 : null)],
        cells: r.cells.map(c => ({ r: 0, c: c.j, v: c.v, deps: c.p === c.j - 1 ? [[0, c.j - 1]] : [[0, c.j - 1], [0, c.p]], txt: 'ไม่รับ ' + c.job.n + ' → F[' + (c.j - 1) + '] = ' + c.skip + ' • รับ ' + c.job.n + ' → ' + c.job.v + ' + F[p=' + c.p + '] = ' + c.job.v + ' + ' + (c.withJ - c.job.v) + ' = ' + c.withJ + ' ⇒ <b>' + c.v + '</b> (' + (c.took ? 'รับ' : 'ไม่รับ') + ')' })),
        path: [], ans: 'คะแนนสูงสุด <b>' + r.best + '</b> เลือก: <b>' + r.pick.join(', ') + '</b>', title: 'งานเรียงตามเวลาจบ • p(j) = งานล่าสุดที่จบ ≤ เวลาเริ่มของ j • F[j] = คะแนนสูงสุดจาก j งานแรก' }; }
    if (kind === 'bf') { const r = E.bf(p.V, p.edges, p.s), idx = {}; p.V.forEach((x, i) => idx[x] = i);
      return { rows: r.F.map((_, k) => 'k = ' + k), cols: p.V, F0: r.F.map((row, k) => row.map(() => k === 0 ? null : null)).map((row, k) => k === 0 ? r.F[0].slice() : row),
        cells: r.cells.map(c => ({ r: c.k, c: c.v, v: c.val, deps: [[c.k - 1, c.v]].concat(c.opts.map(o => [c.k - 1, idx[o.u]])), txt: 'คงเดิม F[' + (c.k - 1) + '][' + c.node + '] = ' + fmt(c.keep) + (c.opts.length ? ' • ' + c.opts.map(o => 'ผ่านเส้น ' + o.u + '→' + c.node + ' (' + o.w + '): ' + fmt(o.val - o.w) + ' + ' + o.w + ' = ' + o.val).join(' • ') : ' • ไม่มีเส้นเข้า/ยังไปไม่ถึง') + ' ⇒ ต่ำสุด <b>' + fmt(c.val) + '</b>' })),
        path: [], ans: r.negCycle ? '<span class="bad">แถว V ยังลดลง → มีวงจรน้ำหนักลบ ไม่มีค่าต่ำสุดที่จำกัด</span>' : 'ไม่มีวงจรลบ. ต้นทุนไปแต่ละจุด: ' + p.V.map((v, i) => v + '=' + fmt(r.F[p.V.length - 1][i])).join(', '), title: 'F[k][v] = ต้นทุนต่ำสุดไป v โดยใช้ไม่เกิน k เส้นเชื่อม' }; }
  }
  function dpTable(m, k, final) {
    const filled = new Set(), cur = m.cells[k], dep = new Set(); m.cells.slice(0, k + (final ? 1 : 0)).forEach(c => filled.add(c.r + ',' + c.c));
    if (!final && cur) cur.deps.forEach(d => dep.add(d[0] + ',' + d[1]));
    const pth = final ? pset(m.path) : new Set();
    let h = '<div class="scroll"><table class="t"><tr><th class="rl"></th>' + m.cols.map(c => '<th>' + c + '</th>').join('') + '</tr>';
    m.rows.forEach((rl, i) => { h += '<tr><th class="rl">' + rl + '</th>'; m.cols.forEach((_, j) => { const key = i + ',' + j; let c = '', v = ''; const base = m.F0[i][j];
      if (final || filled.has(key) || (!final && cur && cur.r === i && cur.c === j)) { const cc = m.cells.find(x => x.r === i && x.c === j); v = cc ? cc.v : base; }
      else if (base != null) v = base;
      if (!final && cur && cur.r === i && cur.c === j) c = 'c-cur'; else if (dep.has(key)) c = 'c-read'; else if (pth.has(key)) c = 'c-path'; else if (v !== '' && v != null) c = 'c-fill'; else c = 'c-fut';
      if (final && pth.has(key)) c = 'c-path';
      h += '<td class="' + c + '">' + (c === 'c-fut' ? '·' : fmt(v)) + '</td>'; }); h += '</tr>'; });
    return h + '</table></div>';
  }
  const DPSET = {
    knap: { name: 'Knapsack 0/1', f: '<label class="f">ของ (ชื่อ หนัก ค่า คั่นด้วย ;) <input type="text" name="items" size="34" value="A 1 1; B 3 4; C 4 5; D 5 7"></label><label class="f">ความจุ W <input type="number" name="W" value="7" min="1" max="15"></label>', get: f => ({ items: f.items.value.split(';').map(s => s.trim().split(/\s+/)).filter(a => a.length >= 3).slice(0, 6).map(a => ({ n: a[0], w: +a[1], v: +a[2] })), W: Math.min(15, Math.max(1, +f.W.value || 1)) }), ok: p => p.items.length && p.items.every(x => x.w > 0 && x.w <= 15 && x.v >= 0) },
    coin: { name: 'ทอนเหรียญ / ขนาดยา', f: '<label class="f">เหรียญ <input type="text" name="d" size="12" value="1,3,4"></label><label class="f">ต้นทุน (เว้นว่าง = นับเหรียญ) <input type="text" name="p" size="12" value=""></label><label class="f">ยอด T <input type="number" name="T" value="10" min="1" max="20"></label>', get: f => { const d = f.d.value.split(',').map(Number).filter(x => x > 0), pr = f.p.value.trim() ? f.p.value.split(',').map(Number) : null; return { coins: d.map((x, i) => ({ d: x, p: pr ? (pr[i] || 1) : null })), T: Math.min(20, Math.max(1, +f.T.value || 1)) }; }, ok: p => p.coins.length },
    lcs: { name: 'LCS', f: '<label class="f">A <input type="text" name="A" size="10" value="ABC"></label><label class="f">B <input type="text" name="B" size="10" value="AC"></label>', get: f => ({ A: f.A.value.trim().toUpperCase().slice(0, 8), B: f.B.value.trim().toUpperCase().slice(0, 8) }), ok: p => p.A && p.B },
    edit: { name: 'Edit distance', f: '<label class="f">จาก A <input type="text" name="A" size="10" value="CAT"></label><label class="f">เป็น B <input type="text" name="B" size="10" value="CUT"></label>', get: f => ({ A: f.A.value.trim().toUpperCase().slice(0, 8), B: f.B.value.trim().toUpperCase().slice(0, 8) }), ok: p => p.A && p.B },
    grid: { name: 'Grid ต้นทุนต่ำ', f: '<label class="f">ตาราง (แถวคั่น ; ช่องคั่นเว้นวรรค) <input type="text" name="g" size="30" value="1 3 1; 1 5 1; 4 2 1"></label>', get: f => ({ G: f.g.value.split(';').map(r => r.trim().split(/\s+/).map(Number)).filter(r => r.length && r.every(x => !isNaN(x))).slice(0, 5) }), ok: p => p.G.length && p.G.every(r => r.length === p.G[0].length) },
    wis: { name: 'งานมีคุณค่า', f: '<label class="f">งาน (ชื่อ เริ่ม จบ คะแนน ; ...) <input type="text" name="j" size="38" value="A 0 2 3; B 1 3 4; C 2 4 4"></label>', get: f => ({ jobs: f.j.value.split(';').map(s => s.trim().split(/\s+/)).filter(a => a.length >= 4).slice(0, 7).map(a => ({ n: a[0], s: +a[1], f: +a[2], v: +a[3] })) }), ok: p => p.jobs.length && p.jobs.every(j => j.f > j.s) },
    bf: { name: 'Bellman–Ford', f: '<label class="f">เส้น (จาก ถึง น้ำหนัก ; ...) <input type="text" name="e" size="34" value="S A 2; S B 5; A B -1"></label><label class="f">จุดเริ่ม <input type="text" name="s" size="3" value="S"></label>', get: f => { const ed = f.e.value.split(';').map(s => s.trim().split(/\s+/)).filter(a => a.length >= 3).slice(0, 10).map(a => ({ u: a[0], v: a[1], w: +a[2] })); const V = []; ed.forEach(e => { [e.u, e.v].forEach(x => { if (V.indexOf(x) < 0) V.push(x); }); }); const s = f.s.value.trim(); if (V.indexOf(s) < 0) V.unshift(s); return { V: V.slice(0, 6), edges: ed.filter(e => V.slice(0, 6).indexOf(e.u) >= 0 && V.slice(0, 6).indexOf(e.v) >= 0), s }; }, ok: p => p.edges.length } };
  FINAL.mount = FINAL.mount || {};
  FINAL.mount.dp = function (el, kind0) {
    el.innerHTML = '<div class="tabs" data-k="kinds">' + Object.keys(DPSET).map(k => '<button aria-selected="' + (k === (kind0 || 'knap')) + '" data-kind="' + k + '">' + DPSET[k].name + '</button>').join('') + '</div><form class="bar" data-k="form"></form><div data-k="stage"></div>';
    let kind = kind0 || 'knap', model, ctrl;
    function build() { const form = $(el, '[data-k=form]'), stage = $(el, '[data-k=stage]'); form.innerHTML = DPSET[kind].f + '<button class="btn main" type="submit">สร้างตาราง</button>'; $(el, '[data-k=kinds]').querySelectorAll('button').forEach(b => b.setAttribute('aria-selected', b.dataset.kind === kind));
      const run = () => { const p = DPSET[kind].get(form); if (!DPSET[kind].ok(p)) { stage.innerHTML = '<p class="err">ข้อมูลไม่ถูกต้อง ลองตรวจรูปแบบอีกครั้ง</p>'; return; }
        model = dpModel(kind, p); stage.innerHTML = '<p class="note">' + model.title + '</p>'; const box = document.createElement('div'); stage.appendChild(box);
        const n = model.cells.length + 1; ctrl = ctl(box, () => n, k => { const fin = k === n - 1; return (fin ? say('ผลลัพธ์', model.ans) : say('ช่อง ' + (k + 1) + ' / ' + model.cells.length, model.cells[k].txt + '<br><span class="note">เหลือง = ช่องที่กำลังเติม • น้ำเงิน = ช่องที่อ่านค่า</span>')) + dpTable(model, fin ? model.cells.length - 1 : k, fin); }); ctrl.go(0); };
      form.onsubmit = e => { e.preventDefault(); run(); }; run(); }
    $(el, '[data-k=kinds]').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; kind = b.dataset.kind; build(); });
    build();
  };

  /* ================== graph drawing (Dijkstra / A*) ================== */
  function layout(V) { const n = V.length, R = 120, cx = 160, cy = 140, pos = {}; V.forEach((v, i) => { const a = -Math.PI / 2 + 2 * Math.PI * i / n; pos[v] = [cx + R * Math.cos(a) * 1.25, cy + R * Math.sin(a)]; }); if (n === 4) { pos[V[0]] = [40, 140]; pos[V[1]] = [160, 40]; pos[V[2]] = [160, 240]; pos[V[3]] = [290, 140]; } return pos; }
  function graphSvg(V, ed, st) { const pos = layout(V); let s = '<svg viewBox="0 0 340 290" width="340" style="max-width:100%;height:auto" role="img" aria-label="กราฟ"><defs><marker id="ar" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8 z" fill="var(--graphite)"/></marker></defs>';
    ed.forEach(e => { const a = pos[e.u], b = pos[e.v], dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L; const x1 = a[0] + ux * 19, y1 = a[1] + uy * 19, x2 = b[0] - ux * 21, y2 = b[1] - uy * 21; const hl = st.relax && st.relax.some(r => r[0] === e.u && r[1] === e.v), pe = st.path && st.path.some(r => r[0] === e.u && r[1] === e.v);
      s += '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" stroke="' + (pe ? 'var(--ok)' : hl ? 'var(--warn)' : 'var(--graphite)') + '" stroke-width="' + (pe || hl ? 3 : 1.5) + '" marker-end="url(#ar)"/><text x="' + ((x1 + x2) / 2 - uy * 9) + '" y="' + ((y1 + y2) / 2 + ux * 9 + 4) + '" font-size="12" font-weight="700" text-anchor="middle" stroke="var(--paper)" stroke-width="4" paint-order="stroke" fill="' + (e.w < 0 ? 'var(--warn)' : 'var(--ink)') + '">' + e.w + '</text>'; });
    V.forEach(v => { const p = pos[v], dn = st.done && st.done.has(v), cu = st.cur === v; s += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="19" fill="' + (cu ? 'var(--cur)' : dn ? 'var(--fill)' : 'var(--paper)') + '" stroke="var(--ink)" stroke-width="' + (cu ? 3 : 1.5) + '"/><text x="' + p[0] + '" y="' + (p[1] + 5) + '" text-anchor="middle" font-weight="700" fill="' + (cu ? 'var(--curink)' : 'var(--ink)') + '">' + v + '</text>' + (st.label && st.label[v] != null ? '<text x="' + p[0] + '" y="' + (p[1] + 34) + '" font-size="11" text-anchor="middle" stroke="var(--paper)" stroke-width="4" paint-order="stroke" fill="var(--focus)" font-family="var(--mono)">' + st.label[v] + '</text>' : ''); });
    return s + '</svg>'; }
  const DJP = { book: { name: 'หนังสือ น.30 (A,B,C,D)', V: ['A', 'B', 'C', 'D'], e: 'A B 4; A C 1; C B 2; B D 1; C D 5', s: 'A', t: 'D' }, classic: { name: '6 จุด (ฝึก)', V: [], e: 'A B 7; A C 9; A F 14; B C 10; B D 15; C D 11; C F 2; D E 6; F E 9', s: 'A', t: 'E' }, flood: { name: 'น้ำท่วม (cheat sheet)', V: [], e: 'A B 4; B D 6; D F 3; F G 4; A C 2; C E 3; E F 2', s: 'A', t: 'G' }, neg: { name: 'มีเส้นติดลบ (พัง!)', V: [], e: 'A B 2; A C 5; C B -4', s: 'A', t: 'B' } };
  const DIJ_LINES = ['for i ← 1 to n', 'd[i] ← ∞ ; parent[i] ← NIL ; done[i] ← 0', 'd[s] ← 0 ; count ← 1', 'while count ≤ n', 'best ← ∞ ; u ← NIL', 'for i ← 1 to n', '  if done[i] = 0 and d[i] < best then', '    best ← d[i] ; u ← i', 'if u = NIL then return d, parent', 'done[u] ← 1', 'for v ← 1 to n', '  if W[u][v] < ∞ and done[v] = 0 then', '    new ← d[u] + W[u][v]', '    if new < d[v] then', '      d[v] ← new ; parent[v] ← u', 'count ← count + 1', 'return d, parent'];
  const parseEdges = s => s.split(';').map(x => x.trim().split(/\s+/)).filter(a => a.length >= 3 && !isNaN(+a[2])).slice(0, 14).map(a => ({ u: a[0], v: a[1], w: +a[2] }));
  const nodesOf = (ed, first) => { const V = []; if (first) V.push(first); ed.forEach(e => [e.u, e.v].forEach(x => { if (V.indexOf(x) < 0) V.push(x); })); return V.slice(0, 7); };
  FINAL.mount.dijkstra = function (el) {
    el.innerHTML = '<div class="tabs" data-k="pre">' + Object.keys(DJP).map((k, i) => '<button aria-selected="' + (i === 0) + '" data-p="' + k + '">' + DJP[k].name + '</button>').join('') + '</div><form class="bar" data-k="form"><label class="f">เส้น (จาก ถึง น้ำหนัก ; ...) <input type="text" name="e" size="46"></label><label class="f">เริ่ม <input type="text" name="s" size="2"></label><button class="btn main" type="submit">เริ่ม</button></form><div data-k="stage"></div>';
    const form = $(el, '[data-k=form]'); let cur = 'book';
    function load(k) { cur = k; const P = DJP[k]; form.e.value = P.e; form.s.value = P.s; el.querySelectorAll('[data-p]').forEach(b => b.setAttribute('aria-selected', b.dataset.p === k)); run(); }
    function run() { const ed = parseEdges(form.e.value), s = form.s.value.trim(), V = nodesOf(ed, s), stage = $(el, '[data-k=stage]'); stage.innerHTML = ''; if (!ed.length || V.length < 2) { stage.innerHTML = '<p class="err">ใส่เส้นอย่างน้อย 1 เส้น</p>'; return; }
      const neg = ed.some(e => e.w < 0), r = E.dijkstra(V, ed, s), tgt = DJP[cur] && DJP[cur].t && V.indexOf(DJP[cur].t) >= 0 ? DJP[cur].t : V[V.length - 1], bf = neg ? E.bf(V, ed, s) : null; const box = document.createElement('div'); stage.appendChild(box);
      const c = ctl(box, () => r.steps.length, k => { const st = r.steps[k], done = new Set(); st.done.forEach((x, i) => { if (x) done.add(V[i]); });
        const label = {}; V.forEach((v, i) => label[v] = 'd=' + fmt(st.d[i]));
        const relax = st.rel ? st.rel.map(x => [V[st.u], V[x.v]]) : [], last = k === r.steps.length - 1, pth = last && r.pathTo(tgt) ? r.pathTo(tgt).slice(1).map((x, i, a) => [r.pathTo(tgt)[i], x]) : [];
        let msg; if (st.kind === 'init') msg = say('เริ่ม (บรรทัด 1–3)', 'ตั้ง d = ∞ ทุกจุด parent = NIL done = 0; d[' + s + '] = 0, count = 1'); else if (st.kind === 'stop') msg = say('จบ (บรรทัด 9)', 'ไม่มีจุดที่ยังไม่ยืนยันและ d &lt; ∞ → u = NIL → คืน d, parent'); else { msg = say('รอบ ' + k + ': ยืนยัน ' + V[st.u] + ' (d = ' + st.best + ')', 'เลือกจุดที่ยังไม่ done และ d ต่ำสุด = <b>' + V[st.u] + '</b> → done = 1 → ผ่อนเพื่อนบ้าน:' + (st.rel.length ? '<ul>' + st.rel.map(x => '<li>' + V[st.u] + '→' + V[x.v] + ': ' + st.best + ' + ' + x.w + ' = ' + x.nw + (x.upd ? ' &lt; ' + fmt(x.old) + ' ⇒ <b class="ok">ปรับ d[' + V[x.v] + '] = ' + x.nw + ', parent = ' + V[st.u] + '</b>' : ' ≥ ' + fmt(x.old) + ' ⇒ ไม่ปรับ') + '</li>').join('') + '</ul>' : ' ไม่มีเพื่อนบ้านที่ยังไม่ done')); }
        let tbl = '<div class="scroll"><table class="t"><tr><th class="rl">จุด</th>' + V.map(v => '<th>' + v + '</th>').join('') + '</tr><tr><th class="rl">d</th>' + st.d.map(x => '<td>' + fmt(x) + '</td>').join('') + '</tr><tr><th class="rl">parent</th>' + st.par.map(x => '<td>' + (x == null ? 'NIL' : V[x]) + '</td>').join('') + '</tr><tr><th class="rl">done</th>' + st.done.map(x => '<td>' + x + '</td>').join('') + '</tr></table></div>';
        const code = '<pre class="code" style="font-size:.78rem">' + DIJ_LINES.map((l, i) => { const on = st.lines && st.lines.indexOf(i + 1) >= 0; return '<span style="' + (on ? 'background:var(--cur);color:var(--curink)' : '') + '">' + String(i + 1).padStart(2) + ') ' + esc(l) + '</span>'; }).join('\n') + '</pre>';
        const fin = last ? say('ผล', 'ต้นทุนไป ' + tgt + ' = <b>' + fmt(r.d[V.indexOf(tgt)]) + '</b> เส้นทาง: <b>' + (r.pathTo(tgt) || ['ไปไม่ถึง']).join(' → ') + '</b> (ย้อนด้วย parent)' + (neg ? '<br><span class="bad">มีเส้นติดลบ: Bellman–Ford ได้ต้นทุนจริง ' + fmt(bf.F[V.length - 1][V.indexOf(tgt)]) + ' ≠ Dijkstra ' + fmt(r.d[V.indexOf(tgt)]) + ' ⇒ Dijkstra ผิด เพราะยืนยันจุดก่อนเวลา</span>' : '')) : '';
        return msg + fin + '<div class="two"><div>' + graphSvg(V, ed, { done, cur: st.u != null ? V[st.u] : null, label, relax, path: pth }) + '</div><div>' + tbl + '<p class="note">เหลือง = จุดที่เพิ่งยืนยัน • เขียว = ยืนยันแล้ว • เส้นส้ม = เส้นที่ผ่อนรอบนี้</p></div></div>' + code; }); c.go(0); }
    $(el, '[data-k=pre]').addEventListener('click', e => { const b = e.target.closest('[data-p]'); if (b) load(b.dataset.p); }); form.onsubmit = e => { e.preventDefault(); run(); }; load('book');
  };

  /* ================== A* stepper ================== */
  FINAL.mount.astar = function (el) {
    const P = { book: { name: 'หนังสือ น.35 (ที่อาจารย์ใช้)', e: 'S A 2; S B 1; A G 4; B C 2; C G 2', h: 'S 0; A 3; B 3; C 1; G 0' }, over: { name: 'h ประมาณเกิน (พัง!)', e: 'S A 1; A G 4; S B 2; B G 5', h: 'S 0; A 8; B 3; G 0' }, zero: { name: 'h = 0 (กลายเป็น Dijkstra)', e: 'S A 2; S B 1; A G 4; B C 2; C G 2', h: 'S 0; A 0; B 0; C 0; G 0' } };
    el.innerHTML = '<div class="tabs" data-k="pre">' + Object.keys(P).map((k, i) => '<button aria-selected="' + (i === 0) + '" data-p="' + k + '">' + P[k].name + '</button>').join('') + '</div><form class="bar" data-k="form"><label class="f">เส้น <input type="text" name="e" size="34"></label><label class="f">h (จุด ค่า ;) <input type="text" name="h" size="26"></label><button class="btn main" type="submit">เริ่ม</button></form><div data-k="stage"></div>';
    const form = $(el, '[data-k=form]');
    function load(k) { form.e.value = P[k].e; form.h.value = P[k].h; el.querySelectorAll('[data-p]').forEach(b => b.setAttribute('aria-selected', b.dataset.p === k)); run(); }
    function run() { const ed = parseEdges(form.e.value), V = nodesOf(ed, 'S'), h = {}; form.h.value.split(';').forEach(x => { const a = x.trim().split(/\s+/); if (a.length >= 2) h[a[0]] = +a[1]; }); V.forEach(v => { if (h[v] == null || isNaN(h[v])) h[v] = 0; }); const t = V.indexOf('G') >= 0 ? 'G' : V[V.length - 1], stage = $(el, '[data-k=stage]'); stage.innerHTML = '';
      if (!ed.length) { stage.innerHTML = '<p class="err">ใส่เส้น</p>'; return; } const r = E.astar(V, ed, h, 'S', t), dj = E.dijkstra(V, ed, 'S'), opt = dj.d[V.indexOf(t)]; const box = document.createElement('div'); stage.appendChild(box);
      // true h* via reverse dijkstra
      const rev = E.dijkstra(V, ed.map(e => ({ u: e.v, v: e.u, w: e.w })), t), hs = {}; V.forEach((v, i) => hs[v] = rev.d[i]); const adm = V.every(v => h[v] <= hs[v] || hs[v] === INF);
      const steps = r.steps.filter(s => s.kind !== 'nopath' || true); const c = ctl(box, () => steps.length, k => { const st = steps[k]; let done = new Set(), label = {}, cu = null, msg = '';
        if (st.done) st.done.forEach((x, i) => { if (x) done.add(V[i]); }); if (st.g) V.forEach((v, i) => label[v] = st.g[i] === INF ? '' : 'g' + st.g[i] + ' h' + h[v] + ' f' + st.f[i]); if (st.u != null) cu = V[st.u];
        if (st.kind === 'init') msg = say('เริ่ม', 'g[S] = 0, f[S] = h[S] = ' + h.S + ' ; จุดอื่น g = f = ∞'); else if (st.kind === 'nopath') msg = say('จบ', 'NO-PATH'); else if (st.kind === 'goal') msg = say('หยิบเป้าหมาย ' + t, 'f ต่ำสุด = ' + st.f[st.u] + ' ที่ <b>' + t + '</b> (u = t) ⇒ <b>คืนเส้นทาง ' + r.path.join(' → ') + ' ต้นทุน ' + r.cost + '</b>' + (r.cost > opt ? '<br><span class="bad">แต่ต้นทุนดีสุดจริงคือ ' + opt + ' → A* พลาดเพราะ h ประมาณเกิน</span>' : '<br><span class="ok">ตรงกับ Dijkstra (' + opt + ')</span>'));
        else msg = say('หยิบ ' + V[st.u] + ' (f = ' + st.best + ')', 'เลือก f ต่ำสุดที่ยังไม่ done' + (st.ties.length > 1 ? ' — f เท่ากันระหว่าง ' + st.ties.join('/') + ' ใช้ดัชนีต่ำก่อน' : '') + ' → done' + (st.rel.length ? '<ul>' + st.rel.map(x => '<li>' + V[st.u] + '→' + V[x.v] + ': g = ' + (x.nw - 0) + (x.upd ? ' &lt; ' + fmt(x.old) + ' ⇒ <b class="ok">ปรับ g=' + x.nw + ', f = ' + x.nw + '+' + x.hv + ' = ' + (x.nw + x.hv) + '</b>' : ' ไม่ปรับ') + '</li>').join('') + '</ul>' : ''));
        const hs2 = '<p class="note">ตรวจ admissible: ' + V.map(v => 'h(' + v + ')=' + h[v] + (hs[v] === INF ? '' : ' ≤ h*=' + hs[v] + (h[v] <= hs[v] ? ' ✓' : ' ✗')).replace('h*=', 'h*=')).join(' • ') + (adm ? ' → <b class="ok">ใช้ได้</b>' : ' → <b class="bad">ประมาณเกินจริง</b>') + '</p>';
        const pth = st.kind === 'goal' ? r.path.slice(1).map((x, i) => [r.path[i], x]) : [];
        return msg + '<div class="two"><div>' + graphSvg(V, ed, { done, cur: cu, label, path: pth }) + '</div><div><div class="scroll"><table class="t"><tr><th class="rl">จุด</th>' + V.map(v => '<th>' + v + '</th>').join('') + '</tr>' + (st.g ? '<tr><th class="rl">g</th>' + st.g.map(x => '<td>' + fmt(x) + '</td>').join('') + '</tr><tr><th class="rl">h</th>' + V.map(v => '<td>' + h[v] + '</td>').join('') + '</tr><tr><th class="rl">f=g+h</th>' + st.f.map(x => '<td>' + fmt(x) + '</td>').join('') + '</tr><tr><th class="rl">done</th>' + st.done.map(x => '<td>' + x + '</td>').join('') + '</tr>' : '') + '</table></div>' + hs2 + '</div></div>'; }); c.go(0); }
    $(el, '[data-k=pre]').addEventListener('click', e => { const b = e.target.closest('[data-p]'); if (b) load(b.dataset.p); }); form.onsubmit = e => { e.preventDefault(); run(); }; load('book');
  };

  /* ================== Greedy interval scheduling ================== */
  const GP = { book: { name: 'หนังสือ น.44 (A–H)', j: 'A 1 4; B 3 5; C 0 6; D 5 7; E 3 9; F 5 9; G 6 10; H 8 11' }, xyz: { name: 'X,Y,Z (สั้นสุดพัง)', r: 'short', j: 'X 0 3; Y 2 4; Z 3 6' }, lpqr: { name: 'L,P,Q,R (เริ่มเร็วพัง)', r: 'start', j: 'L 0 10; P 1 2; Q 2 3; R 3 4' }, lab: { name: 'ฝึก P–U', j: 'P 0 2; Q 1 4; R 2 5; S 4 6; T 5 7; U 6 8' } };
  FINAL.mount.greedy = function (el) {
    el.innerHTML = '<div class="tabs" data-k="pre">' + Object.keys(GP).map((k, i) => '<button aria-selected="' + (i === 0) + '" data-p="' + k + '">' + GP[k].name + '</button>').join('') + '</div><form class="bar" data-k="form"><label class="f">งาน (ชื่อ เริ่ม จบ ;) <input type="text" name="j" size="50"></label><label class="f">กฎ <select name="r"><option value="finish">จบเร็วสุดก่อน (ถูก)</option><option value="short">สั้นสุดก่อน</option><option value="start">เริ่มเร็วสุดก่อน</option></select></label><button class="btn main" type="submit">เริ่ม</button></form><div data-k="stage"></div>';
    const form = $(el, '[data-k=form]');
    function load(k) { form.j.value = GP[k].j; form.r.value = GP[k].r || 'finish'; el.querySelectorAll('[data-p]').forEach(b => b.setAttribute('aria-selected', b.dataset.p === k)); run(); }
    function run() { const jobs = form.j.value.split(';').map(s => s.trim().split(/\s+/)).filter(a => a.length >= 3 && +a[2] > +a[1]).slice(0, 10).map(a => ({ n: a[0], s: +a[1], f: +a[2] })), stage = $(el, '[data-k=stage]'); stage.innerHTML = ''; if (!jobs.length) { stage.innerHTML = '<p class="err">ใส่งานอย่างน้อย 1 งาน (จบ &gt; เริ่ม)</p>'; return; }
      const rule = form.r.value, r = E.interval(jobs, rule), best = E.intervalBest(jobs), tmax = Math.max.apply(null, jobs.map(j => j.f)), byN = {}; jobs.forEach(j => byN[j.n] = j); const box = document.createElement('div'); stage.appendChild(box);
      const c = ctl(box, () => r.rows.length + 1, k => { const done = k >= r.rows.length, upto = k, sc = Math.min(64, Math.max(26, Math.floor(520 / Math.max(tmax, 1))));
        let svg = '<svg viewBox="0 0 ' + (tmax * sc + 60) + ' ' + (r.order.length * 24 + 30) + '" width="' + Math.min(tmax * sc + 60, 640) + '" style="max-width:100%;height:auto" role="img" aria-label="เส้นเวลา">';
        for (let t = 0; t <= tmax; t++) svg += '<line x1="' + (40 + t * sc) + '" y1="14" x2="' + (40 + t * sc) + '" y2="' + (r.order.length * 24 + 18) + '" stroke="var(--line)"/><text x="' + (40 + t * sc) + '" y="10" font-size="10" text-anchor="middle" fill="var(--graphite)">' + t + '</text>';
        r.order.forEach((nm, i) => { const j = byN[nm], row = r.rows[i], st = i < upto ? (row.ok ? 'ok' : 'no') : (i === upto && !done ? 'cur' : 'wait'); const col = st === 'ok' ? 'var(--ok)' : st === 'no' ? 'var(--warn)' : st === 'cur' ? 'var(--cur)' : 'var(--line)';
          svg += '<text x="32" y="' + (i * 24 + 33) + '" font-size="12" text-anchor="end" fill="var(--ink)" font-weight="700">' + nm + '</text><rect x="' + (40 + j.s * sc) + '" y="' + (i * 24 + 21) + '" width="' + ((j.f - j.s) * sc) + '" height="16" rx="3" fill="' + col + '" opacity="' + (st === 'no' ? .45 : 1) + '"/>'; });
        svg += '</svg>';
        let tbl = '<div class="scroll"><table class="tbl2"><tr><th>งาน</th><th>เริ่ม–จบ</th><th>' + (rule === 'short' ? 'ชนกับงานที่รับแล้ว?' : 'ช่างว่างก่อนตรวจ') + '</th>' + (rule === 'short' ? '' : '<th>เริ่ม ≥ ว่าง?</th>') + '<th>ผล</th>' + (rule === 'short' ? '' : '<th>ช่างว่างหลังตรวจ</th>') + '</tr>';
        r.rows.forEach((row, i) => { if (i < upto || (i === upto && !done)) { const shown = i < upto; tbl += '<tr' + (i === upto && !done ? ' style="background:var(--cur);color:var(--curink)"' : '') + '><td>' + row.n + '</td><td>' + row.s + '–' + row.f + '</td>' + (rule === 'short' ? '<td>' + (row.clash || 'ไม่ชน') + '</td>' : '<td>' + (row.before === -INF || row.before == null ? '−∞' : row.before) + '</td><td>' + row.s + ' ≥ ' + (row.before === -INF || row.before == null ? '−∞' : row.before) + (row.ok ? ' ✓' : ' ✗') + '</td>') + '<td>' + (shown ? (row.ok ? '<b class="ok">รับ</b>' : '<b class="bad">ปฏิเสธ</b>') : '…') + '</td>' + (rule === 'short' ? '' : '<td>' + (shown ? (row.after === -INF ? '−∞' : row.after) : '') + '</td>') + '</tr>'; } });
        tbl += '</table></div>';
        const cur = !done ? r.rows[k] : null; let msg;
        if (done) { const ok = r.chosen.length === best.best; msg = say('ผล', 'กฎนี้ได้ <b>' + r.chosen.length + '</b> งาน: <b>' + r.chosen.join(', ') + '</b> • ดีที่สุดจริง (ลองทุกชุด) = <b>' + best.best + '</b> งาน ' + (ok ? '<span class="ok">⇒ กฎให้คำตอบดีที่สุดกับชุดนี้ (ยังไม่ใช่บทพิสูจน์)</span>' : '<span class="bad">⇒ ตัวอย่างนี้หักล้างกฎ! ชุดที่ดีกว่า: ' + best.set.join(', ') + '</span>')); }
        else if (rule === 'short') msg = say('ตรวจ ' + cur.n, 'ลำดับตามความยาว งาน ' + cur.n + ' (' + cur.s + '–' + cur.f + ') ' + (cur.ok ? 'ไม่ชนงานที่รับแล้ว → <b class="ok">รับ</b>' : 'ชนกับ ' + cur.clash + ' → <b class="bad">ปฏิเสธ</b>'));
        else msg = say('ตรวจ ' + cur.n, 'ช่างว่างเมื่อ ' + (cur.before === -INF || cur.before == null ? '−∞' : cur.before) + ' • งาน ' + cur.n + ' เริ่ม ' + cur.s + ' → ' + (cur.ok ? '<b class="ok">เริ่ม ≥ ว่าง จึงรับ</b> ช่างว่างใหม่ = ' + cur.f : '<b class="bad">เริ่ม &lt; ว่าง จึงปฏิเสธ</b> ช่างว่างยังคง ' + cur.before));
        return msg + svg + tbl; }); c.go(0); }
    $(el, '[data-k=pre]').addEventListener('click', e => { const b = e.target.closest('[data-p]'); if (b) load(b.dataset.p); }); form.onsubmit = e => { e.preventDefault(); run(); }; form.r.onchange = run; load('book');
  };

  /* ================== Huffman stepper ================== */
  FINAL.mount.huffman = function (el) {
    el.innerHTML = '<form class="bar" data-k="form"><label class="f">สัญลักษณ์:ความถี่ (คั่นจุลภาค) <input type="text" name="f" size="40" value="A:5, B:2, C:1, D:1"></label><button class="btn main" type="submit">เริ่ม</button><button class="btn" type="button" data-x="a">ตัวอย่างอาจารย์</button><button class="btn" type="button" data-x="b">A40 B25 C15 D12 E8</button></form><div data-k="stage"></div>';
    const form = $(el, '[data-k=form]');
    function run() { const syms = form.f.value.split(',').map(x => x.trim().split(':')).filter(a => a.length === 2 && +a[1] > 0).slice(0, 8).map(a => ({ s: a[0].trim(), f: +a[1] })), stage = $(el, '[data-k=stage]'); stage.innerHTML = ''; if (syms.length < 2) { stage.innerHTML = '<p class="err">ใส่อย่างน้อย 2 สัญลักษณ์ เช่น A:5, B:2</p>'; return; }
      const r = E.huffman(syms), box = document.createElement('div'); stage.appendChild(box); let cur = syms.map(x => x.s + ':' + x.f);
      const c = ctl(box, () => r.steps.length + 1, k => { if (k === r.steps.length) return say('เสร็จ', 'เหลือกลุ่มเดียว = ราก (ความถี่ ' + r.total + ')') + huffHtml(syms); const s = r.steps[k]; const before = k === 0 ? syms.map(x => x.s + ':' + x.f) : r.steps[k - 1].rest.concat([r.steps[k - 1].m.s + ':' + r.steps[k - 1].m.f]);
        return say('ครั้งที่ ' + (k + 1), 'กลุ่มที่มี: <span class="chips">' + before.map(x => '<span class="chip' + (x === s.a.s + ':' + s.a.f || x === s.b.s + ':' + s.b.f ? ' coin' : '') + '">' + x + '</span>').join('') + '</span><br>เลือกสองกลุ่มความถี่ น้อยสุด: <b>' + s.a.s + '(' + s.a.f + ')</b> + <b>' + s.b.s + '(' + s.b.f + ')</b> = <b>' + s.m.f + '</b> → ใส่กลุ่มใหม่ "' + s.m.s + '" กลับเข้าไป (ซ้าย = ' + s.left.s + ' ได้ 0, ขวา = ' + s.right.s + ' ได้ 1)'); }); c.go(0); }
    form.onsubmit = e => { e.preventDefault(); run(); }; el.querySelector('[data-x=a]').onclick = () => { form.f.value = 'A:5, B:2, C:1, D:1'; run(); }; el.querySelector('[data-x=b]').onclick = () => { form.f.value = 'A:40, B:25, C:15, D:12, E:8'; run(); }; run();
  };

  /* ================== Loop invariant stepper ================== */
  FINAL.mount.invariant = function (el) {
    const ALG = {
      search: { name: 'ค้นทีละคน', code: ['i := 1', 'While i ≤ n:', '    If A[i] = x: Return i', '    i := i + 1', 'Return 0'], inv: i => 'ทุกตำแหน่ง 1..' + (i - 1) + ' ตรวจแล้วและไม่เท่ากับ x', arr: '12 27 35 27', x: 27 },
      max: { name: 'หาค่ามากสุด (ถูก: best := A[1])', code: ['best := A[1]', 'for i ← 2 to n:', '    if A[i] > best then best := A[i]', 'Return best'], inv: i => 'best = ค่ามากสุดของ A[1..' + (i - 1) + ']', arr: '-7 -2 -9', x: 0 },
      bug: { name: 'หาค่ามากสุด (บั๊ก: best := 0)', code: ['best := 0', 'for i ← 1 to n:', '    if A[i] > best then best := A[i]', 'Return best'], inv: i => 'best = ค่ามากสุดของ A[1..' + (i - 1) + ']', arr: '-7 -2 -9', x: 0 },
      sum: { name: 'รวมค่า', code: ['s := 0 ; i := 1', 'While i ≤ n:', '    s := s + A[i] ; i := i + 1', 'Return s'], inv: i => 's = A[1] + … + A[' + (i - 1) + ']', arr: '4 1 7 3', x: 0 } };
    el.innerHTML = '<div class="tabs" data-k="pre">' + Object.keys(ALG).map((k, i) => '<button aria-selected="' + (i === 0) + '" data-p="' + k + '">' + ALG[k].name + '</button>').join('') + '</div><form class="bar" data-k="form"><label class="f">A (คั่นเว้นวรรค) <input type="text" name="a" size="22"></label><label class="f" data-k="xl">x <input type="number" name="x" style="width:5em"></label><button class="btn main" type="submit">เริ่ม</button></form><div data-k="stage"></div>';
    const form = $(el, '[data-k=form]'); let kind = 'search';
    function load(k) { kind = k; form.a.value = ALG[k].arr; form.x.value = ALG[k].x; $(el, '[data-k=xl]').style.display = k === 'search' ? '' : 'none'; el.querySelectorAll('[data-p]').forEach(b => b.setAttribute('aria-selected', b.dataset.p === k)); run(); }
    function run() { const A = form.a.value.trim().split(/\s+/).map(Number).filter(x => !isNaN(x)).slice(0, 8), n = A.length, stage = $(el, '[data-k=stage]'); stage.innerHTML = ''; if (!n) { stage.innerHTML = '<p class="err">ใส่ข้อมูลใน A</p>'; return; } const x = +form.x.value, a = ALG[kind], st = [];
      // build states: before each iteration check invariant truthfully
      let best, s, i, found = 0;
      if (kind === 'search') { i = 1; while (true) { const ok = A.slice(0, i - 1).every(v => v !== x); st.push({ i, ok, line: 2, note: 'ก่อนเข้ารอบที่ i = ' + i }); if (i > n) { st.push({ end: true, res: 0, i }); break; } if (A[i - 1] === x) { st.push({ end: true, res: i, i, ok: A.slice(0, i - 1).every(v => v !== x) }); break; } i++; } }
      else if (kind === 'sum') { s = 0; i = 1; while (true) { const ok = s === A.slice(0, i - 1).reduce((p, q) => p + q, 0); st.push({ i, ok, s, line: 2 }); if (i > n) { st.push({ end: true, res: s, i }); break; } s += A[i - 1]; i++; } }
      else { best = kind === 'max' ? A[0] : 0; for (i = kind === 'max' ? 2 : 1; ; i++) { const mx = Math.max.apply(null, A.slice(0, i - 1)); const ok = i - 1 >= 1 ? best === mx : (kind === 'max' ? true : false); st.push({ i, ok, best, mx: i - 1 >= 1 ? mx : '(ยังไม่มีตัวให้เทียบ)', line: 2, empty: i - 1 < 1 }); if (i > n) { st.push({ end: true, res: best, i, mx: Math.max.apply(null, A) }); break; } if (A[i - 1] > best) best = A[i - 1]; } }
      const box = document.createElement('div'); stage.appendChild(box);
      const c = ctl(box, () => st.length, k => { const q = st[k]; const arr = '<div class="chips" style="margin:6px 0">' + A.map((v, j) => '<span class="chip' + (q.i && j === q.i - 1 && !q.end ? ' coin' : '') + '" style="' + (q.i && j < q.i - 1 ? 'background:var(--fill)' : '') + '">A[' + (j + 1) + '] = ' + v + '</span>').join('') + '</div>';
        const code = '<pre class="code">' + a.code.map((l, j) => '<span style="' + (!q.end && j + 1 === (kind === 'search' ? 2 : kind === 'sum' ? 2 : 2) ? 'background:var(--cur);color:var(--curink)' : '') + '">' + esc(l) + '</span>').join('\n') + '</pre>';
        let m; if (q.end) { m = say('จบลูป', kind === 'search' ? 'ออกจากลูป → คืน <b>' + q.res + '</b> ' + (q.res === 0 ? '(i = n+1 และ invariant ⇒ ทุกตำแหน่งไม่ใช่ x ⇒ ไม่พบ)' : '(พบที่ ' + q.res + ' และก่อนหน้านั้นไม่ใช่ x ⇒ ตำแหน่งแรก)') : kind === 'sum' ? 'i = n+1 และ s = A[1..n] ⇒ คืน <b>' + q.res + '</b>' : 'คืน best = <b>' + q.res + '</b> ' + (q.res === q.mx ? '<span class="ok">= ค่ามากสุดจริง</span>' : '<span class="bad">แต่ค่ามากสุดจริงคือ ' + q.mx + ' ⇒ ผิด! invariant ไม่เคยจริงตั้งแต่ต้น (best := 0 เป็นสมมติฐานเริ่มต้นที่ผิด)</span>')); }
        else m = say('ก่อนรอบ i = ' + q.i, '<b>Invariant:</b> ' + a.inv(q.i) + '<br>ค่าจริง: ' + (kind === 'search' ? 'ตำแหน่งก่อน i = ' + (q.i - 1) + ' ตัว' : kind === 'sum' ? 's = ' + q.s + ', ผลรวมจริง A[1..' + (q.i - 1) + '] = ' + A.slice(0, q.i - 1).reduce((p, r2) => p + r2, 0) : 'best = ' + q.best + ', max A[1..' + (q.i - 1) + '] = ' + q.mx) + ' ⇒ ' + (q.ok ? '<b class="ok">จริง ✓</b>' : '<b class="bad">ไม่จริง ✗</b>') + '<br><span class="note">' + (q.i === 1 || (kind === 'max' && q.i === 2) ? 'ขั้นเริ่ม (Initialization): ต้องจริงก่อนรอบแรก' : 'ขั้นต่อเนื่อง (Maintenance): จริงก่อนรอบนี้ → ทำรอบ → ยังจริงก่อนรอบถัดไป') + '. ตัวนับที่ลด: n − i + 1 = ' + (n - q.i + 1) + '</span>');
        return m + arr + code; }); c.go(0); }
    $(el, '[data-k=pre]').addEventListener('click', e => { const b = e.target.closest('[data-p]'); if (b) load(b.dataset.p); }); form.onsubmit = e => { e.preventDefault(); run(); }; load('search');
  };

  /* ================== Vertex cover verifier / 2-approx ================== */
  FINAL.mount.vc = function (el) {
    const V = ['A', 'B', 'C', 'D', 'E', 'F'], ED = [['A', 'B'], ['A', 'C'], ['B', 'C'], ['C', 'D'], ['D', 'E'], ['E', 'F']], pos = { A: [60, 40], B: [60, 140], C: [140, 90], D: [230, 90], E: [320, 90], F: [400, 90] };
    let sel = new Set(['B', 'C', 'E']), k = 3, ap = null;
    el.innerHTML = '<div class="bar"><span>คลิกจุดเพื่อเลือก/เลิกเลือก (ชุด S) • k =</span><input type="number" min="1" max="6" value="3" data-k="k"><button class="btn" data-a="ap">สาธิต 2-approx ทีละเส้น</button><button class="btn" data-a="clr">ล้าง</button></div><div data-k="stage"></div>';
    const stage = $(el, '[data-k=stage]');
    function draw() { const chosen = ap ? new Set(ap.S) : sel; let s = '<svg viewBox="0 0 460 190" width="460" style="max-width:100%;height:auto" role="img" aria-label="กราฟตัวอย่างจุดคลุม">';
      ED.forEach(e => { const a = pos[e[0]], b = pos[e[1]], cov = chosen.has(e[0]) || chosen.has(e[1]), hl = ap && ap.edge && ap.edge[0] === e[0] && ap.edge[1] === e[1]; s += '<line x1="' + a[0] + '" y1="' + a[1] + '" x2="' + b[0] + '" y2="' + b[1] + '" stroke="' + (hl ? 'var(--warn)' : cov ? 'var(--ok)' : 'var(--warn)') + '" stroke-width="' + (hl ? 5 : 3) + '" ' + (cov || hl ? '' : 'stroke-dasharray="6 4"') + '/>'; });
      V.forEach(v => { const p = pos[v], on = chosen.has(v); s += '<g data-v="' + v + '" style="cursor:pointer"><circle cx="' + p[0] + '" cy="' + p[1] + '" r="20" fill="' + (on ? 'var(--cur)' : 'var(--paper)') + '" stroke="var(--ink)" stroke-width="2"/><text x="' + p[0] + '" y="' + (p[1] + 5) + '" text-anchor="middle" font-weight="700" fill="' + (on ? 'var(--curink)' : 'var(--ink)') + '">' + v + '</text></g>'; });
      s += '</svg>'; const unc = ED.filter(e => !chosen.has(e[0]) && !chosen.has(e[1])), ok = !ap && chosen.size <= k && !unc.length;
      let t = '<table class="tbl2"><tr><th>เส้น</th><th>ปลายที่อยู่ใน S</th><th>ผล</th></tr>' + ED.map(e => { const ends = e.filter(x => chosen.has(x)); return '<tr><td>' + e.join('') + '</td><td>' + (ends.join(', ') || '—') + '</td><td>' + (ends.length ? '<span class="ok">ผ่าน</span>' : '<span class="bad">ไม่ผ่าน</span>') + '</td></tr>'; }).join('') + '</table>';
      const head = ap ? say('2-approx', ap.msg) : say('ตัวตรวจ (verifier)', '|S| = ' + chosen.size + (chosen.size <= k ? ' ≤ ' : ' &gt; ') + 'k = ' + k + ' • เส้นที่ไม่ถูกคลุม: ' + (unc.length ? unc.map(e => e.join('')).join(', ') : 'ไม่มี') + ' ⇒ ' + (ok ? '<b class="ok">รับหลักฐาน (มีคำตอบ ≤ k)</b>' : '<b class="bad">ปฏิเสธชุดนี้</b> <span class="note">(ปฏิเสธแผนเดียว ≠ โจทย์ไม่มีคำตอบ)</span>') + '<br><span class="note">เส้น AB, CD, EF ไม่มีปลายร่วมกัน ⇒ ต้องใช้ ≥ 3 จุด จึง 3 คือต่ำสุด</span>');
      stage.innerHTML = head + '<div class="two"><div>' + s + '</div><div>' + t + '</div></div>'; }
    stage.addEventListener('click', e => { const g = e.target.closest('[data-v]'); if (g && !ap) { const v = g.dataset.v; sel.has(v) ? sel.delete(v) : sel.add(v); draw(); } });
    el.querySelector('[data-k=k]').onchange = e => { k = +e.target.value; draw(); };
    el.querySelector('[data-a=clr]').onclick = () => { sel = new Set(); ap = null; draw(); };
    el.querySelector('[data-a=ap]').onclick = () => { if (!ap) ap = { S: [], rem: ED.slice(), q: 0, msg: 'กดอีกครั้งเพื่อเลือกเส้นที่ยังไม่ถูกคลุม แล้วใส่ปลายทั้งสอง' }; else { const e = ap.rem[0]; if (!e) { ap = null; draw(); return; } ap.q++; ap.S = ap.S.concat(e.filter(x => ap.S.indexOf(x) < 0)); ap.edge = e; ap.rem = ap.rem.filter(x => !ap.S.includes(x[0]) && !ap.S.includes(x[1])); ap.msg = 'เลือกเส้น <b>' + e.join('') + '</b> → ใส่ปลายทั้งสอง S = {' + ap.S.join(', ') + '} (เลือกแล้ว q = ' + ap.q + ' เส้น ไม่มีปลายร่วม) • เส้นที่เหลือ: ' + (ap.rem.map(x => x.join('')).join(', ') || 'ไม่มี → จบ: |S| = 2q = ' + ap.S.length + ' ≤ 2·C* (C* = 3 → ≤ 6)'); if (!ap.rem.length) ap.done = 1; } draw(); };
    draw();
  };

  FINAL.mountAll = function (root) { (root || document).querySelectorAll('[data-viz]').forEach(d => { if (d.dataset.done) return; d.dataset.done = 1; const f = FINAL.mount[d.dataset.viz]; if (f) f(d, d.dataset.arg); }); };
})();
