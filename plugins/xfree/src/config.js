let BASE_URL = "https://www.xfree.com";
try {
    if (DOMAIN) {
        BASE_URL = String(DOMAIN).replace(/\/+$/, "");
    }
} catch (error) {
}

// Moi request deu gia lap trinh duyet
function http(url, extra) {
    let headers = {
        "User-Agent": UserAgent.chrome(),
        "Referer": BASE_URL + "/",
        "Accept-Language": "en-US,en;q=0.9,vi;q=0.8"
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
    if (value.charAt(0) === "?") return BASE_URL + "/" + value;
    return value.replace(/^(?:https?:\/\/)?(?:[^@\n]+@)?(?:www\.)?([^:\/\n?]+)/img, BASE_URL);
}

function absUrl(u) {
    u = String(u || "").trim();
    if (!u) return "";
    if (u.indexOf("//") === 0) return "https:" + u;
    if (/^https?:\/\//i.test(u)) return u;
    return BASE_URL + (u.charAt(0) === "/" ? "" : "/") + u;
}

function videoId(url) {
    let m = String(url).match(/[?&]id=(\d+)/);
    return m ? m[1] : "";
}

// Doi/ghep tham so page=N, giu nguyen cac tham so khac (q=, ...)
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
    if (n > 1) params.push("page=" + n);
    return params.length ? path + "?" + params.join("&") : path;
}

function pageOf(url) {
    let m = String(url).match(/[?&]page=(\d+)/);
    return m ? parseInt(m[1], 10) : 1;
}

function formatViews(v) {
    v = String(v || "").trim();
    return v ? v + " lượt xem" : "";
}

// Luoi video: <div class="wall__item"><a class="wall__item__media" href="/video?id=ID&title=slug"> ...
function parseList(doc) {
    let items = [];
    let seen = {};
    doc.select(".wall__item").forEach(function (el) {
        let a = el.select("a.wall__item__media").first();
        if (!a) a = el.select("a[href^=/video?id=]").first();
        if (!a) return;
        let href = String(a.attr("href") || "");
        let id = videoId(href);
        if (!id || seen[id]) return;
        seen[id] = true;

        // Mo ta = tieu de + cac hashtag (dung sau " #")
        let name = String(el.select(".description").text() || "").replace(/\s+/g, " ").trim();
        name = name.split(/\s#/)[0].replace(/^#.*$/, "").trim();
        if (!name) {
            let m = href.match(/[?&]title=([^&]+)/);
            if (m) {
                try {
                    name = decodeURIComponent(m[1]).replace(/-+/g, " ").trim();
                } catch (e) {
                    name = m[1].replace(/-+/g, " ").trim();
                }
            }
        }
        let user = String(el.select(".username").text() || "").replace(/\s+/g, " ").trim();
        if (!name) name = user ? user + " #" + id : "Video " + id;

        let img = el.select("img[data-type=poster]").first();
        if (!img) img = el.select("img").first();
        let cover = img ? absUrl(img.attr("src") || img.attr("data-src")) : "";

        let views = String(el.select(".video-attribute--count span").first() ? el.select(".video-attribute--count span").first().text() : "").trim();

        items.push({
            name: name,
            cover: cover,
            link: BASE_URL + "/video?id=" + id,
            description: user,
            tag: formatViews(views)
        });
    });
    return items;
}

// Lay link mp4 tu trang video (meta og:video -> twitter:player:stream -> JSON-LD -> doan tu uuid anh bia)
function findStream(doc, html) {
    let sel = [
        "meta[property=og:video:secure_url]",
        "meta[property=og:video]",
        "meta[name=twitter:player:stream]"
    ];
    for (let i = 0; i < sel.length; i++) {
        let el = doc.select(sel[i]).first();
        let v = el ? String(el.attr("content") || "").trim() : "";
        if (v) return absUrl(v);
    }
    let m = String(html).match(/"contentUrl"\s*:\s*"([^"]+\.mp4[^"]*)"/);
    if (m) return m[1].replace(/\\u002F/g, "/").replace(/&amp;/g, "&");
    m = String(html).match(/https:\/\/cdn\.xfree\.com\/[^"'\s<>\\]+\/full\.mp4/);
    if (m) return m[0];
    // Du phong: cdn.xfree.com/xfree-prod/<c1>/<c2>/<c3>/<uuid>/full.mp4
    m = String(html).match(/thumbs\.xfree\.com\/[a-z_]+(?:\/[a-z_]+)?\/([0-9a-f]{8}-[0-9a-f-]{27})_0\./i);
    if (m) {
        let u = m[1];
        return "https://cdn.xfree.com/xfree-prod/" + u.charAt(0) + "/" + u.charAt(1) + "/" + u.charAt(2) + "/" + u + "/full.mp4";
    }
    return "";
}
