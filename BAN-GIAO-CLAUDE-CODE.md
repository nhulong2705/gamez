# VPP Minh Kim — Phần mềm quản lý bán hàng
### Tài liệu bàn giao cho Claude Code

File chính: `vpp-quan-ly-ban-hang.jsx`

---

## 1. Đây là gì

Một ứng dụng React **một file duy nhất**, hiện đang chạy dưới dạng "artifact" trong Claude.ai/Claude app — không phải một dự án Next.js/Vite thật, không có backend, không có database thật. Toàn bộ state nằm trong React (`useState`) và được lưu bền qua API riêng của Claude (`window.storage`) — **API này chỉ tồn tại trong môi trường artifact của Claude, sẽ không chạy được nếu đem thẳng ra ngoài.**

Mục tiêu của tài liệu này: giúp Claude Code biết chính xác cần thay gì để biến file này thành một ứng dụng web thật, deploy được, có database thật.

## 2. Chức năng đã có

- **Đăng nhập** theo tài khoản + mã PIN (2 vai trò: Chủ shop / Nhân viên) — xem mục 4, đây KHÔNG phải xác thực thật
- **Sản phẩm**: CRUD, ảnh (lưu base64 inline), nhập hàng loạt từ Excel/CSV, xuất file mẫu
- **Đơn hàng**: tạo tại quầy hoặc qua "Cửa hàng online" (self-checkout trong app), áp mã giảm giá, in hoá đơn, **công nợ phải thu** (thanh toán từng phần, lịch sử thanh toán), **trả hàng/đổi hàng** (điều chỉnh tồn kho + tổng tiền đơn)
- **Nhập hàng**: nhà cung cấp, đơn nhập hàng (tăng tồn kho, cập nhật giá vốn), **công nợ phải trả** NCC
- **Khuyến mãi**: mã giảm giá theo % hoặc số tiền cố định
- **Khách hàng**: CRUD, tổng chi tiêu, công nợ
- **Nhân viên**: CRUD tài khoản (chỉ Chủ shop truy cập được)
- **Báo cáo**: doanh thu theo ngày/tháng/danh mục, top sản phẩm, và **Sổ doanh thu Mẫu số S1a-HKD** (đúng bố cục Thông tư 152/2025/TT-BTC) — xem lưu ý pháp lý ở mục 5

## 3. Cấu trúc dữ liệu (localStorage keys hiện tại → bảng DB tương lai)

Mỗi key dưới đây hiện là 1 lệnh gọi `window.storage.get/set(key, false)`, lưu nguyên một mảng JSON. Khi chuyển sang DB thật, mỗi key nên thành 1 bảng riêng, các mảng lồng bên trong (`items`, `payments`, `returns`) nên tách thành bảng con có khoá ngoại.

| Key hiện tại | Gợi ý tên bảng | Trường chính |
|---|---|---|
| `products` | `products` | id, name, sku, category, price, cost, quantity, unit, image (→ nên chuyển sang URL ảnh trên object storage thay vì base64 inline) |
| `customers` | `customers` | id, name, phone, address, note |
| `orders` | `orders` + `order_items` + `order_payments` + `order_returns` | xem chi tiết bên dưới |
| `suppliers` | `suppliers` | id, name, phone, address, note |
| `purchaseOrders` | `purchase_orders` + `po_items` + `po_payments` | tương tự orders nhưng chiều nhập hàng |
| `promotions` | `promotions` | id, code (unique), type (`percent`/`fixed`), value, active, note |
| `staff` | `staff` / `users` | id, name, pin (→ **phải thay bằng password hash thật**), role |
| `bizInfo` | `business_settings` | name, address, taxCode, representative (dùng cho hoá đơn & sổ S1a-HKD) |

### Chi tiết bảng `orders`
```
orders: id, code, customerId, date, subtotal, promoCode, discount, total, status
         (Đang xử lý | Hoàn thành | Đã hủy), note, channel (Tại quầy | Website online), address
order_items: orderId, productId, name, price, qty
order_payments: orderId, date, amount, note
order_returns: orderId, date, type (Trả hàng | Đổi hàng), returnAmount, exchangeAmount,
                netAdjustment, note, items[], exchangeItems[]
```
Các hàm tính toán quan trọng cần port nguyên logic sang backend (hiện là hàm JS thuần, không phụ thuộc React — port gần như copy-paste):
`getOrderPaid`, `getOrderDebt`, `getPaymentInfo`, `getCustomerDebt`, `getPOPaid`, `getPODebt`, `getSupplierDebt`, `computeDiscount`, `numberToVietnameseWords`.

