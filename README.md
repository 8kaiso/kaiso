# Portfolio & Blog cá nhân (GitHub Pages)

Trang web Portfolio kết hợp Blog cá nhân viết bằng Markdown, thiết kế tối giản, hỗ trợ chế độ Sáng/Tối và host hoàn toàn miễn phí trên **GitHub Pages** (không cần cài đặt Node.js hay công cụ build trên máy).

## Cấu trúc thư mục

```text
portfolio-blog/
├── index.html                  # Trang chủ (Giới thiệu, Kỹ năng, Dự án, Danh sách Blog)
├── post.html                   # Trang đọc chi tiết bài viết Markdown
├── editor.html                 # Trình soạn thảo Blog Studio (viết & xuất file .md)
├── css/
│   └── style.css               # Giao diện & Dark/Light mode
├── js/
│   ├── config.js               # Thông tin cá nhân, kỹ năng, dự án (sửa tại đây)
│   ├── theme.js                # Quản lý giao diện & tiện ích chung
│   ├── main.js                 # Hiển thị portfolio & tìm kiếm/lọc bài viết
│   ├── post.js                 # Đọc và render file .md
│   └── editor.js               # Logic cho trình soạn thảo bài viết
├── posts/
│   ├── posts.json              # Danh sách bài viết (GitHub Actions tự động cập nhật)
│   └── *.md                    # Các bài viết Markdown của bạn
└── .github/workflows/
    └── update-posts.yml        # Tự động cập nhật posts.json khi có bài mới
```

---

## 1. Cách đưa web lên GitHub Pages (Miễn phí)

1. Đăng nhập GitHub và tạo một **Repository** mới (ví dụ đặt tên `<ten-github-cua-ban>.github.io` để có link đẹp `https://<ten-github-cua-ban>.github.io`, hoặc bất kỳ tên nào).
2. Upload toàn bộ các file và thư mục trong `portfolio-blog/` lên repository đó (nhớ giữ nguyên thư mục `.github/` để tự động cập nhật bài viết).
3. Vào **Settings → Pages** của repository:
   - Tại mục **Build and deployment → Source**, chọn **Deploy from a branch**.
   - Chọn branch `main` và thư mục `/ (root)`, rồi nhấn **Save**.
4. Chờ khoảng 1–2 phút, GitHub sẽ cung cấp đường link trang web của bạn!

---

## 2. Cách chỉnh sửa thông tin Portfolio

Mở file `js/config.js` và sửa các thông tin:
- `name`, `role`, `bio`, `avatar`
- `socials` (GitHub, LinkedIn, Email...)
- `skills` (Danh sách kỹ năng)
- `projects` (Danh sách dự án, link demo và link mã nguồn)

---

## 3. Cách tự đăng bài viết mới lên Blog

### Cách A: Dùng trình soạn thảo tích hợp (`editor.html`)
1. Truy cập mục **Viết bài** trên trang web của bạn (`https://.../editor.html`).
2. Nhập Tiêu đề, Thẻ, Tóm tắt và viết nội dung Markdown (có khung xem trước trực tiếp).
3. Nhấn **Tải file .md**.
4. Vào thư mục `posts/` trên GitHub repository của bạn → chọn **Add file → Upload files** → kéo file `.md` vừa tải lên và nhấn **Commit changes**.

### Cách B: Tạo file trực tiếp trên GitHub
1. Vào thư mục `posts/` trên GitHub → chọn **Add file → Create new file**.
2. Đặt tên file dạng `ten-bai-viet.md`.
3. Dán nội dung theo mẫu:

```markdown
---
title: "Tiêu đề bài viết"
date: "2026-12-27"
tags: ["Công nghệ", "Chia sẻ"]
summary: "Mô tả ngắn gọn về bài viết."
---

Nội dung bài viết bằng Markdown ở đây...
```

> **Lưu ý:** Sau khi bạn commit file `.md` mới vào thư mục `posts/`, **GitHub Actions** sẽ tự động chạy để cập nhật `posts/posts.json` trong vài giây. (Đảm bảo bạn không tắt Actions trong phần Settings của repo).
