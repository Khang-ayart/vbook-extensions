load("config.js");
function execute() {
    return Response.success(SECTIONS.map(function (s) {
        return { title: s.title, input: s.input, script: "list.js" };
    }));
}