## 4. Việc BẮT BUỘC phải làm lại khi triển khai thật

1. **Lưu trữ dữ liệu**: thay toàn bộ `loadKey`/`saveKey` (dùng `window.storage`) bằng gọi API tới database thật. Gợi ý: Next.js + Supabase (Postgres) — miễn phí ở quy mô nhỏ, có sẵn Auth.
2. **Đăng nhập / phân quyền**: màn hình PIN hiện tại (`LoginScreen`) chỉ là lớp phân biệt người dùng nội bộ, **không mã hoá, không phải bảo mật thật**. Cần thay bằng auth thật (Supabase Auth / NextAuth), mã PIN/mật khẩu phải hash (bcrypt) trước khi lưu, không lưu plaintext như hiện tại.
3. **Phân quyền chi tiết hơn**: hiện tại chỉ chặn ở cấp trang (ẩn/hiện tab theo role). Nên thêm kiểm tra quyền ở tầng API/server, không chỉ ẩn UI (người dùng có thể tự gọi thẳng vào state nếu chỉ chặn ở frontend).
4. **Ảnh sản phẩm**: hiện lưu base64 trực tiếp trong bản ghi sản phẩm (phình dữ liệu). Nên đổi sang upload lên object storage (Supabase Storage/S3), chỉ lưu URL.
5. **Quét mã vạch bằng camera** (nếu triển khai): chỉ hoạt động khi app chạy trên domain thật qua HTTPS, dùng thư viện như `html5-qrcode`. Không chạy được trong artifact.
6. **Hoá đơn / Sổ S1a-HKD**: đây là công cụ tự lập từ dữ liệu bán hàng để tiện theo dõi, **không phải phần mềm kế toán được cơ quan thuế phê duyệt**. Nếu khách hàng dùng để kê khai thật, cần luật sư/kế toán rà soát, và có thể cần thêm các mẫu sổ khác (S2d-HKD, mẫu cho hộ chịu thuế GTGT/TNCN…) tuỳ tình huống thực tế của hộ kinh doanh.

## 5. Việc NÊN làm nhưng không bắt buộc ngay
- Đồng bộ nhiều thiết bị theo thời gian thực (Supabase Realtime / WebSocket) — hiện tại không có, mỗi lần load lại mới lấy dữ liệu mới nhất
- Xuất báo cáo Excel/PDF đầy đủ (ngoài sổ S1a-HKD)
- Điểm tích luỹ khách hàng thân thiết
- Đóng ca / kiểm quỹ cuối ngày

## 6. Gợi ý stack triển khai
- **Frontend**: Next.js (App Router) + Tailwind CSS — giữ nguyên phần lớn JSX/component đã viết, tách file theo `/components`, `/app/(routes)`
- **Backend/DB**: Supabase (Postgres + Auth + Storage) — phù hợp quy mô hộ kinh doanh nhỏ, có gói miễn phí
- **Hosting**: Vercel (deploy từ GitHub, tự động CI/CD)
- **Font**: đã dùng Google Fonts (Poppins, Inter, IBM Plex Mono) — giữ nguyên được

## 7. Gợi ý prompt để đưa cho Claude Code
> "Đây là file `vpp-quan-ly-ban-hang.jsx` — một artifact React đơn file cho phần mềm quản lý bán hàng VPP Minh Kim, đang dùng `window.storage` (chỉ có trong Claude artifact) để lưu dữ liệu. Hãy tách thành dự án Next.js + Supabase theo README-ban-giao-Claude-Code.md đi kèm: tạo schema Postgres theo mục 3, thay toàn bộ `loadKey`/`saveKey` bằng Supabase client, thay màn hình đăng nhập PIN bằng Supabase Auth có hash mật khẩu, và tách các component trong file thành từng file riêng theo cấu trúc Next.js chuẩn. Giữ nguyên toàn bộ giao diện, màu sắc, và logic nghiệp vụ hiện có."

---
*Tài liệu này do Claude (claude.ai) tạo cùng thời điểm với file mã nguồn, để bàn giao sang Claude Code tiếp tục phát triển thành sản phẩm triển khai thật.*
