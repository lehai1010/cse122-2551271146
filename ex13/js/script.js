// Sử dụng IIFE (Hàm tự gọi ngay) để đóng gói phạm vi biến, tránh xung đột toàn cục
(function () {
    // Kích hoạt chế độ nghiêm ngặt giúp phát hiện lỗi cú pháp/biến tiềm ẩn
    "use strict";

    // Truy xuất các thẻ ảnh hiển thị từng chữ số của Giờ, Phút, Giây
    const elGioChuc = document.getElementById("gio-chuc");
    const elGioDv = document.getElementById("gio-dv");
    const elPhutChuc = document.getElementById("phut-chuc");
    const elPhutDv = document.getElementById("phut-dv");
    const elGiayChuc = document.getElementById("giay-chuc");
    const elGiayDv = document.getElementById("giay-dv");
    // Truy xuất thẻ hiển thị dòng lời chào
    const elLoiChao = document.getElementById("loi-chao");

    // Ánh xạ 1 chữ số (0–9) sang ảnh images/00.gif … images/09.gif
    function ganAnh(el, so) {
        el.src = "images/0" + so + ".gif";
    }

    // Hàm lấy thời gian thực và cập nhật toàn bộ giao diện đồng hồ + lời chào
    function capNhat() {
        // Lấy thời gian hiện tại của hệ thống
        const bayGio = new Date();
        const gio = bayGio.getHours();
        const phut = bayGio.getMinutes();
        const giay = bayGio.getSeconds();

        // Tách hàng chục (chia lấy nguyên cho 10) và hàng đơn vị (chia lấy dư cho 10)
        ganAnh(elGioChuc, Math.floor(gio / 10));
        ganAnh(elGioDv, gio % 10);
        ganAnh(elPhutChuc, Math.floor(phut / 10));
        ganAnh(elPhutDv, phut % 10);
        ganAnh(elGiayChuc, Math.floor(giay / 10));
        ganAnh(elGiayDv, giay % 10);

        // Lời chào theo giờ hệ thống (Sáng < 12h, Chiều < 18h, Tối >= 18h)
        if (gio < 12) {
            elLoiChao.textContent = "Chào buổi sáng";
        } else if (gio < 18) {
            elLoiChao.textContent = "Chào buổi chiều";
        } else {
            elLoiChao.textContent = "Chào buổi tối";
        }
    }

    // Gọi hàm ngay lần đầu để đồng hồ hiển thị tức thì khi vừa mở trang
    capNhat();
    // Thiết lập bộ đếm lặp lại hàm capNhat mỗi 1000ms (1 giây)
    setInterval(capNhat, 1000);
})();