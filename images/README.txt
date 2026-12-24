ẢNH CHO WEB BẾP NHÀ SON
=======================

Chép ảnh vào thư mục images này, đặt ĐÚNG tên như bên dưới là ảnh tự hiện.
Không cần sửa code. Chưa có ảnh thì web hiện đĩa tròn nền tối ghi tên món.

QUY TẮC ĐẶT TÊN
  - Viết thường hết, không dấu, không khoảng trắng.
  - Đuôi là .jpg (không phải .JPG, .jpeg, .png, .heic).
    Ví dụ đúng:  checom.jpg
    Ví dụ sai:   CheCom.jpg   checom.JPG   checom.png   che com.jpg
  - Trên hosting, chữ hoa và chữ thường khác nhau. Sai một chữ là ảnh không hiện.

ĐÃ CÓ / CÒN THIẾU (cập nhật 25/12/2026)
  Đã có: hero.jpg, hero-bg.jpg và đủ 20 ảnh món.
         gioqua.jpg đang dùng tạm ảnh giỏ mã 38. Có ảnh mẫu giỏ khác thì
         chép đè lên gioqua.jpg.
  Còn thiếu: cauchuyen.jpg (ảnh câu chuyện), share.jpg (ảnh chia sẻ Facebook).

KÍCH THƯỚC NÊN DÙNG
  - Ảnh món: vuông, khoảng 800 x 800, dưới 200KB.
  - Món đặt ở giữa ảnh, vì web cắt ảnh thành hình tròn.
  - Ảnh to quá thì nén bớt (ví dụ ở squoosh.app hoặc tinypng.com) cho web nhẹ.


1. ẢNH MÓN (20 món)
-------------------
  CHÈ VÀ XÔI:
    checom.jpg        Chè cốm hạt sen
    troinuoc.jpg      Chè trôi nước
    chebap.jpg        Chè bắp
    khoaideo.jpg      Chè khoai dẻo
    xoicom.jpg        Xôi cốm hạt sen

  ĂN VẶT:
    xoai.jpg          Xoài sấy dẻo
    khoaimi.jpg       Khoai mì cốt dừa lá dứa

  HẢI SẢN:
    cachem.jpg        Lườn cá chẽm tẩm gia vị
    ochuong.jpg       Ốc hương

  NHÀ LÀM:
    daudua.jpg        Dầu dừa rang củi
    trung.jpg         Trứng gà ta thả vườn

  HÀNG TẾT:
    gioqua.jpg        Giỏ quà Tết
    gioqua38.jpg      Giỏ quà Tết mã 38
    camoi.jpg         Cá mối tẩm gia vị
    cachivang.jpg     Cá chỉ vàng
    caboda.jpg        Cá bò da
    mucrim.jpg        Mực rim me
    mucdua.jpg        Mực hấp nước dừa
    muccan.jpg        Mực cán tẩm
    muckho.jpg        Mực khô

  Món mới thêm trong products.js: ảnh đặt tên theo id của món, ví dụ
  món có id: "banhtet" thì ảnh là banhtet.jpg


2. ẢNH TRANG
------------
    hero.jpg          Ảnh tròn lớn ở đầu trang. Vuông, khoảng 800 x 800.
                      Chưa có thì hiện hình vẽ chén chè.

    hero-bg.jpg       Ảnh nền phủ kín đầu trang (đang là ảnh vịnh Vạn Ninh).
                      Ngang, khoảng 1600 x 900, dưới 300KB.
                      Chưa có thì đầu trang dùng nền xám nhạt.

    cauchuyen.jpg     Ảnh ở phần Câu chuyện (Son nấu, chiếc xe đi giao...).
                      Ngang, tỉ lệ 4:3, khoảng 800 x 600.
                      Chưa có thì hiện hình vẽ căn bếp và chiếc xe.

    share.jpg         Ảnh xem trước khi dán link lên Facebook.
                      Ngang, đúng 1200 x 630, dưới 300KB.
                      Có ảnh rồi thì sửa thẻ og:image trong index.html
                      từ hero.jpg sang share.jpg (xem HUONG-DAN.txt).
