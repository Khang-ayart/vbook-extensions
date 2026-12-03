load('config.js');

function meta(doc, prop) {
    let el = doc.select("meta[property=" + prop + "]").first();
    if (!el) el = doc.select("meta[name=" + prop + "]").first();
    return el ? String(el.attr("content") || "").trim() : "";
}

function formatDuration(sec) {
    sec = parseInt(sec, 10);
    if (!sec || sec < 0) return "";
    let h = Math.floor(sec / 3600);
    let m = Math.floor((sec % 3600) / 60);
    let s = sec % 60;
    let p = function (x) { return x < 10 ? "0" + x : "" + x; };
    return (h ? h + ":" + p(m) : m) + ":" + p(s);
}

function execute(url) {
    url = normalizeUrl(url);
    let response = http(url);
    if (!response.ok) return Response.error("HTTP " + response.status + " (" + url + ")");
    let html = String(response.text());
    let doc = Html.parse(html);

    // og:title = "<mo ta> - @user's Sex Reel On xfree.com – ..." -> chi lay mo ta
    let title = meta(doc, "og:title") || meta(doc, "twitter:title") || String(doc.select("title").text());
    let user = "";
    let mu = title.match(/\s+-\s+@(\S+?)(?:'s|’s)?\s/);
    if (mu) user = mu[1];
    let name = title.replace(/\s+-\s+@\S+[\s\S]*$/, "").trim();
    if (!name) name = String(doc.select("h1.description").text()).trim();
    if (!name) name = "Video " + videoId(url);

    let cover = absUrl(meta(doc, "og:image") || meta(doc, "twitter:image"));

    let creator = String(doc.select(".aside-content .title").first() ? doc.select(".aside-content .title").first().text() : "").trim();
    let creatorLink = "";
    let ca = doc.select(".aside-content a.avatar").first();
    if (ca) creatorLink = String(ca.attr("href") || "");
    if (!creatorLink && user) creatorLink = "/" + user;

    let info = [];
    if (creator || user) info.push("Kênh: " + (creator || "@" + user));
    let dur = formatDuration(meta(doc, "og:video:duration"));
    if (dur) info.push("Thời lượng: " + dur);
    let views = String(doc.select(".aside-content .stat strong").first() ? doc.select(".aside-content .stat strong").first().text() : "").trim();
    if (views) info.push("Lượt xem: " + views);

    let genres = [];
    let seen = {};
    if (creatorLink && creatorLink.charAt(0) === "/") {
        genres.push({ title: "@" + (user || creatorLink.substring(1)), input: creatorLink, script: "list.js" });
        seen[creatorLink] = true;
    }
    doc.select("a[href^=/tag/]").forEach(function (a) {
        let href = String(a.attr("href") || "");
        let t = a.text().trim();
        if (!href || !t || seen[href]) return;
        seen[href] = true;
        genres.push({ title: "#" + t, input: href, script: "list.js" });
    });

    return Response.success({
        name: name,
        cover: cover,
        description: genres.filter(function (g) { return g.title.charAt(0) === "#"; })
            .map(function (g) { return g.title; }).join(" "),
        detail: info.join("\n"),
        url: BASE_URL + "/video?id=" + videoId(url),
        type: "video",
        format: "series",
        ongoing: false,
        nsfw: true,
        locale: "en_US",
        genres: genres,
        host: BASE_URL
    });
}
