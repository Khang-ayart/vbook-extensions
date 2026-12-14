function execute() {
    let b = "https://hoitruyenchu.org";
    let list = [["Truyện hay", "/truyen-chu-hay"], ["Hoàn thành", "/the-loai/hoan-thanh"],
        ["Miễn phí", "/the-loai/mien-phi"], ["Tiên Hiệp", "/the-loai/tien-hiep"],
        ["Huyền Huyễn", "/the-loai/huyen-huyen"], ["Đô Thị", "/the-loai/do-thi"],
        ["Hệ Thống", "/the-loai/he-thong"], ["Ngôn Tình", "/the-loai/ngon-tinh"]];
    return Response.success(list.map(function (x) {
        return {title: x[0], input: b + x[1], script: "genre.js"};
    }));
}
