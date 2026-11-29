load("util.js");
function execute() {
    return Response.success([
        {title: "The loai 1", input: SITE + "/novels/class/1.htm", script: "genre.js"},
        {title: "The loai 2", input: SITE + "/novels/class/2.htm", script: "genre.js"},
        {title: "The loai 3", input: SITE + "/novels/class/3.htm", script: "genre.js"},
        {title: "The loai 4", input: SITE + "/novels/class/4.htm", script: "genre.js"},
        {title: "The loai 5", input: SITE + "/novels/class/5.htm", script: "genre.js"}
    ]);
}
