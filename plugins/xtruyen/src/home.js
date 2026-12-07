function execute() {
    return Response.success([
        {title: "Mới cập nhật", input: "https://xtruyen.vn/", script: "gen.js"},
        {title: "Xem nhiều", input: "https://xtruyen.vn/?s=&post_type=wp-manga&m_orderby=views", script: "gen.js"},
        {title: "Tiên Hiệp", input: "https://xtruyen.vn/theloai/tien-hiep/?m_orderby=views", script: "gen.js"},
        {title: "Kiếm Hiệp", input: "https://xtruyen.vn/theloai/kiem-hiep/?m_orderby=views", script: "gen.js"},
        {title: "Ngôn Tình", input: "https://xtruyen.vn/theloai/ngon-tinh/?m_orderby=views", script: "gen.js"},
        {title: "Cổ Đại", input: "https://xtruyen.vn/theloai/co-dai/?m_orderby=views", script: "gen.js"},
        {title: "Đô Thị", input: "https://xtruyen.vn/theloai/do-thi/?m_orderby=views", script: "gen.js"},
        {title: "Cung Đấu", input: "https://xtruyen.vn/theloai/cung-dau/?m_orderby=views", script: "gen.js"}
    ]);
}
