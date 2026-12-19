-- Chạy file này nếu bạn đã chạy schema.sql từ trước (thêm phân loại và công khai trên trang chủ)
alter table exams add column if not exists category text not null default '';
alter table exams add column if not exists listed boolean not null default true;
