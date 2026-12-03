# QT Dịch

App dịch nhỏ dùng API dịch của Google (endpoint `translate.googleapis.com`, không cần key).

- `index.html`: giao diện web một file. Mở trực tiếp trên trình duyệt hoặc bật GitHub Pages cho thư mục này. Có chọn ngôn ngữ nguồn/đích, sao chép, lịch sử 15 bản gần nhất.
- `qtdich.py`: dùng từ dòng lệnh, `python3 qtdich.py "文本" [vi] [auto]`.

Lưu ý: trang artifact của Claude chặn gọi ra ngoài nên không chạy được ở đó. Môi trường làm việc của Claude cũng không tới được Google, nên app chưa được thử với API thật.
