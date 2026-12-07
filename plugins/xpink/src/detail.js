load('config.js');

function execute(url) {
    var q = parseQuery(url);
    if (!q.u) return Response.error("Link video không hợp lệ");
    var post = (((url + "").split("?")[0]).match(/\/v\/(\d+)/) || [0, ""])[1];
    var author = q.a || "";
    var desc = [];
    if (q.w && q.w !== "0") desc.push("Lượt xem: " + fmtNum(q.w));
    if (q.s && q.s !== "0") desc.push("Lượt lưu trên XPINK: " + q.s);
    var dur = fmtDur(q.d);
    if (dur) desc.push("Thời lượng: " + dur);
    if (post && (q.r || "").indexOf("xpink") !== -1) desc.push("Bài gốc: https://x.com/i/status/" + post);
    if (q.r) desc.push("Nguồn: " + q.r.replace(/^https?:\/\//, ""));
    desc.push("Link video: " + q.u);
    if (q.m) desc.push("Playback: " + q.m);
    if (q.c) desc.push("Trang gốc: " + q.c);
    return Response.success({
        name: (author ? "@" + author : "Video") + (post ? " · " + post : ""),
        cover: q.t || "",
        host: BASE_URL,
        author: author,
        description: desc.join("<br>"),
        ongoing: false,
        format: "series",
        genres: [],
        suggests: [{ title: "Video khác", input: url, script: "suggest.js" }]
    });
}
