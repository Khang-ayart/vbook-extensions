load('config.js');

function execute(url) {
    return Response.success([{ name: "Video", url: url, host: BASE_URL }]);
}
