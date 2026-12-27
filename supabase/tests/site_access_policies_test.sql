begin;
select plan(19);

insert into public.courses (title, slug, description, format, is_published)
values
  ('Published test course', 'rls-published-test', 'An approved course fixture for RLS tests.', 'online', true),
  ('Draft test course', 'rls-draft-test', 'An unpublished course fixture for RLS tests.', 'online', false);

insert into public.testimonials (student_name, review_text, permission_confirmed, approval_status)
values
  ('Approved student', 'A permitted review used only inside this rolled-back test.', true, 'approved'),
  ('Pending student', 'A review that must not be visible to website visitors.', true, 'pending');

insert into public.enquiries (name, email, message)
values ('Test visitor', 'test@example.test', 'A stored enquiry fixture for admin access checks.');

set local role anon;
set local request.jwt.claims = '{"role":"anon"}';

select is(
  (select count(*)::integer from public.courses),
  1,
  'Visitors see published courses only'
);
select is(
  (select count(*)::integer from public.testimonials),
  1,
  'Visitors see approved, permission-confirmed testimonials only'
);
select ok(
  not has_table_privilege('anon', 'public.enquiries', 'select'),
  'Visitors cannot read enquiries'
);
select ok(
  not has_table_privilege('anon', 'public.enquiries', 'insert'),
  'Visitors cannot insert enquiries directly through the Data API'
);
select throws_ok(
  $$insert into public.enquiries (name, email, message) values ('Visitor Test', 'visitor@example.test', 'This direct insert must be denied.')$$,
  '42501',
  null,
  'Visitors cannot bypass the validated enquiry function'
);
select throws_ok(
  $$update public.courses set title = 'Unauthorized edit'$$,
  '42501',
  null,
  'Visitors cannot update courses'
);

reset role;
set local role authenticated;
set local request.jwt.claims = '{"role":"authenticated","sub":"11111111-1111-4111-8111-111111111111","user_metadata":{"role":"admin"},"app_metadata":{}}';
select is(
  (select count(*)::integer from public.courses),
  1,
  'A user-editable user_metadata role does not grant admin access'
);
select is(
  (select count(*)::integer from public.enquiries),
  0,
  'A non-admin cannot read submitted enquiries'
);
select lives_ok(
  $$update public.courses set is_published = false where slug = 'rls-published-test'$$,
  'A non-admin cannot update a published course'
);
select is(
  (select count(*)::integer from public.courses where slug = 'rls-published-test' and is_published),
  1,
  'The non-admin update leaves the published course unchanged'
);
select throws_ok(
  $$insert into public.courses (title, slug, description, format) values ('Unauthorized course', 'rls-unauthorized-test', 'An unauthorized course fixture.', 'online')$$,
  '42501',
  null,
  'A non-admin cannot insert a course'
);
set local request.jwt.claims = '{"role":"authenticated","aal":"aal1","sub":"11111111-1111-4111-8111-111111111111","app_metadata":{"role":"admin"}}';
select is(
  (select count(*)::integer from public.courses),
  1,
  'An admin without MFA cannot read draft courses'
);
select is(
  (select count(*)::integer from public.enquiries),
  0,
  'An admin without MFA cannot read enquiries'
);
select lives_ok(
  $$update public.courses set is_published = false where slug = 'rls-published-test'$$,
  'An admin without MFA cannot edit courses'
);
select is(
  (select count(*)::integer from public.courses where slug = 'rls-published-test' and is_published),
  1,
  'The AAL1 update leaves the published course unchanged'
);

set local request.jwt.claims = '{"role":"authenticated","aal":"aal2","sub":"11111111-1111-4111-8111-111111111111","app_metadata":{"role":"admin"}}';
select is(
  (select count(*)::integer from public.courses),
  2,
  'An admin with MFA can read published and draft courses'
);
select lives_ok(
  $$update public.courses set is_published = false where slug = 'rls-published-test'$$,
  'An admin with MFA can update course publication state'
);
select is(
  (select count(*)::integer from public.enquiries),
  1,
  'An admin with MFA can read submitted enquiries'
);
select is(
  (select count(*)::integer from public.testimonials),
  2,
  'An admin with MFA can read pending testimonials'
);

select * from finish();
rollback;
