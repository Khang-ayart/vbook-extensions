load("config.js");
// Phát video YouTube bằng trình nhúng (webview)
function execute(data) {
    var id = "";
    try { id = JSON.parse(data).id; } catch (e) { id = idFromUrl(data); }
    if (!id) return Response.error("Không xác định được video.");
    if (DEAD[id]) return Response.error("Video này đã bị gỡ hoặc không cho nhúng.");
    var embed = "https://www.youtube-nocookie.com/embed/" + id + "?rel=0&autoplay=1&playsinline=1";
    var html = '<iframe src="' + embed + '" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>';
    return Response.success({
        type: "webview",
        data: JSON.stringify({data: html, host: SITE, embed: embed}),
        host: filmUrl(id)
    });
}
