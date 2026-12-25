# Fruit Adventure Online — 3D Third-Person

Game trình duyệt 3D góc nhìn thứ ba, dùng Three.js và Socket.IO.

## Chạy trên Windows
1. Cài Node.js 18 trở lên: https://nodejs.org/
2. Giải nén ZIP.
3. Mở thư mục đã giải nén, gõ `cmd` trên thanh địa chỉ Explorer.
4. Chạy:
   ```bash
   npm install
   npm start
   ```
5. Mở Chrome: http://localhost:3000

## Chọn thiết bị và điều khiển
Khi mở game, chọn Máy tính hoặc Điện thoại. Lựa chọn này bật giao diện điều khiển phù hợp.

### Máy tính
- WASD / phím mũi tên: di chuyển.
- Giữ chuột trái hoặc phải và kéo: xoay camera.
- Click hoặc Space: tấn công bằng kiếm.
- Shift: chạy nhanh.
- E: mở rương khi đứng gần rương ở Đảo Kho Báu.

### Điện thoại / máy tính bảng
- Dùng cụm nút cảm ứng bên trái để di chuyển.
- Kéo vùng chơi để xoay camera.
- Nút ⚔️ để đánh, 🏃 để chạy, ✋ để tương tác.

## Nội dung
- Đăng ký, đăng nhập; lưu level, Beli, trái và code đã dùng.
- Góc nhìn 3D thứ ba, camera theo sau nhân vật.
- Đảo Tân Thủ và Đảo Kho Báu mở ở Level 11.
- Level tối đa 20, quái Slime, quái Đá Quỷ và Boss Kho Báu.
- Bốn trái: Lửa, Nước, Cây, Đất.
- Kiếm Tân Thủ, thư viện hướng dẫn, chat, người chơi online.
- `/code thành clo` và `/code upde 1`: mỗi code +3.000 Beli, mỗi tài khoản một lần.

## Multiplayer / triển khai
Máy chủ Socket.IO đồng bộ vị trí và chat. `localhost` chỉ truy cập được trên máy đang chạy server. Muốn chơi qua Internet, triển khai Node.js app lên hosting hỗ trợ WebSocket và gửi URL công khai cho bạn bè.
Three.js được tải từ jsDelivr CDN nên trình duyệt cần kết nối Internet.
Đây là bản MVP; trước khi mở cộng đồng lớn nên bổ sung xác thực phiên, giới hạn tốc độ, lưu trữ DB và xác thực giao dịch phía server.


## Bản nâng cấp đồ họa và thuyền
- Bản đồ hai đảo được mở rộng, thêm cây, đá, làng và bờ biển.
- Nhân vật có giáp vai, áo choàng, tóc, kiếm phát sáng.
- Quái và boss có sừng, gai giáp và chi tiết nổi bật hơn.
- Cầu cảng và NPC bán thuyền: đến cầu cảng ở phía nam đảo, nhấn E để mua thuyền giá 1.500 Beli; nhấn E lần nữa để lên/xuống thuyền. Khi lái thuyền, dùng WASD.
