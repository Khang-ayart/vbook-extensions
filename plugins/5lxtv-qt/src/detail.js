load('config.js');

function meta(doc, prop) {
    let el = doc.select("meta[property=" + prop + "]").first();
    if (!el) el = doc.select("meta[name=" + prop + "]").first();
    return el ? String(el.attr("content") || "").trim() : "";
}

function execute(url) {
    url = normalizeUrl(url);
    let response = http(url);
    if (!response.ok) return Response.error("HTTP " + response.status + " (" + url + ")");
    let doc = response.html();

    // Tieu de trang tap: "Ten phim · Tap N" -> chi lay ten phim
    let name = "";
    let h1 = doc.select("h1").first();
    if (h1) name = String(h1.text()).trim();
    if (!name) name = String(doc.select("title").text());
    name = name.replace(/\s*[-|]\s*5lxtv\s*$/i, "")
        .replace(/\s*[·•]\s*第\s*\d+\s*集\s*$/, "")
        .trim();

    let cover = "";
    let player = doc.select("video#player").first();
    if (player) cover = absUrl(player.attr("poster"));
    if (!cover) cover = absUrl(meta(doc, "og:image"));

    let description = doc.select(".aio-sd-t").text().trim();
    if (!description) description = meta(doc, "og:description") || meta(doc, "description");

    let info = [];
    let total = doc.select(".aio-sd-n").text().trim();
    if (total) info.push("Số tập: " + total.replace(/^全\s*/, ""));
    let status = doc.select(".aio-sd .aio-st").text().trim();
    let finished = status.indexOf("已完結") >= 0 || status.indexOf("已完结") >= 0;
    if (status) info.push("Tình trạng: " + (finished ? "Đã hoàn thành" : "Đang cập nhật"));

    let genres = [];
    let seen = {};
    doc.select("a[href^=/ai-drama?t=], a[href^=/tags/], a[href^=/actors/]").forEach(function (a) {
        let href = String(a.attr("href") || "");
        let title = a.text().trim();
        if (!href || !title || seen[href]) return;
        seen[href] = true;
        genres.push({ title: title, input: href, script: "list.js" });
    });

    // Dich ten, gioi thieu va the (noi dung phim khong dich)
    let tr = translateTexts([name, description].concat(genres.map(function (g) { return g.title; })));
    name = tr[0];
    description = tr[1];
    genres.forEach(function (g, i) { g.title = tr[i + 2]; });

    return Response.success({
        name: name,
        cover: cover,
        description: description,
        detail: info.join("\n"),
        url: url,
        type: "video",
        format: "series",
        ongoing: !finished,
        nsfw: true,
        locale: "zh_TW",
        genres: genres,
        host: BASE_URL
    });
}
