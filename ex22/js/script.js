// Bài 22 — Nút gạt Sáng/Tối: JavaScript CHỈ làm 2 việc —
// (1) lật class ".toi" trên <body>, (2) cập nhật dòng trạng thái.
// Mọi chuyện đổi màu do CSS Variables + transition lo liệu.

// Tham chiếu nút gạt và dòng trạng thái
var congGat = document.getElementById("cong-gat");
var trangThai = document.getElementById("trang-thai");

// Xử lý click trên nút gạt
congGat.addEventListener("click", function () {
    // Thêm/bỏ class .toi trên <body> — biến CSS tự đổi theo.
    // classList.toggle("toi"): có thì xóa, không thì thêm (1 dòng = công tắc)
    document.body.classList.toggle("toi");

    // Đọc lại trạng thái sau khi lật: contains("toi") => true nếu đang Tối
    var dangToi = document.body.classList.contains("toi");

    // Tam phân ? : chọn chữ "TỐI"/"SÁNG" rồi ghép chuỗi cập nhật dòng trạng thái
    trangThai.textContent = "Đây là giao diện ở chế độ " + (dangToi ? "TỐI" : "SÁNG") + " (đang bật).";
});
