/* QT Web core: Google dich + sua bang tu dien QT (Name / Pronouns / VietPhrase / PhienAm) */
(function (root) {
"use strict";
var HAN = /[㐀-鿿]/;
var PUNCT = {"，": ",", "。": ".", "！": "!", "？": "?", "：": ":", "；": ";", "、": ",",
    "（": "(", "）": ")", "《": "«", "》": "»", "…": "...", "—": "—", "　": " ",
    "「": "“", "」": "”", "『": "‘", "』": "’"};
var BADCH = "的了是在我你他她它不有这那们个就也都和被把着过吗呢吧啊嗯哦呀什么怎还又很更最太才只但而却会能要想说看来去给让对向从到";
var LAOSHI = "老师";

function charSet(text) { var cs = {}; for (var i = 0; i < text.length; i++) cs[text.charAt(i)] = 1; return cs; }

// duyet tung dong; neu cs: chi goi cb voi dong co chu dau nam trong cs
function scan(text, cs, cb) {
    if (!text) return;
    var i = 0, n = text.length;
    while (i < n) {
        var j = text.indexOf("\n", i);
        if (j < 0) j = n;
        if (j > i && (!cs || cs[text.charAt(i)])) {
            var line = text.substring(i, j);
            if (line.charCodeAt(line.length - 1) === 13) line = line.substring(0, line.length - 1);
            cb(line);
        }
        i = j + 1;
    }
}

function parseEntry(line) {
    var p = line.indexOf("=");
    if (p < 1) return null;
    var zh = line.substring(0, p).trim();
    var rest = line.substring(p + 1).split("|");
    var vi = rest[0].trim();
    if (!zh || !vi) return null;
    var g = "", alts = [];
    for (var k = 1; k < rest.length; k++) {
        var t = rest[k].trim();
        var l = t.toLowerCase();
        if (l === "nam") g = "nam";
        else if (l === "nu" || l === "nữ") g = "nu";
        else if (t) alts.push(t);
    }
    return {zh: zh, vi: vi, g: g, alts: alts};
}

function allIn(zh, cs) { for (var q = 1; q < zh.length; q++) if (!cs[zh.charAt(q)]) return false; return true; }

function hasBad(zh) { for (var i = 0; i < zh.length; i++) if (BADCH.indexOf(zh.charAt(i)) >= 0) return true; return false; }

/* packs: {vp, names, titles, pa, own} (chuoi); opts: {mode:"gt"|"qt", nameFirst, maxPhrase, vpMin} */
function build(packs, text, opts) {
    var cs = charSet(text);
    var maxPhrase = opts.maxPhrase || 12;
    var D = {pa: {}, tiers: [], maxlen: 1, hasPa: false};
    scan(packs.pa, cs, function (l) {
        var e = parseEntry(l);
        if (e && e.zh.length === 1 && !D.pa[e.zh]) {
            D.pa[e.zh] = [e.vi.toLowerCase()].concat(e.alts.map(function (x) { return x.toLowerCase(); }));
            D.hasPa = true;
        }
    });
    function tier(kind, txt, filter) {
        var t = {kind: kind, map: {}, maxlen: 1};
        scan(txt, cs, function (l) {
            var e = parseEntry(l);
            if (!e || e.zh.length > maxPhrase || !allIn(e.zh, cs)) return;
            if (filter && !filter(e)) return;
            t.map[e.zh] = e;
            if (e.zh.length > t.maxlen) t.maxlen = e.zh.length;
        });
        if (t.maxlen > D.maxlen) D.maxlen = t.maxlen;
        return t;
    }
    var gt = opts.mode !== "qt";
    var minLen = gt ? 2 : 1;
    var own = tier("o", packs.own, function (e) { return e.zh.length >= minLen; });
    var names = tier("n", packs.names, function (e) { return e.zh.length >= minLen; });
    var titles = tier("t", packs.titles, function (e) { return e.zh.length >= minLen && e.zh !== LAOSHI; });
    var vp;
    if (gt) {
        var vpMin = opts.vpMin || 3;
        vp = D.hasPa ? tier("v", packs.vp, function (e) {
            if (e.zh.length < vpMin || hasBad(e.zh)) return false;
            var syl = e.vi.toLowerCase().split(/\s+/);
            if (syl.length !== e.zh.length) return false;
            for (var i = 0; i < syl.length; i++) {
                var rs = D.pa[e.zh.charAt(i)];
                if (!rs || rs.indexOf(syl[i]) < 0) return false;
            }
            return true;
        }) : tier("v", "", null);
    } else vp = tier("v", packs.vp, null);
    D.tiers = opts.nameFirst === false ? [own, titles, vp, names] : [own, names, titles, vp];
    return D;
}

function lookup(par, i, D, minLen) {
    if (par.substr(i, 2) === LAOSHI) return {e: {zh: LAOSHI, vi: "lão sư", g: ""}, len: 2, t: "l"};
    var top = Math.min(D.maxlen, par.length - i);
    for (var k = 0; k < D.tiers.length; k++) {
        var t = D.tiers[k];
        for (var L = Math.min(top, t.maxlen); L >= minLen; L--) {
            var e = t.map[par.substr(i, L)];
            if (e) return {e: e, len: L, t: t.kind};
        }
    }
    return null;
}

function tokenize(par, D, minLen) {
    var toks = [], buf = "", i = 0;
    while (i < par.length) {
        var h = lookup(par, i, D, minLen);
        if (h) {
            if (buf) { toks.push({s: buf}); buf = ""; }
            toks.push({zh: par.substr(i, h.len), vi: h.e.vi, g: h.e.g || "", t: h.t});
            i += h.len;
        } else { buf += par.charAt(i); i++; }
    }
    if (buf) toks.push({s: buf});
    // ten + 老师 -> co/thay + Ten
    var fem = par.indexOf("她") >= 0, mas = par.indexOf("他") >= 0, out = [];
    for (var j = 0; j < toks.length; j++) {
        var t = toks[j], pv = out[out.length - 1];
        if (t.t === "l" && pv && (pv.t === "n" || pv.t === "o")) {
            var g = pv.g || (fem && !mas ? "nu" : (mas && !fem ? "nam" : ""));
            if (g) { out.pop(); out.push({zh: pv.zh + t.zh, vi: (g === "nu" ? "cô " : "thầy ") + pv.vi, t: "n"}); continue; }
        }
        out.push(t);
    }
    return out;
}

function capitalize(s) {
    return s.replace(/(^[\u201c"\u00ab]?|[.!?][\u201d"\u00bb]?\s+[\u201c"\u00ab]?)(\S)/g, function (m, a, b) { return a + b.toUpperCase(); });
}

function tidy(s) {
    return s.replace(/\s+([,.!?:;)»”])/g, "$1").replace(/([(«“])\s+/g, "$1")
        .replace(/\s{2,}/g, " ").trim();
}

/* QT thuan: tra cuu cat dai nhat; chu la -> am Han Viet */
function qtLine(par, D) {
    var toks = tokenize(par, D, 1), parts = [];
    toks.forEach(function (t) {
        if (t.s === undefined) { parts.push(t.vi); return; }
        for (var i = 0; i < t.s.length; i++) {
            var c = t.s.charAt(i);
            if (HAN.test(c)) parts.push(D.pa[c] ? D.pa[c][0] : c);
            else parts.push(PUNCT[c] !== undefined ? PUNCT[c] : c);
        }
    });
    return capitalize(tidy(parts.join(" ")));
}

/* Google: thay ten/thuat ngu bang Q<n>Q */
function protect(par, D, store) {
    var toks = tokenize(par, D, 2), out = "", prevPH = false;
    toks.forEach(function (t) {
        if (t.s !== undefined) { out += t.s; prevPH = false; return; }
        if (t.t === "l") { out += t.zh; prevPH = false; return; }
        store.push(t.vi);
        out += (prevPH ? " " : "") + "Q" + (store.length - 1) + "Q";
        prevPH = true;
    });
    return out;
}
function restore(text, store) {
    return text.replace(/Q\s*(\d+)\s*Q/gi, function (m, n) { var v = store[parseInt(n, 10)]; return v === undefined ? m : v; });
}

function gtOne(text, fetchFn) {
    var f = fetchFn || root.fetch.bind(root);
    var url = "https://translate.googleapis.com/translate_a/single";
    var body = "client=gtx&sl=zh-CN&tl=vi&dt=t&q=" + encodeURIComponent(text);
    return f(url, {method: "POST", headers: {"Content-Type": "application/x-www-form-urlencoded;charset=UTF-8"}, body: body})
        .then(function (r) { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); })
        .catch(function () {
            return f(url + "?" + body).then(function (r) { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); });
        })
        .then(function (j) { var o = ""; for (var i = 0; i < j[0].length; i++) o += j[0][i][0]; return o; });
}

/* lines: mang doan Trung; tra ve Promise<{lines, mode, error}> */
function translate(lines, packs, opts, onProgress, fetchFn) {
    var text = lines.join("\n");
    var D = build(packs, text, opts);
    if (opts.mode === "qt") {
        return Promise.resolve({mode: "qt", lines: lines.map(function (l) { return qtLine(l, D); })});
    }
    var store = [], prot = lines.map(function (l) { return protect(l, D, store); });
    var chunks = [], cur = [], size = 0, idx = [], curIdx = [];
    prot.forEach(function (p, i) {
        if (size + p.length > 1500 && cur.length) { chunks.push({t: cur, i: curIdx}); cur = []; curIdx = []; size = 0; }
        cur.push(p); curIdx.push(i); size += p.length + 1;
    });
    if (cur.length) chunks.push({t: cur, i: curIdx});
    var result = new Array(lines.length), done = 0, failed = null;
    function run(c) {
        var needs = c.t.some(function (x) { return HAN.test(x); });
        if (!needs) { c.t.forEach(function (x, k) { result[c.i[k]] = restore(x, store); }); return Promise.resolve(); }
        return gtOne(c.t.join("\n"), fetchFn).then(function (out) {
            var parts = out.split("\n");
            if (parts.length === c.t.length) parts.forEach(function (x, k) { result[c.i[k]] = capitalize(restore(x, store).trim()); });
            else c.i.forEach(function (ix, k) { result[ix] = capitalize(restore(parts[k] || "", store).trim()) || null; });
        }).catch(function (e) { failed = e; }).then(function () { done++; if (onProgress) onProgress(done, chunks.length); });
    }
    var p = Promise.resolve();
    // chay tuan tu de nhe cho may yeu
    chunks.forEach(function (c) { p = p.then(function () { return run(c); }); });
    return p.then(function () {
        var qtD = null;
        for (var k = 0; k < result.length; k++) {
            if (result[k] === undefined || result[k] === null) {
                if (!qtD) qtD = build(packs, text, {mode: "qt", nameFirst: opts.nameFirst, maxPhrase: opts.maxPhrase});
                result[k] = qtLine(lines[k], qtD);   // du phong: QT thuan
            }
        }
        return {mode: failed ? "qt-fallback" : "gt", lines: result, error: failed ? String(failed.message || failed) : ""};
    });
}

function wordTable(text, packs, opts) {
    var D = build(packs, text, {mode: "qt", nameFirst: opts.nameFirst, maxPhrase: opts.maxPhrase});
    var rows = [];
    text.split("\n").forEach(function (par) {
        tokenize(par, D, 1).forEach(function (t) {
            if (t.s === undefined) rows.push({zh: t.zh, vi: t.vi, src: t.t});
            else for (var i = 0; i < t.s.length; i++) {
                var c = t.s.charAt(i);
                if (HAN.test(c)) rows.push({zh: c, vi: D.pa[c] ? D.pa[c][0] : "?", src: "pa"});
            }
        });
    });
    return rows;
}

root.QT = {build: build, tokenize: tokenize, qtLine: qtLine, protect: protect, restore: restore, translate: translate,
    wordTable: wordTable, charSet: charSet, scan: scan, parseEntry: parseEntry, capitalize: capitalize};
if (typeof module !== "undefined") module.exports = root.QT;
})(typeof window !== "undefined" ? window : globalThis);
