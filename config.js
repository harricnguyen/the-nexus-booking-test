/* ====== CẤU HÌNH THE NEXUS — sửa file này là đủ ======
 * Bảng giá phải GIỐNG HỆT bảng PRICES trong Code.gs (server tính lại giá khi đặt).
 */
window.BOOKING_CONFIG = {
  // Dán URL Web App của Google Apps Script vào đây. Để trống = chạy DEMO (lưu local trên trình duyệt).
  API_URL: "https://script.google.com/macros/s/AKfycbyrKauN0yrn_6l32DVQkEVje4AJCMQKPIFsJXnpH8VV5RwWQh4pubfWMdjGuCBMJBj8UA/exec",

  BRAND: "The Nexus",
  HOTLINE: "0898994339",
  HOTLINE_TEXT: "0898.994.339",
  OPERATIONS_ZALO: "0898994339",
  OPERATIONS_ZALO_TEXT: "0898.994.339",
  ADDRESS: "14/38e Kỳ Đồng, Phường Nhiêu Lộc (Quận 3 cũ)",

  HOLD_MINUTES: 10,
  DEPOSIT_PERCENT: 100,  // Thanh toán full 100%
  MIN_DEPOSIT: 0,

  // Tài khoản nhận thanh toán đủ 100% (VietQR).
  BANK: { bin: "970407", account: "999915108888", name: "NGUYEN NGOC TAI" },

  BOOK_AHEAD_DAYS: 60,         // cho đặt trước tối đa bao nhiêu ngày
  MAX_GUESTS: 2,               // giường 1m6 (GIẢ ĐỊNH)
  HOURLY_START: { from: 8, to: 22 },          // giờ bắt đầu cho gói 3h/5h
  NIGHT_STARTS: [19, 20, 21, 22, 23, 24],     // giờ vào qua đêm (24 = 0h sáng hôm sau), ở 12 tiếng

  // Gói thuê. hours = số tiếng ở; start = giờ vào cố định; pick = cho khách chọn giờ vào
  PACKAGES: [
    { key: "h3", label: "Thuê giờ · 3 giờ", hours: 3, pick: "hourly", desc: "Chọn giờ bắt đầu" },
    { key: "h5", label: "Thuê giờ · 5 giờ", hours: 5, pick: "hourly", desc: "Chọn giờ bắt đầu" },
    { key: "sale", label: "Sale ngày · 10h – 20h", hours: 10, start: 10, desc: "Cùng ngày, 10:00 đến 20:00" },
    { key: "nightSale", label: "Qua đêm sale · 23h – 9h", hours: 10, start: 23, desc: "Vào 23:00, trả phòng 09:00 hôm sau" },
    { key: "night", label: "Qua đêm", hours: 12, pick: "night", desc: "Chọn giờ vào 19h–24h, ở 12 tiếng" },
    { key: "day", label: "Ngày · 12h – 10h hôm sau", hours: 22, start: 12, desc: "Vào 12:00, trả phòng 10:00 hôm sau" }
  ],

  // Giá theo nhóm. Mảng [T2–T6, T7–CN] tính theo NGÀY NHẬN PHÒNG
  PRICES: {
    1: { h3: 359000, h5: 429000, sale: 749000, nightSale: [399000, 449000], night: [459000, 509000], day: 749000 },
    2: { h3: 349000, h5: 419000, sale: 739000, nightSale: [389000, 439000], night: [449000, 499000], day: 739000 },
    3: { h3: 339000, h5: 399000, sale: 729000, nightSale: [379000, 429000], night: [439000, 489000], day: 729000 }
  },

  // id phải trùng room_id trong Google Sheet. P/D đã đưa lên để khách xem trước;
  // hai cơ sở này đang chờ chốt nhóm giá nên chưa bật đặt trực tiếp.
  ROOMS: [
    { id: "P001", group: null, bookable: false, property: "HyHy", location: "Trần Hữu Trang", image: "https://drive.google.com/uc?export=view&id=1zervz8JW8G09fZJLoudn4qwmSPvo4Rwz", name: "Phòng P001", tag: "Phòng tiêu chuẩn", amenities: ["Giường 1m6", "Bếp riêng", "Toilet riêng", "Chỗ đậu xe máy"] },
    { id: "P101", group: null, bookable: false, property: "HyHy", location: "Trần Hữu Trang", image: "https://drive.google.com/uc?export=view&id=1wR5tT7IpR6AdL7hvXZ_rhzL8NOoqeBxh", name: "Phòng P101", tag: "Phòng tiêu chuẩn", amenities: ["Giường 1m6", "Bếp riêng", "Toilet riêng", "Chỗ đậu xe máy"] },
    { id: "P102", group: null, bookable: false, property: "HyHy", location: "Trần Hữu Trang", image: "https://drive.google.com/uc?export=view&id=1JXikwS6sUWkDs9dIV0DUVf6O6USs1-Kd", name: "Phòng P102", tag: "Phòng tiêu chuẩn", amenities: ["Giường 1m6", "Bếp riêng", "Toilet riêng", "Chỗ đậu xe máy"] },
    { id: "P201", group: null, bookable: false, property: "HyHy", location: "Trần Hữu Trang", image: "assets/rooms/P201-01-cover.jpg", name: "Phòng P201", tag: "Phòng tiêu chuẩn", amenities: ["Giường 1m6", "Bếp riêng", "Toilet riêng", "Chỗ đậu xe máy"] },
    { id: "P202", group: null, bookable: false, property: "HyHy", location: "Trần Hữu Trang", image: "https://drive.google.com/uc?export=view&id=1gigOZqxHXwEsflGwTALVxJyQFKMXACfm", name: "Phòng P202", tag: "Phòng tiêu chuẩn", amenities: ["Giường 1m6", "Bếp riêng", "Toilet riêng", "Chỗ đậu xe máy"] },
    { id: "D001", group: null, bookable: false, property: "HyHy", location: "Điện Biên Phủ", image: "https://drive.google.com/uc?export=view&id=1jm0jtzhQS-3YNmuDxmesMt6rd7B8yPQc", name: "Phòng D001", tag: "Phòng tiêu chuẩn", amenities: ["Giường 1m6", "Bếp riêng", "Toilet riêng", "Chỗ đậu xe máy"] },
    { id: "D101", group: null, bookable: false, property: "HyHy", location: "Điện Biên Phủ", image: "https://drive.google.com/uc?export=view&id=1jm0jtzhQS-3YNmuDxmesMt6rd7B8yPQc", name: "Phòng D101", tag: "Phòng tiêu chuẩn", amenities: ["Giường 1m6", "Bếp riêng", "Toilet riêng", "Chỗ đậu xe máy"] },
    { id: "D102", group: null, bookable: false, property: "HyHy", location: "Điện Biên Phủ", image: "https://drive.google.com/uc?export=view&id=1jm0jtzhQS-3YNmuDxmesMt6rd7B8yPQc", name: "Phòng D102", tag: "Phòng tiêu chuẩn", amenities: ["Giường 1m6", "Bếp riêng", "Toilet riêng", "Chỗ đậu xe máy"] },
    { id: "D201", group: null, bookable: false, property: "HyHy", location: "Điện Biên Phủ", image: "https://drive.google.com/uc?export=view&id=1jm0jtzhQS-3YNmuDxmesMt6rd7B8yPQc", name: "Phòng D201", tag: "Phòng tiêu chuẩn", amenities: ["Giường 1m6", "Bếp riêng", "Toilet riêng", "Chỗ đậu xe máy"] },
    { id: "D202", group: null, bookable: false, property: "HyHy", location: "Điện Biên Phủ", image: "https://drive.google.com/uc?export=view&id=17fupRfo3gVnirlMYNNTPbK940Ux3H2Xo", name: "Phòng D202", tag: "Phòng tiêu chuẩn", amenities: ["Giường 1m6", "Bếp riêng", "Toilet riêng", "Chỗ đậu xe máy"] },
    { id: "K001", group: 1, property: "The Nexus", location: "Kỳ Đồng", image: "https://drive.google.com/uc?export=view&id=1ZDgxezjiFJ0DPkvVo1XakQse4uuWg5Hh", name: "Phòng K001", tag: "Bồn tắm", amenities: ["Bồn tắm", "Bếp riêng", "Giường 1m6", "Máy chiếu Netflix", "Toilet riêng", "Chỗ đậu xe máy"] },
    { id: "K101", group: 3, property: "The Nexus", location: "Kỳ Đồng", image: "https://drive.google.com/uc?export=view&id=1UhcvuYX5WqidkIqjzYz7QxLTXfPwGZFC", name: "Phòng K101", tag: "Ban công", amenities: ["Ban công", "Bếp riêng", "Giường 1m6", "Máy chiếu Netflix", "Toilet riêng", "Chỗ đậu xe máy"] },
    { id: "K102", group: 2, property: "The Nexus", location: "Kỳ Đồng", image: "https://drive.google.com/uc?export=view&id=17RLz7Xm-Ju4F3YbWtaLOgdr0lIEQkIbd", name: "Phòng K102", tag: "Cửa sổ lớn", amenities: ["Cửa sổ lớn", "Bếp riêng", "Giường 1m6", "Máy chiếu Netflix", "Toilet riêng", "Chỗ đậu xe máy"] },
    { id: "K201", group: 3, property: "The Nexus", location: "Kỳ Đồng", image: "https://drive.google.com/uc?export=view&id=14kd_GJpgaZOMmkH7ppxk2zY2DuMFAs7E", name: "Phòng K201", tag: "Ban công", amenities: ["Ban công", "Bếp riêng", "Giường 1m6", "Máy chiếu Netflix", "Toilet riêng", "Chỗ đậu xe máy"] },
    { id: "K202", group: 2, property: "The Nexus", location: "Kỳ Đồng", image: "https://drive.google.com/uc?export=view&id=1r3Yd5-YR95xs4PTlpo63quxTqttiloME", name: "Phòng K202", tag: "Cửa sổ lớn", amenities: ["Cửa sổ lớn", "Bếp riêng", "Giường 1m6", "Máy chiếu Netflix", "Toilet riêng", "Chỗ đậu xe máy"] },
    { id: "K301", group: 3, property: "The Nexus", location: "Kỳ Đồng", image: "https://drive.google.com/uc?export=view&id=19KtNAFtpElJXNv2eIw1kPk0iQ4oNN41C", name: "Phòng K301", tag: "Cửa sổ", amenities: ["Cửa sổ", "Bếp riêng", "Giường 1m6", "Máy chiếu Netflix", "Toilet riêng", "Chỗ đậu xe máy"] },
    { id: "K302", group: 3, property: "The Nexus", location: "Kỳ Đồng", image: "https://drive.google.com/uc?export=view&id=1Lc7dicRzPhqk9HMewtGmYwBnfIGyeJmd", name: "Phòng K302", tag: "Cửa sổ", amenities: ["Cửa sổ", "Bếp riêng", "Giường 1m6", "Máy chiếu Netflix", "Toilet riêng", "Chỗ đậu xe máy"] }
  ],

  // Gallery ảnh chi tiết theo từng phòng. Ảnh lấy trực tiếp từ các thư mục phòng trên Drive.
  GALLERY_IDS: {
    P001: ["1zervz8JW8G09fZJLoudn4qwmSPvo4Rwz", "1ROjMDCrH__UYmUnrwLaA0KiXskMku18M", "1Q08KcqFG0DJa2WXoNmU0vVjYYvIQhGpI", "1k5zcBLzP73APtddFwWb05z7lsaKjDycA", "1pjQhkSlfdknEPtG3_ktrOzOkPk9_jmye", "1ldVZRDbZc4tp-O4qn2heCQRlxMK2LpmL"],
    P101: ["1wR5tT7IpR6AdL7hvXZ_rhzL8NOoqeBxh", "1QypNY96OaTwHtQjXKoLpML7aPetNrJZm", "10ym4J8-VdKLv8JrsVXWB3MobVQeFl09H", "1f97cTpG21PLLbQeagQIT7pNqFBa7e2yZ", "1Xic7hKTJ83_sM-jXbxVL2MJqj1yMc-Hb", "1mq3W4CK1T8IoV5iAXNbaa64nPvW7LlC2"],
    P102: ["1JXikwS6sUWkDs9dIV0DUVf6O6USs1-Kd", "1dCnJ0_BKPBZv4lvB_TaBAbd9ab5uV7rf", "10nDi06CvNxv0TDaAO6yr1LYgMPR_SZ2G", "1dWUhp-mb8oCWzaggP7Kj_7toaaE4eXXH", "196oY8qt4d8kfiSK3-AOqaL6COVkNp_0F"],
    P201: ["P201-01-cover", "P201-02-room", "P201-03-projector", "P201-04-bathtub", "P201-05-bathroom"],
    P202: ["1gigOZqxHXwEsflGwTALVxJyQFKMXACfm", "1Q_mVpCOlHZhW1f4nxKKK8cZTK4EzGP8Q", "1GWNWL7Z65pUStzgfKcvp9AiXD-KVZVcg", "18AA5Ca9LxqqtDCI0wjCd-a6OkpGKmTdK"],
    D001: ["D001-frame-01", "D001-frame-03", "1-12aNtnyRmiALiFv0l_7XF_lyXfpH04v", "D001-frame-02"],
    D101: ["1mAkiN82K-R6GuflV3hx9QCYC0lhdpvGA", "1zmzPnUXB6aNJ3CdZLLNb4mhHrFYd7DXd", "17E39mu8gw8_UntqdEVmUpwhE9QBtwPud", "1aSncpAVNvPdlj1FxYS80I_P4lFvFcW7u", "15XjKH06D_1y-RW5wTPgQ3I0QN0onCfb5"],
    D102: ["1_-YZULz4xWoh83KvxYNS5IpG9-BEMZ8k", "1lUGrqyKzrCXdZDTtzTnX7lTG57mR2Qj1", "1jm0jtzhQS-3YNmuDxmesMt6rd7B8yPQc"],
    D201: ["1GkfrPrQjKtg5S09CcdXk-S895RoaQB7x", "1WNTpAQtXn1PmHUqCxrWWgRiO1YfqCXed", "1WfZMjIOwtrZU7niGsS64Am_8OmGBdv0a", "1Ty9dNTCndZYorfuzhP24OKSjN8hrAmSB"],
    D202: ["17fupRfo3gVnirlMYNNTPbK940Ux3H2Xo", "1GiY6aHh6FjV9AQSKpz1tG2LRc9tc6Nvm", "1zq2f4EgbTxxAeY0PMhpuyNuBN03DG21D"],
    K001: ["1ZDgxezjiFJ0DPkvVo1XakQse4uuWg5Hh", "1sROzSTXZMvEyZmBTRS23ks6WphlJOaE_", "1pbnZGjxuWgwB8hGTeLCG7vrhWIoXLlmh", "1-HfBuX1kHdYxdBP83ch448IaMqtPB_r1", "1WbidK2U9UF_YEfTYoBPaCRzo7Fu2Ev_t"],
    K101: ["1UhcvuYX5WqidkIqjzYz7QxLTXfPwGZFC", "1njVoCh_KOL5ljcqxDW7AyN8Z8weEbWh2", "1X9Wad8DWQcxsRp8fJlvgkps_OkthrBmy", "1dVvbcc0Omb5lJ3uNP1ByRTo8SD6ZaFoJ"],
    K102: ["1UMnqQWaBMid3-bd_oyfDNNmX3BoZHHb6", "1hw65Dp4cx2QfrTa_Q-jtZ6dcetDyn_JY", "18YRBARcCuQpvTjii3z7_NaGo-_1XL2cv", "1WPexTTF0p93d5Wqrr5jYrvhFze9yui8i", "1C38XqQuNvPLfC3HHZPA_LtW9vPPajKKz", "17RLz7Xm-Ju4F3YbWtaLOgdr0lIEQkIbd"],
    K201: ["14kd_GJpgaZOMmkH7ppxk2zY2DuMFAs7E", "1TgbQakUEyjCqk30W_-Gb_dxLkVVByude", "1_BWfyT4Ny_tnYwv9Cgr1ZzZ9hPpjpJEO", "1KsszsaynJaGGsC-h9L1mq-uuHa579OFs", "16vSBzrMelNJoyb2RiUNpzOeXQBZx4-eK"],
    K202: ["1r3Yd5-YR95xs4PTlpo63quxTqttiloME", "1yu19tjbdmz1vEpPyz9cInVZEpZze8AOU", "1qogGnqQPoDVSNj-m27thz4wUy67RbXFY"],
    K301: ["19KtNAFtpElJXNv2eIw1kPk0iQ4oNN41C", "1BcTAHZZAGJk2Xe4-CB0tzs8pgacB--cX", "1MFkz0cdTdplqO7UI0Z-Iqf3faWsLfcHl", "120M7x6xOeVfXQhUiFhetAzncdBNj4XPS"],
    K302: ["1Lc7dicRzPhqk9HMewtGmYwBnfIGyeJmd", "K302-frame-02", "K302-frame-03", "K302-frame-01", "K302-frame-04"]
  }
};
