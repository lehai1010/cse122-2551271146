// Bài 17 — Form Validation: tự viết luật kiểm tra bằng JS (không nhờ trình duyệt)
// Chiến lược: mỗi trường có 1 hàm kiểm tra trả về "" (hợp lệ) hoặc chuỗi lỗi.

// Truy xuất form, 4 ô nhập và dòng kết quả tổng
var form = document.getElementById("form-dang-ky");
var hoTen = document.getElementById("ho-ten");
var email = document.getElementById("email");
var matKhau = document.getElementById("mat-khau");
var xacNhan = document.getElementById("xac-nhan");
var tbKetQua = document.getElementById("tb-ket-qua");

// Các hàm kiểm tra: trả về rỗng nếu hợp lệ, ngược lại là lý do lỗi.
// Object "kiemTra" là BẢNG TRA: key = id của input, value = hàm luật riêng.
// Nhờ quy ước này, chỉ cần id là tìm được hàm kiểm tra tương ứng.
var kiemTra = {
    // Họ tên: không trống, tối thiểu 2 ký tự sau khi cắt khoảng trắng
    "ho-ten": function (giatri) {
        var g = giatri.trim();
        if (g === "") {
            return "Họ và tên không được để trống";
        }
        if (g.length < 2) {
            return "Họ và tên phải có ít nhất 2 ký tự";
        }
        return "";
    },
    // Email: kiểm tra nhiều tầng — có "@", có phần tên + phần miền,
    // miền có dấu ".", cuối cùng đối chiếu regex chuẩn email
    "email": function (giatri) {
        var g = giatri.trim();
        if (g === "") {
            return "Email không được để trống";
        }
        if (g.indexOf("@") === -1) {
            return "Email không hợp lệ (thiếu ký tự @)";
        }
        // Tách "@": parts[0] = tên, parts[1] = miền (vd "an.nv" + "tlu.edu.vn")
        var parts = g.split("@");
        if (parts[0] === "" || parts[1] === "") {
            return "Email không hợp lệ (thiếu tên miền)";
        }
        if (parts[1].indexOf(".") === -1) {
            return "Email không hợp lệ (tên miền không hợp lệ)";
        }
        // Regex chuẩn: chuỗi hợp lệ @ chuỗi hợp lệ . domain >= 2 chữ cái
        // ^[A-Za-z0-9._%+-]+ : phần tên — chữ/số/._%+-
        // @[A-Za-z0-9.-]+    : nhãn miền — chữ/số/./-
        // \.[A-Za-z]{2,}$    : phần đuôi — ".vn", ".com"...
        var regex = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/;
        if (!regex.test(g)) {
            return "Email không hợp lệ (thiếu tên miền)";
        }
        return "";
    },
    // Mật khẩu: không trống, tối thiểu 6 ký tự
    "mat-khau": function (giatri) {
        if (giatri === "") {
            return "Mật khẩu không được để trống";
        }
        if (giatri.length < 6) {
            return "Mật khẩu phải có ít nhất 6 ký tự";
        }
        return "";
    },
    // Xác nhận: phải TRÙNG khớp với giá trị hiện tại của ô mật khẩu
    // (tham chiếu trực tiếp biến matKhau đã lấy ở đầu file)
    "xac-nhan": function (giatri) {
        if (giatri === "") {
            return "Xác nhận mật khẩu không được để trống";
        }
        if (giatri !== matKhau.value) {
            return "Mật khẩu nhập lại không khớp";
        }
        return "";
    }
};

// Cập nhật giao diện một trường: viền đỏ/xanh + thông báo ✗/✓
// Quy ước id: input = "xyz", thông báo = "tb-xyz"
function kiemTraTruong(id) {
    var input = document.getElementById(id);
    var tb = document.getElementById("tb-" + id);
    // Gọi đúng hàm luật trong bảng tra kiemTra, nhận chuỗi lỗi ("" = hợp lệ)
    var loi = kiemTra[id](input.value);

    if (loi === "") {
        // Hợp lệ: bỏ class lỗi, thêm class "ok" cho cả input lẫn thông báo
        input.classList.remove("loi");
        input.classList.add("ok");
        tb.classList.remove("loi");
        tb.classList.add("ok");
        tb.textContent = "✓ Hợp lệ";
        return true;
    }
    // Có lỗi: viền đỏ + nền đỏ nhạt, thông báo đỏ kèm lý do
    input.classList.remove("ok");
    input.classList.add("loi");
    tb.classList.remove("ok");
    tb.classList.add("loi");
    tb.textContent = "✗ " + loi;
    return false;
}

// Danh sách trường theo đúng thứ tự hiển thị — dùng để lặp kiểm tra hàng loạt
var danhSachTruong = ["ho-ten", "email", "mat-khau", "xac-nhan"];

// Kiểm tra NGAY KHI người dùng gõ (sự kiện "input"): phản hồi realtime
danhSachTruong.forEach(function (id) {
    var input = document.getElementById(id);
    input.addEventListener("input", function () {
        kiemTraTruong(id);
        // Ngoại lệ liên kết: sửa mật khẩu => kiểm tra lại ô xác nhận
        // (vì luật của nó so sánh với mật khẩu, chỉ khi nhập lại mới chạy)
        if (id === "mat-khau" && xacNhan.value !== "") {
            kiemTraTruong("xac-nhan");
        }
        // Mỗi lần sửa thì xóa dòng kết quả tổng về trạng thái rỗng
        tbKetQua.textContent = "";
        tbKetQua.className = "tb";
    });
});

// Kiểm tra TOÀN BỘ khi bấm nút Đăng ký (sự kiện "submit")
form.addEventListener("submit", function (event) {
    // Chặn hành vi gửi form mặc định (trang sẽ tải lại và mất hết nội dung)
    event.preventDefault();

    // Cờ "tất cả hợp lệ": duyệt hết 4 trường, chỉ cần 1 lỗi => false
    var tatCaHopLe = true;
    danhSachTruong.forEach(function (id) {
        if (!kiemTraTruong(id)) {
            tatCaHopLe = false;
        }
    });

    // Hiển thị kết luận tổng dưới nút
    if (tatCaHopLe) {
        tbKetQua.className = "tb ok";
        tbKetQua.textContent = "✓ Đăng ký thành công";
    } else {
        tbKetQua.className = "tb loi";
        tbKetQua.textContent = "✗ Vui lòng sửa các trường bị lỗi";
    }
});
