load('config.js');

// Trang tap co san danh sach tap trong script: var EPS=[{"n":1,"s":"ai-xxx-01","h":"/videos/ai-xxx-01",...}], CUR=0
function parseEps(html) {
    let m = String(html).match(/EPS\s*=\s*(\[[\s\S]*?\])\s*,\s*CUR\s*=/);
    if (!m) return [];
    try {
        return JSON.parse(m[1]);
    } catch (e) {
        return [];
    }
}

function execute(url) {
    url = normalizeUrl(url);
    let response = http(url);
    if (!response.ok) return Response.error("HTTP " + response.status + " (" + url + ")");
    let html = String(response.text());

    let toc = [];
    let eps = parseEps(html);
    eps.forEach(function (e) {
        if (!e || !e.h) return;
        toc.push({
            name: "Tập " + e.n,
            url: BASE_URL + e.h,
            description: "",
            lock: false,
            pay: false
        });
    });

    if (toc.length === 0) {
        // Du phong: cac nut chon tap
        let doc = Html.parse(html);
        let seen = {};
        doc.select("#aio-chips a[href^=/videos/]").forEach(function (a, i) {
            let h = String(a.attr("href"));
            if (seen[h]) return;
            seen[h] = true;
            toc.push({
                name: "Tập " + (i + 1),
                url: BASE_URL + h,
                description: "",
                lock: false,
                pay: false
            });
        });
    }

    if (toc.length === 0) {
        toc.push({ name: "Tập 1", url: url, description: "", lock: false, pay: false });
    }
    return Response.success(toc);
}
