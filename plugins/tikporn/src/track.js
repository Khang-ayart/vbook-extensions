load('config.js');

function execute(data) {
    let p;
    try {
        p = JSON.parse(String(data || ""));
    } catch (e) {
        return Response.error("Du lieu track khong hop le");
    }
    if (!p.url) return Response.error("Thieu link video");

    let headers = { "User-Agent": UserAgent.chrome() };
    if (p.url.indexOf("media.tikporn.co") >= 0) {
        // Chi gui cookie tikporn cho chinh domain tikporn
        headers["Referer"] = BASE_URL + "/";
        headers["Origin"] = BASE_URL;
        headers["Cookie"] = COOKIE_STR;
    } else {
        headers["Referer"] = "https://www.redgifs.com/";
    }
    return Response.success({ type: "native", data: p.url, mimeType: "video/mp4", headers: headers });
}
