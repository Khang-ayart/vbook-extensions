load('config.js');

// Trang 2+ khong co link "trang sau" trong HTML (site cuon vo han), nen thu ?page=N.
// Neu site bo qua tham so (tra lai y trang 1) thi dung lai de khong lap vo han.
function execute(query, page) {
    let url;
    if (page) {
        url = normalizeUrl(page);
    } else {
        let value = String(query || "").trim();
        url = normalizeUrl(value || "/");
    }

    let response = http(url);
    if (!response.ok) return Response.error("HTTP " + response.status);
    let items = parseList(response.html());

    let n = pageOf(url);
    if (n > 1 && items.length) {
        let first = http(withPage(url, 1));
        if (first.ok) {
            let known = {};
            parseList(first.html()).forEach(function (i) { known[i.link] = true; });
            items = items.filter(function (i) { return !known[i.link]; });
        }
    }
    return Response.success(items, items.length ? withPage(url, n + 1) : "");
}
