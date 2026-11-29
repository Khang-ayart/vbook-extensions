function execute() {
    let b = "https://www.apptruyenchu.app/truyen";
    return Response.success([
        {title: "M\u1edbi c\u1eadp nh\u1eadt", input: b + "?sort=1", script: "genre.js"},
        {title: "M\u1edbi \u0111\u0103ng", input: b + "?sort=2", script: "genre.js"},
        {title: "Ho\u00e0n th\u00e0nh", input: b + "?status=COMPLETED", script: "genre.js"},
        {title: "Huy\u1ec1n huy\u1ec5n", input: b + "?cate=huyen-huyen", script: "genre.js"},
        {title: "H\u1ec7 th\u1ed1ng", input: b + "?cate=he-thong", script: "genre.js"},
        {title: "\u0110\u00f4 th\u1ecb", input: b + "?cate=do-thi", script: "genre.js"},
        {title: "Tu ch\u00e2n", input: b + "?cate=tu-chan", script: "genre.js"}
    ]);
}
