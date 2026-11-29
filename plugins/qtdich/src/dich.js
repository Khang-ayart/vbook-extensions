
var DICT = null;
var MAXLEN = 2;
var GCHUNK = 1200;

// Chi nap nhung muc co chu dau xuat hien trong van ban dang dich (nhe + nhanh)
function charSet(lines) {
    var cs = {};
    for (var i = 0; i < lines.length; i++) {
        var s = String(lines[i]);
        for (var j = 0; j < s.length; j++) cs[s.charAt(j)] = 1;
    }
    return cs;
}

function buildDict(cs) {
    DICT = {};
    var add = function (txt, kind) {
        String(txt).split("\n").forEach(function (l) {
            if (!l || (cs && !cs[l.charAt(0)])) return;
            l = l.trim();
            if (!l || l.charAt(0) === "#") return;
            var p = l.indexOf("=");
            if (p < 1) return;
            var zh = l.substring(0, p).trim();
            var rest = l.substring(p + 1).trim().split("|");
            var vi = rest[0].trim();
            var g = rest.length > 1 ? rest[1].trim() : "";
            if (!zh || !vi) return;
            if (cs) { for (var q = 1; q < zh.length; q++) if (!cs[zh.charAt(q)]) return; }
            DICT[zh] = {v: vi, g: g, t: kind};
            if (zh.length > MAXLEN) MAXLEN = zh.length;
        });
    };
    if (typeof PACK_TERMS === "undefined" || PACK_TERMS) add(TERMS_TXT, "w");
    add(TITLES_TXT, "t");
    DICT["\u8001\u5e08"] = {v: "l\u00e3o s\u01b0", g: "", t: "l"};
    add(NAMES_TXT, "n");
}

// Thay ten/chuc danh bang ky hieu Q<so>Q de Google khong dich
function protect(par, store) {
    var toks = [], buf = "", i = 0;
    while (i < par.length) {
        var hit = null, len = 0;
        var top = Math.min(MAXLEN, par.length - i);
        for (var L = top; L >= 2; L--) {
            var e = DICT[par.substr(i, L)];
            if (e) { hit = e; len = L; break; }
        }
        if (hit) {
            if (buf) { toks.push({s: buf}); buf = ""; }
            toks.push({e: hit, zh: par.substr(i, len)});
            i += len;
        } else { buf += par.charAt(i); i++; }
    }
    if (buf) toks.push({s: buf});

    var fem = par.indexOf("她") >= 0, mas = par.indexOf("他") >= 0;
    var merged = [];
    for (var j = 0; j < toks.length; j++) {
        var t = toks[j];
        if (t.e && t.zh === "老师" && merged.length && merged[merged.length - 1].e && merged[merged.length - 1].e.t === "n") {
            var pn = merged.pop();
            var g = pn.e.g || (fem && !mas ? "nữ" : (mas && !fem ? "nam" : ""));
            if (g) {
                var isF = (g === "nữ" || g === "nu");
                merged.push({e: {v: (isF ? "cô " : "thầy ") + pn.e.v}, zh: pn.zh});
            } else { merged.push(pn); merged.push(t); }
        } else merged.push(t);
    }
    var out = "";
    for (var k = 0; k < merged.length; k++) {
        var m = merged[k];
        if (m.s !== undefined) out += m.s;
        else if (m.zh === "老师") out += m.zh;   // khong ro gioi tinh: de Google dich
        else { store.push(m.e.v); out += "Q" + (store.length - 1) + "Q"; }
    }
    return out;
}

function restore(text, store) {
    return text.replace(/Q\s*(\d+)\s*Q/gi, function (m, n) {
        var v = store[parseInt(n, 10)];
        return v === undefined ? m : v;
    });
}

function gtRaw(text) {
    var r = fetch("https://translate.googleapis.com/translate_a/single", {
        method: "POST",
        headers: {"Content-Type": "application/x-www-form-urlencoded;charset=UTF-8", "User-Agent": "Mozilla/5.0"},
        body: "client=gtx&sl=zh-CN&tl=vi&dt=t&q=" + encodeURIComponent(text)
    });
    if (!r.ok) return null;
    var j = JSON.parse(r.text());
    var out = "";
    for (var i = 0; i < j[0].length; i++) out += j[0][i][0];
    return out;
}

function gtGet(text) {
    var r = fetch("https://translate.googleapis.com/translate_a/single?client=gtx&sl=zh-CN&tl=vi&dt=t&q=" + encodeURIComponent(text), {headers: {"User-Agent": "Mozilla/5.0"}});
    if (!r.ok) return null;
    var j = JSON.parse(r.text());
    var out = "";
    for (var i = 0; i < j[0].length; i++) out += j[0][i][0];
    return out;
}

function gt(text) {
    var out = null;
    try { out = gtRaw(text); } catch (e) { out = null; }
    if (out === null) {
        // du phong: GET, chia nho
        var parts = text.split("\n"), cur = "", res = "";
        for (var i = 0; i < parts.length; i++) {
            if ((cur + parts[i]).length > 600 && cur) {
                var x = null; try { x = gtGet(cur); } catch (e2) {}
                res += (x === null ? cur : x) + "\n"; cur = "";
            }
            cur += (cur ? "\n" : "") + parts[i];
        }
        if (cur) { var y = null; try { y = gtGet(cur); } catch (e3) {} res += (y === null ? cur : y); }
        return res;
    }
    return out;
}

// lines: mang doan tieng Trung -> mang doan tieng Viet
function dichLines(lines) {
    var store = [], prot = [];
    buildDict(charSet(lines));
    for (var i = 0; i < lines.length; i++) prot.push(protect(lines[i], store));
    var out = [], cur = [], size = 0;
    var flush = function () {
        if (!cur.length) return;
        var t = gt(cur.join("\n"));
        String(t).split("\n").forEach(function (l) {
            l = restore(l, store).trim();
            if (l) out.push(l);
        });
        cur = []; size = 0;
    };
    for (var j = 0; j < prot.length; j++) {
        if (size + prot[j].length > GCHUNK) flush();
        cur.push(prot[j]); size += prot[j].length + 1;
    }
    flush();
    return out;
}
