alter table public.site_settings
  add column header_ticker_text text not null
    default 'ONLINE COURSE — ₹10,000 | OFFLINE COURSE — ₹33,999 | Register Now to get 50% off — Apply Coupon: CRYPTO'
    check (char_length(btrim(header_ticker_text)) between 1 and 500),
  add column online_course_enquiry_label text not null
    default 'Enquire about this course'
    check (char_length(btrim(online_course_enquiry_label)) between 1 and 80),
  add column offline_course_enquiry_label text not null
    default 'Enquire about this course'
    check (char_length(btrim(offline_course_enquiry_label)) between 1 and 80);