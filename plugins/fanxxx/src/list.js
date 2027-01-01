load('config.js');

function execute(query, page) {
    let url = page ? normalizeUrl(page) : normalizeUrl(String(query || "").trim() || "/");
    let response = http(url);
    if (!response.ok) return Response.error("HTTP " + response.status + " (" + url + ")");
    let doc = response.html();
    return Response.success(parseList(doc), nextPage(doc));
}
