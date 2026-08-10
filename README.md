# VPP Minh Kim — Phần mềm quản lý bán hàng

Ứng dụng quản lý bán hàng cho hộ kinh doanh văn phòng phẩm VPP Minh Kim. Next.js 14 (App Router)
+ Supabase (Postgres, Auth, Storage).

## Bắt đầu

1. `npm install`
2. Tạo project trên [Supabase](https://supabase.com), vào **SQL Editor** và chạy toàn bộ nội
   dung file `supabase/schema.sql`.
3. Copy `.env.example` thành `.env.local`, điền thông tin lấy từ **Project Settings → API** của
   Supabase.
4. Tạo tài khoản Chủ shop đầu tiên: **Authentication → Add user**, sau đó chạy trong SQL Editor:
   ```sql
   insert into staff (id, name, role) values ('<UUID vừa tạo>', 'Chủ shop', 'admin');
   ```
5. `npm run dev`, mở [http://localhost:3000](http://localhost:3000).

## Tài liệu

Xem [`CLAUDE.md`](./CLAUDE.md) để biết cấu trúc mã nguồn, mô hình dữ liệu, và các quy ước phát
triển chi tiết. Thư mục `legacy/` chứa phiên bản đầu tiên (artifact React một file) chỉ để tham
khảo, không còn được sử dụng.

## Triển khai

Đẩy code lên GitHub, import repo vào [Vercel](https://vercel.com), khai báo 3 biến môi trường
(`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`) trong
cài đặt project, rồi deploy.
