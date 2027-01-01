load('config.js');

// Moi bai dang la mot video duy nhat
function execute(url) {
    url = normalizeUrl(url);
    return Response.success([
        { name: "Xem video", url: url, description: "", lock: false, pay: false }
    ]);
}
