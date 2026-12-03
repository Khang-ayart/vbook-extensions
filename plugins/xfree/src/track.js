load('config.js');

function execute(data) {
    data = String(data || "").trim();
    if (!data) return Response.error("Khong co du lieu phat");

    let p;
    try {
        p = JSON.parse(data);
    } catch (e) {
        return Response.error("Du lieu track khong hop le");
    }
    if (!p.url) return Response.error("Thieu link video");

    return Response.success({
        type: "native",
        data: p.url,
        mimeType: "video/mp4",
        headers: {
            "User-Agent": UserAgent.chrome(),
            "Referer": p.page || (BASE_URL + "/"),
            "Origin": BASE_URL
        }
    });
}
