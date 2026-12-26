# Fruit Adventure Online — 3D Third-Person

Game trình duyệt 3D góc nhìn thứ ba, dùng Three.js và Socket.IO. Đây là bản nâng cấp từng phần, không phải bản sao tài sản hay hình ảnh của trò chơi khác.

## Chạy trên Windows
1. Cài Node.js 18 trở lên: https://nodejs.org/
2. Giải nén ZIP.
3. Mở thư mục đã giải nén, gõ `cmd` trên thanh địa chỉ Explorer.
4. Chạy `npm install`, sau đó `npm start`.
5. Mở Chrome tại http://localhost:3000.

## Điều khiển
- WASD / phím mũi tên: di chuyển.
- Giữ chuột và kéo: xoay camera.
- Click hoặc Space: tấn công.
- Shift: chạy nhanh.
- E: tương tác với cửa hàng thuyền / rương.
- Điện thoại: dùng cụm nút cảm ứng.

## Bản đồ hiện có: 2 Sea, 8 đảo
- **Sea 1:** Đảo Tân Thủ, Đảo Kho Báu, Đảo Rừng Xanh, Đảo Núi Lửa.
- **Sea 2:** Đảo Bánh Ngọt, Đảo Rồng, Đảo Băng Giá, Đảo Trên Mây.
- Dùng nút Đổi đảo để đi giữa các đảo trong Sea hiện tại; dùng nút Sea để sang biển còn lại.
- Mỗi đảo có màu địa hình, cảnh quan, quái, mức thưởng và Boss riêng. Có cảnh quan núi lửa, tinh thể băng và mây ở các đảo tương ứng.
- Du lịch giữa các đảo hiện không khóa theo Level. Level người chơi thường tối đa 50.

## Các hệ thống có trong bản này
- Đăng ký / đăng nhập bằng tài khoản; mật khẩu được băm bằng bcrypt.
- Lưu Level, Beli, trái, code đã dùng và đảo đang đứng vào tệp `players.json`.
- Thế giới 3D, nhân vật, quái, Boss, thuyền, chat và đồng bộ vị trí người chơi qua Socket.IO.
- 9 trái trong giao diện: Lửa, Nước, Cây, Đất, Nhựa, Buddha, Ánh Sáng, T-Rex và Rồng; có nút Random trái.
- Code: `/code thành clo`, `/code upde 1`, `/code chính thức`. Mỗi code dùng một lần trên mỗi tài khoản.

## Chưa hoàn thiện
Nhiệm vụ NPC theo từng đảo, kỹ năng Z/X/C/V/F, võ/tộc/kiếm, PvP, voice chat, hệ thống Admin an toàn phía máy chủ và cơ sở dữ liệu bền vững chưa hoàn tất. Dữ liệu hiện lưu ở `players.json`; trên hosting có ổ đĩa tạm thời, dữ liệu có thể mất khi máy chủ khởi động lại.

## Multiplayer / triển khai
Máy chủ Socket.IO đồng bộ vị trí và chat. Để chơi qua Internet, triển khai Node.js app lên hosting hỗ trợ WebSocket và gửi URL công khai cho bạn bè. Three.js được tải từ jsDelivr CDN nên trình duyệt cần kết nối Internet.
