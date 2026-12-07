load('config.js');

// Trang khong co o tim kiem; loc theo ten tac gia (@abc) hoac ma bai dang trong bang xep hang 24 gio / 1 tuan cua tung trang
function execute(key, page) {
    key = ((key || "") + "").trim().replace(/^@/, "").toLowerCase();
    if (!key) return Response.success([]);
    var out = [], seen = {};
    for (var i = 0; i < SECTIONS.length; i++) {
        var sc = SECTIONS[i];
        if (sc.api !== "day" && sc.api !== "week") continue;
        var items = itemsFromHtml(getText(sc.url));
        for (var k = 0; k < items.length; k++) {
            var it = items[k];
            var hay = ((it.author || "") + " " + (it.post || "")).toLowerCase();
            if (hay.indexOf(key) === -1) continue;
            var b = toBook(it, sc.base);
            if (b && !seen[b.link]) { seen[b.link] = 1; out.push(b); }
        }
    }
    return Response.success(out, null);
}
