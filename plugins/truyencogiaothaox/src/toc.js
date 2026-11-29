load("util.js");

function parse(doc) {
    let chapters = [];
    doc.select("li.wp-manga-chapter, .wp-manga-chapter").forEach(function(el) {
        let a = el.select("a").first();
        let name = a.text().trim();
        let link = a.attr("href");
        if (name && link) chapters.push({name: name, url: link});
    });
    return chapters;
}

function post(url, referer, body) {
    let opt = {
        method: "POST",
        headers: {
            "User-Agent": UA,
            "Referer": referer,
            "X-Requested-With": "XMLHttpRequest",
            "Content-Type": "application/x-www-form-urlencoded; charset=UTF-8"
        },
        body: body || {}
    };
    if (typeof COOKIE !== "undefined" && COOKIE) opt.headers["Cookie"] = COOKIE;
    let res = fetch(url, opt);
    return res.ok ? parse(res.html()) : [];
}

function execute(url) {
    url = url.replace(/\/?$/, "/");
    let doc = getHtml(url);
    let chapters = parse(doc);

    if (chapters.length === 0) {
        // Kiểu mới của Madara
        chapters = post(url + "ajax/chapters/", url, {});
    }
    if (chapters.length === 0) {
        // Kiểu cũ: admin-ajax
        let id = doc.select("#manga-chapters-holder").attr("data-id") || doc.select(".rating-post-id").attr("value");
        if (id) chapters = post(SITE + "/wp-admin/admin-ajax.php", url, {action: "manga_get_chapters", manga: id});
    }
    if (chapters.length === 0) {
        return Response.error("Không lấy được danh sách chương (AJAX trả về rỗng).");
    }
    chapters.reverse(); // mới nhất trước -> chương 1 ở đầu
    return Response.success(chapters);
}
