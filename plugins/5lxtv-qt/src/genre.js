load('config.js');

// Thể loại = các thẻ (?t=...) của mục phim ngắn + các kênh chính
function execute() {
    let genres = [
        { title: "Phim ngắn (tất cả)", input: "/ai-drama", script: "list.js" },
        { title: "Có mã", input: "/censored", script: "list.js" },
        { title: "Không che", input: "/decensored", script: "list.js" },
        { title: "Phụ đề Trung", input: "/chinese", script: "list.js" },
        { title: "Quay lén", input: "/selfie", script: "list.js" },
        { title: "NTR", input: "/cuckold", script: "list.js" },
        { title: "AV nội địa", input: "/exclusive", script: "list.js" }
    ];

    let response = http(BASE_URL + "/ai-drama");
    if (!response.ok) return Response.success(genres);
    let doc = response.html();

    let seen = {};
    let tags = [];
    doc.select("a[href^=/ai-drama?t=]").forEach(function (a) {
        let href = String(a.attr("href") || "");
        let title = a.text().trim();
        if (!href || !title || seen[href]) return;
        seen[href] = true;
        tags.push({ title: title, input: href });
    });
    let vi = translateTexts(tags.map(function (t) { return t.title; }));
    tags.forEach(function (t, i) {
        genres.push({ title: "Phim ngắn: " + vi[i], input: t.input, script: "list.js" });
    });

    return Response.success(genres);
}
