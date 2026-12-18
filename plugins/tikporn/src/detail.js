load('config.js');

// Site khong co trang rieng cho tung clip => dung id RedGIFs + ten kenh nam trong link /clip/<id>?u=<kenh>
function execute(url) {
    let m = String(url).match(/\/clip\/([A-Za-z0-9]+)/);
    if (!m) return Response.error("Link clip khong hop le");
    let id = m[1];
    let u = String(url).match(/[?&]u=([^&#]+)/);
    let user = "";
    if (u) {
        try { user = decodeURIComponent(u[1]); } catch (e) { user = u[1]; }
    }

    let genres = [];
    if (user) genres.push({ title: "@" + user, input: "/creator/" + user, script: "list.js" });

    return Response.success({
        name: user ? "@" + user : "Clip " + id,
        cover: clipCover(id),
        description: "Clip RedGIFs: " + id,
        detail: user ? "Kênh: @" + user : "",
        url: clipLink(id, user),
        type: "video",
        format: "series",
        ongoing: false,
        nsfw: true,
        locale: "en_US",
        genres: genres,
        host: BASE_URL
    });
}
