// Bài 12: Ứng dụng In lịch tờ theo Ngày – Tháng – Năm
// Sử dụng IIFE (Hàm tự gọi ngay) để tránh xung đột biến toàn cục
(function () {
    // Kích hoạt chế độ nghiêm ngặt giúp phát hiện lỗi cú pháp/biến tiềm ẩn
    "use strict";

    // Bộ định dạng bản địa để lấy Thứ trong tuần (vi-VN, weekday dài)
    const thuFormatter = new Intl.DateTimeFormat("vi-VN", { weekday: "long" });

    // Truy xuất các phần tử DOM dùng để hiển thị kết quả lên tờ lịch
    const elNam = document.getElementById("hien-nam");
    const elThang = document.getElementById("hien-thang");
    const elNgay = document.getElementById("hien-ngay");
    const elThu = document.getElementById("hien-thu");
    const elLoiChao = document.getElementById("loi-chao");

    // Truy xuất biểu mẫu và các ô nhập liệu
    const form = document.getElementById("form-lich");
    const inputNgay = document.getElementById("ngay");
    const inputThang = document.getElementById("thang");
    const inputNam = document.getElementById("nam");

    // Viết hoa chữ cái đầu cho đúng kiểu "Thứ hai" (do Intl trả về "thứ hai")
    function vietHoa(s) {
        return s.charAt(0).toUpperCase() + s.slice(1);
    }

    // In tờ lịch theo Ngày / Tháng / Năm (Tháng 1–12 -> monthIndex 0–11 trong JS)
    function inLich(nam, thang, ngay) {
        // Tạo đối tượng Date từ thông số truyền vào (tự động xử lý ngày tràn tháng nếu có)
        const date = new Date(nam, thang - 1, ngay);

        // Cập nhật nội dung văn bản cho từng phần trên tờ lịch
        elNam.textContent = date.getFullYear();
        elThang.textContent = "Tháng " + (date.getMonth() + 1);
        elNgay.textContent = date.getDate();
        elThu.textContent = vietHoa(thuFormatter.format(date));
    }

    // Lời chào theo giờ thực tế của máy tính
    function hienLoiChao() {
        // Lấy giờ hiện tại (từ 0 đến 23)
        const gio = new Date().getHours();
        let loiChao;

        // Phân chia khung giờ sáng / chiều / tối
        if (gio < 12) {
            loiChao = "Chào buổi sáng!";
        } else if (gio < 18) {
            loiChao = "Chào buổi chiều!";
        } else {
            loiChao = "Chào buổi tối!";
        }
        elLoiChao.textContent = loiChao;
    }

    // Xử lý sự kiện submit: cập nhật ngay, không tải lại trang
    form.addEventListener("submit", function (event) {
        // Ngăn chặn hành vi gửi form mặc định làm tải lại trang web
        event.preventDefault();

        // Chuyển đổi chuỗi người dùng nhập sang số nguyên hệ cơ số 10
        const ngay = parseInt(inputNgay.value, 10);
        const thang = parseInt(inputThang.value, 10);
        const nam = parseInt(inputNam.value, 10);

        // Kiểm tra nếu có ô nào không phải là số hợp lệ thì dừng thực thi
        if (isNaN(ngay) || isNaN(thang) || isNaN(nam)) {
            return;
        }

        // Gọi hàm cập nhật tờ lịch với dữ liệu vừa nhập
        inLich(nam, thang, ngay);
    });

    // Khởi động: hiển thị lịch của hôm nay + lời chào hiện tại
    function khoiDong() {
        // Lấy ngày giờ hiện tại của hệ thống
        const homNay = new Date();

        // Điền sẵn ngày, tháng, năm hiện tại vào các ô input
        inputNgay.value = homNay.getDate();
        inputThang.value = homNay.getMonth() + 1;
        inputNam.value = homNay.getFullYear();

        // Hiển thị tờ lịch hôm nay và lời chào tương ứng ngay khi mở trang
        inLich(homNay.getFullYear(), homNay.getMonth() + 1, homNay.getDate());
        hienLoiChao();
    }

    // Chạy hàm khởi động ứng dụng
    khoiDong();
})();