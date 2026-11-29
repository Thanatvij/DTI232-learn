/* DTI232 final — lesson helpers (บทเรียนเต็ม). Load after final-engines.js and final-data-*.js, before final-learn-N.js */
(function () {
  const E = window.FE, F = window.FINAL; F.lessons = F.lessons || {};
  const L = (F.L = {}), INF = Infinity;
  const range = (a, b) => { const r = []; for (let i = a; i <= b; i++) r.push(i); return r; };
  const fmt = x => x === INF ? '∞' : (x == null ? '·' : x);
  /* ---- callout boxes ---- */
  L.ana = t => '<div class="ana"><b>เปรียบให้เห็นภาพ</b>' + t + '</div>';
  L.mist = a => '<div class="mist"><b>ข้อผิดที่เจอบ่อย</b><ul>' + a.map(x => '<li>' + x + '</li>').join('') + '</ul></div>';
  L.key = t => '<div class="keybox"><b>จำให้ได้</b>' + t + '</div>';
  L.exam = t => '<div class="exam"><b>ข้อสอบจะถามแบบนี้</b>' + t + '</div>';
  L.note = t => '<p class="note">' + t + '</p>';
  L.write = t => '<div class="write">จดลงหนังสือ: ' + t + '</div>';
  L.tryit = (q, a) => '<details class="try"><summary>ลองคิดเองก่อน แล้วกดดูเฉลย — ' + q + '</summary><div class="ans">' + a + '</div></details>';
  L.viz = (name, arg, cap) => '<div class="vizwrap noprint"><h4>ลองกดเอง' + (cap ? ': ' + cap : '') + '</h4><div data-viz="' + name + '" data-arg="' + (arg || '') + '"></div></div>';
  L.tbl = k => '<div class="dpt" data-k="' + k + '"></div>';
  L.ul = a => '<ul>' + a.map(x => '<li>' + x + '</li>').join('') + '</ul>';
  L.ol = a => '<ol class="steps">' + a.map(x => '<li>' + x + '</li>').join('') + '</ol>';
  L.code = t => '<pre class="code">' + t.replace(/&/g, '&amp;').replace(/</g, '&lt;') + '</pre>';
  L.table = (head, rows, cls) => '<div class="scroll"><table class="' + (cls || 'tbl2') + '"><tr>' + head.map(h => '<th>' + h + '</th>').join('') + '</tr>' + rows.map(r => '<tr>' + r.map(c => '<td>' + c + '</td>').join('') + '</tr>').join('') + '</table></div>';
  /* ---- generic DP matrix.  M[r][c] (null = not filled yet), o.cur=[r,c], o.read=[[r,c]..], o.path=[[r,c]..] ---- */
  L.mat = function (rows, cols, M, o) {
    o = o || {}; const key = a => a.join(','); const rd = new Set((o.read || []).map(key)), pa = new Set((o.path || []).map(key)), cu = o.cur ? key(o.cur) : null;
    let h = '<div class="scroll"><table class="t"><tr><th class="rl">' + (o.corner || '') + '</th>' + cols.map(c => '<th>' + c + '</th>').join('') + '</tr>';
    M.forEach((row, i) => { h += '<tr><th class="rl">' + rows[i] + '</th>'; row.forEach((v, j) => { const k = i + ',' + j; let c = v == null ? 'c-fut' : 'c-fill';
      if (pa.has(k)) c = 'c-path'; if (rd.has(k)) c = 'c-read'; if (k === cu) c = 'c-cur'; h += '<td class="' + c + '">' + (v == null ? '·' : fmt(v)) + '</td>'; }); h += '</tr>'; });
    return h + '</table></div>' + (o.cap ? '<p class="note">' + o.cap + '</p>' : '');
  };
  /* ---- knapsack table with only rows 0..upto filled ---- */
  L.knapT = function (items, W, o) {
    o = o || {}; const r = E.knap(items, W), up = o.upto == null ? items.length : o.upto;
    const rows = ['0 (ยังไม่มีของ)'].concat(items.map(x => x.n + ' (หนัก ' + x.w + ', ค่า ' + x.v + ')'));
    const M = r.F.map((row, i) => row.map((v, w) => (i <= up || w === 0) ? v : null));
    return L.mat(rows, range(0, W), M, { corner: 'i \\ w', cur: o.cur, read: o.read, path: o.path === true ? r.path : o.path, cap: o.cap });
  };
  L.knap = E.knap;
  /* ---- coin table, filled for x = 0..upto ---- */
  L.coinT = function (coins, T, o) {
    o = o || {}; const r = E.coin(coins, T), up = o.upto == null ? T : o.upto, cost = coins[0].p != null;
    const M = [r.F.map((v, x) => x <= up ? v : null), r.ch.map((v, x) => x <= up ? (v == null ? '—' : v) : null)];
    return L.mat(['F[x] = ' + (cost ? 'ต้นทุนต่ำสุด' : 'เหรียญน้อยสุด'), 'choice[x] (เหรียญสุดท้าย)'], range(0, T), M, { corner: 'x', cur: o.cur, read: o.read, cap: o.cap });
  };
  L.fe = E;
})();
