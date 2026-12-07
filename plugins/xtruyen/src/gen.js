load("util.js");
function execute(input, page) {
    if (!page) page = "1";
    let url = input;
    if (parseInt(page) > 1) {
        if (url.indexOf("post_type=wp-manga") >= 0) url += "&paged=" + page;
        else {
            let q = url.indexOf("?");
            let base = q >= 0 ? url.substring(0, q) : url;
            let qs = q >= 0 ? url.substring(q) : "";
            if (base.charAt(base.length - 1) != "/") base += "/";
            url = base + "page/" + page + "/" + qs;
        }
    }
    let doc = getHtml(url);
    let data = parseList(doc);
    if (data.length == 0) return Response.error("Không có dữ liệu.");
    return Response.success(data, nextPage(doc, page));
}
