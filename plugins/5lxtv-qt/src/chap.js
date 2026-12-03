load('config.js');

// Trang tap khong ghi san link m3u8. Player cua site goi:
//   /api/play/<slug>?t=<t>&n=<n>   (tra ve noi dung m3u8)
// voi slug, t, n nam trong script cua trang tap (moi lan tai trang co token moi).
function execute(url) {
    url = normalizeUrl(url);
    let slug = slugFromUrl(url);
    if (!slug) return Response.error("URL khong hop le");

    let response = http(url);
    if (!response.ok) return Response.error("HTTP " + response.status + " (" + url + ")");
    let html = String(response.text());

    let t = "";
    let n = "";

    // Cach 1: bien rieng cua player (var slug / var t / var n)
    let mt = html.match(/var\s+t\s*=\s*(\d+)\s*;/);
    let mn = html.match(/var\s+n\s*=\s*["']([0-9a-f]+)["']\s*;/i);
    let ms = html.match(/var\s+slug\s*=\s*["']([^"']+)["']/);
    if (mt && mn && (!ms || ms[1] === slug)) {
        t = mt[1];
        n = mn[1];
    }

    // Cach 2: mang EPS, lay dung tap theo slug
    if (!t || !n) {
        let me = html.match(/EPS\s*=\s*(\[[\s\S]*?\])\s*,\s*CUR\s*=/);
        if (me) {
            try {
                JSON.parse(me[1]).forEach(function (e) {
                    if (e && e.s === slug) {
                        t = String(e.t);
                        n = String(e.k);
                    }
                });
            } catch (err) {
            }
        }
    }

    if (!t || !n) return Response.error("Khong tim thay token phat (trang doi cau truc, can cap nhat script)");

    return Response.success([
        {
            title: "Mặc định",
            data: JSON.stringify({ slug: slug, t: t, n: n, page: url })
        }
    ]);
}
