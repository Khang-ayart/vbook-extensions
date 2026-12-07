function execute() {
    var list = [
        ["Tiên Hiệp", "tien-hiep"],
        ["Kiếm Hiệp", "kiem-hiep"],
        ["Ngôn Tình", "ngon-tinh"],
        ["Đô Thị", "do-thi"],
        ["Cung Đấu", "cung-dau"],
        ["Cổ Đại", "co-dai"],
        ["Đam Mỹ", "dam-my"],
        ["Điền Văn", "dien-van"],
        ["Xuyên Không", "xuyen-khong"]
    ];
    var out = [];
    for (var i = 0; i < list.length; i++) {
        out.push({title: list[i][0], input: "https://xtruyen.vn/theloai/" + list[i][1] + "/?m_orderby=views", script: "gen.js"});
    }
    return Response.success(out);
}
