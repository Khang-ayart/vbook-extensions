let BASE_URL = "https://tikporn.co";
try {
    if (DOMAIN) {
        BASE_URL = String(DOMAIN).replace(/\/+$/, "");
    }
} catch (error) {
}

// Cookie vuot cong 18+ / dong y cookie. Co the ghi de trong cai dat extension (muc COOKIE).
var DEFAULT_COOKIE = "_ga=GA1.1.256438591.1797599294; zone-cap-6127432=1%3B1797599294; tp_age=1; tp_cc=accepted; __suvt=8-9dffb608908eb31df895b910c4062635; __nuvt=8-e9229cab1f66b81e8c9cf53572ff7c18; _ga_BEFGF8B0KT=GS2.1.s1797599294$o1$g1$t1797599363$j60$l0$h0";
var COOKIE_STR = DEFAULT_COOKIE;
try {
    if (COOKIE && String(COOKIE).trim()) {
        COOKIE_STR = String(COOKIE).trim();
    }
} catch (error) {
}

var MEDIA_PROXY = "https://media.tikporn.co/api/video?url=";

// 76 chuyen muc cua site (slug, ten)
var NICHES = [["just-boobs", "Just Boobs"], ["blowjobs", "Blowjobs"], ["thick-booty", "Thick Booty"], ["lips-that-grip", "Lips That Grip"], ["real-orgasms", "Real Orgasms"], ["amateur-girls", "Amateur Girls"], ["tik-tok", "Tik Tok"], ["real-couples", "Real Couples"], ["rough-sex", "Rough Sex"], ["creampies", "Creampies"], ["girls-finishing-the-job", "Girls Finishing The Job"], ["goth-girls", "Goth Girls"], ["phat-ass-white-girls", "Phat Ass White Girls"], ["latinas", "Latinas"], ["anal-sex", "Anal Sex"], ["on-all-fours", "On All Fours"], ["at-work", "At Work"], ["money-shots", "Money Shots"], ["horny-cougars", "Horny Cougars"], ["squirters", "Squirters"], ["face-fucking", "Face Fucking"], ["hotwife-lifestyle", "Hotwife Lifestyle"], ["girls-with-glasses", "Girls With Glasses"], ["curvy-chicks", "Curvy Chicks"], ["nsfw-cosplay", "NSFW cosplay"], ["she-fucks-him", "She Fucks Him"], ["freeuse-fantasy", "Freeuse Fantasy"], ["pussy-from-behind", "Pussy From Behind"], ["redheads", "Redheads"], ["fit-girls", "Fit Girls"], ["bigger-than-you-thought", "Bigger Than You Thought"], ["girl-on-girl", "Girl on Girl"], ["femboys", "Femboys"], ["transparent-clothing", "Transparent Clothing"], ["trans-women", "Trans Women"], ["petite-chicks", "Petite Chicks"], ["busty-asians", "Busty Asians"], ["upskirt-tease", "Upskirt Tease"], ["dildos", "Sex Toys"], ["pale-girls", "Pale Girls"], ["korean-nsfw", "Korean NSFW"], ["hot-girls-with-tattoos", "Hot Girls With Tattoos"], ["facials", "Facials"], ["porn-in-a-minute", "Porn in 60 Seconds"], ["sexy-lingerie", "Sexy Lingerie"], ["girls-in-yoga-pants", "Girls In Yoga Pants"], ["group-sex-parties", "Group Sex Parties"], ["ass-clap", "Ass Clap"], ["pussy-spreading", "Pussy Spreading"], ["titty-drop", "TittyDrop"], ["jiggle-fuck", "JiggleFuck"], ["ebony-girls", "Ebony Girls"], ["girls-showering", "Girls Showering"], ["real-bdsm", "Real BDSM"], ["hold-the-moan", "Hold The Moan"], ["Japanese-nsfw", "Japanese NSFW"], ["tiny-tits", "Tiny Tits"], ["oil-porn", "Oiled"], ["indian-babes", "Indian Babes"], ["selfies", "Selfies"], ["wearing-stockings", "Wearing Stockings"], ["chubby-girls", "Chubby Girls"], ["thongs", "Thongs"], ["cam-girls", "Cam Girls"], ["bikinis", "Bikinis"], ["3-somes", "3Somes"], ["exposed-in-public", "Exposed In Public"], ["bubble-butt", "Bubble Butt"], ["trans-cumshots", "Trans Cumshots"], ["onlyfans-creators", "OnlyFans Creators"], ["female-masturbation", "Female Masturbation"], ["hairy-girls", "Hairy Girls"], ["bigtits", "Big Tits"], ["real-girls-on-tiktok", "Real Girls on TikTok"], ["homemade", "Homemade"], ["e-girls", "E-Girls"]];

function http(url, extra) {
    let headers = {
        "User-Agent": UserAgent.chrome(),
        "Referer": BASE_URL + "/",
        "Cookie": COOKIE_STR,
        "Accept-Language": "en-US,en;q=0.9"
    };
    if (extra) {
        for (let k in extra) headers[k] = extra[k];
    }
    return fetch(url, { headers: headers, timeout: 30000 });
}

