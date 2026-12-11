/* نَسَق — محرك توليد الجداول المدرسية
   نموذج قيود + بناء بالإزاحة (iterative forward search) + تحسين بالتلدين المحاكى.
   يعمل في الصفحة (window.TT) وفي Web Worker. */
(function (G) {
  'use strict';
  var DEFW = { tgap: 3, consec: 4, off: 6, cgap: 12, rep: 6, early: 2, minDay: 25, spread: 4, vary: 2, adj: 5, last: 30, lastFair: 3, tapart: 5, lastGap: 40 };
  var DEFR = { noRepeat: true, repeatMode: 'any', minDay: 0, spread: false, vary: false, lastN: 1, lastFair: false, tmode: 'adj', lastGap: 0 };

  function rng(seed) {
    var a = seed >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function now() { return (typeof performance !== 'undefined' ? performance : Date).now(); }

  /* ---------- النموذج ---------- */
  function build(inp) {
    var dp = inp.dayPeriods, D = dp.length, P = inp.P, N = D * P;
    var W = Object.assign({}, DEFW, inp.weights || {});
    var RU = Object.assign({}, DEFR, inp.rules || {});
    var resIdx = new Map(), res = [];
    function addRes(kind, o) {
      var k = kind + ':' + o.id;
      if (resIdx.has(k)) return;
      var av = new Uint8Array(N);
      for (var d = 0; d < D; d++) for (var p = 0; p < P; p++) av[d * P + p] = p < dp[d] ? 1 : 0;
      (o.un || []).forEach(function (s) { if (s >= 0 && s < N) av[s] = 0; });
      resIdx.set(k, res.length);
      res.push({
        kind: kind, id: o.id, avail: av, occ: new Int32Array(N),
        maxDay: o.maxDay > 0 ? o.maxDay : P,
        offDay: o.offDay == null || o.offDay === '' ? -1 : +o.offDay,
        maxConsec: o.maxConsec > 0 ? o.maxConsec : P,
        maxLast: o.maxLast == null || o.maxLast === '' || +o.maxLast < 0 ? -1 : +o.maxLast,
        tmode: o.tmode || '',
        lastGapT: o.lastGap == null || o.lastGap === '' ? -1 : +o.lastGap
      });
    }
    (inp.teachers || []).forEach(function (t) { addRes('t', t); });
    (inp.classes || []).forEach(function (c) { addRes('c', c); });
    (inp.rooms || []).forEach(function (r) { addRes('r', r); });
    var subj = new Map((inp.subjects || []).map(function (s) { return [s.id, s]; }));
    var forb = new Map();
    (inp.subjects || []).forEach(function (s) {
      if (!s.un || !s.un.length) return;
      var f = new Uint8Array(N); s.un.forEach(function (x) { if (x >= 0 && x < N) f[x] = 1; }); forb.set(s.id, f);
    });
    var cards = [], lessons = [], byKey = new Map();
    (inp.lessons || []).forEach(function (L) {
      var rs = [];
      (L.teachers || []).forEach(function (t) { var i = resIdx.get('t:' + t); if (i != null && rs.indexOf(i) < 0) rs.push(i); });
      (L.classes || []).forEach(function (c) { var i = resIdx.get('c:' + c); if (i != null && rs.indexOf(i) < 0) rs.push(i); });
      if (L.room) { var ri = resIdx.get('r:' + L.room); if (ri != null) rs.push(ri); }
      var n = L.per | 0;
      if (!rs.length || n <= 0) return;
      var li = lessons.length, lc = [], k = 0, s = subj.get(L.subject) || {};
      function mk(len) {
        var c = { key: L.id + '#' + (k++), li: li, len: len, rs: rs, early: !!s.early, lesson: L.id, forb: forb.get(L.subject) || null };
        byKey.set(c.key, cards.length); lc.push(cards.length); cards.push(c);
      }
      if (L.double) while (n >= 2) { mk(2); n -= 2; }
      while (n > 0) { mk(1); n--; }
      // cap = أقصى عدد من حصص المادة للفصل في اليوم الواحد
      var cap = RU.noRepeat ? Math.ceil(lc.length / D) : 99; // بدون القاعدة: التكرار مسموح مع تفضيل تجنّبه
      lessons.push({ id: L.id, cards: lc, cap: cap, spread: !!RU.spread && lc.length >= 2 && lc.length <= Math.ceil(D / 2) });
    });
    var M = {
      D: D, P: P, N: N, dp: dp, W: W, res: res, resIdx: resIdx, cards: cards, lessons: lessons, byKey: byKey,
      pos: new Int32Array(cards.length).fill(-1), locked: new Uint8Array(cards.length),
      ldc: new Int16Array(lessons.length * D), RU: RU
    };
    // خانات «الحصص الأخيرة»: آخر lastN حصص من كل يوم
    M.isLast = new Uint8Array(N); M.lastCells = [];
    var ln = Math.max(1, +RU.lastN || 1);
    for (var dd = 0; dd < D; dd++) for (var pp = Math.max(0, dp[dd] - ln); pp < dp[dd]; pp++) { M.isLast[dd * P + pp] = 1; M.lastCells.push(dd * P + pp); }
    // الحد الأدنى اليومي للمعلم: يُطبّق على أيام توفره إن كان نصابه يكفي
    var tload = new Int32Array(res.length);
    cards.forEach(function (c) { c.rs.forEach(function (r) { tload[r] += c.len; }); });
    res.forEach(function (R, r) {
      if (R.kind === 't') R.lg = R.lastGapT >= 0 ? R.lastGapT : (+RU.lastGap || 0);
      if (R.kind === 't') R.tm = R.tmode === 'adj' || R.tmode === 'apart' || R.tmode === 'any' ? R.tmode : (RU.tmode || 'adj');
      R.avDay = new Uint8Array(D); var ad = 0;
      for (var d = 0; d < D; d++) { for (var p = 0; p < dp[d]; p++) if (R.avail[d * P + p]) { R.avDay[d] = 1; break; } ad += R.avDay[d]; }
      R.minApplies = R.kind === 't' && RU.minDay > 0 && tload[r] >= RU.minDay * ad;
    });
    M.starts = cards.map(function (c, ci) {
      var a = [];
      for (var s = 0; s < N; s++) if (staticOk(M, ci, s)) a.push(s);
      return a;
    });
    return M;
  }

  function staticOk(M, ci, s) {
    var c = M.cards[ci], P = M.P, d = (s / P) | 0, p = s % P;
    if (p + c.len > M.dp[d]) return false;
    for (var j = 0; j < c.rs.length; j++) {
      var av = M.res[c.rs[j]].avail;
      for (var i = 0; i < c.len; i++) if (!av[s + i]) return false;
    }
    if (c.forb) for (var q = 0; q < c.len; q++) if (c.forb[s + q]) return false;
    return true;
  }

  function dayCount(M, r, d, excl) {
    var o = M.res[r].occ, b = d * M.P, n = 0;
    for (var p = 0; p < M.P; p++) { var v = o[b + p]; if (v && v - 1 !== excl) n++; }
    return n;
  }

  /* هل يمكن وضع البطاقة ci عند s ؟ (يتجاهل البطاقة نفسها) — يعيد كائن السبب عند الرفض */
  function check(M, ci, s) {
    var c = M.cards[ci], P = M.P, d = (s / P) | 0, p = s % P;
    if (s < 0 || s >= M.N || p + c.len > M.dp[d]) return { ok: false, why: 'out' };
    var j, i, r, R;
    for (j = 0; j < c.rs.length; j++) {
      R = M.res[c.rs[j]];
      for (i = 0; i < c.len; i++) if (!R.avail[s + i]) return { ok: false, why: 'unavail', r: c.rs[j] };
    }
    if (c.forb) for (i = 0; i < c.len; i++) if (c.forb[s + i]) return { ok: false, why: 'subj' };
    for (j = 0; j < c.rs.length; j++) {
      R = M.res[c.rs[j]];
      for (i = 0; i < c.len; i++) { var v = R.occ[s + i]; if (v && v - 1 !== ci) return { ok: false, why: 'busy', r: c.rs[j], other: v - 1 }; }
    }
    for (j = 0; j < c.rs.length; j++) {
      r = c.rs[j]; R = M.res[r];
      if (R.kind === 't' && dayCount(M, r, d, ci) + c.len > R.maxDay) return { ok: false, why: 'maxday', r: r };
    }
    var L = M.lessons[c.li];
    if (L.cap < 99) {
      var n = M.ldc[c.li * M.D + d];
      if (M.pos[ci] >= 0 && ((M.pos[ci] / P) | 0) === d) n--;
      if (n + 1 > L.cap) return { ok: false, why: 'repeat', cap: L.cap };
    }
    return { ok: true };
  }
  function can(M, ci, s) { return check(M, ci, s).ok; }

  function place(M, ci, s) {
    var c = M.cards[ci];
    for (var j = 0; j < c.rs.length; j++) { var o = M.res[c.rs[j]].occ; for (var i = 0; i < c.len; i++) o[s + i] = ci + 1; }
    M.pos[ci] = s; M.ldc[c.li * M.D + ((s / M.P) | 0)]++;
  }
  function unplace(M, ci) {
    var s = M.pos[ci]; if (s < 0) return;
    var c = M.cards[ci];
    for (var j = 0; j < c.rs.length; j++) { var o = M.res[c.rs[j]].occ; for (var i = 0; i < c.len; i++) if (o[s + i] === ci + 1) o[s + i] = 0; }
    M.pos[ci] = -1; M.ldc[c.li * M.D + ((s / M.P) | 0)]--;
  }
  function clear(M) {
    M.res.forEach(function (R) { R.occ.fill(0); });
    M.pos.fill(-1); M.ldc.fill(0);
  }

  /* ---------- التكلفة (القيود المرنة) ---------- */
  function resDayCost(M, r, d) {
    var R = M.res[r];
    if (R.kind === 'r') return 0;
    var o = R.occ, b = d * M.P, n = M.dp[d], first = -1, last = -1, cnt = 0, run = 0, cost = 0, W = M.W;
    for (var p = 0; p < n; p++) {
      if (o[b + p]) {
        if (first < 0) first = p; last = p; cnt++; run++;
        if (R.kind === 't' && run > R.maxConsec) cost += W.consec;
      } else run = 0;
    }
    if (R.kind === 't' && R.minApplies && R.avDay[d] && cnt < M.RU.minDay) cost += (M.RU.minDay - cnt) * W.minDay;
    if (!cnt) return cost;
    if (R.kind === 't') {
      if (R.tm === 'adj') cost += (last - first + 1 - cnt) * W.tgap; // متتالية: لا فراغات
      else if (R.tm === 'apart') cost += adjPairs(M, R, d) * W.tapart; // غير متتالية: فاصل بين كل حصتين
      if (R.lg > 0) cost += lastGapHits(M, R, d) * W.lastGap; // صاحب الحصة الأخيرة لا يُعطى ما قبلها
      if (R.offDay === d) cost += W.off * (last + 1); // يوم الخروج المبكر: حصص متتالية من أول الدوام
      return cost;
    }
    return (last + 1 - cnt) * W.cgap; // فراغات الفصل (بما فيها أول اليوم)
  }
  /* إن كان للمعلم آخر حصة في اليوم: كم حصة له ضمن الفاصل الذي قبلها؟ (الحصة المزدوجة المنتهية بالأخيرة لا تُحسب) */
  function lastGapHits(M, R, d) {
    var b = d * M.P, lp = M.dp[d] - 1, o = R.occ, v = o[b + lp]; if (!v) return 0;
    var n = 0; for (var q = 1; q <= R.lg && lp - q >= 0; q++) { var w = o[b + lp - q]; if (w && w !== v) n++; }
    return n;
  }
  /* عدد أزواج الحصص المتجاورة للمعلم في اليوم (لا تُحسب الحصة المزدوجة الواحدة) */
  function adjPairs(M, R, d) {
    var o = R.occ, b = d * M.P, n = 0;
    for (var p = 0; p + 1 < M.dp[d]; p++) { var a = o[b + p], c = o[b + p + 1]; if (a && c && a !== c) n++; }
    return n;
  }
  function lessonDayCost(M, li, d) {
    var n = M.ldc[li * M.D + d]; if (n <= 1) return 0;
    var c = (n - 1) * M.W.rep, mode = M.RU.repeatMode;
    if (mode === 'adj' || mode === 'apart') { // حصتا المادة في اليوم: متتاليتان أو متباعدتان
      var L = M.lessons[li], ps = [];
      for (var k = 0; k < L.cards.length; k++) { var s = M.pos[L.cards[k]]; if (s >= 0 && ((s / M.P) | 0) === d) ps.push([s % M.P, M.cards[L.cards[k]].len]); }
      ps.sort(function (a, b) { return a[0] - b[0]; });
      for (var q = 1; q < ps.length; q++) { var adj = ps[q][0] === ps[q - 1][0] + ps[q - 1][1]; if ((mode === 'adj') !== adj) c += M.W.adj; }
    }
    return c;
  }
  /* الحصص الأخيرة للمعلم على مستوى الأسبوع: حدّه الأقصى، والعدل بين المعلمين */
  function lastCount(M, r) { var o = M.res[r].occ, n = 0, L = M.lastCells; for (var i = 0; i < L.length; i++) if (o[L[i]]) n++; return n; }
  function resWeekCost(M, r) {
    var R = M.res[r]; if (R.kind !== 't') return 0;
    var fair = M.RU.lastFair; if (R.maxLast < 0 && !fair) return 0;
    var n = lastCount(M, r), c = 0;
    if (R.maxLast >= 0 && n > R.maxLast) c += (n - R.maxLast) * M.W.last;
    if (fair) c += M.W.lastFair * n * (n - 1) / 2;
    return c;
  }
  /* تكاليف على مستوى الأسبوع للمادة: توزيعها على أيام غير متتالية، وتنويع توقيتها */
  function lessonWeekCost(M, li) {
    var L = M.lessons[li], c = 0, D = M.D, k;
    if (L.spread) for (var d = 0; d < D - 1; d++) if (M.ldc[li * D + d] > 0 && M.ldc[li * D + d + 1] > 0) c += M.W.spread;
    if (M.RU.vary && L.cards.length > 1) {
      var seen = {};
      for (k = 0; k < L.cards.length; k++) { var s = M.pos[L.cards[k]]; if (s < 0) continue; var p = s % M.P; if (seen[p]) c += M.W.vary; seen[p] = 1; }
    }
    return c;
  }
  function cardCost(M, ci) {
    var s = M.pos[ci]; if (s < 0) return 0;
    var c = M.cards[ci], d = (s / M.P) | 0, p = s % M.P;
    return c.early && p + c.len > M.dp[d] - 2 ? M.W.early : 0;
  }
  function costOf(M, cis, days) {
    var seenR = [], seenL = [], cost = 0, a, b, ci, c, d;
    for (a = 0; a < cis.length; a++) {
      ci = cis[a]; c = M.cards[ci]; cost += cardCost(M, ci);
      for (b = 0; b < c.rs.length; b++) if (seenR.indexOf(c.rs[b]) < 0) seenR.push(c.rs[b]);
      if (seenL.indexOf(c.li) < 0) seenL.push(c.li);
    }
    for (a = 0; a < days.length; a++) {
      d = days[a];
      for (b = 0; b < seenR.length; b++) cost += resDayCost(M, seenR[b], d);
      for (b = 0; b < seenL.length; b++) cost += lessonDayCost(M, seenL[b], d);
    }
    for (b = 0; b < seenL.length; b++) cost += lessonWeekCost(M, seenL[b]);
    for (b = 0; b < seenR.length; b++) cost += resWeekCost(M, seenR[b]);
    return cost;
  }
  function totalCost(M) {
    var c = 0, r, d, i;
    for (r = 0; r < M.res.length; r++) { for (d = 0; d < M.D; d++) c += resDayCost(M, r, d); c += resWeekCost(M, r); }
    for (i = 0; i < M.lessons.length; i++) { for (d = 0; d < M.D; d++) c += lessonDayCost(M, i, d); c += lessonWeekCost(M, i); }
    for (i = 0; i < M.cards.length; i++) c += cardCost(M, i);
    return c;
  }
  /* تفصيل للتقارير */
  function stats(M) {
    var out = { tgaps: 0, cgaps: 0, repeats: 0, consec: 0, offViol: 0, late: 0, placed: 0, total: M.cards.length, per: {}, emptyDays: 0, spreadViol: 0, varyViol: 0, repeatViol: 0, lastOver: 0, lastMin: -1, lastMax: 0, apartViol: 0, adjGaps: 0, lastGapViol: 0 };
    for (var r = 0; r < M.res.length; r++) {
      var R = M.res[r], g = 0, days = 0, load = 0, cs = 0, offEnd = -1, offCnt = 0, empt = 0, ap = 0, ag = 0, lgv = 0;
      if (R.kind === 'r') continue;
      for (var d = 0; d < M.D; d++) {
        var b = d * M.P, first = -1, last = -1, cnt = 0, run = 0;
        for (var p = 0; p < M.dp[d]; p++) {
          if (R.occ[b + p]) { if (first < 0) first = p; last = p; cnt++; run++; if (R.kind === 't' && run > R.maxConsec) cs++; } else run = 0;
        }
        if (R.kind === 't' && R.offDay === d) { offEnd = cnt ? last + 1 : 0; offCnt = cnt; if (last + 1 > cnt) out.offViol++; }
        if (R.kind === 't' && R.minApplies && R.avDay[d] && cnt < M.RU.minDay) { out.emptyDays++; empt++; }
        if (!cnt) continue;
        days++; load += cnt;
        if (R.kind === 't') { g += last - first + 1 - cnt; if (R.tm === 'apart') ap += adjPairs(M, R, d); else if (R.tm === 'adj') ag += last - first + 1 - cnt; if (R.lg > 0) lgv += lastGapHits(M, R, d); } else g += last + 1 - cnt;
      }
      if (R.kind === 't') { out.tgaps += g; out.consec += cs; } else out.cgaps += g;
      out.per[R.kind + ':' + R.id] = { gaps: g, days: days, load: load, consec: cs, offEnd: offEnd, offCnt: offCnt, below: empt, last: R.kind === 't' ? lastCount(M, r) : 0, adjPairs: ap, tm: R.tm || '', lastGapHits: lgv };
      out.apartViol += ap; out.adjGaps += ag; out.lastGapViol += lgv;
      if (R.kind === 't') { var lc = out.per['t:' + R.id].last; if (R.maxLast >= 0 && lc > R.maxLast) out.lastOver += lc - R.maxLast; if (load) { out.lastMax = Math.max(out.lastMax, lc); out.lastMin = out.lastMin < 0 ? lc : Math.min(out.lastMin, lc); } }
    }
    for (var i = 0; i < M.lessons.length; i++) {
      var LL = M.lessons[i];
      for (var dd = 0; dd < M.D; dd++) { var n = M.ldc[i * M.D + dd]; if (n > 1) out.repeats += n - 1; if (n > 1 && M.RU.repeatMode !== 'any' && lessonDayCost(M, i, dd) > (n - 1) * M.W.rep) out.repeatViol++; }
      if (LL.spread) for (var d2 = 0; d2 < M.D - 1; d2++) if (M.ldc[i * M.D + d2] > 0 && M.ldc[i * M.D + d2 + 1] > 0) out.spreadViol++;
      if (M.RU.vary && LL.cards.length > 1) { var sn = {}; LL.cards.forEach(function (x) { var s = M.pos[x]; if (s < 0) return; var p = s % M.P; if (sn[p]) out.varyViol++; sn[p] = 1; }); }
    }
    for (var ci = 0; ci < M.cards.length; ci++) { if (M.pos[ci] >= 0) { out.placed++; if (cardCost(M, ci)) out.late++; } }
    return out;
  }

  /* ---------- التطبيق من وإلى الحالة ---------- */
  function apply(M, tt, locks) {
    clear(M); M.locked.fill(0);
    var bad = [];
    // المثبتة أولاً
    var order = M.cards.map(function (c, i) { return i; }).sort(function (a, b) {
      return (locks && locks[M.cards[b].key] ? 1 : 0) - (locks && locks[M.cards[a].key] ? 1 : 0);
    });
    order.forEach(function (ci) {
      var k = M.cards[ci].key, s = tt ? tt[k] : undefined;
      if (locks && locks[k]) M.locked[ci] = 1;
      if (s == null) { if (M.locked[ci]) M.locked[ci] = 0; return; }
      // يُقبل كل وضع لا يتعارض فعليًا (المعلم/الفصل/القاعة مشغول أو خارج اليوم)، ولو خالف قاعدة: التجاوز قرار المستخدم
      if (checkLoose(M, ci, s).ok) place(M, ci, s); else { bad.push(k); M.locked[ci] = 0; }
    });
    return bad;
  }
  /* الفحص الأدنى: لا تعارض فعلي ولا خروج عن حدود اليوم */
  function checkLoose(M, ci, s) {
    var c = M.cards[ci], P = M.P, d = (s / P) | 0, p = s % P;
    if (s < 0 || s >= M.N || p + c.len > M.dp[d]) return { ok: false, why: 'out' };
    for (var j = 0; j < c.rs.length; j++) { var o = M.res[c.rs[j]].occ; for (var i = 0; i < c.len; i++) { var v = o[s + i]; if (v && v - 1 !== ci) return { ok: false, why: 'busy', r: c.rs[j], other: v - 1 }; } }
    return { ok: true };
  }
  function toTT(M) {
    var tt = {};
    for (var ci = 0; ci < M.cards.length; ci++) if (M.pos[ci] >= 0) tt[M.cards[ci].key] = M.pos[ci];
    return tt;
  }

  /* ---------- البناء بالإزاحة ---------- */
  function conflictsFor(M, ci, s, R) {
    var c = M.cards[ci], P = M.P, d = (s / P) | 0, conf = [], j, i, v, x;
    for (j = 0; j < c.rs.length; j++) {
      var o = M.res[c.rs[j]].occ;
      for (i = 0; i < c.len; i++) {
        v = o[s + i];
        if (v && v - 1 !== ci) { x = v - 1; if (M.locked[x]) return null; if (conf.indexOf(x) < 0) conf.push(x); }
      }
    }
    var L = M.lessons[c.li];
    if (L.cap < 99) {
      var same = [], lockedSame = 0;
      for (j = 0; j < L.cards.length; j++) {
        x = L.cards[j];
        if (x !== ci && M.pos[x] >= 0 && ((M.pos[x] / P) | 0) === d && conf.indexOf(x) < 0) { if (M.locked[x]) lockedSame++; else same.push(x); }
      }
      var needR = lockedSame + same.length + 1 - L.cap;
      while (needR > 0) { if (!same.length) return null; conf.push(same.splice((R() * same.length) | 0, 1)[0]); needR--; }
    }
    for (j = 0; j < c.rs.length; j++) {
      var r = c.rs[j], RR = M.res[r];
      if (RR.kind !== 't') continue;
      var cnt = 0, extra = [];
      for (var p = 0; p < P; p++) {
        v = RR.occ[d * P + p];
        if (!v || v - 1 === ci) continue;
        x = v - 1;
        if (conf.indexOf(x) >= 0) continue;
        cnt++;
        if (!M.locked[x] && extra.indexOf(x) < 0) extra.push(x);
      }
      var need = cnt + c.len - RR.maxDay;
      while (need > 0) {
        if (!extra.length) return null;
        var pick = extra.splice((R() * extra.length) | 0, 1)[0];
        conf.push(pick); need -= M.cards[pick].len;
      }
    }
    return conf;
  }

  function construct(M, R, maxIter) {
    var stack = [], ej = new Int32Array(M.cards.length), ci, k, s;
    for (ci = 0; ci < M.cards.length; ci++) if (M.pos[ci] < 0) stack.push(ci);
    // الأصعب في الأعلى: خيارات أقل، أطول، عبء معلم أعلى
    stack.sort(function (a, b) {
      return (M.starts[b].length / M.cards[b].len) - (M.starts[a].length / M.cards[a].len) + (R() - 0.5) * 2;
    });
    var impossible = [], it = 0;
    while (stack.length && it++ < maxIter) {
      ci = stack.pop();
      var st = M.starts[ci], best = -1, bc = Infinity;
      if (!st.length) { impossible.push(ci); continue; }
      for (k = 0; k < st.length; k++) {
        s = st[k];
        if (!can(M, ci, s)) continue;
        var d = (s / M.P) | 0, b4 = costOf(M, [ci], [d]);
        place(M, ci, s);
        var cst = costOf(M, [ci], [d]) - b4 + R() * 1.5;
        unplace(M, ci);
        if (cst < bc) { bc = cst; best = s; }
      }
      if (best >= 0) { place(M, ci, best); continue; }
      var bconf = null; bc = Infinity;
      for (k = 0; k < st.length; k++) {
        s = st[k];
        var conf = conflictsFor(M, ci, s, R);
        if (!conf) continue;
        var sc = R() * 2;
        for (var q = 0; q < conf.length; q++) sc += 1 + ej[conf[q]] * 0.7;
        if (sc < bc) { bc = sc; best = s; bconf = conf; }
      }
      if (best < 0) { impossible.push(ci); continue; }
      for (k = 0; k < bconf.length; k++) { unplace(M, bconf[k]); ej[bconf[k]]++; stack.push(bconf[k]); }
      if (can(M, ci, best)) place(M, ci, best); else stack.unshift(ci);
    }
    return impossible.concat(stack);
  }

  /* ---------- التحسين بالتلدين ---------- */
  function improve(M, R, iters, onTick) {
    var placed = [], ci;
    for (ci = 0; ci < M.cards.length; ci++) if (M.pos[ci] >= 0 && !M.locked[ci]) placed.push(ci);
    if (!placed.length) return;
    var cur = totalCost(M), best = cur, bestPos = M.pos.slice(), T0 = 3, T1 = 0.05;
    for (var it = 0; it < iters; it++) {
      var T = T0 * Math.pow(T1 / T0, it / iters);
      ci = placed[(R() * placed.length) | 0];
      var c = M.cards[ci], s0 = M.pos[ci], d0 = (s0 / M.P) | 0, delta, days, cj = -1, s1 = -1;
      if (R() < 0.45) {
        var st = M.starts[ci]; s1 = st[(R() * st.length) | 0];
        if (s1 === s0) continue;
        var d1 = (s1 / M.P) | 0; days = d1 === d0 ? [d0] : [d0, d1];
        var b = costOf(M, [ci], days);
        unplace(M, ci);
        if (!can(M, ci, s1)) { place(M, ci, s0); continue; }
        place(M, ci, s1);
        delta = costOf(M, [ci], days) - b;
        if (delta <= 0 || R() < Math.exp(-delta / T)) { cur += delta; }
        else { unplace(M, ci); place(M, ci, s0); continue; }
      } else {
        // تبديل مع بطاقة لنفس الفصل
        var cr = -1;
        for (var j = 0; j < c.rs.length; j++) if (M.res[c.rs[j]].kind === 'c') { cr = c.rs[j]; if (R() < 0.5) break; }
        if (cr < 0) continue;
        var tries = 0;
        while (tries++ < 6) {
          var cell = (R() * M.N) | 0, v = M.res[cr].occ[cell];
          if (v && v - 1 !== ci && !M.locked[v - 1] && M.cards[v - 1].len === c.len) { cj = v - 1; break; }
        }
        if (cj < 0) continue;
        s1 = M.pos[cj];
        var dd1 = (s1 / M.P) | 0; days = dd1 === d0 ? [d0] : [d0, dd1];
        var bb = costOf(M, [ci, cj], days);
        unplace(M, ci); unplace(M, cj);
        var ok = false;
        if (can(M, ci, s1)) { place(M, ci, s1); if (can(M, cj, s0)) { place(M, cj, s0); ok = true; } else unplace(M, ci); }
        if (!ok) { place(M, ci, s0); place(M, cj, s1); continue; }
        delta = costOf(M, [ci, cj], days) - bb;
        if (delta <= 0 || R() < Math.exp(-delta / T)) { cur += delta; }
        else { unplace(M, ci); unplace(M, cj); place(M, ci, s0); place(M, cj, s1); continue; }
      }
      if (cur < best - 1e-9) { best = cur; bestPos = M.pos.slice(); }
      if (onTick && (it & 8191) === 0) onTick(it / iters);
    }
    // استعادة الأفضل
    clear(M);
    for (ci = 0; ci < M.cards.length; ci++) if (bestPos[ci] >= 0) place(M, ci, bestPos[ci]);
  }

  /* ---------- الحل الكامل ---------- */
  function solve(inp, opt, prog) {
    opt = opt || {};
    var M = build(inp), t0 = now(), budget = opt.ms || 5000, seed = opt.seed || ((Math.random() * 1e9) | 0);
    var bad = apply(M, opt.fromCurrent ? inp.tt : filterLocked(inp.tt, inp.locks), inp.locks);
    var start = M.pos.slice(), best = null, run = 0;
    var n = M.cards.length, maxIter = Math.max(2000, n * 120), iters = Math.min(1500000, Math.max(30000, n * (opt.iterMul || 2500)));
    if (opt.fromCurrent) { // الجدول الحالي هو خط الأساس: النتيجة لا تكون أسوأ منه
      var un0 = []; for (var u = 0; u < n; u++) if (M.pos[u] < 0) un0.push(u);
      var c0 = totalCost(M); best = { score: un0.length * 10000 + c0, cost: c0, pos: start.slice(), un: un0 };
    }
    while (n > 0) {
      var R = rng(seed + run * 7919);
      clear(M);
      for (var ci = 0; ci < n; ci++) if (start[ci] >= 0 && (opt.fromCurrent || M.locked[ci])) place(M, ci, start[ci]);
      var un = construct(M, R, maxIter);
      improve(M, R, iters);
      var cost = totalCost(M), score = un.length * 10000 + cost;
      if (!best || score < best.score) best = { score: score, cost: cost, pos: M.pos.slice(), un: un.slice() };
      run++;
      if (prog) prog({ run: run, unplaced: best.un.length, cost: Math.round(best.cost), t: (now() - t0) / budget });
      if (now() - t0 >= budget || (best.un.length === 0 && best.cost === 0)) break;
    }
    if (!best) best = { score: 0, cost: 0, pos: M.pos.slice(), un: [] };
    clear(M);
    for (var k = 0; k < n; k++) if (best.pos[k] >= 0) place(M, k, best.pos[k]);
    var st = stats(M);
    return {
      tt: toTT(M), unplaced: best.un.map(function (i) { return M.cards[i].key; }),
      cost: Math.round(best.cost), runs: run, stats: st, dropped: bad, ms: Math.round(now() - t0)
    };
  }
  function filterLocked(tt, locks) {
    var o = {}; if (!tt || !locks) return o;
    for (var k in locks) if (locks[k] && tt[k] != null) o[k] = tt[k];
    return o;
  }

  var TT = { build: build, check: check, checkLoose: checkLoose, can: can, place: place, unplace: unplace, clear: clear, apply: apply, toTT: toTT,
    stats: stats, totalCost: totalCost, solve: solve, staticOk: staticOk, DEFW: DEFW, DEFR: DEFR };
  G.TT = TT;
  if (typeof module !== 'undefined' && module.exports) module.exports = TT;

  // واجهة العامل
  if (typeof importScripts === 'function' && typeof document === 'undefined') {
    G.onmessage = function (e) {
      var m = e.data;
      if (m && m.cmd === 'solve') {
        try {
          var r = solve(m.inp, m.opt, function (p) { G.postMessage({ type: 'prog', p: p }); });
          G.postMessage({ type: 'done', r: r });
        } catch (err) { G.postMessage({ type: 'error', msg: String(err && err.message || err) }); }
      }
    };
  }
})(typeof self !== 'undefined' ? self : this);
