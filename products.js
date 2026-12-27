/* =====================================================================
   BẾP NHÀ SON - THÔNG TIN QUÁN

   Món, giá, ảnh, còn hay hết: KHÔNG sửa ở đây nữa.
   Vào app.pagescms.org để sửa bằng form (cách làm có trong HUONG-DAN.txt).
   Các món nằm trong file thucdon.js, file đó để Pages CMS tự ghi.

   Ở đây chỉ còn: số điện thoại, khu vực giao, món gợi ý, thứ tự các nhóm.

   GIỮ NGUYÊN các dấu ngoặc kép " ", dấu phẩy , và các ngoặc { } [ ].
   Lỡ sửa sai dấu thì trang web sẽ báo lỗi màu đỏ ở đầu trang.
   ===================================================================== */


/* ---------- THÔNG TIN QUÁN ---------- */
var SHOP = {
  ten: "Bếp Nhà Son",

  // Số điện thoại nhận đơn. Nút Gọi và nút Zalo trên web đều lấy số này.
  sdt: "0918135050",

  facebook: "https://www.facebook.com/angsonsac",

  // Người nhận đơn (hiện trên web và trong đơn chép sang Zalo)
  nguoinhan: "Son",

  // Khu vực giao hàng
  khuvuc: "Vạn Ninh, Khánh Hòa",

  // Món gợi ý ở phần Đặt món, theo thứ tự ưu tiên (ghi "id" của món trong thucdon.js).
  // Web hiện 5 món đầu, bỏ qua món khách đã chọn và món đang "Hết".
  goiy: ["troinuoc", "checom", "xoicom", "chebap", "khoaimi", "xoai", "gioqua"]
};


/* ---------- THỨ TỰ CÁC NHÓM (các tab ở Thực đơn) ----------
   Muốn thêm nhóm mới: ghi tên nhóm ở đây, rồi ghi đúng tên đó vào dòng "values"
   của ô "Nhóm" trong file .pages.yml để form có thêm lựa chọn. */
var NHOM = ["Chè và xôi", "Ăn vặt", "Hải sản", "Nhà làm", "Hàng Tết"];
