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
- Chỉ có 2 Sea: Sea 1 gồm Đảo Tân Thủ và Đảo Kho Báu; Sea 2 gồm Đảo Bánh Ngọt và Đảo Rồng. Có nút chuyển Sea và đổi đảo trong từng Sea.
- Level tối đa 50, quái Slime, quái Đá Quỷ và Boss Kho Báu.
- 9 trái: Lửa, Nước, Cây, Đất, Nhựa, Buddha, Ánh Sáng, T-Rex và Rồng; có Random trái theo tỷ lệ đã định.
- Kiếm Tân Thủ, thư viện hướng dẫn, chat, người chơi online.
- `/code thành clo` và `/code upde 1`: mỗi code +3.000 Beli, mỗi tài khoản một lần.

## Multiplayer / triển khai
Máy chủ Socket.IO đồng bộ vị trí và chat. `localhost` chỉ truy cập được trên máy đang chạy server. Muốn chơi qua Internet, triển khai Node.js app lên hosting hỗ trợ WebSocket và gửi URL công khai cho bạn bè.
Three.js được tải từ jsDelivr CDN nên trình duyệt cần kết nối Internet.
Đây là bản MVP; trước khi mở cộng đồng lớn nên bổ sung xác thực phiên, giới hạn tốc độ, lưu trữ DB và xác thực giao dịch phía server.


## Lưu ý bản cập nhật
Bản này mở rộng Level thường lên 50, chia bản đồ thành đúng 2 Sea (Sea 1 và Sea 2), bổ sung danh sách 9 trái và Random trái, thêm code chính thức 300.000 Beli, và mở rộng trường dữ liệu nhân vật được lưu. Đây vẫn là bản nâng cấp từng phần; các hệ thống PvP, voice chat, nhiệm vụ chuyên biệt, võ/tộc/kiếm và xác thực Admin phía máy chủ chưa hoàn tất.


## Cấu trúc Sea
- Sea 1: Đảo Tân Thủ, Đảo Kho Báu.
- Sea 2: Đảo Bánh Ngọt, Đảo Rồng.
- Không có Sea 3.
