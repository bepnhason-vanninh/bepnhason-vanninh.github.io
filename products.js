/* =====================================================================
   BẾP NHÀ SON - THÔNG TIN QUÁN VÀ THỰC ĐƠN
   Đây là file duy nhất cần sửa hằng ngày.
   Sửa xong bấm Lưu, rồi mở lại trang web (hoặc đưa lại lên hosting).

   CÁCH SỬA NHANH
   - Ghi giá:     gia: null        ->  gia: 25000
                  (chỉ ghi số, không dấu chấm, không chữ "đ")
   - Bỏ giá:      gia: 25000       ->  gia: null      (web hiện "Liên hệ báo giá")
   - Báo hết:     tt: "Còn hàng"   ->  tt: "Hết"
   - Có lại:      tt: "Hết"        ->  tt: "Còn hàng"  hoặc  tt: "Nhận đặt trước"
   - Thêm món:    chép nguyên một khối { ... }, dán ngay dưới khối cuối,
                  rồi đổi id, ten, gia... id viết liền, không dấu, chữ thường,
                  không trùng với món khác. Ảnh món mới: images/<id>.jpg
   - Bớt món:     xóa nguyên khối { ... } của món đó, kể cả dấu phẩy phía sau.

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

  // Món gợi ý ở phần Đặt món, theo thứ tự ưu tiên (ghi id món).
  // Web hiện 5 món đầu, bỏ qua món khách đã chọn và món đang "Hết".
  goiy: ["troinuoc", "checom", "xoicom", "chebap", "khoaimi", "xoai", "gioqua"]
};


/* ---------- THỨ TỰ CÁC NHÓM (các tab ở Thực đơn) ----------
   Muốn thêm nhóm mới: ghi tên nhóm ở đây, rồi ghi đúng tên đó vào "nhom" của món. */
var NHOM = ["Chè và xôi", "Ăn vặt", "Hải sản", "Nhà làm", "Hàng Tết"];


