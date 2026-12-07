// Cấu hình chung cho extension Phim AI Hot (phimai.online)
var API = "https://phim-ai-hot-api.dethien2002.workers.dev";
var SITE = "https://phimai.online";
var UA = "Mozilla/5.0 (Linux; Android 13) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Mobile Safari/537.36";
var LIMIT = 30;

// Các thể loại gốc của API (cat)
var CATS = [
    {title: "Phim Fantasy", cat: "fantasy"},
    {title: "Phim AI Trung Quốc", cat: "trung"},
    {title: "Hoạt hình AI", cat: "hoathinh"},
    {title: "Viễn tưởng", cat: "scifi"},
    {title: "Kinh dị", cat: "kinhdi"},
    {title: "Việt Nam & Vietsub", cat: "vietnam"},
    {title: "Phim dài", cat: "dai"},
    {title: "Phim ngắn & Festival", cat: "ngan"}
];
var CAT_LABEL = {};
for (var i = 0; i < CATS.length; i++) CAT_LABEL[CATS[i].cat] = CATS[i].title;

// Video đã chết / không nhúng được (lấy từ DEAD_IDS của trang)
var DEAD_IDS = ["--PePkq9u8Q","-7yBn8FTGv0","-8CEmKTRao8","-P8optlYPkI","-SvlmAIeUKA","-W0x1fDylp0","-dTMz5aplT0","-j1LiffmJUE","-q4Mg3Qambo","-tNzWlkcsFQ","0-rprFLc4p4","0DHT-XU3-kw","0Ofa9HJBmJk","0gJLx6zN_Mo","0gr6uvxqQLM","0iZ5Xcn_Cus","0tz-J4v4EuI","12Bk4lbYFfg","13M6gwxYlpU","14_XjI4Scas","1612g8aJzoE","1PsIn69d7Y4","1YelRlT25NA","1_maj4bD1mQ","1cMY79sMbew","1izpxIHcntQ","23ixQ7NLbu4","2B2zTkHmDHw","2GHn4XBHC9U","2T0z6fBoPDU","2eO3z__nmNc","2iyN2il1pWE","2rwguc_h6Pw","2yqFrciYzeQ","2zVxM4aCGv0","2zbc0f09cRY","30YxiwOXKLs","3MPYfXJlV50","3TyI_j4P9Ao","3ZIM3XeBFko","3_9VmsT58eQ","3ugoMarH5AI","44DLYVygko0","46orehLH3gw","48b2B8PVjQk","4DXrYXpPOlk","4ED5dfjuVVI","4EkQQ6jC8-c","4IP4nemQT6E","4JHmuO-KM6g","4JrUpNk-Yqw","4QrwrbCMKlQ","4Qy0fzVynN0","4VjIE-XmXAc","4tVFmUQTVXs","4trrpd-PDJQ","4uWFmWuorAE","4w61uVlIJ7M","4wCjOZo_PH8","57IbJsQ6neo","5GulxO1OJDc","5LDxM9Le4_A","5LtNfPmf03E","5TBAu5KPcYc","5ZzSa6FOUhk","5i6bwfLp3S0","5l_Gs91izSQ","5w-4izmuais","5w3jJSOyrmA","65RQ6dt3QeE","66usjefHWP4","6AEorelOOa0","6HLQRrVZbqY","6JbE7rbhme8","6JgOBHbEdiY","6NJabchvmDs","6OjgplyO2NE","6gvY_8UcUrA","6i45HMOE1Tc","6ku_LCsQQXk","6o8Ybs3ob3M","6rxJW6aKtDQ","7-3uqi6w0Iw","70iruEfBDB0","72yGsMi7QmQ","7BoDNGZL43k","7KgEM75Ts_s","7NQ2kI_z0lM","7PwAf17UOUY","7S-EPdsfGmU","7eneKGnv_Qk","7j0UDXSz-A0","7k1QXbP-vH4","7kLNX-L92NE","7nMTa1DGrQE","7t7p2HeZkF4","84aMcd8Isf8","8CVUiOjHhcU","8YYg0vKj2sY","8YZqqJuGUI8","8q6QOI_Up04","8tGrjIptReE","8u2O5BhFUb0","92_dSalgqwE","9CfSi65j07k","9D3edcq9rnU","9EpBcePmkm0","9HcBw9YUSjY","9NKiBU-_14I","9ep74tk0-pI","9l6Qz9z31Q4","9v6zYojI7o0","A0ECwukXzdg","A6d_oDVUpm0","A888-QNX2EA","ANeFBmCRLrE","BBcW1x_-fRs","BDEWm-YiHXs","BGNzWQpBWmo","BHGZvsAy1uk","B_3ZjvEJT0I","BdPvKzkofuM","BnuOiBE4z44","By2uxFl7P90","BzTxPajO71c","CF5q3MqOeGc","Cdy4n3-2OhY","ChpcJFTdO4U","CnTLXw8aZIo","D0_1byI3uvc","D3XND0ui100","D80oTZMc4S0","DDFdvk3PV64","DELRt-UgbI4","DEuNFdAVnBE","DHsYQ_LKTQk","DM1zzGPNhsQ","DYh2_1_WgDw","DZFBKzLr9Vc","DaVYnB1JH94","DekYSzynBkQ","DnZ4-eLKvv0","E-v6Dm8BwTI","E5VA9UYyd3k","E9hspMs-uRM","EFXFw64VZKw","ELNWY4YyvsI","EQGw773vgd0","EW0X1ETbusQ","EbrY3naQESE","En8cOLKDCbY","EpfhBL7C64I","ErYLjSu_VS8","EtJz-btcOMM","Eu2JbWDxRNY","EvMHfo0m9uI","EzWExgBRd2c","FSoBYMLsJGg","FUc6hlN_zWw","FV7qrp9uvxs","FYDUL2rgx3E","Fg-uR1v2vfU","Fv8ObWN05J8","FwagPZYEbR8","G-5qMDLN1xs","G-TzEkliopM","GG0S2m7oWGE","GG3RcVHROqU","GUrreLkAnE8","GXDxrLjmUI8","GbeRiuBDIVk","GbzsmMRCeLU","Gnnnh7t-yD4","GuAN6ZAcdDk","H-36MH3vIBM","H16pqG6iVVQ","H3Pg49-i_SE","H4-FN8C6Jsc","HC7-Q7v1qYQ","HEhCDU7U0UU","HMq8-nUuiDI","HRBP5zpCho8","HZrWxQ24UjQ","HoTauzkCf4s","HppSWV7JB7M","I6SFPrvD7tc","I9taGXXuLgc","IE2-2fOf534","IHSyH-MNiaM","IIfh8FrNFF4","IQN5oyvL9ps","IdezSTMp-8M","IsaTdqZ9XXA","J7Up7K3Lb6c","JABifly815M","JHrcXIfYaLI","JRSC9GyIGPM","JSclchm9Lw4","JdqbNVMvXyY","JpFonh_fz0U","JpSBuwNpUtA","K0OqnAnR868","K6YuNrjLuBw","KQfUYb4cTt8","KROCbjalGyU","KRQfZWhCmfU","KTHba_pNq3s","KUDESImgEO4","KY2F4-C9U1s","KakBy3ptll0","KgvQo9xTEqs","Kw_TVBfJ_hg","L-Ahcfx5kFs","L-fFCpbSIKY","L0uUEh8ujbI","L4Wv7eUYqwo","L8jSRT040GM","LE7npmosjus","LNR58NKnPwo","LP8g_rfjQwU","LRviLq55TVs","LTjJ9nlBJkw","LYAkcQefmwE","LiFz8baBODc","LkiVr_SIk74","M-hAsITLC5E","M9B-lrRbtGw","MF2sgj5_Hyo","MI0eK2o7QFs","MMeDOPT5hxc","MWm0mFRRYRc","MYptD_sSIfc","MleMgQRutls","Mln43hgVLxk","MmEaV_0Ntl8","MpsOFCvbuc0","Mypl_jMwzus","N1Uws6lsTX4","N5SF_Q0smS0","NDGI1Z7uBks","NF1xXPn0uhg","NG74KuQn2zM","NGd4ME3900k","NJ1LeC-cnk4","NK7VFr7TyXs","NMu-ZAKF2Mo","NcnWpRO_SUc","Nn6DgrmGWRI","O36r3JTqkj0","OQoLNXFPizw","OSZbl1VAsp0","OUXngVx6WuA","OYMLKQT0n5s","OdJ-DwDAjBs","OkBA2XcAlLI","OoqLYDFrOMM","OqsHgVW14fk","P3lGRL-xnas","PCUxQIEtNz4","PU3fKSjZOCc","PWLrE_Wn-p0","P_5TiAzSKUk","P_PVXMDwiJg","PhGni58NHH8","PovzuUC4DHk","PtIsRgIbv0c","Q4c1AxfFMaA","Q5p0GpXU5TA","QA5rdHfs4t4","QNFW0WwYg5s","QPxdzwjQAwA","QURewho04fo","QWNZ1ubaTxA","QZjETJsPLfQ","Qe0BE0TzIys","Qq_H3xPFBMk","QxhyfKrJORU","R2CL86UUaU0","R2Jv2qBvueQ","RBgDQvVuqW8","RGIqN0pDeg4","RV0ZHpD-P3w","RVJPo0bHQAc","RVUXP7bXe7A","RdlBY8Hu0GA","RhnqgheR_rE","RzI6pP7R6e8","RzlAVt3AqWI","S7OGjK1K_5c","S7mAmBgd3ss","S90g9lR0Hqw","SC_ZWY4-pYI","SFeSl75FJvg","SGJZTAMxZbs","SOuKQKw0kyQ","SWMrkgBEgO4","SbEzC_bdU2Y","SjYwNRSwB3s","Ssk5smHQtOE","Svwt8i3LK-Q","T-xF_BixPfw","TCzHONX4nUI","TDXkWNI60XY","TE9SpoahMo0","TEycZ893ucE","TPh2vSHOCe8","TdP8fAkeLyI","TfOY-wGrlXY","Th1xRafqhL4","TipUifCW6gs","TlRpuiAWr1o","ToOWhp4fs6g","Tr8uBBd4nCI","U2WIxbggIVI","U8_VVh-eQ48","U9FG6wso4o4","U9MxUvnkdCw","UQDS5cLVqSI","UYj6aOgQrgQ","Uf7Fn8qzpuw","UgOOmBDuk4A","Uqew8MsZkxI","UrKLtBuG7qg","Uv1pbQMnxn8","V-0C6CkA4cE","VIPDHGam2zU","VWDAXYNHG9M","VWqEtO3k32A","VZgKldBuA3s","Vd6aeQWJums","VhiC5W3e3XI","VroW_6K9Nqs","VrsgdlGFYfY","VuDwEAvuhfI","W9lV5cDmhO8","WIdiu4ep6oI","WJva2Aulhzg","WNXXcdwgPzg","WPxiN1-HOx4","WfDgbsYLZwc","WlPy1jV0Ly8","WnnyezJ06eI","WnyezJ06eI","Wwq60UHVntw","WzOfkD9GxxQ","X1MHHEtPaR4","X59541Db7n4","X5OTSD1c8j8","XKvMfZerCcs","XUzn1VbF3x0","XWv0-pK1Qp4","XXwdWZOGWKc","Xg02IvvD8NQ","Xwfd-L5Y9N0","Y14zt8qRuA8","Y74sUZkMKek","YLm2uw2c160","Ytd0XyaE4Hg","Yz1QP0Zby1Q","Z-jKarlPcNs","ZAnqKd_zGSM","ZCBaqQCvNRg","ZGKUIOGcT_U","ZK-y9pnQX-0","ZK4WJHQhDDs","ZUeiD2n6z9A","ZVr6Gf3BaUY","ZXyVIgqK9NU","ZaWzRsGhDNs","ZqNwsymfzqw","ZwSWUjGKw3U","_CoDyLKjiIU","_DvOx8LVNr8","_LlNHmXdPFc","_V-kzw1EJZY","_aRV0VsdM2I","_dfcZrYBvMk","_eEePvuUpuU","_kA5RXESRdU","_rF8KRl7fic","_x0GUiBaBUw","a-NWvAXUa5w","aBkn-Jaoiy8","aF6DxhyIxSI","aIRKSlkICNY","a_cm52Fe7Dk","af_4LjF8_r8","au7NjQCuf_8","avhVWruMBu8","ay0We2duFqQ","b6DhR_V_DLs","b7Vf0pUCgN0","bFOPvgwZXbI","bI-HgIGcHl0","bLvnTjSHU6E","bOkvZ9VQrsU","bvtE0s1PinU","cIsZoIrJY7A","cbjqTDGfdl8","ccrpDJaJilw","cq6K40Q5nC8","d342ck0f-T0","d76me7Ouod4","d7ZZupnCWkc","dDJa_TYa1m0","dFZ6_uizcT0","dUQErwah7_A","dV0aiyVK0R8","dk5wSPi7ag4","dnu_FYjUlgk","du5xiAcaz0Q","dyMNhfRrHRU","e10EX302jNo","e2R0BxuJSs8","eCapymN7b10","eEYYXNU1MmY","eId2r9y1Hwk","eKDJ35rFR_U","eLRUGYTrZnQ","eOtnMmlU-Qk","eQN1a4xh67s","f3TQupGYo38","f4Bw-eth4Ig","f5gbwpQaUvI","fAHPLOW1DAY","fJ2KR8oU6ZE","fKZ2s1rHojM","fQr1L56RF5c","fS5dFG55xrw","falh3dUuDPk","fb6gCPQUoT4","ffiUowqCdkg","fjy8Ye6Idyk","fofVMFdMdDU","fsB0t3l8hLc","fwfslS1akDg","g13OTdMS1sw","g6YgZadNS1E","g7zdH59JucQ","gTf2pU1CCI4","gTsp678-RIc","gk1RLFFm_00","gs_7voYUJio","h1q6gJo2fpE","h9zavrER19U","hB82ElkSwcQ","hGqh3gNj5jE","hOhECLSccgU","hUqRS14Lw7o","hWaRdIRmNjQ","hYj_eS0PFdI","haSQ5NFR-UA","hmuLhuowJy4","hrtEsMxj3CY","i4PsrCQkLYE","iMG-QljZwWw","iQ5PQAxY3nE","iSflcft6qXI","iW5EPbyPaso","idrP5x1Z6Rc","ilS_iQUiRwQ","ioPiHWLZVfQ","ioo847-fpyA","j1MzuPGDkDU","jC1HSY71-W0","jCSG35ihUjs","jCSkGTf48zM","jD7SVlfbxvY","jMICOhcTCrE","jbw6sx_2FUs","jk9A8611Zh8","jpPFDGf9nHw","jw6kJ1kGeeQ","jzzOoxMYQAU","k54WT9btVjE","kCthnjbe1qo","kEjjTsMEtaY","kJGiObQkIj8","kJU9A3Lk9eY","kSBEraG4yVo","kZ4Veh1WeWY","kd5BV6h6-mI","kf76TcrKKaE","klb_0lHe7bQ","ktmgztDkHZU","l3kpJCjndC8","l3tw8NZdGlc","l8UeY9Wp7AM","l9D7oYe8xtk","lBDU2ZR4GnQ","lDGzj1pLMl4","lMZK4BVlQBs","lTxFHsmCy5Y","lVR2LZP5IR0","lieye7jUwX4","livTgr8ryR0","mGvpdp5T4Y4","mH5VHN8rico","mIPSmw2fNtY","mNsxZY4uors","mTWf-0dieW0","msPgZm9iMgU","mtnkaw6m0Mw","muHx7MuqaKE","n0yakQk19YQ","n6uE03sou58","nOxOUlOfv3U","nSe2zmxYfPY","nSvmUdH-1CU","nZSEEUHqVSA","nwfQF10WpiQ","nyb6bb10bw4","o0XE0v53jc8","o1QXVtmhGoE","oAgqIDK4wCk","oDQ4XinmbOs","oE_0kqskqgM","ob5ykmgoibw","ohH6bOcfOEg","ohbJSpQNecQ","orHgaWe_9-M","otkBhtO8dmA","ov5WZJ3Isew","oxrwP4Busyw","pW-flHOSRyk","powlqp4IzCE","pzCCaqT9_Nk","q6ZhPnwI-As","qCOXQCRM3ls","qLLXVVyCye0","qcl7ZIjNIEk","qiOgV93WYR0","qu_JjIODcV0","qvKjSQN4Ycc","qxWTsQpVObE","rA4b-ZfRYAA","rB4fysdfTG0","rCfPuQb7IO8","rGE6OTzGen4","rIiEVf67psA","r_4eFUn-smM","rcSCPRyIvBw","rh_IQZrI8d8","rnrUax4xfE4","rthVQaqKoBA","rxsLrN5kCjw","s6REO2dT0GM","sPXbgMZD-rg","sSuvW-_OyYE","sTIp0SzK5Uw","sWTHhfztBYw","seZ0MTJFq3s","skJuhwczEUA","so3LCEBLPuo","svMYR-yeJRI","svTuOz4mGlQ","t0emEvNZkH0","tQBM6iFjeiU","tSSC_V8BXnU","tft9VbsY5g8","tgNSrJLz4Ec","tgnRH2Drn5U","tkciyLbfREQ","tnuq2iCNjaI","toE3__lrMX0","ttUituCn0YY","u4-lPVeUjPg","uLfTG4Jcxs4","uM-liSX3VYs","uPtRcHqqDsI","uRM3Q23H6-M","uVXfO_5sIJ4","udG1ocOc7VM","ufZ3z1LerT0","uqkrWeCEQN4","urK25yjtWHs","uyLDZd3yRUQ","uyTfWdWHmBQ","uzbi04-j1tk","v6DS561p270","vJUxVmvIWFM","vNwMdtQyn6o","v_EB9BBaoL8","veZwDlStTd4","vgyccIr6qa4","vhsffRoR_Y4","vqaZgryaX7k","vrenfjiGNFQ","vsUAebP_PQY","vt-x9HE08oI","vuEJpzQKJGI","wKLlM1J9dcI","wOArt7X96Pc","wTdzCaLPN6I","wp-9TNvoqpU","wp3S1quVE6o","wpD0l-bGXww","x3zLpLC7uug","xDM-NQyJqzw","xReDzf5oh_o","xZ7CoNoyGek","xZRLlOoc1lU","xaDPRfZPuAY","xdlC-EikfoI","xgXFwB8sdLI","xircHRfVQGI","xu1GDwuy1YU","xy2Go5oGGXU","y-TZLGfeSKI","y1Hte0rFWy0","y6kf6CYWYnw","ybPls4l7Dt4","yjh3UHpNefM","yreHo96QQsk","ysixmU-YpfY","z5sP0vdPdnk","z7EpW4CPxUU","zE465cDoVKM","zFBdqKgf80M","zFbr5WgZwNk","zRLkBVUkoFg","zfYkzqNlQgc","zkc2bk4snOY","zqZ52dV8hPA","zsjpKVmE698","ztqLYRnRj0U"];
var DEAD = {};
for (var d = 0; d < DEAD_IDS.length; d++) DEAD[DEAD_IDS[d]] = true;

