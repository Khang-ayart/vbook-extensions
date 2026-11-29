function execute() {
    var SITE = "https://truyencogiaothaox.net";
    return Response.success([
        {title: "Mới cập nhật", input: SITE + "/", script: "genre.js"},
        {title: "Xem nhiều", input: SITE + "/?s=&post_type=wp-manga&m_orderby=views", script: "genre.js"}
    ]);
}
