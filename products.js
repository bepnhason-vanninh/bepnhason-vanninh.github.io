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
   - Giới thiệu:  sửa chữ trong  gioithieu: "..."  (hiện khi khách nhấn vào món)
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
   gioithieu : (không bắt buộc) vài câu giới thiệu, hiện khi khách nhấn vào món.
           Bên trong đừng gõ dấu ngoặc kép ", web sẽ báo lỗi.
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
    mota: "",
    gioithieu: "Cốm xanh nấu chè với hạt sen và đậu xanh, chan nước cốt dừa. Hợp ăn tráng miệng, đãi khách hoặc cúng rằm, mùng một."
  },
  {
    id: "troinuoc",
    ten: "Chè trôi nước",
    nhom: "Chè và xôi",
    gia: null,
    donvi: "ký",
    tt: "Nhận đặt trước",
    anh: "images/troinuoc.jpg",
    mota: "",
    gioithieu: "Viên nếp dẻo thả trong nước đường, rắc nhiều mè rang. Ăn lúc còn ấm là ngon nhất."
  },
  {
    id: "chebap",
    ten: "Chè bắp",
    nhom: "Chè và xôi",
    gia: null,
    donvi: "ký",
    tt: "Nhận đặt trước",
    anh: "images/chebap.jpg",
    mota: "",
    gioithieu: "Hạt bắp nấu chè sánh, trên mặt là lớp nước cốt dừa trắng. Trộn đều rồi ăn, để ấm hay để lạnh đều được."
  },
  {
    id: "khoaideo",
    ten: "Chè khoai dẻo",
    nhom: "Chè và xôi",
    gia: 20000,
    donvi: "ly",
    tt: "Nhận đặt trước",
    anh: "images/khoaideo.jpg",
    mota: "",
    gioithieu: "Khoai vo viên dẻo nhiều màu, nấu chung với bột báng và dừa sợi. Bán sẵn từng ly, nhận về là ăn được ngay."
  },
  {
    id: "xoicom",
    ten: "Xôi cốm hạt sen",
    nhom: "Chè và xôi",
    gia: null,
    donvi: "ký",
    tt: "Nhận đặt trước",
    anh: "images/xoicom.jpg",
    mota: "",
    gioithieu: "Xôi nấu từ cốm xanh, trộn dừa nạo, xếp hạt sen trên mặt. Dùng ăn sáng, đãi khách hay bày mâm cúng đều được."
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
    mota: "Bán sỉ và lẻ",
    gioithieu: "Xoài sấy dẻo để nguyên miếng lớn. Bịch có khóa kéo, ăn chưa hết thì kéo lại cất. Loại 250g hợp ăn thử hoặc mang theo đi chơi."
  },
  {
    id: "xoai500",
    ten: "Xoài sấy dẻo bịch 500g",
    nhom: "Ăn vặt",
    gia: null,
    donvi: "bịch",
    tt: "Còn hàng",
    anh: "images/xoai500.jpg",
    mota: "Bán sỉ và lẻ",
    gioithieu: "Xoài sấy dẻo để nguyên miếng lớn. Bịch có khóa kéo, ăn chưa hết thì kéo lại cất. Loại 500g đủ cho cả nhà."
  },
  {
    id: "xoaihop500",
    ten: "Xoài sấy dẻo hộp 500g",
    nhom: "Ăn vặt",
    gia: null,
    donvi: "hộp",
    tt: "Còn hàng",
    anh: "images/xoaihop500.jpg",
    mota: "Bán sỉ và lẻ",
    gioithieu: "Xoài sấy dẻo để nguyên miếng lớn, đựng trong hộp 500g. Tiện bày bàn tiếp khách hoặc mang đi biếu."
  },
  {
    id: "khoaimi",
    ten: "Khoai mì cốt dừa lá dứa",
    nhom: "Ăn vặt",
    gia: null,
    donvi: "",
    tt: "Còn hàng",
    anh: "images/khoaimi.jpg",
    mota: "",
    gioithieu: "Khoai mì nấu mềm với nước cốt dừa và lá dứa, thơm mùi lá. Ăn vặt buổi xế hay ăn sáng đều hợp."
  },
  {
    id: "khoaimicotdua",
    ten: "Khoai mì cốt dừa",
    nhom: "Ăn vặt",
    gia: null,
    donvi: "hộp",
    tt: "Còn hàng",
    anh: "images/khoaimicotdua.jpg",
    mota: "Rắc dừa nạo",
    gioithieu: "Khoai mì nấu mềm, thấm nước cốt dừa, thêm lớp dừa nạo trên mặt. Đựng sẵn từng hộp, nhận về là ăn được ngay."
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
    mota: "Mua về chiên là ăn",
    gioithieu: "Lườn cá chẽm ướp sẵn ớt, tỏi và gia vị. Chiên vàng hai mặt, ăn với cơm nóng hoặc cuốn bánh tráng rau sống."
  },
  {
    id: "ochuong",
    ten: "Ốc hương",
    nhom: "Hải sản",
    gia: null,
    donvi: "ký",
    tt: "Còn hàng",
    anh: "images/ochuong.jpg",
    mota: "Nhắn trước số ký và size",
    gioithieu: "Ốc hương vỏ đốm nâu, thịt giòn. Đem luộc, hấp sả hay rang muối ớt đều ngon."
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
    mota: "",
    gioithieu: "Dầu dừa rang trên bếp củi rồi đóng chai. Dùng chiên xào, trộn gỏi hoặc ủ tóc. Trời lạnh dầu có thể đông trắng lại, để chỗ ấm là tan."
  },
  {
    id: "trung",
    ten: "Trứng gà ta thả vườn",
    nhom: "Nhà làm",
    gia: null,
    donvi: "",
    tt: "Còn hàng",
    anh: "images/trung.jpg",
    mota: "",
    gioithieu: "Trứng của gà ta nuôi thả vườn. Luộc, chiên, kho thịt hay làm bánh đều được."
  },
  {
    id: "botnghe",
    ten: "Bột nghệ",
    nhom: "Nhà làm",
    gia: null,
    donvi: "",
    tt: "Còn hàng",
    anh: "images/botnghe.jpg",
    mota: "",
    gioithieu: "Nghệ xay thành bột, dùng ướp cá, kho thịt, nấu cà ri cho thơm và lên màu vàng. Đậy kín, để chỗ khô."
  },
  {
    id: "botsanday",
    ten: "Bột sắn dây",
    nhom: "Nhà làm",
    gia: null,
    donvi: "",
    tt: "Còn hàng",
    anh: "images/botsanday.jpg",
    mota: "",
    gioithieu: "Khuấy với nước và chút đường để uống, hoặc quấy chín thành chè. Nấu chè cho thêm một ít thì nước chè sánh lại."
  },
  {
    id: "matong",
    ten: "Mật ong",
    nhom: "Nhà làm",
    gia: null,
    donvi: "",
    tt: "Còn hàng",
    anh: "images/matong.jpg",
    mota: "",
    gioithieu: "Pha nước ấm, pha trà hoặc ướp đồ nướng đều được. Đậy kín, để chỗ mát, không cần cất tủ lạnh."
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
    mota: "Nhiều mẫu",
    gioithieu: "Giỏ quà gói sẵn để biếu ông bà, họ hàng hay đối tác dịp Tết. Bạn nhắn Zalo để hỏi mẫu và giá."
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
    gioithieu: "Giỏ quà Tết xếp sẵn, trong giỏ có cà phê, xoài sấy, bánh, kẹo. Hợp biếu gia đình hoặc đối tác.",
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
    mota: "Báo giá theo size",
    gioithieu: "Cá mối khô xẻ đôi, tẩm sẵn ớt và gia vị. Chiên hoặc nướng, ăn với cơm hay nhâm nhi ngày Tết."
  },
  {
    id: "cachivang",
    ten: "Cá chỉ vàng",
    nhom: "Hàng Tết",
    gia: null,
    donvi: "",
    tt: "Nhận đặt trước",
    anh: "images/cachivang.jpg",
    mota: "Báo giá theo size",
    gioithieu: "Cá chỉ vàng khô xẻ đôi, tẩm ớt và gia vị. Nướng hoặc chiên nhỏ lửa cho giòn, chấm tương ớt."
  },
  {
    id: "caboda",
    ten: "Cá bò da",
    nhom: "Hàng Tết",
    gia: null,
    donvi: "",
    tt: "Nhận đặt trước",
    anh: "images/caboda.jpg",
    mota: "Báo giá theo size",
    gioithieu: "Khô cá bò da ép thành miếng lớn. Nướng lên cho thơm rồi xé nhỏ, chấm tương ớt."
  },
  {
    id: "mucrim",
    ten: "Mực rim me",
    nhom: "Hàng Tết",
    gia: null,
    donvi: "",
    tt: "Nhận đặt trước",
    anh: "images/mucrim.jpg",
    mota: "Báo giá theo size",
    gioithieu: "Mực rim với me và ớt, vị chua ngọt, cay cay. Ăn liền, không cần nấu lại."
  },
  {
    id: "mucdua",
    ten: "Mực hấp nước dừa",
    nhom: "Hàng Tết",
    gia: null,
    donvi: "",
    tt: "Nhận đặt trước",
    anh: "images/mucdua.jpg",
    mota: "Báo giá theo size",
    gioithieu: "Mực nguyên con hấp nước dừa rồi phơi khô. Nướng sơ là ăn, hợp nhâm nhi hoặc mang biếu."
  },
  {
    id: "muccan",
    ten: "Mực cán tẩm",
    nhom: "Hàng Tết",
    gia: null,
    donvi: "",
    tt: "Nhận đặt trước",
    anh: "images/muccan.jpg",
    mota: "Báo giá theo size",
    gioithieu: "Mực cán mỏng, tẩm gia vị, xếp sẵn trong hộp. Nướng sơ cho thơm rồi xé nhỏ ăn."
  },
  {
    id: "muckho",
    ten: "Mực khô",
    nhom: "Hàng Tết",
    gia: null,
    donvi: "",
    tt: "Nhận đặt trước",
    anh: "images/muckho.jpg",
    mota: "Báo giá theo size",
    gioithieu: "Mực khô nguyên con, còn râu. Nướng than hoặc nướng cồn, xé nhỏ chấm tương ớt."
  }

  /* Món mới dán ở đây. Nhớ thêm dấu phẩy sau dấu } của món ngay phía trên. */
];
