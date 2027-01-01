let BASE_URL = "https://fanxxx.org";
try {
    if (DOMAIN) {
        BASE_URL = String(DOMAIN).replace(/\/+$/, "");
    }
} catch (error) {
}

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

function absUrl(u) {
    u = String(u || "").trim();
    if (!u) return "";
    if (u.indexOf("//") === 0) return "https:" + u;
    if (/^https?:\/\//i.test(u)) return u;
    return BASE_URL + (u.charAt(0) === "/" ? "" : "/") + u;
}

// Ghep lai ve ten mien dang dung (phong khi site doi domain)
function normalizeUrl(url) {
    let value = String(url || "").trim();
    if (!value) return BASE_URL + "/";
    if (value.charAt(0) === "/") return BASE_URL + value;
    if (value.charAt(0) === "?") return BASE_URL + "/" + value;
    return value.replace(/^(?:https?:\/\/)?(?:[^@\n]+@)?(?:www\.)?fanxxx\.org/i, BASE_URL);
}

// Luoi video cua theme Ultimatube: <article class="thumb-block"><a href title> ...
function parseList(doc) {
    let items = [];
    let seen = {};
    doc.select("article.thumb-block").forEach(function (el) {
        let a = el.select("a[href]").first();
        if (!a) return;
        let link = absUrl(a.attr("href"));
        if (!link || seen[link]) return;
        seen[link] = true;

        let name = String(el.select("span.title").text() || a.attr("title") || "").replace(/\s+/g, " ").trim();
        if (!name) return;

        let img = el.select("img").first();
        let cover = "";
        if (img) cover = absUrl(img.attr("data-src") || img.attr("src"));

        let views = String(el.select(".views").text() || "").replace(/\s+/g, " ").trim();
        let rating = String(el.select(".rating").text() || "").replace(/\s+/g, " ").trim();
        let tag = [];
        if (views) tag.push(views + " view");
        if (rating) tag.push(rating);

        items.push({
            name: name,
            cover: cover,
            link: link,
            description: tag.join(" · "),
            tag: ""
        });
    });
    return items;
}

// Trang ke tiep: link "Next" hoac so trang ngay sau trang hien tai (.pagination, WordPress: /page/N/)
function nextPage(doc) {
    let next = "";
    let afterCurrent = false;
    doc.select(".pagination a").forEach(function (a) {
        if (next) return;
        let href = String(a.attr("href") || "");
        if (String(a.text()).trim().toLowerCase() === "next" && href) {
            next = href;
        } else if (afterCurrent && href && /^\d+$/.test(String(a.text()).trim())) {
            next = href;
        }
        if (String(a.attr("class") || "").indexOf("current") >= 0) afterCurrent = true;
    });
    return next ? absUrl(next) : "";
}
