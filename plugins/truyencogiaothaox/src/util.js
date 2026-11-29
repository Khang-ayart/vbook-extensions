var SITE = "https://truyencogiaothaox.net";
// Cookie tùy chọn (thường không cần vì vBook tự giữ cookie của extension)
var COOKIE = "";
var UA = "Mozilla/5.0 (Linux; Android 13) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Mobile Safari/537.36";

function getHtml(url) {
    let headers = {"User-Agent": UA, "Referer": SITE + "/"};
    if (COOKIE) headers["Cookie"] = COOKIE;
    let res = fetch(url, {headers: headers});
    if (res.ok) return res.html();
    // Bị chặn: thử mở bằng trình duyệt ẩn của vBook
    try {
        let browser = Engine.newBrowser();
        let doc = browser.launch(url, 8000);
        browser.close();
        if (doc) return doc;
    } catch (e) {}
    return res.html();
}
