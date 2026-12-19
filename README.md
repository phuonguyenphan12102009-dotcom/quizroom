# QuizRoom

Web làm bài trắc nghiệm và đúng/sai tiếng Việt. Next.js 16 (React 19) + Supabase (PostgreSQL).

## Chạy local
1. Cài Node.js 20.9+ rồi chạy `npm install`.
2. Tạo project tại https://supabase.com, mở **SQL Editor**, dán toàn bộ `supabase/schema.sql` và bấm Run.
3. Sao chép `.env.example` thành `.env.local`, điền:
   - `SUPABASE_URL`: Project Settings > API > Project URL
   - `SUPABASE_SERVICE_ROLE_KEY`: Project Settings > API > service_role (chỉ dùng phía server, không đưa lên GitHub)
   - `ADMIN_PIN`: mã PIN vào khu vực quản lý
   - `ADMIN_SECRET`: chuỗi ngẫu nhiên dài từ 32 ký tự (tạo bằng `openssl rand -hex 24`)
   Nếu bạn đã chạy `schema.sql` từ phiên bản trước, chỉ cần chạy thêm `supabase/migration-2.sql`.
4. `npm run dev`, mở http://localhost:3000. Trang chủ liệt kê các đề đang bật “Hiện trên trang chủ” (có tìm kiếm và phân loại). Người ra đề vào `/admin`; người làm bài mở link `/q/<mã đề>`.

## Triển khai
Đưa lên Vercel, khai báo 4 biến môi trường như trên.

## Định dạng file đề (.docx)
```
Câu 1. Nội dung câu hỏi?
A. Phương án A
B. Phương án B   <- gạch dưới chữ B hoặc cả dòng = đáp án đúng
Câu 2. Đúng/Sai đơn lẻ (gạch dưới chữ Đúng hoặc Sai)
Câu 3. Nhiều ý:
a) Ý một (gạch dưới chữ Đúng/Sai ở cuối, hoặc gạch cả ý nếu ý đó đúng)
b) Ý hai
Đáp án: B            <- cách dự phòng khi không có gạch dưới
Giải thích: ...
```
Câu có 0 hoặc nhiều hơn 1 đáp án gạch dưới sẽ bị gắn cờ "Cần kiểm tra lại". PDF chỉ đọc được chữ, không giữ gạch dưới.

## Thiết kế dữ liệu
`exams.questions` (jsonb) giữ đáp án đúng; `attempts.answers` lưu đáp án từng câu của mỗi người, `attempts.result` lưu điểm từng câu. Đáp án đúng chỉ rời server sau khi nộp bài, và việc tính lại điểm chạy hoàn toàn ở server (`lib/grade.js`).
