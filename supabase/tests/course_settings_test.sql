begin;
select plan(11);

select is(
  (select online_course_list_price from public.site_settings where id = 'main'),
  10000::numeric,
  'Existing site settings receive the default online list price'
);
select is(
  (select online_course_offer_price from public.site_settings where id = 'main'),
  5000::numeric,
  'Existing site settings receive the default online offer price'
);
select is(
  (select online_course_coupon from public.site_settings where id = 'main'),
  'FOREX',
  'Existing site settings receive the default online coupon'
);
select is(
  (select offline_course_enquiry_url from public.site_settings where id = 'main'),
  '#contact',
  'Course enquiry links default to the contact form'
);
select is(
  (select header_ticker_text from public.site_settings where id = 'main'),
  'ONLINE COURSE — ₹10,000 → ₹5,000 | COUPON: FOREX  •  OFFLINE COURSE — ₹33,999 → ₹16,999.50 | COUPON: CRYPTO',
  'Header ticker text displays the matching offer prices and coupon codes'
);
select is(
  (select online_course_enquiry_label from public.site_settings where id = 'main'),
  'Enquire about this course',
  'Online course enquiry button text receives a default'
);
select is(
  (select offline_course_enquiry_label from public.site_settings where id = 'main'),
  'Enquire about this course',
  'Offline course enquiry button text receives a default'
);
select throws_ok(
  $$update public.site_settings set online_course_list_price = -1 where id = 'main'$$,
  '23514',
  null,
  'Course prices cannot be negative'
);
select throws_ok(
  $$update public.site_settings set online_course_enquiry_url = 'javascript:alert(1)' where id = 'main'$$,
  '23514',
  null,
  'Course enquiry links reject unsafe URL schemes'
);
select throws_ok(
  $$update public.site_settings set header_ticker_text = '' where id = 'main'$$,
  '23514',
  null,
  'Header ticker text cannot be empty'
);
select throws_ok(
  $$update public.site_settings set online_course_enquiry_label = ' ' where id = 'main'$$,
  '23514',
  null,
  'Course enquiry button text cannot be blank'
);

select * from finish();
rollback;
