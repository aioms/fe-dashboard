# Phiếu thu khi in

ReceiptDebtDetail tải phiếu, các đợt hàng và lịch sử thanh toán qua Redux. ReceiptPrintDocument tạo nội dung riêng cho print media; phần giao diện khác được ẩn khi in.

Tổng = tiền hàng còn lại sau trả hàng. Thuế = tổng VAT các đợt. Thành tiền = totalAmount do backend tính, đã gồm chiết khấu và đổi/trả. Tổng phải trả = remainingAmount + lần thu gần nhất. Đã thanh toán = tổng giao dịch thành công có processedAt gần nhất; giao dịch hoàn tiền không được tính. Còn lại = remainingAmount hiện tại.

Nút in bị khóa trong lúc tải hoặc khi không có lịch sử thanh toán. Sau thanh toán, tải lại dữ liệu trước khi in. Một lần thu có TM và CK cùng processedAt được gộp. Phiếu chưa thu: đã thanh toán 0; tổng phải trả bằng còn lại.

API payment-details bổ sung type giao dịch, không đổi các trường cũ.
