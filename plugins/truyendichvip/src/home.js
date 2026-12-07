function execute() {
    let s = "https://www.truyendichvip.live";
    return Response.success([
        {title: "M\u1edbi c\u1eadp nh\u1eadt", input: s + "/moi-cap-nhat?gender=all", script: "genre.js"},
        {title: "\u0110\u1ec1 c\u1eed", input: s + "/section?id=d57dfd6a-5b7a-4693-b016-7d641f2a6dde", script: "genre.js"},
        {title: "X\u1ebfp h\u1ea1ng", input: s + "/section?id=9ed4175f-c36d-4813-9ed8-9524c6c67cdd", script: "genre.js"}
    ].concat(["Ng\u00f4n t\u00ecnh", "Huy\u1ec1n huy\u1ec5n", "\u0110\u00f4 th\u1ecb", "Ti\u00ean hi\u1ec7p", "Xuy\u00ean kh\u00f4ng", "Linh d\u1ecb"].map(function (g) {
        return {title: g, input: s + "/loc-truyen?the_loai=" + g, script: "genre.js"};
    })));
}
