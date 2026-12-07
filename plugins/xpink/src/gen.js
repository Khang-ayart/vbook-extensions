load('config.js');

function sectionFor(url) {
    for (var i = 0; i < SECTIONS.length; i++) if (SECTIONS[i].url === url) return SECTIONS[i];
    return null;
}

var LAST_DIAG = "";
var LAST_DIAG = "";
var ORDER = ["24h", "3d", "7d", "30d", "new"];

function apiItems(base, lang, period, page) {
    try {
        var u = base + "/api/ranking?period=" + period + "&lang=" + lang + "&page=" + page;
        var res = fetch(u, { headers: { "User-Agent": UA_STR, "Accept": "application/json", "Referer": base + "/en/" } });
        var body = res.text() + "";
        LAST_DIAG = "HTTP " + res.status + " " + body.substring(0, 160).replace(/\s+/g, " ");
        if (!res.ok) return null;
        var j = JSON.parse(body);
        if (!j || !j.items || !j.items.length) return { items: [] };
        return j;
    } catch (e) { LAST_DIAG = "EXC " + e; return null; }
}

// Site tu chuyen sang tieng Nhat / ky han sau khi muc hien tai rong -> lam giong vay
function execute(url, page) {
    var tok = ((page || "0:1") + "").split(":");
    var ci = parseInt(tok[0], 10) || 0;
    var pg = tok.length > 1 ? (parseInt(tok[1], 10) || 1) : 1;
    url = ((url || "") + "").split("?")[0];
    if (url.indexOf("http") !== 0) url = BASE_URL + (url.charAt(0) === "/" ? "" : "/") + url;
    if (url.charAt(url.length - 1) !== "/") url += "/";
    var sec = sectionFor(url);
    var base = sec ? sec.base : url.replace(/^(https?:\/\/[^\/]+).*$/, "$1");
    var start = Math.max(0, ORDER.indexOf(sec ? sec.api : "24h"));
    var combos = [];
    ["en", "ja"].forEach(function (lg) {
        for (var k = start; k < ORDER.length; k++) combos.push({ lang: lg, period: ORDER[k] });
    });

    var tries = 0;
    while (ci < combos.length && tries < 12) {
        tries++;
        var j = apiItems(base, combos[ci].lang, combos[ci].period, pg);
        if (!j) { if (ci === 0 && pg === 1) break; return Response.success([], null); }
        if (j.items.length) {
            var list = booksFromItems(j.items, base);
            if (!list.length) return Response.error("Item không có link video. Trường: " + Object.keys(j.items[0]).join(","));
            var next = null;
            if (j.hasMore) next = ci + ":" + (pg + 1);
            else if (ci + 1 < combos.length) next = (ci + 1) + ":1";
            return Response.success(list, next);
        }
        ci++; pg = 1;
    }
    if (ci === 0 && pg === 1 && tries === 1 && LAST_DIAG.indexOf("HTTP 200") !== 0) {
        var html = getText(url);
        var items = html ? itemsFromHtml(html) : [];
        if (items.length) return Response.success(booksFromItems(items, base), null);
    }
    if (ci > 0 || pg > 1) return Response.success([], null);
    return Response.error("Không đọc được danh sách video. " + base + " | " + LAST_DIAG);
}