/* ---------- THỰC ĐƠN ----------
   id    : mã món, viết liền không dấu, cũng là tên ảnh (images/<id>.jpg)
   ten   : tên món hiện trên web
   nhom  : tên nhóm, phải giống một tên trong NHOM ở trên
   gia   : giá bằng số (ví dụ 20000), hoặc null nếu chưa có giá
   donvi : "ký", "ly", "chai", "giỏ"... hoặc "" nếu không có đơn vị
           Món ghi "ký": thêm lần đầu là 1 ký, mỗi lần bấm tăng giảm nửa ký.
   tt    : một trong ba chữ  "Còn hàng"  "Nhận đặt trước"  "Hết"
   anh   : đường dẫn ảnh, để nguyên images/<id>.jpg
   mota  : mô tả ngắn, có thể để trống ""
   giasi : (không bắt buộc) giá khi đặt nhiều, ví dụ
           giasi: [ { tu: 5, gia: 590000 }, { tu: 10, gia: 580000 } ]
           nghĩa là từ 5 cái giá 590.000đ mỗi cái, từ 10 cái giá 580.000đ.
           Web tự đổi giá và tạm tính theo số lượng khách chọn.
*/
var PRODUCTS = [

  /* ===== CHÈ VÀ XÔI ===== */
  {
    id: "checom",
    ten: "Chè cốm hạt sen",
    nhom: "Chè và xôi",
    gia: null,
    donvi: "ký",
    tt: "Nhận đặt trước",
    anh: "images/checom.jpg",
    mota: ""
  },
  {
    id: "troinuoc",
    ten: "Chè trôi nước",
    nhom: "Chè và xôi",
    gia: null,
    donvi: "ký",
    tt: "Nhận đặt trước",
    anh: "images/troinuoc.jpg",
    mota: ""
  },
  {
    id: "chebap",
    ten: "Chè bắp",
    nhom: "Chè và xôi",
    gia: null,
    donvi: "ký",
    tt: "Nhận đặt trước",
    anh: "images/chebap.jpg",
    mota: ""
  },
  {
    id: "khoaideo",
    ten: "Chè khoai dẻo",
    nhom: "Chè và xôi",
    gia: 20000,
    donvi: "ly",
    tt: "Nhận đặt trước",
    anh: "images/khoaideo.jpg",
    mota: ""
  },
  {
    id: "xoicom",
    ten: "Xôi cốm hạt sen",
    nhom: "Chè và xôi",
    gia: null,
    donvi: "ký",
    tt: "Nhận đặt trước",
    anh: "images/xoicom.jpg",
    mota: ""
  },

  /* ===== ĂN VẶT ===== */
  {
    id: "xoai",
    ten: "Xoài sấy dẻo bịch 250g",
    nhom: "Ăn vặt",
    gia: null,
    donvi: "bịch",
    tt: "Còn hàng",
    anh: "images/xoai.jpg",
    mota: "Bán sỉ và lẻ"
  },
  {
    id: "xoai500",
    ten: "Xoài sấy dẻo bịch 500g",
    nhom: "Ăn vặt",
    gia: null,
    donvi: "bịch",
    tt: "Còn hàng",
    anh: "images/xoai500.jpg",
    mota: "Bán sỉ và lẻ"
  },
  {
    id: "xoaihop500",
    ten: "Xoài sấy dẻo hộp 500g",
    nhom: "Ăn vặt",
    gia: null,
    donvi: "hộp",
    tt: "Còn hàng",
    anh: "images/xoaihop500.jpg",
    mota: "Bán sỉ và lẻ"
  },
  {
    id: "khoaimi",
    ten: "Khoai mì cốt dừa lá dứa",
    nhom: "Ăn vặt",
    gia: null,
    donvi: "",
    tt: "Còn hàng",
    anh: "images/khoaimi.jpg",
    mota: ""
  },
  {
    id: "khoaimicotdua",
    ten: "Khoai mì cốt dừa",
    nhom: "Ăn vặt",
    gia: null,
    donvi: "hộp",
    tt: "Còn hàng",
    anh: "images/khoaimicotdua.jpg",
    mota: "Rắc dừa nạo"
  },

  /* ===== HẢI SẢN ===== */
  {
    id: "cachem",
    ten: "Lườn cá chẽm tẩm gia vị",
    nhom: "Hải sản",
    gia: 110000,
    donvi: "ký",
    tt: "Còn hàng",
    anh: "images/cachem.jpg",
    mota: "Mua về chiên là ăn"
  },
  {
    id: "ochuong",
    ten: "Ốc hương",
    nhom: "Hải sản",
    gia: null,
    donvi: "ký",
    tt: "Còn hàng",
    anh: "images/ochuong.jpg",
    mota: "Nhắn trước số ký và size"
  },

  /* ===== NHÀ LÀM ===== */
  {
    id: "daudua",
    ten: "Dầu dừa rang củi",
    nhom: "Nhà làm",
    gia: null,
    donvi: "chai",
    tt: "Còn hàng",
    anh: "images/daudua.jpg",
    mota: ""
  },
  {
    id: "trung",
    ten: "Trứng gà ta thả vườn",
    nhom: "Nhà làm",
    gia: null,
    donvi: "",
    tt: "Còn hàng",
    anh: "images/trung.jpg",
    mota: ""
  },
  {
    id: "botnghe",
    ten: "Bột nghệ",
    nhom: "Nhà làm",
    gia: null,
    donvi: "",
    tt: "Còn hàng",
    anh: "images/botnghe.jpg",
    mota: ""
  },
  {
    id: "botsanday",
    ten: "Bột sắn dây",
    nhom: "Nhà làm",
    gia: null,
    donvi: "",
    tt: "Còn hàng",
    anh: "images/botsanday.jpg",
    mota: ""
  },
  {
    id: "matong",
    ten: "Mật ong",
    nhom: "Nhà làm",
    gia: null,
    donvi: "",
    tt: "Còn hàng",
    anh: "images/matong.jpg",
    mota: ""
  },

  /* ===== HÀNG TẾT ===== */
  {
    id: "gioqua",
    ten: "Giỏ quà Tết",
    nhom: "Hàng Tết",
    gia: null,
    donvi: "giỏ",
    tt: "Nhận đặt trước",
    anh: "images/gioqua.jpg",
    mota: "Nhiều mẫu"
  },
  {
    id: "gioqua38",
    ten: "Giỏ quà Tết mã 38",
    nhom: "Hàng Tết",
    gia: 599000,
    donvi: "giỏ",
    tt: "Nhận đặt trước",
    anh: "images/gioqua38.jpg",
    mota: "13 món, màu vàng gold",
    // Giá sỉ: đặt từ "tu" giỏ trở lên thì mỗi giỏ tính giá "gia"
    giasi: [
      { tu: 5, gia: 590000 },
      { tu: 10, gia: 580000 },
      { tu: 20, gia: 570000 }
    ]
  },
  {
    id: "camoi",
    ten: "Cá mối tẩm gia vị",
    nhom: "Hàng Tết",
    gia: null,
    donvi: "",
    tt: "Nhận đặt trước",
    anh: "images/camoi.jpg",
    mota: "Báo giá theo size"
  },
  {
    id: "cachivang",
    ten: "Cá chỉ vàng",
    nhom: "Hàng Tết",
    gia: null,
    donvi: "",
    tt: "Nhận đặt trước",
    anh: "images/cachivang.jpg",
    mota: "Báo giá theo size"
  },
  {
    id: "caboda",
    ten: "Cá bò da",
    nhom: "Hàng Tết",
    gia: null,
    donvi: "",
    tt: "Nhận đặt trước",
    anh: "images/caboda.jpg",
    mota: "Báo giá theo size"
  },
  {
    id: "mucrim",
    ten: "Mực rim me",
    nhom: "Hàng Tết",
    gia: null,
    donvi: "",
    tt: "Nhận đặt trước",
    anh: "images/mucrim.jpg",
    mota: "Báo giá theo size"
  },
  {
    id: "mucdua",
    ten: "Mực hấp nước dừa",
    nhom: "Hàng Tết",
    gia: null,
    donvi: "",
    tt: "Nhận đặt trước",
    anh: "images/mucdua.jpg",
    mota: "Báo giá theo size"
  },
  {
    id: "muccan",
    ten: "Mực cán tẩm",
    nhom: "Hàng Tết",
    gia: null,
    donvi: "",
    tt: "Nhận đặt trước",
    anh: "images/muccan.jpg",
    mota: "Báo giá theo size"
  },
  {
    id: "muckho",
    ten: "Mực khô",
    nhom: "Hàng Tết",
    gia: null,
    donvi: "",
    tt: "Nhận đặt trước",
    anh: "images/muckho.jpg",
    mota: "Báo giá theo size"
  }

  /* Món mới dán ở đây. Nhớ thêm dấu phẩy sau dấu } của món ngay phía trên. */
];
