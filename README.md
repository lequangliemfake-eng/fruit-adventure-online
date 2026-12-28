# Fruit Adventure Online

## Chạy game

```bash
npm install
npm start
```

Mở `http://localhost:3000`.

## Render + Neon PostgreSQL

Trên Render Web Service, đặt biến môi trường `DATABASE_URL` bằng Neon pooled connection string. Không đưa chuỗi kết nối vào GitHub. Server dùng PostgreSQL khi có `DATABASE_URL`, nếu không sẽ lưu trong `players.json`.

## Nội dung đã tích hợp trong bản này

- 8 đảo: Sea 1 gồm Tân Thủ, Kho Báu, Bánh Ngọt, Rồng; Sea 2 gồm Băng, Trên Mây, Núi Lửa, Bí Ẩn. Mua thuyền tại cầu cảng giá 1.500 Beli để đi biển.
- NPC Độ, Quân Bịp, Minh Anh, Diệp, Tân Phát, Vũ Đình Trọng Thắng, Real Madrid, Thợ Rèn, Bạn Của Tương Lai và Quân Buồn Ngủ. NPC có mô hình 3D chuyển động; thư viện có nhà và Quân Buồn Ngủ nằm ôm gối với chữ Zzz.
- Nhiệm vụ Minh Anh: 10 quái Bánh Ngọt, thưởng 3.600 Beli. Diệp: 8 quái Đau Tay, thưởng 3.000 EXP + 3.000 Beli. Tân Phát: 10 quái đảo Rồng, mở Võ Rồng. Mở tộc Quỷ sau 10 quái và Người Máy sau 20 quái theo nhiệm vụ của Vũ Đình Trọng Thắng.
- 9 trái có thể sở hữu: Lửa, Nước, Cây, Đất, Nhựa, Buddha, Ánh Sáng, T-Rex, Rồng. 8 trái đầu theo bảng tỉ lệ quay đã chốt; T-Rex mua trong shop. Giá mua giữ theo bảng người chơi cung cấp. Quân Bịp quay trái (giá quay mặc định 500 Beli).
- Trái Nhựa tăng sát thương khi mục tiêu còn ít máu. Trái Nước và Cây hồi 1 HP/giây khi lặn; trái khác mất 5 HP/giây. Giữ Ctrl khi đi thuyền để lặn.
- Z/X/C/V/F dùng kỹ năng trái; mốc mặc định Z 1, X 10, C 30, V 50, F 100 thông thạo. F=100 là mốc bổ sung vì yêu cầu ban đầu chưa nêu mốc F.
- Level người chơi thường tối đa 50; Admin không giới hạn. Mỗi lần lên cấp nhận 3 điểm chỉ số: Cận chiến, Phòng thủ, Kiếm, Trái ác quỷ. Không có chỉ số tốc độ. HP/Energy tự hồi; Phòng thủ tăng HP, Cận chiến tăng Energy.
- Real Madrid bán Nhảy cao (1.000), Vũ trang (3.000), Dịch chuyển dùng một lần (6.000). Thợ Rèn bán kiếm; giá kiếm trong shop hiện là giá mặc định tạm thời vì danh sách yêu cầu chưa chốt giá.
- PvP bật/tắt, gây sát thương người chơi gần đó khi cả hai cùng bật. Có thanh HP đối thủ.
- Chat toàn máy chủ. Voice chat dùng WebRTC peer-to-peer, có bật/tắt micro, loa và tắt tiếng từng người. Trình duyệt cần quyền microphone và HTTPS/localhost; chỉ có STUN server nên một số mạng NAT nghiêm ngặt có thể không kết nối được nếu thiếu TURN.
- Điều khiển máy tính và cảm ứng: WASD, Space, Shift, Q, E, chuột, Z/X/C/V/F. Q lướt tối đa 3 lần rồi chờ Energy hồi; Space nhấn 3 lần nhanh để nhảy cao.
- Tạo skin nhân vật; lưu Level, EXP, Beli, trái, thông thạo, võ, tộc, kiếm, chỉ số, kỹ năng, nhiệm vụ, code, skin, thuyền, PvP và quyền Admin.
- Code: `/code thành clo` +3.000 Beli; `/code upde 1` +3.000 Beli; `/code chính thức` +300.000 Beli và x2 EXP trong 1 giờ. Mỗi code dùng một lần/tài khoản.

### Giá mặc định cần xác nhận

- Quân Bịp quay trái: 500 Beli/lượt.
- Thợ Rèn: Kiếm Beli 1.000; Katana 5.000; Kiếm Mặt Trăng 15.000 Beli.
- Mở tộc Quỷ: 10 quái; Người Máy: 20 quái.
- F: 100 thông thạo.

## Lệnh Admin

- `/e admin tên`
- `/e lv số`
- `/e beli số`
- `/e ban tên thời gian` (ví dụ `10m`, `2h`, `3d`, `vĩnh viễn`)
- `/e fly tên`
- `/e kill tên`
- `/e võ tên` hoặc `/e võ tên_người Võ Rồng`
- `/e tộc tên` hoặc `/e tộc tên_người Quỷ`
- `/e kiếm tên` hoặc `/e kiếm tên_người Katana`
- `/e chỉ số tên canchien|phongthu|kiem|traiaquy số`