function apiGet(path) {
    try {
        var res = fetch(API + path, {
            headers: {
                "Origin": SITE,
                "Referer": SITE + "/",
                "User-Agent": UA,
                "Accept": "application/json"
            }
        });
        if (!res.ok) return null;
        return res.json();
    } catch (e) {
        return null;
    }
}

function thumb(id) {
    return "https://i.ytimg.com/vi/" + id + "/hqdefault.jpg";
}

function filmUrl(id) {
    return SITE + "/phim/" + id;
}

// Lấy id YouTube (11 ký tự) từ link phimai.online/phim/<id> hoặc link YouTube
function idFromUrl(url) {
    var s = String(url || "");
    var m = s.match(/[?&]v=([A-Za-z0-9_-]{11})/) || s.match(/\/([A-Za-z0-9_-]{11})\/?(?:[?#].*)?$/);
    return m ? m[1] : "";
}

function fmtViews(n) {
    n = parseInt(String(n || "").replace(/[^\d]/g, ""), 10);
    if (!n) return "";
    if (n >= 1e6) return (n / 1e6).toFixed(1).replace(".", ",").replace(",0", "") + " triệu lượt xem";
    if (n >= 1e3) return Math.round(n / 1e3) + "N lượt xem";
    return n + " lượt xem";
}

function filmDesc(f) {
    var parts = [];
    if (f.channel) parts.push(f.channel);
    if (f.dur) parts.push(f.dur);
    var v = fmtViews(f.views);
    if (v) parts.push(v);
    return parts.join(" • ");
}

function filmItem(f) {
    return {
        name: f.title,
        link: filmUrl(f.id),
        cover: thumb(f.id),
        description: filmDesc(f)
    };
}

// Chuyển danh sách phim từ API thành item cho vBook (bỏ phim chết)
function toItems(list) {
    var out = [];
    if (!list) return out;
    for (var i = 0; i < list.length; i++) {
        var f = list[i];
        if (f && f.id && f.title && !DEAD[f.id]) out.push(filmItem(f));
    }
    return out;
}
