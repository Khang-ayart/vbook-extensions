load('config.js');

function execute(query, page) {
    let url = page ? normalizeUrl(page) : normalizeUrl(String(query || "").trim() || "/");
    return listPage(url);
}
