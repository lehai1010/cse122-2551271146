// Bài 16 — Todo List: mảng trạng thái + render lại toàn bộ danh sách mỗi lần thay đổi
// (mô hình "state → UI": JavaScript là nguồn sự thật, DOM chỉ là bản vẽ lại)

// Trạng thái danh sách công việc: mảng object, mỗi object = 1 việc
// { ten: tên hiển thị, done: đã hoàn thành hay chưa }
var congViec = [
    { ten: "Đọc chương HTML5 cơ bản", done: true },
    { ten: "Làm bài tập CSS Grid", done: false },
    { ten: "Quay video OBS nộp bài", done: false }
];

// Truy xuất các phần tử DOM dùng chung
var danhSach = document.getElementById("danh-sach");   // <ul> chứa các <li>
var formThem = document.getElementById("form-them");   // <form> nhập liệu
var oNhap = document.getElementById("o-nhap");         // <input> text
var chanTrang = document.getElementById("chan-trang"); // dòng bộ đếm

// Kết xuất toàn bộ <li> từ mảng trạng thái
// (gọi lại sau MỖI thao tác thêm/xoá/toggle — đơn giản, không cần cập nhật cục bộ)
function ketXuat() {
    // Xóa sạch nội dung cũ để dựng lại từ đầu
    danhSach.innerHTML = "";

    // Duyệt mảng, tạo 1 <li> cho mỗi công việc (i = chỉ số mảng)
    congViec.forEach(function (viec, i) {
        // <li>: thêm class "done" nếu hoàn thành => CSS tự gạch tên, tô ô kiểm
        var li = document.createElement("li");
        if (viec.done) {
            li.className = "done";
        }

        // <div class="o-kiem">: ô vuông giả lập checkbox (màu do CSS quyết định)
        var oKiem = document.createElement("div");
        oKiem.className = "o-kiem";

        // <span class="ten-viec">: tên công việc (textContent — an toàn, không parse HTML)
        var ten = document.createElement("span");
        ten.className = "ten-viec";
        ten.textContent = viec.ten;

        // <button class="nut-xoa">: nút Xoá riêng từng dòng
        var nutXoa = document.createElement("button");
        nutXoa.className = "nut-xoa";
        nutXoa.textContent = "Xoá";
        nutXoa.addEventListener("click", function (event) {
            // stopPropagation: chặn sự kiện click NỔI lên <li> cha,
            // nếu không thì bấm "Xoá" sẽ vừa xoá vừa toggle done
            event.stopPropagation();
            xoaViec(i);
        });

        // Click vào cả dòng => đảo trạng thái hoàn thành của việc thứ i
        li.addEventListener("click", function () {
            daoNgichDone(i);
        });

        // Ghép 3 phần tử con vào dòng, gắn dòng vào <ul>
        li.appendChild(oKiem);
        li.appendChild(ten);
        li.appendChild(nutXoa);
        danhSach.appendChild(li);
    });

    // Sau khi vẽ xong thì cập nhật lại bộ đếm
    capNhatBoDem();
}

// Đánh dấu hoàn thành / bỏ đánh dấu: lật giá trị boolean rồi vẽ lại
function daoNgichDone(i) {
    congViec[i].done = !congViec[i].done;
    ketXuat();
}

// Xoá một công việc: splice(i, 1) cắt 1 phần tử tại chỉ số i
function xoaViec(i) {
    congViec.splice(i, 1);
    ketXuat();
}

// Thêm công việc mới
function themViec() {
    // trim(): loại khoảng trắng thừa; rỗng thì bỏ qua, không thêm việc mới
    var ten = oNhap.value.trim();
    if (ten === "") {
        return;
    }
    // push thêm object mới vào cuối mảng, mặc định chưa hoàn thành
    congViec.push({ ten: ten, done: false });
    oNhap.value = "";  // dọn sạch ô nhập
    ketXuat();         // vẽ lại danh sách
    oNhap.focus();     // giữ con trỏ ở ô nhập để nhập liên tiếp
}

// Bộ đếm tự động: đếm số việc chưa done bằng filter + length
function capNhatBoDem() {
    var conLai = congViec.filter(function (v) {
        return !v.done;
    }).length;
    chanTrang.textContent = "Còn " + conLai + " việc chưa hoàn thành";
}

// Hỗ trợ cả nút Thêm lẫn phím Enter:
// nút type="submit" và Enter trong input đều kích hoạt sự kiện "submit" của <form>.
// preventDefault() chặn trình duyệt gửi form đi (làm tải lại trang)
formThem.addEventListener("submit", function (event) {
    event.preventDefault();
    themViec();
});

// Render lần đầu khi trang vừa load
ketXuat();
