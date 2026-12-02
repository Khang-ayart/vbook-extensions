load('config.js');

// Slug dạng "ai-hyzs-01": tiền tố "ai-hyzs", tập "01".
// Lấy danh sách tập từ các liên kết cùng tiền tố; nếu không có, dựa vào "N 集".
function execute(url) {
    url = normalizeUrl(url);
    let slug = slugFromUrl(url);
    let m = slug.match(/^(.*?)-(\d+)$/);
    let prefix = m ? m[1] : slug;
    let width = m ? m[2].length : 2;

    let response = fetch(url);
    if (!response.ok) return Response.error("HTTP " + response.status);
    let doc = response.html();

    let found = {};
    doc.select("a[href^=/videos/]").forEach(function (a) {
        let s = slugFromUrl(a.attr("href"));
        let mm = s.match(/^(.*?)-(\d+)$/);
        if (mm && mm[1] === prefix) found[parseInt(mm[2], 10)] = s;
    });

    let nums = Object.keys(found).map(function (k) { return parseInt(k, 10); });
    let total = 0;
    let t = String(doc.text()).match(/(\d+)\s*集/);
    if (t) total = parseInt(t[1], 10);

    let max = nums.length ? Math.max.apply(null, nums) : 0;
    if (total > max) max = total;
    if (!m || max < 1) max = 1;

    let toc = [];
    for (let i = 1; i <= max; i++) {
        let n = String(i);
        while (n.length < width) n = "0" + n;
        let s = found[i] || (prefix + "-" + n);
        toc.push({
            name: "Tập " + i,
            url: BASE_URL + "/videos/" + s,
            description: "",
            lock: false,
            pay: false
        });
    }
    return Response.success(toc);
}
