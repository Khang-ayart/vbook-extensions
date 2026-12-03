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

// Dich tieu de ngoai (Trung -> Viet) bang mot request gop; loi thi giu nguyen goc
function translateTitles(items) {
    try {
        let names = items.map(function (i) { return String(i.name).replace(/[\r\n]+/g, " "); });
        if (!names.length) return items;
        let url = "https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=vi&dt=t&q="
            + encodeURIComponent(names.join("\n"));
        let res = fetch(url, { headers: { "User-Agent": UserAgent.chrome() }, timeout: 20000 });
        if (!res.ok) return items;
        let segs = res.json()[0] || [];
        let out = segs.map(function (s) { return s[0] || ""; }).join("").split("\n");
        out = out.filter(function (s, idx) { return idx < names.length || s.trim(); });
        if (out.length !== names.length) return items;
        items.forEach(function (it, idx) {
            let t = String(out[idx] || "").trim();
            if (t) it.name = t;
        });
    } catch (e) {
    }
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
