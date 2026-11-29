var SITE = "https://www.apptruyenchu.app";
var UA = "Mozilla/5.0 (Linux; Android 13) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Mobile Safari/537.36";
function getHtml(url) {
    let res = fetch(url, {headers: {"User-Agent": UA, "Referer": SITE + "/"}});
    if (res.ok) return res.html();
    try { let b = Engine.newBrowser(); let d = b.launch(url, 8000); b.close(); if (d) return d; } catch (e) {}
    return res.html();
}
function abs(u) {
    if (!u) return "";
    if (u.indexOf("//") == 0) return "https:" + u;
    if (u.indexOf("/") == 0) return SITE + u;
    return u;
}
function realImg(src) {
    if (!src) return "";
    let m = src.match(/[?&]url=([^&]+)/);
    if (m) { try { return decodeURIComponent(m[1]); } catch (e) { return m[1]; } }
    return abs(src);
}
function parseList(doc) {
    let data = [], seen = {};
    doc.select("a[href^=/truyen/]").forEach(function(a) {
        let href = a.attr("href").split("?")[0];
        if (href.replace(/\/$/, "").split("/").length != 3) return; // ch\u1ec9 /truyen/<slug>
        let img = a.select("img").first();
        if (!img || seen[href]) return;
        seen[href] = 1;
        let name = img.attr("alt") || a.attr("title") || "";
        data.push({name: name, link: SITE + href, cover: realImg(img.attr("src")), description: "", host: SITE});
    });
    return data;
}

var ACTION_ID = "40ef4624cb9c66d373b03c1ea3ce2bc8c6c8f99068";

function execute(url) {
    var stage = "start";
    try {
        url = url.split("?")[0].replace(/\/$/, "");
        var slug = url.split("/").pop();
        stage = "tai trang truyen";
        var doc = getHtml(url);
        var html = "" + doc.html();
        var m = html.match(/bookId[\\"]+:[\\"]+([0-9a-f]{24})/);
        var bookId = m ? m[1] : "";
        var note = "bookId=" + (bookId ? "ok" : "khong thay");

        if (bookId) {
            stage = "goi server action";
            try {
                var r = fetch(url, {
                    method: "POST",
                    headers: {
                        "User-Agent": UA,
                        "Accept": "text/x-component",
                        "Content-Type": "text/plain;charset=UTF-8",
                        "Next-Action": ACTION_ID,
                        "Referer": url
                    },
                    body: JSON.stringify([bookId])
                });
                note += "; action ok=" + r.ok;
                var text = "";
                try { text = "" + r.text(); } catch (e1) { try { text = "" + r.html().text(); } catch (e2) { note += "; khong doc duoc body"; } }
                var items = text.match(/\{[^{}]*"slugId"[^{}]*\}/g) || [];
                note += "; items=" + items.length;
                var list = [];
                for (var i = 0; i < items.length; i++) {
                    try {
                        var o = JSON.parse(items[i]);
                        if (o.slugId) list.push({n: o.number || 0, name: o.label || ("Ch\u01b0\u01a1ng " + o.number), url: SITE + "/truyen/" + slug + "/" + o.slugId});
                    } catch (e3) {}
                }
                if (list.length > 0) {
                    list.sort(function (a, b) { return a.n - b.n; });
                    var out = [];
                    for (var j = 0; j < list.length; j++) out.push({name: list[j].name, url: list[j].url});
                    return Response.success(out);
                }
            } catch (e) { note += "; action ERR " + e; }
        }

        stage = "du phong";
        var t = html.match(/Ch\u01b0\u01a1ng<\/dt><dd[^>]*>([0-9.,]+)</);
        var total = t ? parseInt(t[1].replace(/[^0-9]/g, "")) : 0;
        if (!total) return Response.error("Khong lay duoc muc luc. " + note);
        var res = [];
        for (var k = 1; k <= total; k++) res.push({name: "Ch\u01b0\u01a1ng " + k, url: url + "/chuong-" + k});
        return Response.success(res);
    } catch (e) {
        return Response.error("toc loi o buoc [" + stage + "]: " + e);
    }
}
