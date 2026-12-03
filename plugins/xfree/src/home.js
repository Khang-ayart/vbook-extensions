load('config.js');

function execute() {
    return Response.success([
        { title: "Thịnh hành", input: "/", script: "list.js" },
        { title: "Tất cả", input: "/all", script: "list.js" },
        { title: "Gay", input: "/gay", script: "list.js" },
        { title: "Trans", input: "/trans", script: "list.js" }
    ]);
}
