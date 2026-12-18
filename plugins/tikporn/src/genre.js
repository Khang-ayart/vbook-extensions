load('config.js');

function execute() {
    return Response.success(NICHES.map(function (n) {
        return { title: n[1], input: "/niche/" + n[0], script: "list.js" };
    }));
}
