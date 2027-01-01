load('config.js');

let DBG = [];
let BR_REF = "";
function dbg(t) {
    DBG.push(String(t).replace(/\s+/g, " ").substring(0, 160));
}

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

// Tim link m3u8/mp4 trong trang nhung (ca ban da giai goi). Ho tro:
//  - link tuyet doi .m3u8/.mp4 bat ky cho nao
//  - kieu StreamWish/Vidhide: links={"hls2":"https://...","hls4":"/stream/.../master.m3u8"}
//  - JWPlayer/Clappr: file:"...", sources:[{file:"..."}], src:"..."
function findMedia(html, origin) {
    let texts = [html];
    let un = unpack(html);
    if (un) texts.push(un);
    // nhieu trang dung eval long nhau: giai them 1 lan
    if (un) {
        let un2 = unpack(un);
        if (un2) texts.push(un2);
    }
    let abs = function (u) {
        u = cleanUrl(u);
        if (u.indexOf("//") === 0) return "https:" + u;
        if (u.charAt(0) === "/") return origin + u;
        return u;
    };
    let re = /https?:(?:\\?\/){2}[^"'\s<>]+?\.(?:m3u8|mp4)(?:\?[^"'\s<>\\]*)?/ig;
    for (let i = 0; i < texts.length; i++) {
        let t = texts[i];
        // 1) khoa hlsN / hls / file / src / source = "..." (ca duong dan tuong doi)
        let keyRe = /["']?(hls\d*|file|src|source|stream|playlist)["']?\s*[:=]\s*["']((?:https?:)?\\?\/[^"']+?\.(?:m3u8|mp4)[^"']*|\/[^"']+)["']/ig;
        let mm, best = "";
        while ((mm = keyRe.exec(t))) {
            let v = abs(mm[2]);
            if (/\.(?:m3u8|mp4)/i.test(v) || /^hls/i.test(mm[1])) {
                if (/\.m3u8/i.test(v) || /^hls/i.test(mm[1])) return v;
                if (!best) best = v;
            }
        }
        if (best) return best;
        // 2) link tuyet doi bat ky
        let hits = t.match(re);
        if (hits && hits.length) {
            for (let j = 0; j < hits.length; j++) if (/\.m3u8/i.test(hits[j])) return cleanUrl(hits[j]);
            return cleanUrl(hits[0]);
        }
    }
    return "";
}

// Trinh phat vidara.so: filecode = doan cuoi cua duong dan; trang nhung goi POST /api/stream
// body {filecode, device, codecs} -> tra ve {streaming_url, title, thumbnail, subtitles, ...}
function vidaraStream(embed) {
    let m = embed.match(/^(https?:\/\/[^\/]+)\/(?:[a-z]+\/)*([^\/?#]+)(\?[^#]*)?/i);
    if (!m) return "";
    let origin = m[1], code = m[2], qs = m[3] || "";
    if (!/vidara\./i.test(origin)) return "";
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
    if (!r.ok) {
        let t = "";
        try { t = r.text(); } catch (e0) {}
        dbg("api " + r.status + " " + t);
        return "";
    }
    let j;
    let raw = "";
    try {
        raw = String(r.text());
        j = JSON.parse(raw);
    } catch (e) {
        dbg("api khong phai JSON: " + raw);
        return "";
    }
    let u = j && (j.streaming_url || j.stream_url || j.url || (j.data && (j.data.streaming_url || j.data.url)));
    if (!u) {
        dbg("api 200 khong co link: " + raw);
        return "";
    }
    u = String(u);
    if (u.indexOf("//") === 0) u = "https:" + u;
    else if (u.charAt(0) === "/") u = origin + u;
    return u;
}

// Du phong cho trinh phat chay bang JS/ma hoa (vsembed, hgcloud...): mo bang trinh duyet an cua vBook,
// bam Play roi bat cac request m3u8/mp4 ma trinh phat tu tai.
function browserStream(embed) {
    let b = null;
    try {
        b = Engine.newBrowser();
        b.launch(embed, 5000);
        try {
            b.callJs("var q=['.vp-adgate','#player-button-container','.jw-icon-display','.jw-display-icon-container','video'];" +
                "for(var i=0;i<q.length;i++){var e=document.querySelector(q[i]);if(e){try{e.click();}catch(x){}}}", 4000);
        } catch (e1) {
        }
        let list = [];
        try {
            list = b.urls();
        } catch (e2) {
        }
        if (typeof list === "string") list = list.split(/\s+/);
        dbg("browser bat " + (list ? list.length : 0) + " request: " + (list || []).slice(-4).join(" ; "));
        let mp4 = "", token = "", other = "";
        let embedHost = embed.replace(/^https?:\/\/([^\/]+).*$/, "$1");
        let staticRe = /\.(?:js|css|png|jpe?g|gif|webp|svg|ico|woff2?|ttf|map|json|vtt|html?)(\?|$)/i;
        let adRe = /googleapis|gstatic|googletagmanager|google-analytics|cloudflare|doubleclick|adservice|imasdk|facebook/i;
        BR_REF = "";
        for (let i = 0; i < list.length; i++) {
            let u = String(list[i]);
            if (!/^https?:\/\//i.test(u)) continue;
            let host = u.replace(/^https?:\/\/([^\/]+).*$/, "$1");
            // trang phat that (vsembed...) = goc cua request /api/ -> dung lam Referer
            if (!BR_REF && /\/api\//.test(u) && host !== embedHost) BR_REF = u.replace(/^(https?:\/\/[^\/]+).*$/, "$1") + "/";
            if (/\.m3u8(\?|$)/i.test(u)) return u;
            if (!mp4 && /\.mp4(\?|$)/i.test(u) && !/poster|thumb|preview/i.test(u)) mp4 = u;
            // dang /s/<ma> tren ten mien la (playlist khong co duoi file)
            if (!token && /^https?:\/\/[^\/]+\/s\/[A-Za-z0-9_-]{8,}\/?$/.test(u) && host !== embedHost) token = u;
            if (!other && host !== embedHost && !staticRe.test(u) && !adRe.test(u) && !/\/api\//.test(u) && /\/[A-Za-z0-9_-]{8,}(\?|$)/.test(u)) other = u;
        }
        if (mp4) return mp4;
        if (token) return token;
        return other;
    } catch (e) {
        dbg("browser loi: " + e);
        return "";
    } finally {
        try {
            if (b) b.close();
        } catch (e3) {
        }
    }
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
    doc.select(".video-player-area [data-src], .video-player-area [data-embed], .video-player-area [data-iframe], .video-player-area [data-url]").forEach(function (el) {
        ["data-src", "data-embed", "data-iframe", "data-url"].forEach(function (k) {
            let v = String(el.attr(k) || "");
            if (/^(?:https?:)?\/\/[^\s]+\/(?:e|embed|v|f)\//i.test(v)) {
                v = absUrl(v);
                if (embeds.indexOf(v) < 0) embeds.push(v);
            }
        });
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
        BR_REF = "";
        try {
            media = vidaraStream(e);
        } catch (err) {
            dbg("api loi: " + err);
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
            if (r.ok) media = findMedia(String(r.text()), e.replace(/^(https?:\/\/[^\/]+).*$/, "$1"));
        } catch (err) {
        }
        if (!media) {
            try {
                media = browserStream(e);
            } catch (err) {
                dbg("browser loi: " + err);
            }
        }
        if (media) {
            sources.push({
                title: embeds.length > 1 ? "Nguồn " + (i + 1) + " (" + host + ")" : host,
                data: JSON.stringify({ url: media, embed: e, ref: BR_REF })
            });
        }
    });

    if (!sources.length) {
        return Response.error("Khong lay duoc link phat tu " + embeds.join(" , ") + " (chua lay duoc). Chi tiet: " + (DBG.join(" | ") || "khong co") + " -- chup man hinh nay gui de cap nhat script.");
    }
    return Response.success(sources);
}
