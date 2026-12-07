load("config.js");
// Mỗi phim là một video YouTube → mục lục chỉ có 1 tập
function execute(url) {
    var id = idFromUrl(url);
    if (!id) return Response.error("Link phim không hợp lệ: " + url);
    var f = apiGet("/api/films/" + encodeURIComponent(id));
    var name = "Xem phim" + (f && f.dur ? " (" + f.dur + ")" : "");
    return Response.success([{name: name, url: filmUrl(id)}]);
}
