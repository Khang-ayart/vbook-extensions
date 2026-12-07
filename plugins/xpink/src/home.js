load('config.js');

function execute() {
    var data = [];
    SECTIONS.forEach(function (s) {
        data.push({ title: s.title, input: s.url, script: "gen.js" });
    });
    return Response.success(data);
}
