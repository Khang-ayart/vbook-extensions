load('config.js');

function execute() {
    return Response.success([
        { title: "Phim ngắn - Mới nhất", input: "/ai-drama", script: "list.js" },
        { title: "Phim ngắn - Xem nhiều", input: "/ai-drama?sort=views", script: "list.js" },
        { title: "Có mã", input: "/censored", script: "list.js" },
        { title: "Không che", input: "/decensored", script: "list.js" },
        { title: "Phụ đề Trung", input: "/chinese", script: "list.js" },
        { title: "Quay lén", input: "/selfie", script: "list.js" },
        { title: "NTR", input: "/cuckold", script: "list.js" },
        { title: "AV nội địa", input: "/exclusive", script: "list.js" },
        { title: "Mới cập nhật", input: "/latest", script: "list.js" }
    ]);
}
