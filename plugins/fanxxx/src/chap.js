load('config.js');

// Giai goi "eval(function(p,a,c,k,e,d){...})" (p.a.c.k.e.r) thuong gap o cac trinh phat nhung
function unpack(src) {
    try {
        let m = src.match(/\}\('([\s\S]*?)',\s*(\d+),\s*(\d+),\s*'([\s\S]*?)'\.split\('\|'\)/);
        if (!m) return "";
        let p = m[1].replace(/\\'/g, "'").replace(/\\\\/g, "\\");
        let a = parseInt(m[2], 10), c = parseInt(m[3], 10), k = m[4].split("|");
        let enc = function (n) {
            return (n < a ? "" : enc(Math.floor(n / a))) + ((n = n % a) > 35 ? String.fromCharCode(n + 29) : n.toString(36));
        };
        let d = {};
        while (c--) d[enc(c)] = k[c] || enc(c);
        return p.replace(/\b\w+\b/g, function (w) { return d[w] || w; });
    } catch (e) {
        return "";
    }
}

function cleanUrl(u) {
    return String(u).replace(/\\\//g, "/").replace(/\\u002F/gi, "/").replace(/&amp;/g, "&");
}

// Tim link m3u8/mp4 trong trang nhung (ca ban da giai goi)
function findMedia(html) {
    let texts = [html];
    let un = unpack(html);
    if (un) texts.push(un);
    let re = /https?:(?:\\?\/){2}[^"'\s<>\\]+?\.(?:m3u8|mp4)(?:\?[^"'\s<>\\]*)?/ig;
    for (let i = 0; i < texts.length; i++) {
        let hits = texts[i].match(re);
        if (hits && hits.length) {
            // uu tien m3u8 (master) truoc mp4
            for (let j = 0; j < hits.length; j++) if (/\.m3u8/i.test(hits[j])) return cleanUrl(hits[j]);
            return cleanUrl(hits[0]);
        }
        let m = texts[i].match(/["']?(?:file|src|source|hls|url)["']?\s*[:=]\s*["']([^"']+\.(?:m3u8|mp4)[^"']*)["']/i);
        if (m) return cleanUrl(m[1]);
    }
    return "";
}

// Trinh phat vidara.so: filecode = doan cuoi cua duong dan; trang nhung goi POST /api/stream
// body {filecode, device, codecs} -> tra ve {streaming_url, title, thumbnail, subtitles, ...}
function vidaraStream(embed) {
    let m = embed.match(/^(https?:\/\/[^\/]+)\/(?:[a-z]+\/)*([^\/?#]+)(\?[^#]*)?/i);
    if (!m) return "";
    let origin = m[1], code = m[2], qs = m[3] || "";
    let api = origin + "/api/stream" + qs.replace(/([?&])filecode=[^&]*&?/g, "$1").replace(/[?&]$/, "");
    let r = fetch(api, {
        method: "POST",
        headers: {
            "User-Agent": UserAgent.chrome(),
            "Content-Type": "application/json",
            "Accept": "application/json, text/plain, */*",
            "Referer": embed,
            "Origin": origin
        },
        body: JSON.stringify({ filecode: code, device: "android", codecs: [] }),
        timeout: 30000
    });
    if (!r.ok) return "";
    let j;
    try {
        j = r.json();
    } catch (e) {
        return "";
    }
    let u = j && (j.streaming_url || j.stream_url || j.url);
    if (!u) return "";
    u = String(u);
    if (u.indexOf("//") === 0) u = "https:" + u;
    else if (u.charAt(0) === "/") u = origin + u;
    return u;
}

function execute(url) {
    url = normalizeUrl(url);
    let response = http(url);
    if (!response.ok) return Response.error("HTTP " + response.status + " (" + url + ")");
    let doc = response.html();

    // Trang bai viet nhung trinh phat qua <iframe> (hien la vidara.so)
    let embeds = [];
    doc.select(".responsive-player iframe, .video-player iframe").forEach(function (f) {
        let s = absUrl(f.attr("src") || f.attr("data-src"));
        if (s && embeds.indexOf(s) < 0) embeds.push(s);
    });
    if (!embeds.length) {
        let m = String(response.text()).match(/itemprop="embedURL"\s+content="([^"]+)"/i);
        if (m) embeds.push(absUrl(m[1]));
    }
    if (!embeds.length) return Response.error("Khong tim thay trinh phat trong trang (doi cau truc?)");

    let sources = [];
    embeds.forEach(function (e, i) {
        let host = e.replace(/^https?:\/\/(?:www\.)?([^\/]+).*$/, "$1");
        let media = "";
        try {
            media = vidaraStream(e);
        } catch (err) {
        }
        if (!media) try {
            let r = fetch(e, {
                headers: {
                    "User-Agent": UserAgent.chrome(),
                    "Referer": BASE_URL + "/",
                    "Accept-Language": "en-US,en;q=0.9"
                },
                timeout: 30000
            });
            if (r.ok) media = findMedia(String(r.text()));
        } catch (err) {
        }
        if (media) {
            sources.push({
                title: embeds.length > 1 ? "Nguồn " + (i + 1) + " (" + host + ")" : host,
                data: JSON.stringify({ url: media, embed: e })
            });
        }
    });

    if (!sources.length) {
        return Response.error("Khong lay duoc link phat tu " + embeds[0] + " (trinh phat an link / can API rieng). Gui trang nhung de cap nhat script.");
    }
    return Response.success(sources);
}
