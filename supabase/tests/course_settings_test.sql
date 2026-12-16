begin;
select plan(6);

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

select * from finish();
rollback;
