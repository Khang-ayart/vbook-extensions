load("config.js");
function execute() {
    return Response.success([
        {title: "Mới cập nhật", input: "sort=new", script: "list.js"},
        {title: "Hot nhất", input: "sort=hot", script: "list.js"},
        {title: "Phim Fantasy", input: "cat=fantasy&sort=new", script: "list.js"},
        {title: "Phim AI Trung Quốc", input: "cat=trung&sort=new", script: "list.js"},
        {title: "Hoạt hình AI", input: "cat=hoathinh&sort=new", script: "list.js"},
        {title: "Viễn tưởng", input: "cat=scifi&sort=new", script: "list.js"},
        {title: "Kinh dị", input: "cat=kinhdi&sort=new", script: "list.js"},
        {title: "Việt Nam & Vietsub", input: "cat=vietnam&sort=new", script: "list.js"},
        {title: "Phim dài", input: "cat=dai&sort=new", script: "list.js"},
        {title: "Phim ngắn & Festival", input: "cat=ngan&sort=new", script: "list.js"}
    ]);
}
