/* DTI232 final — pure engines (no DOM). Works in browser (window.FE) and node (module.exports). */
(function (root) {
  const INF = Infinity, E = {};

  /* ---------- 0/1 knapsack: F[i][w], i=0..n (first i items), w=0..W ---------- */
  E.knap = function (items, W) {
    const n = items.length, F = [], T = [], cells = [];
    for (let i = 0; i <= n; i++) { F.push(Array(W + 1).fill(0)); T.push(Array(W + 1).fill(false)); }
    for (let i = 1; i <= n; i++) {
      const it = items[i - 1];
      for (let w = 0; w <= W; w++) {
        const skip = F[i - 1][w], can = it.w <= w, take = can ? it.v + F[i - 1][w - it.w] : null;
        F[i][w] = can ? Math.max(skip, take) : skip; T[i][w] = can && take > skip;
        cells.push({ r: i, c: w, v: F[i][w], skip, take, can, took: T[i][w],
          deps: [[i - 1, w]].concat(can ? [[i - 1, w - it.w]] : []) });
      }
    }
    const pick = [], path = [[n, W]]; let w = W;
    for (let i = n; i >= 1; i--) { if (T[i][w]) { pick.push(items[i - 1].n); w -= items[i - 1].w; } path.push([i - 1, w]); }
    return { F, T, cells, pick: pick.reverse(), best: F[n][W], path };
  };

  /* ---------- coin change (min coins or min cost); coins [{d,p}] exact sum ---------- */
  E.coin = function (coins, Tt) {
    const F = Array(Tt + 1).fill(INF), ch = Array(Tt + 1).fill(null), cells = [];
    F[0] = 0;
    for (let x = 1; x <= Tt; x++) {
      const opts = [];
      coins.forEach(c => { if (c.d <= x) opts.push({ d: c.d, p: c.p == null ? 1 : c.p, from: x - c.d, val: F[x - c.d] + (c.p == null ? 1 : c.p) }); });
      let best = INF, bc = null;
      opts.forEach(o => { if (o.val < best) { best = o.val; bc = o.d; } });
      F[x] = best; ch[x] = bc;
      cells.push({ r: 0, c: x, v: best, opts, deps: opts.map(o => [0, o.from]), choice: bc });
    }
    const used = []; let x = Tt;
    if (F[Tt] < INF) while (x > 0) { used.push(ch[x]); x -= ch[x]; }
    return { F, ch, cells, used, best: F[Tt] };
  };

  /* ---------- LCS: F[i][j] = LCS length of first i of A, first j of B ---------- */
  E.lcs = function (A, B) {
    const m = A.length, n = B.length, F = [], cells = [], arrow = [];
    for (let i = 0; i <= m; i++) { F.push(Array(n + 1).fill(0)); arrow.push(Array(n + 1).fill('')); }
    for (let i = 1; i <= m; i++) for (let j = 1; j <= n; j++) {
      const match = A[i - 1] === B[j - 1];
      if (match) { F[i][j] = F[i - 1][j - 1] + 1; arrow[i][j] = 'D'; }
      else if (F[i - 1][j] >= F[i][j - 1]) { F[i][j] = F[i - 1][j]; arrow[i][j] = 'U'; }
      else { F[i][j] = F[i][j - 1]; arrow[i][j] = 'L'; }
      cells.push({ r: i, c: j, v: F[i][j], match, a: A[i - 1], b: B[j - 1],
        deps: match ? [[i - 1, j - 1]] : [[i - 1, j], [i, j - 1]] });
    }
    let i = m, j = n, s = '', path = [[i, j]];
    while (i > 0 && j > 0) {
      if (arrow[i][j] === 'D') { s = A[i - 1] + s; i--; j--; } else if (arrow[i][j] === 'U') i--; else j--;
      path.push([i, j]);
    }
    return { F, cells, arrow, lcs: s, len: F[m][n], path };
  };

  /* ---------- edit distance (insert / delete / replace = 1 each) ---------- */
  E.edit = function (A, B) {
    const m = A.length, n = B.length, F = [], cells = [], from = [];
    for (let i = 0; i <= m; i++) { F.push(Array(n + 1).fill(0)); from.push(Array(n + 1).fill('')); }
    for (let i = 1; i <= m; i++) { F[i][0] = i; from[i][0] = 'U'; }
    for (let j = 1; j <= n; j++) { F[0][j] = j; from[0][j] = 'L'; }
    for (let i = 1; i <= m; i++) for (let j = 1; j <= n; j++) {
      const same = A[i - 1] === B[j - 1];
      const del = F[i - 1][j] + 1, ins = F[i][j - 1] + 1, rep = F[i - 1][j - 1] + (same ? 0 : 1);
      const v = Math.min(del, ins, rep); F[i][j] = v;
      from[i][j] = rep === v ? 'D' : (del === v ? 'U' : 'L');
      cells.push({ r: i, c: j, v, same, a: A[i - 1], b: B[j - 1], del, ins, rep, deps: [[i - 1, j], [i, j - 1], [i - 1, j - 1]] });
    }
    let i = m, j = n; const ops = [], path = [[i, j]];
    while (i > 0 || j > 0) {
      const f = from[i][j];
      if (f === 'D') { ops.push(A[i - 1] === B[j - 1] ? `คงตัว ${A[i - 1]}` : `แทน ${A[i - 1]} ด้วย ${B[j - 1]}`); i--; j--; }
      else if (f === 'U') { ops.push(`ลบ ${A[i - 1]}`); i--; } else { ops.push(`เพิ่ม ${B[j - 1]}`); j--; }
      path.push([i, j]);
    }
    return { F, cells, from, ops: ops.reverse(), dist: F[m][n], path };
  };

  /* ---------- grid min-cost path (right/down only) ---------- */
  E.grid = function (G) {
    const R = G.length, C = G[0].length, F = [], cells = [];
    for (let r = 0; r < R; r++) F.push(Array(C).fill(0));
    for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) {
      let up = r > 0 ? F[r - 1][c] : null, left = c > 0 ? F[r][c - 1] : null, v, deps = [];
      if (r === 0 && c === 0) v = G[0][0];
      else { const m = Math.min(up == null ? INF : up, left == null ? INF : left); v = G[r][c] + m;
        if (up != null) deps.push([r - 1, c]); if (left != null) deps.push([r, c - 1]); }
      F[r][c] = v; cells.push({ r, c, v, g: G[r][c], up, left, deps });
    }
    const path = [[R - 1, C - 1]]; let r = R - 1, c = C - 1;
    while (r > 0 || c > 0) {
      if (r === 0) c--; else if (c === 0) r--; else if (F[r - 1][c] <= F[r][c - 1]) r--; else c--;
      path.push([r, c]);
    }
    return { F, cells, path: path.reverse(), best: F[R - 1][C - 1] };
  };

  /* ---------- weighted interval scheduling ---------- */
  E.wis = function (jobsIn) {
    const jobs = jobsIn.slice().sort((a, b) => a.f - b.f || a.s - b.s), n = jobs.length, p = [], F = [0], cells = [], take = [false];
    for (let j = 0; j < n; j++) { let q = 0; for (let i = 0; i < j; i++) if (jobs[i].f <= jobs[j].s) q = i + 1; p.push(q); }
    for (let j = 1; j <= n; j++) {
      const skip = F[j - 1], withJ = jobs[j - 1].v + F[p[j - 1]];
      F[j] = Math.max(skip, withJ); take[j] = withJ > skip;
      cells.push({ j, v: F[j], skip, withJ, p: p[j - 1], took: take[j], job: jobs[j - 1] });
    }
    const pick = []; let j = n;
    while (j > 0) { if (take[j]) { pick.push(jobs[j - 1].n); j = p[j - 1]; } else j--; }
    return { jobs, p, F, cells, pick: pick.reverse(), best: F[n] };
  };

  /* ---------- Bellman-Ford as DP: F[k][v] = best cost using at most k edges ---------- */
  E.bf = function (V, edges, s) {
    const idx = {}; V.forEach((x, i) => idx[x] = i);
    const n = V.length, F = [], pred = [], cells = [];
    F.push(V.map((x, i) => i === idx[s] ? 0 : INF)); pred.push(V.map(() => null));
    for (let k = 1; k <= n; k++) {
      const row = F[k - 1].slice(), pr = pred[k - 1].slice();
      for (let v = 0; v < n; v++) {
        const opts = [];
        edges.forEach(e => { if (idx[e.v] === v && F[k - 1][idx[e.u]] < INF) opts.push({ u: e.u, w: e.w, val: F[k - 1][idx[e.u]] + e.w }); });
        opts.forEach(o => { if (o.val < row[v]) { row[v] = o.val; pr[v] = o.u; } });
        cells.push({ k, v, node: V[v], val: row[v], keep: F[k - 1][v], opts, changed: row[v] < F[k - 1][v] });
      }
      F.push(row); pred.push(pr);
    }
    const negCycle = F[n].some((x, i) => x < F[n - 1][i]);
    const pathTo = t => { const out = [t]; let c = t, g = 0; while (c !== s && g++ < n + 1) { c = pred[n - 1][idx[c]]; if (c == null) return null; out.push(c); } return out.reverse(); };
    return { F, pred, cells, negCycle, pathTo };
  };

  /* ---------- Dijkstra (matrix version exactly as in the course cheat-sheet) ---------- */
  E.dijkstra = function (V, edges, s) {
    const n = V.length, idx = {}; V.forEach((x, i) => idx[x] = i);
    const W = V.map(() => V.map(() => INF)); edges.forEach(e => { W[idx[e.u]][idx[e.v]] = e.w; });
    const d = Array(n).fill(INF), par = Array(n).fill(null), done = Array(n).fill(0), steps = [];
    d[idx[s]] = 0; let count = 1;
    steps.push({ kind: 'init', d: d.slice(), par: par.slice(), done: done.slice(), lines: [1, 2, 3] });
    while (count <= n) {
      let best = INF, u = null;
      for (let i = 0; i < n; i++) if (!done[i] && d[i] < best) { best = d[i]; u = i; }
      if (u === null) { steps.push({ kind: 'stop', d: d.slice(), par: par.slice(), done: done.slice(), lines: [9] }); break; }
      done[u] = 1; const rel = [];
      for (let v = 0; v < n; v++) if (W[u][v] < INF && !done[v]) {
        const nw = d[u] + W[u][v], upd = nw < d[v];
        rel.push({ v, w: W[u][v], nw, old: d[v], upd });
        if (upd) { d[v] = nw; par[v] = u; }
      }
      count++;
      steps.push({ kind: 'pick', u, best, rel, d: d.slice(), par: par.slice(), done: done.slice(), lines: [5, 6, 7, 8, 10, 11, 12, 13, 14, 15, 16] });
    }
    const pathTo = t => { const o = []; let c = idx[t]; if (d[c] === INF) return null; while (c != null) { o.push(V[c]); c = par[c]; } return o.reverse(); };
    return { V, W, steps, d, par, pathTo, idx };
  };

  /* ---------- A* (matrix + linear argmin, as in the teacher's sheet) ---------- */
  E.astar = function (V, edges, h, s, t) {
    const n = V.length, idx = {}; V.forEach((x, i) => idx[x] = i);
    const W = V.map(() => V.map(() => INF)); edges.forEach(e => { W[idx[e.u]][idx[e.v]] = e.w; });
    const g = Array(n).fill(INF), f = Array(n).fill(INF), par = Array(n).fill(null), done = Array(n).fill(0), steps = [];
    g[idx[s]] = 0; f[idx[s]] = h[s]; const si = idx[s], ti = idx[t];
    steps.push({ kind: 'init', g: g.slice(), f: f.slice(), par: par.slice(), done: done.slice() });
    while (true) {
      let best = INF, u = null;
      for (let i = 0; i < n; i++) if (!done[i] && f[i] < best) { best = f[i]; u = i; }
      const ties = []; for (let i = 0; i < n; i++) if (!done[i] && f[i] === best) ties.push(V[i]);
      if (u === null) { steps.push({ kind: 'nopath' }); return { V, steps, found: false }; }
      if (u === ti) { steps.push({ kind: 'goal', u, f: f.slice(), g: g.slice(), par: par.slice(), done: done.slice() });
        const path = []; let c = ti; while (c != null) { path.push(V[c]); c = par[c]; }
        return { V, steps, found: true, cost: g[ti], path: path.reverse(), idx }; }
      done[u] = 1; const rel = [];
      for (let v = 0; v < n; v++) if (W[u][v] < INF && !done[v]) {
        const nw = g[u] + W[u][v], upd = nw < g[v];
        rel.push({ v, nw, old: g[v], upd, hv: h[V[v]] });
        if (upd) { g[v] = nw; f[v] = nw + h[V[v]]; par[v] = u; }
      }
      steps.push({ kind: 'pick', u, best, ties, rel, g: g.slice(), f: f.slice(), par: par.slice(), done: done.slice() });
    }
  };

  /* ---------- Huffman (class rule: a single letter goes LEFT = 0, a merged group goes RIGHT = 1;
     two letters or two groups: the one picked first (smaller freq, tie -> earlier) goes left) ---------- */
  E.huffman = function (syms) {
    let nodes = syms.map((x, i) => ({ s: x.s, f: x.f, ord: i, leaf: true }));
    let ord = syms.length; const steps = [];
    while (nodes.length > 1) {
      nodes.sort((a, b) => a.f - b.f || a.ord - b.ord);
      const a = nodes.shift(), b = nodes.shift();
      // a = picked first. letter left / group right; same kind -> a (picked first) left
      let L = a, R = b; if (!a.leaf && b.leaf) { L = b; R = a; }
      const m = { s: (L.s + R.s), f: a.f + b.f, l: L, r: R, ord: ord++, name: 'N' + (ord - syms.length) };
      steps.push({ a, b, m, left: L, right: R, rest: nodes.map(x => x.s + ':' + x.f) });
      nodes.push(m);
    }
    const root = nodes[0], codes = {};
    (function walk(nd, c) { if (nd.leaf) codes[nd.s] = c || '0'; else { walk(nd.l, c + '0'); walk(nd.r, c + '1'); } })(root, '');
    let bits = 0, total = 0; syms.forEach(x => { bits += x.f * codes[x.s].length; total += x.f; });
    const fixedLen = Math.ceil(Math.log2(Math.max(2, syms.length))), fixed = total * fixedLen;
    return { root, codes, steps, bits, total, fixedLen, fixed };
  };
  E.huffDecode = function (codes, bits) {
    const inv = {}; Object.keys(codes).forEach(k => inv[codes[k]] = k);
    let cur = '', out = [], parts = [];
    for (const b of bits) { cur += b; if (inv[cur]) { out.push(inv[cur]); parts.push(cur); cur = ''; } }
    return { text: out.join(''), parts, rest: cur };
  };

  /* ---------- greedy interval scheduling with the Lab-3 table ---------- */
  E.interval = function (jobsIn, rule) {
    const jobs = jobsIn.map((j, i) => Object.assign({ i }, j));
    if (rule === 'finish') jobs.sort((a, b) => a.f - b.f || a.i - b.i);
    else if (rule === 'short') jobs.sort((a, b) => (a.f - a.s) - (b.f - b.s) || a.i - b.i);
    else if (rule === 'start') jobs.sort((a, b) => a.s - b.s || a.i - b.i);
    let last = -INF; const rows = [], chosen = [];
    if (rule === 'finish' || rule === 'start') {
      jobs.forEach(j => { const ok = j.s >= last; rows.push({ n: j.n, s: j.s, f: j.f, before: last, ok, after: ok ? j.f : last });
        if (ok) { chosen.push(j.n); last = j.f; } });
    } else { // shortest-first: accept if no overlap with anything chosen
      const cj = [];
      jobs.forEach(j => { const clash = cj.find(c => j.s < c.f && c.s < j.f);
        rows.push({ n: j.n, s: j.s, f: j.f, ok: !clash, clash: clash ? clash.n : null });
        if (!clash) { cj.push(j); chosen.push(j.n); } });
    }
    return { rows, chosen, order: jobs.map(j => j.n) };
  };
  E.intervalBest = function (jobs) { // brute force max count
    const n = jobs.length; let best = 0, bs = [];
    for (let m = 0; m < (1 << n); m++) {
      const sel = []; for (let i = 0; i < n; i++) if (m >> i & 1) sel.push(jobs[i]);
      sel.sort((a, b) => a.s - b.s); let ok = true;
      for (let i = 1; i < sel.length; i++) if (sel[i].s < sel[i - 1].f) { ok = false; break; }
      if (ok && sel.length > best) { best = sel.length; bs = sel.map(x => x.n); }
    }
    return { best, set: bs };
  };

  root.FE = E; if (typeof module !== 'undefined') module.exports = E;
})(typeof window !== 'undefined' ? window : globalThis);
