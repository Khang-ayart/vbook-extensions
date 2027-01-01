load('config.js');

function execute() {
    return Response.success([
        { title: "Mới nhất", input: "/", script: "list.js" },
        { title: "Xem nhiều", input: "/?filter=most-viewed", script: "list.js" },
        { title: "Hay nhất", input: "/?filter=popular", script: "list.js" },
        { title: "China AV", input: "/category/china-av/", script: "list.js" },
        { title: "Chinese AV", input: "/category/chinese-av/", script: "list.js" }
    ]);
}
