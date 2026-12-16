alter table public.site_settings
  add column online_course_list_price numeric(12, 2) not null default 10000
    check (online_course_list_price >= 0),
  add column online_course_offer_price numeric(12, 2) not null default 5000
    check (online_course_offer_price >= 0),
  add column online_course_coupon text not null default 'FOREX'
    check (char_length(btrim(online_course_coupon)) between 1 and 32),
  add column online_course_enquiry_url text not null default '#contact'
    check (
      char_length(online_course_enquiry_url) <= 2048
      and (
        lower(online_course_enquiry_url) ~ '^https?://'
        or online_course_enquiry_url ~ '^#[A-Za-z][A-Za-z0-9_-]*$'
      )
    ),
  add column offline_course_list_price numeric(12, 2) not null default 33999
    check (offline_course_list_price >= 0),
  add column offline_course_offer_price numeric(12, 2) not null default 16999.50
    check (offline_course_offer_price >= 0),
  add column offline_course_coupon text not null default 'CRYPTO'
    check (char_length(btrim(offline_course_coupon)) between 1 and 32),
  add column offline_course_enquiry_url text not null default '#contact'
    check (
      char_length(offline_course_enquiry_url) <= 2048
      and (
        lower(offline_course_enquiry_url) ~ '^https?://'
        or offline_course_enquiry_url ~ '^#[A-Za-z][A-Za-z0-9_-]*$'
      )
    );