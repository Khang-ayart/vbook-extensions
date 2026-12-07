load("config.js");
function execute() {
    var out = [];
    for (var i = 0; i < CATS.length; i++) {
        out.push({title: CATS[i].title, input: "cat=" + CATS[i].cat + "&sort=new", script: "list.js"});
    }
    return Response.success(out);
}
