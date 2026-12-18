load('config.js');

function execute() {
    let tabs = [{ title: "Thịnh hành", input: "/", script: "list.js" }];
    NICHES.slice(0, 12).forEach(function (n) {
        tabs.push({ title: n[1], input: "/niche/" + n[0], script: "list.js" });
    });
    return Response.success(tabs);
}
