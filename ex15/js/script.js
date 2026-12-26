// Bài 15 — Máy tính bỏ túi: bộ phân tích biểu thức tự viết (không dùng eval)

(function () {
    // IIFE + "use strict": đóng phạm vi biến, tránh trùng tên với script toàn cục
    "use strict";

    // Truy xuất 2 vùng hiển thị trên màn hình và lưới bàn phím
    const elBieuThuc = document.getElementById("phep-tinh"); // dòng biểu thức
    const elKetQua = document.getElementById("ket-qua");     // dòng kết quả
    const banPhim = document.getElementById("ban-phim");     // lưới nút (nghe click)

    // ===== Trạng thái ứng dụng =====
    let bieuThuc = "";       // chuỗi biểu thức đang gõ, ví dụ "12 × (3 + 4)"
    let daBamBang = false;   // cờ: vừa bấm "=" — gõ số mới sẽ xóa biểu thức cũ

    // ===== Bộ phân tích biểu thức an toàn (không dùng eval) =====
    // Recursive-descent parser, 3 tầng ưu tiên:
    // Cú pháp: expr := term (('+'|'−') term)*        (cộng/trừ — ưu tiên thấp)
    //           term := factor (('×'|'÷') factor)*   (nhân/chia — ưu tiên cao)
    //           factor := '−'? primary ('%')*        (số âm, phần trăm)
    //           primary := number | '(' expr ')'      (số hoặc ngoặc — đệ quy)
    function phanTich(chuoi) {
        // --- BƯỚC 1: Tokenize — cắt chuỗi thành mảng token ---
        // Mỗi token là { loai: "so", giaTri: number } hoặc { loai: "+"/"−"/"×"/"÷"/"%"/"("/")" }
        const tokens = [];
        let i = 0;
        while (i < chuoi.length) {
            const c = chuoi[i];
            // Bỏ qua dấu cách
            if (c === " ") { i++; continue; }
            // Chữ số/dấu chấm: gom liền mạch thành 1 số thực
            if (/[0-9.]/.test(c)) {
                let so = "";
                while (i < chuoi.length && /[0-9.]/.test(chuoi[i])) { so += chuoi[i++]; }
                // Kiểm tra định dạng số hợp lệ (không cho "1.2.3" hay chỉ ".")
                if (!/^(\d+\.?\d*|\.\d+)$/.test(so)) { throw new Error("so khong hop le"); }
                tokens.push({ loai: "so", giaTri: parseFloat(so) });
                continue;
            }
            // Toán tử và ngoặc (dùng dấu trừ Unicode "−" cho nhất quán)
            if ("+−×÷%()".indexOf(c) !== -1) {
                tokens.push({ loai: c });
                i++;
                continue;
            }
            // Chấp nhận cả dấu "-" ASCII, chuẩn hóa về "−"
            if (c === "-") { tokens.push({ loai: "−" }); i++; continue; }
            // Ký tự lạ => báo lỗi, không tính toán mù quáng
            throw new Error("ky tu khong ho tro");
        }

        // --- BƯỚC 2: Parse — duyệt token theo cú pháp trên, tính trực tiếp ---
        let viTri = 0; // con trỏ đọc token hiện tại
        const layDauTienTe = () => tokens[viTri]; // xem token hiện tại (không ăn)
        // Ăn 1 token bắt buộc (dùng để đóng ngoặc ")"); sai => ném lỗi
        const an = (loai) => {
            if (!layDauTienTe() || layDauTienTe().loai !== loai) { throw new Error("thieu " + loai); }
            viTri++;
        };

        // Tầng 1: biểu thức — cộng/trừ trái sang phải
        function bieuThuc() {
            let trai = hangSo();
            while (layDauTienTe() && (layDauTienTe().loai === "+" || layDauTienTe().loai === "−")) {
                const toanTu = layDauTienTe().loai;
                viTri++;
                const phai = hangSo();
                trai = toanTu === "+" ? trai + phai : trai - phai;
            }
            return trai;
        }

        // Tầng 2: hạng tử — nhân/chia (ưu tiên cao hơn cộng/trừ)
        function hangSo() {
            let trai = thuaSo();
            while (layDauTienTe() && (layDauTienTe().loai === "×" || layDauTienTe().loai === "÷")) {
                const toanTu = layDauTienTe().loai;
                viTri++;
                const phai = thuaSo();
                if (toanTu === "÷") {
                    if (phai === 0) { throw new Error("chia cho 0"); } // chặn chia 0
                    trai = trai / phai;
                } else {
                    trai = trai * phai;
                }
            }
            return trai;
        }

        // Tầng 3: thừa số — số dương/âm, ngoặc đệ quy, hậu tố %
        function thuaSo() {
            // Xử lý dấu trừ đứng đầu thừa số: "−5" => dau = -1
            let dau = 1;
            if (layDauTienTe() && layDauTienTe().loai === "−") {
                dau = -1;
                viTri++;
            }
            let giaTri;
            if (layDauTienTe() && layDauTienTe().loai === "(") {
                // "( biểu thức )": đệ quy ngược lên tầng cao nhất trong ngoặc
                viTri++;
                giaTri = bieuThuc();
                an(")"); // bắt buộc phải có ")" đóng
            } else if (layDauTienTe() && layDauTienTe().loai === "so") {
                giaTri = layDauTienTe().giaTri;
                viTri++;
            } else {
                throw new Error("thieu so"); // hết token hoặc sai chỗ
            }
            // Hậu tố phần trăm: "50%" => 0.5, cho phép lặp "50%%"
            while (layDauTienTe() && layDauTienTe().loai === "%") {
                giaTri = giaTri / 100;
                viTri++;
            }
            return dau * giaTri;
        }

        // Tính từ tầng cao nhất; nếu còn token thừa => cú pháp sai
        const ketQua = bieuThuc();
        if (viTri !== tokens.length) { throw new Error("bieu thuc thua"); }
        return ketQua;
    }

    // Làm tròn còn 12 chữ số có nghĩa, diệt số lẻ binary kiểu 0.1+0.2=0.30000000004
    function lamTronSo(n) {
        if (!isFinite(n)) { throw new Error("ket qua vo han"); }
        return parseFloat(n.toPrecision(12));
    }

    // Đổi dấu "-" ASCII trong kết quả về "−" Unicode cho đẹp/matches màn hình
    function dinhDangSo(n) {
        return String(n).replace("-", "−");
    }

    // Vẽ lại màn hình: biểu thức ở dòng trên, kết quả tạm tính ở dòng dưới
    function hienThi() {
        // "\u00A0" (nbsp) giữ chiều cao dòng khi biểu thức rỗng
        elBieuThuc.textContent = bieuThuc || "\u00A0";
        if (bieuThuc) {
            try {
                // Tính trực tiếp lúc gõ; lỗi cú pháp tạm thời => bỏ qua, giữ kết quả cũ
                elKetQua.textContent = dinhDangSo(lamTronSo(phanTich(bieuThuc)));
            } catch (e) {
                // biểu thức chưa xong: giữ nguyên kết quả cũ
            }
        } else {
            elKetQua.textContent = "0";
        }
    }

    // ===== Xử lý bấm phím =====

    // Gõ chữ số: sau khi bấm "=" thì bắt đầu biểu thức mới
    function themSo(chuoi) {
        if (daBamBang) { bieuThuc = ""; daBamBang = false; }
        bieuThuc += chuoi;
        hienThi();
    }

    // Gõ toán tử (+ − × ÷): chèn spaces quanh để màn hình dễ đọc;
    // nếu phím cuối đã là toán tử thì thay thế (tránh "5 + × 3");
    // biểu thức rỗng chỉ cho phép bắt đầu bằng "−"
    function themToanTu(kyTu) {
        if (daBamBang) { daBamBang = false; }
        if (!bieuThuc) {
            if (kyTu === "−") { bieuThuc = "−"; hienThi(); }
            return;
        }
        const kyTuCuoi = bieuThuc.trim().slice(-1);
        if ("+−×÷".indexOf(kyTuCuoi) !== -1) {
            // Regex: thay ký tự không-whitespace cuối bằng toán tử mới kèm spaces
            bieuThuc = bieuThuc.replace(/\s*\S$/, " " + kyTu + " ");
        } else {
            bieuThuc += " " + kyTu + " ";
        }
        hienThi();
    }

    // Dấu chấm thập phân: chặn 2 dấu "." trong cùng 1 số;
    // nếu đứng trước toán tử/ngoặc thì tự chèn "0." (ví dụ "+." => "+ 0.")
    function bamDauCham() {
        if (daBamBang) { bieuThuc = ""; daBamBang = false; }
        // Tách phần số cuối cùng đang gõ (phần sau toán tử/ngoặc gần nhất)
        const phanCuoi = bieuThuc.split(/[+−×÷()%]/).pop();
        if (phanCuoi.indexOf(".") !== -1) { return; }
        bieuThuc += phanCuoi === "" ? "0." : ".";
        hienThi();
    }

    // Đếm số lần xuất hiện 1 ký tự trong biểu thức (cho logic ngoặc)
    function demDau(s) {
        return (bieuThuc.match(new RegExp("\\" + s, "g")) || []).length;
    }

    // Nút "( )": thông minh — đóng ngoặc nếu còn ngoặc mở và đang sau số,
    // ngược lại mở ngoặc mới (tự chèn "×" implicit nếu đứng sau số, vd "5(3)" => "5 × (3)")
    function bamDauDonNgoac() {
        if (daBamBang) { bieuThuc = ""; daBamBang = false; }
        const soDauMo = demDau("(");
        const soDauDong = demDau(")");
        const kyTuCuoi = bieuThuc.trim().slice(-1);
        const dangSauSo = (/[0-9.)%]/.test(kyTuCuoi));
        if (soDauMo > soDauDong && dangSauSo) {
            bieuThuc += ")";
        } else {
            if (dangSauSo) { bieuThuc += " × ("; } else { bieuThuc += "("; }
        }
        hienThi();
    }

    // "%": chỉ được thêm sau số/ngoặc đóng/% — không dùng làm toán tử giữa 2 số
    function bamPhanTram() {
        if (daBamBang) { daBamBang = false; return; }
        const kyTuCuoi = bieuThuc.trim().slice(-1);
        if (/[0-9)%]/.test(kyTuCuoi)) {
            bieuThuc += "%";
            hienThi();
        }
    }

    // "=": tính chính thức — hiển thị "bieu_thuc =", đặt kết quả làm biểu thức mới
    // để có thể tính liên tiếp (4 + 2 = 6 × 3 = 18...), lỗi => hiện chữ "Lỗi"
    function bamBang() {
        if (!bieuThuc) { return; }
        try {
            const giaTri = lamTronSo(phanTich(bieuThuc));
            // Gom nhiều space về 1, thêm " =" vào dòng biểu thức
            elBieuThuc.textContent = bieuThuc.replace(/\s+/g, " ").trim() + " =";
            elKetQua.textContent = dinhDangSo(giaTri);
            bieuThuc = String(giaTri).replace("-", "−");
            daBamBang = true;
        } catch (e) {
            elKetQua.textContent = "Lỗi";
        }
    }

    // "C": xóa sạch màn hình về trạng thái đầu
    function bamXoa() {
        bieuThuc = "";
        daBamBang = false;
        elBieuThuc.textContent = "\u00A0";
        elKetQua.textContent = "0";
    }

    // Lắng nghe sự kiện bấm phím trên lưới (event delegation:
    // 1 listener duy nhất trên #ban-phim, closest() tìm đúng nút được bấm)
    banPhim.addEventListener("click", function (event) {
        const nut = event.target.closest("button.nut");
        if (!nut) { return; }
        // Đọc data-key rồi phân nhánh tới hàm xử lý tương ứng
        const key = nut.getAttribute("data-key");
        if (/^[0-9]$/.test(key)) {
            themSo(key);           // chữ số 0–9
        } else if (key === ".") {
            bamDauCham();          // dấu chấm thập phân
        } else if (key === "C") {
            bamXoa();              // xóa màn hình
        } else if (key === "=") {
            bamBang();             // tính kết quả
        } else if (key === "()") {
            bamDauDonNgoac();      // mở/đóng ngoặc thông minh
        } else if (key === "%") {
            bamPhanTram();         // phần trăm
        } else {
            themToanTu(key);       // + − × ÷
        }
    });
})();
