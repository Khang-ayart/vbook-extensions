load('config.js');

function execute(url) {
    var q = parseQuery(url);
    if (!q.u) return Response.error("Không có link video");
    if (q.u.indexOf("webview:") === 0) return Response.success([{ title: "WebView [trang goc]", data: q.u }]);
    var res = (q.u.match(/\/(\d{3,4}x\d{3,4})\//) || [0, ""])[1];
    var short = q.u.replace(/^https?:\/\//, ""); short = short.substring(0, 28) + "…" + short.slice(-22);
    var tr = [{ title: short + " | " + (res ? "MP4 " + res : (/\.m3u8/i.test(q.u) ? "HLS" : "MP4")), data: q.u + (q.r ? "@@@" + q.r : "") }];
    if (/cdninstagram\.com|fbcdn\.net/.test(q.u)) {
        var b = q.u + "@@@" + (q.r || "");
        tr.push({ title: "IG-B Referer instagram", data: b + "@@@B" });
        tr.push({ title: "IG-C UA di dong", data: b + "@@@C" });
        tr.push({ title: "IG-D khong header", data: b + "@@@D" });
    }
    if (q.c) {
        var wv = { title: "WebView [trang goc]", data: "webview:" + q.c };
        if (!/instagram\.com|tiktok\.com|x\.com|twitter\.com/.test(q.c)) tr.push(wv);
    }
    return Response.success(tr);
}
