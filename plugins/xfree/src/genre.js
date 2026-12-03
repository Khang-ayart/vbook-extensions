load('config.js');

// Playlist (thanh dieu huong) + cac the (tag) pho bien lay tu trang chu
function execute() {
    let genres = [
        { title: "Thịnh hành", input: "/", script: "list.js" },
        { title: "Tất cả", input: "/all", script: "list.js" },
        { title: "Gay", input: "/gay", script: "list.js" },
        { title: "Trans", input: "/trans", script: "list.js" }
    ];

    let response = http(BASE_URL + "/");
    if (!response.ok) return Response.success(genres);
    let doc = response.html();

    let seen = {};
    doc.select("a[href^=/playlist/]").forEach(function (a) {
        let href = String(a.attr("href") || "");
        let title = String(a.select(".playlist__label").text() || a.text()).trim();
        if (!href || !title || seen[href]) return;
        seen[href] = true;
        genres.push({ title: "Playlist: " + title, input: href, script: "list.js" });
    });

    doc.select("a[href^=/tag/]").forEach(function (a) {
        let href = String(a.attr("href") || "");
        let title = a.text().trim();
        if (!href || !title || seen[href]) return;
        if (/teen/i.test(title) || /teen/i.test(href)) return;
        seen[href] = true;
        genres.push({ title: "#" + title, input: href, script: "list.js" });
    });

    return Response.success(genres);
}