function normalizeUrl(url) {
    let value = String(url || "").trim();
    if (!value) return BASE_URL + "/";
    if (value.charAt(0) === "/") return BASE_URL + value;
    if (value.charAt(0) === "?") return BASE_URL + "/" + value;
    return value.replace(/^(?:https?:\/\/)?(?:[^@\n]+@)?(?:www\.)?([^:\/\n?]+)/img, BASE_URL);
}

function withPage(url, n) {
    let base = String(url).split("#")[0];
    let q = base.indexOf("?");
    let path = q >= 0 ? base.substring(0, q) : base;
    let params = [];
    if (q >= 0) {
        base.substring(q + 1).split("&").forEach(function (p) {
            if (p && p.indexOf("page=") !== 0) params.push(p);
        });
    }
    if (n > 1) params.push("page=" + n);
    return params.length ? path + "?" + params.join("&") : path;
}

function pageOf(url) {
    let m = String(url).match(/[?&]page=(\d+)/);
    return m ? parseInt(m[1], 10) : 1;
}

// ---- Clip = 1 file RedGIFs. Id dang CamelCase, vd FaroffColorlessFly ----
function clipIdFrom(s) {
    let v = String(s || "");
    try { v = decodeURIComponent(v); } catch (e) { }
    let m = v.match(/media\.redgifs\.com\/([A-Za-z0-9]+?)(?:-(?:mobile|poster|silent))?\.(?:mp4|jpg|webp)/);
    return m ? m[1] : "";
}

function clipLink(id, user) {
    return BASE_URL + "/clip/" + id + (user ? "?u=" + encodeURIComponent(user) : "");
}

function clipCover(id) {
    return BASE_URL + "/api/img?url=" + encodeURIComponent("https://media.redgifs.com/" + id + "-mobile.jpg");
}

function clipSources(id) {
    let sd = "https://media.redgifs.com/" + id + "-mobile.mp4";
    let hd = "https://media.redgifs.com/" + id + ".mp4";
    return [
        { title: "SD (qua tikporn)", url: MEDIA_PROXY + encodeURIComponent(sd) },
        { title: "HD (qua tikporn)", url: MEDIA_PROXY + encodeURIComponent(hd) },
        { title: "HD (RedGIFs trực tiếp)", url: hd }
    ];
}

function shortNum(n) {
    n = parseInt(n, 10);
    if (isNaN(n)) return "";
    if (n >= 1000000) return (n / 1000000).toFixed(1).replace(/\.0$/, "") + "M";
    if (n >= 1000) return (n / 1000).toFixed(1).replace(/\.0$/, "") + "K";
    return String(n);
}

function cleanTags(raw) {
    let tags = [];
    String(raw || "").replace(/"([^"]+)"/g, function (all, t) {
        if (!/teen|18 years/i.test(t)) tags.push(t);
        return all;
    });
    return tags;
}

// Du lieu RSC (React flight) nam trong cac <script>self.__next_f.push([1,"..."])
function unescapeFlight(s) {
    return String(s).replace(/\\"/g, '"').replace(/\\u0026/g, "&").replace(/\\\//g, "/");
}

// Luoi video: trang chuyen muc / kenh dung .np-thumb, trang chu dung du lieu flight
function parseList(doc, html) {
    let items = [];
    let seen = {};

    doc.select(".np-thumb").forEach(function (el) {
        let img = el.select("img").first();
        if (!img) return;
        let id = clipIdFrom(img.attr("src"));
        if (!id || seen[id]) return;
        seen[id] = true;
        let alt = String(img.attr("alt") || "");
        let m = alt.match(/^(.*?)\s+porn by\s+(.+)$/i);
        let niche = m ? m[1] : "";
        let user = m ? m[2].trim() : "";
        items.push({
            name: user ? "@" + user : "Clip " + id,
            cover: clipCover(id),
            link: clipLink(id, user),
            description: niche
        });
    });
    if (items.length) return items;

    let u = unescapeFlight(html);
    let rx = /"video":\{"id":"([^"]+)","userName":"([^"]*)","verified":(?:true|false),"urls":\{"sd":"([^"]+)"[^}]*\},"width":\d+,"height":\d+,"duration":([\d.]+),"likes":(\d+),"views":(\d+),"tags":\[([^\]]*)\]/g;
    let r;
    while ((r = rx.exec(u)) !== null) {
        let id = clipIdFrom(r[3]);
        if (!id || seen[id]) continue;
        seen[id] = true;
        let tags = cleanTags(r[7]);
        items.push({
            name: "@" + r[2],
            cover: clipCover(id),
            link: clipLink(id, r[2]),
            description: tags.slice(0, 4).join(", "),
            tag: shortNum(r[6]) + " lượt xem"
        });
    }
    return items;
}

function listPage(url) {
    let response = http(url);
    if (!response.ok) return Response.error("HTTP " + response.status);
    let html = String(response.text());
    let items = parseList(Html.parse(html), html);

    // Chua xac minh duoc API "Load More" cua site: thu ?page=N, neu site bo qua thi dung lai
    let n = pageOf(url);
    if (n > 1 && items.length) {
        let first = http(withPage(url, 1));
        if (first.ok) {
            let h1 = String(first.text());
            let known = {};
            parseList(Html.parse(h1), h1).forEach(function (i) { known[i.link] = true; });
            items = items.filter(function (i) { return !known[i.link]; });
        }
    }
    return Response.success(items, items.length ? withPage(url, n + 1) : "");
}
