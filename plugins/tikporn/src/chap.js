load('config.js');

function execute(url) {
    let m = String(url).match(/\/clip\/([A-Za-z0-9]+)/);
    if (!m) return Response.error("Link clip khong hop le");
    return Response.success(clipSources(m[1]).map(function (s) {
        return { title: s.title, data: JSON.stringify({ url: s.url }) };
    }));
}
