# Dashboard Phân tích kho

## Mục đích

Trang `/receipt-check/analysis-inventory` đối soát tồn và biến động theo kỳ, đồng
thời hiển thị vòng quay, dự báo hết hàng, hàng tồn đọng, tồn theo danh mục và
Top 10. Công thức, phân loại nguồn và giới hạn chất lượng lịch sử thuộc
[tài liệu tồn kho của backend](https://github.com/aioms/be-service/blob/develop/docs/business/inventory.md).

## Luồng dữ liệu

```text
AnalysisReport + report components
  → fetchInventoryAnalysisReportThunk
  → src/apis/inventory/analysis.ts (axios wrapper hiện có)
  → GET /api/v1/inventory/analysis/*
  → per-report Redux state/selectors
```

Mỗi thẻ/khối có trạng thái riêng trong `InventoryAnalysisState`. Thunk truyền
AbortSignal tới client; reducer chỉ nhận phản hồi có `requestId` khớp yêu cầu
mới nhất của khối. Khi query đổi, dữ liệu cũ bị xóa để tránh hiển thị dưới nhãn
bộ lọc mới. Lỗi hiển thị thông báo và nút thử lại; dữ liệu rỗng, thiếu lịch sử và
đang tải có thông điệp riêng.

## Phạm vi bộ lọc

- Ngày bắt đầu/kết thúc áp dụng cho KPI, biểu đồ nhập và vòng quay. Hai ngày
  phải được chọn cùng nhau; ngày tối đa là hôm nay theo giờ Việt Nam, kỳ không
  quá 366 ngày. Backend tính kỳ trước và thời điểm chốt.
- Tồn theo danh mục, Top 10 và tồn đọng dùng tồn hiện tại. Danh mục, sort và
  ngưỡng 30/60/90 ngày thay đổi độc lập với kỳ đã áp dụng. Top 10 mặc định giảm
  dần; nhấn lại tiêu chí đang chọn để đảo chiều. Mã sản phẩm hiển thị tiền tố
  `NK`. Chuỗi của trang luôn hiển thị bằng tiếng Việt.
- Dự báo dùng 30 ngày lịch đã hoàn chỉnh trước hôm nay; chọn hôm nay, 7 ngày,
  30 ngày, thiếu dữ liệu hoặc không có bán ròng dương.
- Nhận diện product bằng UUID/mã, không chỉ tên; format số lượng và VND dùng
  locale Việt Nam.

## Trạng thái cần giữ

| Trạng thái API/UI | Cách hiển thị |
| --- | --- |
| Loading | Spinner/thông điệp đang tải trong từng khối |
| Error | Lỗi có nút thử lại; tìm sản phẩm có trạng thái lỗi riêng |
| Empty | Thông điệp không có kết quả cho bộ lọc hiện tại |
| Insufficient | Không hiển thị số suy đoán; giải thích thiếu lịch sử đã xác minh |
| Success | Dùng dữ liệu gắn với filter key đang áp dụng |

KPI và biểu đồ nhập hiển thị trạng thái thiếu riêng từng metric/series. Các bảng
dự báo có nhãn đã hết, dự kiến hết, không có bán ròng dương; SKU thiếu dữ liệu
được xem qua bộ lọc trạng thái. Tồn đọng dùng
`metadata.insufficientDataCount` để thông báo SKU đủ tuổi nhưng thiếu điểm neo
tồn hoặc còn nguồn bán mơ hồ chưa được xác minh lại; số này vẫn hiện khi danh sách
kết quả rỗng. Retry
hoặc đổi bộ lọc không được để phản hồi cũ ghi đè kết quả mới.

## Kiểm chứng

Reducer có kiểm thử phản hồi bốn yêu cầu đến sai thứ tự; backend có integration
fixtures cho nguồn ledger, dự báo và phân trang tồn. `yarn build` là kiểm tra
dashboard bắt buộc. Kiểm tra route thật ở 390/1440 px cần ghi evidence riêng;
build không thay thế kiểm chứng trình duyệt.