AdminDZ được tự động giữ quyền Admin nếu tài khoản đã tồn tại. Đăng ký tài khoản `(ADMIN) Tân Phát`, sau đó dùng AdminDZ chạy `/e admin (ADMIN) Tân Phát` để cấp quyền. Nếu tài khoản đã tồn tại khi server khởi động, server cũng tự xác nhận quyền Admin cho đúng tài khoản đó. Có thể đặt `ADMIN_PASSWORD` trên Render cho tài khoản bootstrap `Admin`.

## Bản nâng cấp NPC, đảo rộng, chat và mic

- Cả 8 đảo đều có NPC; các đảo Mây, Núi Lửa và Bí Ẩn được bổ sung NPC riêng.
- Mở rộng mặt đất và bờ biển, thêm quái rải quanh đảo; cầu cảng được chuyển ra bờ mới.
- Khi nhập chat, phím Space được gõ dấu cách bình thường, không kích hoạt nhảy/đánh.
- Trên điện thoại có nút **Màn hình rộng** để mở toàn màn hình và yêu cầu xoay ngang nếu thiết bị hỗ trợ.
- Voice dùng WebRTC, yêu cầu trang HTTPS (Render) hoặc localhost và quyền Microphone của trình duyệt. Nếu mạng của người chơi chặn kết nối ngang hàng/NAT, cần cấu hình TURN server riêng; STUN không đảm bảo hoạt động trên mọi mạng.


## Bản cập nhật tiến trình và nhiệm vụ
- Cấp độ, EXP, Beli, điểm chỉ số, nhiệm vụ và vật phẩm lưu vào tài khoản/Neon; tự lưu định kỳ, khi ẩn tab và khi thoát.
- Admin: `/e chỉ số máu 1` đặt Phòng thủ (tăng máu) thành 1; có thể dùng `/e chỉ số Tên phòng thủ 10` cho người chơi khác.
- Độ (Đảo Tân Thủ): 5 Slime, 500 Beli + 500 EXP.
- Diệp (Đảo Kho Báu): 5 Peo, 500 Beli + 2.000 EXP.
- Minh Anh (Đảo Bánh Ngọt): 10 Kẹo Dẻo, 3.600 Beli + 4.000 EXP.
- Tân Phát (Đảo Rồng): 10 Rồng Con, 3.000 Beli + 3.000 EXP; sau đó gặp Mơ để nhận Võ Rồng.
- Mỗi đảo có nhà cửa và loại quái tạo hình riêng. Khi bơi ra khỏi bờ biển có hoạt ảnh bơi; dưới nước mất 5 HP/giây, trái Nước/Cây hồi 1 HP/giây.


## Lệnh Admin mới
- `/e chỉ số năng lượng 3000`: đặt năng lượng tối đa của Admin thành 3000. Có thể dùng `/e chỉ số tên_người_chơi năng lượng 3000` để đặt cho người chơi khác.
- `/e thông thạo 100`: đặt thông thạo trái ác quỷ của Admin thành 100.


## Lưu tiến trình người chơi
- Tự lưu và khôi phục cấp độ (người chơi thường tối đa LV 100), EXP, máu hiện tại và năng lượng hiện tại.
- Máu/năng lượng được giới hạn theo chỉ số tối đa của nhân vật.


## Cập nhật bản đồ 8 đảo – 28/12/2026

- Cập nhật dải cấp độ theo yêu cầu mới: Tân Thủ 1–12, Kho Báu 13–25, Bánh Ngọt 26–37, Rồng 38–50, Băng 51–62, Trên Mây 63–75, Núi Lửa 76–87, Bí Ẩn 88–100.
- Từng đảo được dựng địa hình và điểm nhận diện riêng: làng/cối xay gió, thành phố/cổng thành, nhà bánh/cây kẹo, núi/thác/hang, hồ và núi băng, đảo nổi/cầu/lâu đài, núi lửa/sông dung nham, rừng tối/tường đá/phế tích/hang.
- Bổ sung Ông Bán Kiếm trên đảo Kho Báu; giữ các NPC và nhiệm vụ riêng theo đảo.
- Thuyền có thể rời bờ biển để chuyển sang đảo tiếp theo; khi cập bến, bản đồ đảo tương ứng được dựng đầy đủ để người chơi đi bộ khám phá.

Ghi chú kiểm thử: đã kiểm tra cú pháp JavaScript và cấu trúc ZIP. Chưa thực hiện kiểm thử trình duyệt nhiều người chơi hoặc triển khai Render trong phiên cập nhật này.


## Bản vá NPC trên đảo
- NPC được gắn trực tiếp vào nhóm cảnh của đảo hiện tại.
- Có vòng đánh dấu vàng dưới chân và nhãn tên dễ nhìn.
- Dời NPC khỏi khu vực núi, hồ, dung nham và phế tích; NPC đảo Trên Mây đặt đúng cao độ từng đảo nổi.
- Chuyển động NPC giữ nguyên cao độ nền.
