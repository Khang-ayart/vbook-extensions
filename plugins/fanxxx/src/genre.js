load('config.js');

function execute() {
    let genres = [
        { title: "Mới nhất", input: "/", script: "list.js" },
        { title: "Hay nhất", input: "/?filter=popular", script: "list.js" },
        { title: "Xem nhiều nhất", input: "/?filter=most-viewed", script: "list.js" },
        { title: "Dài nhất", input: "/?filter=longest", script: "list.js" },
        { title: "Ngẫu nhiên", input: "/?filter=random", script: "list.js" },
        { title: "China AV", input: "/category/china-av/", script: "list.js" },
        { title: "Chinese AV", input: "/category/chinese-av/", script: "list.js" },
        { title: "Tag: AI sex", input: "/tag/ai-sex/", script: "list.js" },
        { title: "Tag: Sex China", input: "/tag/sex-china/", script: "list.js" },
        { title: "Tag: JVID", input: "/tag/jvid/", script: "list.js" },
        { title: "Tag: 91porn", input: "/tag/tanhua/", script: "list.js" }
    ];

    // Dien vien: lay tu thanh ben trang chu (20 nguoi dau)
    try {
        let response = http(BASE_URL + "/");
        if (response.ok) {
            let seen = {};
            response.html().select(".aside-actors a[href*=/actor/]").forEach(function (a) {
                let href = String(a.attr("href") || "");
                let t = String(a.text()).trim();
                if (!href || !t || seen[href]) return;
                seen[href] = true;
                genres.push({ title: "Actor: " + t, input: href, script: "list.js" });
            });
        }
    } catch (e) {
    }
    return Response.success(genres);
}
