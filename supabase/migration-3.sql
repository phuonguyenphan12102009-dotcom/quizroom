-- Chạy file này 1 lần trong Supabase > SQL Editor (thêm nút trộn câu hỏi / trộn đáp án cho từng đề)
alter table exams add column if not exists shuffle_questions boolean not null default false;
alter table exams add column if not exists shuffle_options boolean not null default false;
