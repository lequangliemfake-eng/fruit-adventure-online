# Fruit Adventure Online — bản cập nhật nền tảng

Game trình duyệt 3D góc nhìn thứ ba dùng Three.js và Socket.IO.

## Chạy trên Windows
1. Cài Node.js 18 trở lên.
2. Giải nén ZIP và mở thư mục có `package.json`.
3. Chạy `npm install`, sau đó `npm start`.
4. Mở http://localhost:3000.

## Điều khiển
- WASD: di chuyển; Shift: chạy; Space hoặc click: tấn công.
- E: nhận nhiệm vụ khi đứng gần NPC; tương tác ở cầu cảng/rương.
- Điện thoại có cụm nút cảm ứng.

## Nội dung đã cập nhật trong bản này
- 4 khu vực mẫu thuộc đúng 2 Sea: Tân Thủ, Kho Báu (Sea 1), Bánh Ngọt, Rồng (Sea 2). Có thể chuyển đảo bằng nút Đổi đảo.
- Quái theo đảo và Boss Kho Báu/Boss Mơ Rồng.
- Nhiệm vụ mẫu: Bạn Của Tương Lai (5 Peo, 500 Beli + 2.000 EXP); Minh Anh (10 quái bánh ngọt, 4.000 Beli + 5.000 EXP); Diệp (8 Đau Tay, 3.000 Beli + 3.000 EXP).
- Level thường tối đa 50; mỗi lần lên cấp nhận 3 điểm chỉ số (điểm được lưu, giao diện phân bổ chỉ số chưa hoàn thiện).
- Danh sách 9 trái và quay trái ngẫu nhiên tại khu vực Kho Báu (nhấn E gần rương/NPC quay).
- `/code thành clo`, `/code upde 1`, `/code chính thức` (300.000 Beli + x2 EXP trong 36 giờ, mỗi tài khoản một lần).
- Lưu thêm EXP, đảo hiện tại, thời gian x2 EXP và điểm chỉ số vào hồ sơ hiện tại.

## Chưa hoàn thiện
Đây là bản cập nhật từng phần, không phải game hoàn chỉnh tương đương Blox Fruits. Hệ thống Admin bảo mật phía máy chủ, võ/tộc/kiếm đầy đủ, kỹ năng Z/X/C/V/F, PvP, voice chat, tạo nhân vật, nhiệm vụ Võ Rồng nhiều bước, lưu trữ cơ sở dữ liệu bền vững và phân bổ chỉ số vẫn cần phát triển tiếp. Dữ liệu tài khoản hiện vẫn dùng `players.json` trên ổ đĩa máy chủ; Render Free có thể không giữ dữ liệu khi thay instance.
