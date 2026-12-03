let BASE_URL = "https://5lxtv.com";
try {
    if (DOMAIN) {
        BASE_URL = String(DOMAIN).replace(/\/+$/, "");
    }
} catch (error) {
}

// Moi request deu gia lap trinh duyet (site co the tra 404/403 cho client la)
function http(url, extra) {
    let headers = {
        "User-Agent": UserAgent.chrome(),
        "Referer": BASE_URL + "/",
        "Accept-Language": "zh-TW,zh;q=0.9,vi;q=0.8,en;q=0.7"
    };
    if (extra) {
        for (let k in extra) headers[k] = extra[k];
    }
    return fetch(url, { headers: headers, timeout: 30000 });
}

function normalizeUrl(url) {
    let value = String(url || "").trim();
    if (!value) return BASE_URL + "/";
    if (value.charAt(0) === "/") return BASE_URL + value;
    if (value.charAt(0) === "?") return BASE_URL + "/ai-drama" + value;
    return value.replace(/^(?:https?:\/\/)?(?:[^@\n]+@)?(?:www\.)?([^:\/\n?]+)/img, BASE_URL);
}

function absUrl(u) {
    u = String(u || "").trim();
    if (!u) return "";
    if (u.indexOf("//") === 0) return "https:" + u;
    if (/^https?:\/\//i.test(u)) return u;
    return BASE_URL + (u.charAt(0) === "/" ? "" : "/") + u;
}

// Doi/ghep tham so ?page=N, giu nguyen cac tham so khac (t=, sort=, q=)
function withPage(url, n) {
    let base = String(url).split("#")[0];
    let q = base.indexOf("?");
    let path = q >= 0 ? base.substring(0, q) : base;
    let params = [];
    if (q >= 0) {
        base.substring(q + 1).split("&").forEach(function (p) {
            if (p && p.indexOf("page=") !== 0) params.push(p);
        });
    }
    params.push("page=" + n);
    return path + "?" + params.join("&");
}

function nextPageUrl(doc, currentUrl) {
    let next = "";
    doc.select("nav a").forEach(function (a) {
        if (next) return;
        let t = String(a.text());
        if (t.indexOf("下一頁") >= 0 || t.indexOf("下一页") >= 0) {
            let m = String(a.attr("href") || "").match(/page=(\d+)/);
            if (m) next = withPage(currentUrl, m[1]);
        }
    });
    return next;
}

// Danh sach the video: <a href="/videos/<slug>" class="group block"> ... </a>
function parseList(doc) {
    let items = [];
    let seen = {};
    doc.select("a[href^=/videos/]").forEach(function (a) {
        let href = String(a.attr("href") || "");
        if (!href || seen[href]) return;
        let img = a.select("img").first();
        let name = img ? String(img.attr("alt") || "").trim() : "";
        if (!name) name = a.select(".line-clamp-2").text().trim();
        if (!name) return;
        seen[href] = true;

        let eps = "";
        a.select("span").forEach(function (s) {
            let t = String(s.text()).trim();
            if (!eps && /^\d+\s*集$/.test(t)) eps = t;
        });
        let status = a.select(".aio-st").text().trim();
        eps = eps.replace(/\s*集$/, " tập");
        if (/已完[結结]/.test(status)) status = "Hoàn thành";
        else if (/更新中/.test(status)) status = "Đang cập nhật";
        let tag = eps;
        if (status) tag = tag ? tag + " | " + status : status;

        items.push({
            name: name,
            cover: img ? absUrl(img.attr("src")) : "",
            link: absUrl(href),
            description: a.select(".aio-cs").text().trim(),
            tag: tag
        });
    });
    return items;
}

// ---------- DICH (Google) + du phong Han Viet ----------
let _phienam = null;
function hanVietFallback(s) {
    if (!/[\u4e00-\u9fff]/.test(s)) return s;
    if (!_phienam) {
        try {
            load('phienam.js');
            _phienam = PHIENAM;
        } catch (e) {
            _phienam = {};
        }
    }
    return s.replace(/[\u4e00-\u9fff]+/g, function (run) {
        let words = [];
        for (let i = 0; i < run.length; i++) {
            let w = _phienam[run.charAt(i)];
            if (w) words.push(w.charAt(0).toUpperCase() + w.substring(1));
        }
        return words.length ? words.join(" ") : run;
    });
}

function googleLines(lines) {
    let url = "https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=vi&dt=t&q="
        + encodeURIComponent(lines.join("\n"));
    let res = fetch(url, { headers: { "User-Agent": UserAgent.chrome() }, timeout: 20000 });
    if (!res.ok) return null;
    let segs = res.json()[0] || [];
    let out = segs.map(function (s) { return s[0] || ""; }).join("").split("\n");
    while (out.length > lines.length && !String(out[out.length - 1]).trim()) out.pop();
    return out.length === lines.length ? out : null;
}

// Dich mang chuoi Trung -> Viet. Loi thi giu nguyen goc. Chuoi dai duoc cat theo cau.
function translateTexts(texts) {
    let result = texts.slice();
    try {
        let units = [];
        texts.forEach(function (t, ti) {
            t = String(t || "").replace(/[\r\n]+/g, " ").trim();
            if (!t || !/[\u3400-\u9fff\u3040-\u30ff]/.test(t)) return;
            let parts = t.match(/[^。！？!?；;]+[。！？!?；;]?/g) || [t];
            let cur = "";
            parts.forEach(function (p) {
                if (cur && (cur + p).length > 500) { units.push({ ti: ti, s: cur }); cur = ""; }
                cur += p;
            });
            if (cur) units.push({ ti: ti, s: cur });
        });
        if (!units.length) return result;

        let batches = [];
        let batch = [];
        let size = 0;
        units.forEach(function (u) {
            if (batch.length && size + u.s.length > 700) { batches.push(batch); batch = []; size = 0; }
            batch.push(u);
            size += u.s.length;
        });
        if (batch.length) batches.push(batch);

        let acc = {};
        batches.forEach(function (b) {
            let lines = b.map(function (u) { return u.s; });
            let out = null;
            try { out = googleLines(lines); } catch (e) { out = null; }
            if (!out) {
                out = lines.slice(0, 25).map(function (l) {
                    try { return (googleLines([l]) || [l])[0]; } catch (e) { return l; }
                });
                while (out.length < lines.length) out.push(lines[out.length]);
            }
            b.forEach(function (u, i) {
                acc[u.ti] = (acc[u.ti] || "") + String(out[i] || u.s).trim() + " ";
            });
        });
        for (let k in acc) {
            let t = acc[k].trim();
            if (t) result[k] = hanVietFallback(t);
        }
    } catch (e) {
    }
    return result;
}

function translateTitles(items) {
    let names = items.map(function (i) { return i.name; });
    let descs = items.map(function (i) { return i.description || ""; });
    let n = translateTexts(names);
    let d = translateTexts(descs);
    items.forEach(function (it, i) {
        it.name = n[i];
        if (it.description) it.description = d[i];
    });
    return items;
}

function slugFromUrl(url) {
    let m = String(url).match(/\/videos\/([^\/?#]+)/);
    if (!m) return "";
    try {
        return decodeURIComponent(m[1]);
    } catch (e) {
        return m[1];
    }
}
