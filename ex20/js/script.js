// Bài 20 — Phòng thí nghiệm hiệu ứng ảnh: script chỉ LÀM NHIỆM VỤ CHUYỂN CLASS
// Toàn bộ định nghĩa hiệu ứng nằm trong CSS (.hieu-ung-*) — tách logic khỏi giao diện

// Tham chiếu tới ảnh cần biến đổi
var anh = document.getElementById("anh");

// NodeList 13 nút bên trong #thanh-nut (querySelectorAll trả về danh sách tĩnh)
var cacNut = document.querySelectorAll("#thanh-nut button");

// Gắn click cho TỪNG nút (forEach hỗ trợ trực tiếp trên NodeList)
cacNut.forEach(function (nut) {
    nut.addEventListener("click", function () {
        // Gạt bỏ nút đang chọn, tô xanh nút vừa bấm — cơ chế "radio":
        // vòng lặp xóa class "chon" khỏi cả 13 nút, rồi add lại cho đúng nút này
        cacNut.forEach(function (n) {
            n.classList.remove("chon");
        });
        nut.classList.add("chon");

        // Chuyển ảnh sang hiệu ứng tương ứng (định nghĩa trong style.css):
        // GHI ĐÈ class của ảnh = "hieu-ung-" + giá trị data-hieu-ung của nút.
        // Vì gán trực tiếp cho .className nên class cũ tự bị thay thế,
        // không cần remove/append — mỗi lúc ảnh chỉ mang đúng 1 hiệu ứng.
        anh.className = "hieu-ung-" + nut.getAttribute("data-hieu-ung");
    });
});
