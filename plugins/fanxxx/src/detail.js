load('config.js');

function meta(doc, sel) {
    let el = doc.select(sel).first();
    return el ? String(el.attr("content") || "").trim() : "";
}

function execute(url) {
    url = normalizeUrl(url);
    let response = http(url);
    if (!response.ok) return Response.error("HTTP " + response.status + " (" + url + ")");
    let doc = response.html();

    let h1 = doc.select("h1[itemprop=name]").first();
    let name = h1 ? String(h1.text()).trim() : "";
    if (!name) name = meta(doc, "meta[itemprop=name]");
    if (!name) name = String(doc.select("title").text()).replace(/\s+-\s+FANXXX\.ORG\s*$/i, "").trim();

    let cover = absUrl(meta(doc, "meta[itemprop=thumbnailUrl]") || meta(doc, "meta[property=og:image]"));

    let genres = [];
    let seen = {};
    doc.select(".tags-list a").forEach(function (a) {
        let href = String(a.attr("href") || "");
        let t = String(a.text()).trim();
        if (!href || !t || seen[href]) return;
        seen[href] = true;
        genres.push({ title: t, input: href, script: "list.js" });
    });

    let info = [];
    let views = String(doc.select(".title-views .views").text() || "").trim();
    if (views) info.push("Lượt xem: " + views);
    let up = meta(doc, "meta[itemprop=uploadDate]");
    if (up) info.push("Đăng: " + up.substring(0, 10));
    let likes = String(doc.select(".likes_count").first() ? doc.select(".likes_count").first().text() : "").trim();
    let dislikes = String(doc.select(".dislikes_count").first() ? doc.select(".dislikes_count").first().text() : "").trim();
    if (likes) info.push("Thích / Không thích: " + likes + " / " + (dislikes || "0"));

    return Response.success({
        name: name,
        cover: cover,
        description: genres.map(function (g) { return "#" + g.title; }).join(" "),
        detail: info.join("\n"),
        url: url,
        type: "video",
        format: "series",
        ongoing: false,
        nsfw: true,
        locale: "en_US",
        genres: genres,
        host: BASE_URL
    });
}
