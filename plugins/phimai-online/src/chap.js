load("config.js");
// chap trả về danh sách track của tập; link phát thật được xử lý ở track.js
function execute(url) {
    var id = idFromUrl(url);
    if (!id) return Response.error("Link phim không hợp lệ: " + url);
    return Response.success([{title: "YouTube", data: JSON.stringify({id: id})}]);
}
