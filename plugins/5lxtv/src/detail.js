load('config.js');

function meta(doc, prop) {
    let el = doc.select("meta[property=" + prop + "]").first();
    if (!el) el = doc.select("meta[name=" + prop + "]").first();
    return el ? String(el.attr("content") || "").trim() : "";
}

function execute(url) {
    url = normalizeUrl(url);
    let response = fetch(url);
    if (!response.ok) return Response.error("HTTP " + response.status);
    let doc = response.html();

    let name = "";
    let h1 = doc.select("h1").first();
    if (h1) name = String(h1.text()).trim();
    if (!name) name = meta(doc, "og:title");
    if (!name) name = String(doc.select("title").text());
    name = name.replace(/\s*[-|]\s*5lxtv\s*$/i, "").trim();

    let cover = absUrl(meta(doc, "og:image"));
    let description = meta(doc, "og:description") || meta(doc, "description");

    // Thẻ / diễn viên nếu có
    let genres = [];
    let seen = {};
    doc.select("a[href^=/ai-drama?t=], a[href^=/tags/], a[href^=/actors/]").forEach(function (a) {
        let href = String(a.attr("href") || "");
        let title = a.text().trim();
        if (!href || !title || seen[href]) return;
        seen[href] = true;
        genres.push({ title: title, input: href, script: "list.js" });
    });

    let info = [];
    let page = String(doc.text());
    let eps = page.match(/(\d+)\s*集/);
    if (eps) info.push("Số tập: " + eps[1]);
    if (page.indexOf("已完結") >= 0) info.push("Tình trạng: Đã hoàn thành");
    else if (page.indexOf("更新中") >= 0) info.push("Tình trạng: Đang cập nhật");

    return Response.success({
        name: name,
        cover: cover,
        description: description,
        detail: info.join("\n"),
        url: url,
        type: "video",
        format: "series",
        ongoing: page.indexOf("已完結") < 0,
        nsfw: true,
        locale: "zh_TW",
        genres: genres,
        host: BASE_URL
    });
}
