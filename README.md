# vBook extensions

Kho extension cho vBook. Mỗi trang là một thư mục trong `plugins/`.

## Thêm kho vào vBook
Vào *Kho lưu trữ* → dấu **+** → dán:

    https://raw.githubusercontent.com/Khang-ayart/vbook-extensions/main/plugin.json

## Thêm plugin mới
1. Tạo `plugins/<ten>/` gồm `plugin.json`, `icon.png`, `src/*.js`.
2. Chạy `python3 build.py` (tự đóng zip vào `dist/` và cập nhật `plugin.json`).
3. Commit + push.

Khi sửa plugin, nhớ tăng `version` trong `plugins/<ten>/plugin.json` rồi chạy lại `build.py`.

## Plugin hiện có
- `truyencogiaothaox`: truyencogiaothaox.net
- `xtruyen`: xtruyen.vn
- `apptruyenchu`: apptruyenchu.app
- `xfree`: xfree.com (video ngan, 18+)
- `xpink`: xpink-video.com (video X/Twitter, 18+)
- `phimai-online`: phimai.online (phim AI tren YouTube)
- `hsextv`: hsex.icu (video 18+, HLS)
- `hoitruyenchu`: hoitruyenchu.org (chi chuong mien phi)
- `tikporn`: tikporn.co (clip doc ngan 18+, RedGIFs)
- `fanxxx`: fanxxx.org (AV Trung Quoc, 18+)
- `everai-tts`: EverAI TTS (doc truyen bang giong EverAI, can API key tai everai.vn/api)
