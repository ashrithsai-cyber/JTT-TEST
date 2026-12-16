create or replace function public.is_site_admin()
returns boolean
language sql
stable
security invoker
set search_path = ''
as $$
  select coalesce((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin', false);
$$;

revoke all on function public.is_site_admin() from public, anon;
grant execute on function public.is_site_admin() to authenticated;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

revoke all on function public.set_updated_at() from public, anon, authenticated;

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text not null check (char_length(btrim(display_name)) between 2 and 80),
  avatar_path text,
  role text not null default 'admin' check (role = 'admin'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.site_settings (
  id text primary key default 'main' check (id = 'main'),
  hero_heading text not null check (char_length(btrim(hero_heading)) between 1 and 100),
  hero_heading_accent text not null check (char_length(btrim(hero_heading_accent)) between 1 and 100),
  hero_description text not null check (char_length(btrim(hero_description)) between 20 and 500),
  about_heading text not null check (char_length(btrim(about_heading)) between 1 and 140),
  about_intro text not null check (char_length(btrim(about_intro)) between 1 and 500),
  about_description text not null default '' check (char_length(about_description) <= 1000),
  trading_journey text not null default '' check (char_length(trading_journey) <= 1200),
  contact_intro text not null default '' check (char_length(contact_intro) <= 500),
  contact_email text check (contact_email is null or char_length(contact_email) <= 254),
  whatsapp_url text check (whatsapp_url is null or (whatsapp_url ~ '^https?://' and char_length(whatsapp_url) <= 300)),
  instagram_url text check (instagram_url is null or (instagram_url ~ '^https?://' and char_length(instagram_url) <= 300)),
  profile_image_path text,
  hero_image_path text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.courses (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(btrim(title)) between 2 and 140),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and char_length(slug) <= 160),
  category text not null default '' check (char_length(category) <= 60),
  description text not null check (char_length(btrim(description)) between 10 and 1000),
  learning_points text[] not null default '{}',
  fee numeric(12,2) check (fee is null or fee >= 0),
  fee_currency text not null default 'USD' check (fee_currency ~ '^[A-Z]{3}$'),
  format text not null check (format in ('online', 'offline', 'hybrid')),
  image_path text,
  sort_order integer not null default 0 check (sort_order >= 0),
  is_published boolean not null default false,
  created_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.testimonials (
  id uuid primary key default gen_random_uuid(),
  student_name text not null check (char_length(btrim(student_name)) between 2 and 100),
  review_text text not null check (char_length(btrim(review_text)) between 10 and 1500),
  photo_path text,
  permission_confirmed boolean not null default false,
  approval_status text not null default 'pending' check (approval_status in ('pending', 'approved', 'rejected')),
  created_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (approval_status <> 'approved' or permission_confirmed)
);

create table public.enquiries (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(btrim(name)) between 2 and 80),
  email text not null check (char_length(email) <= 254 and email ~* '^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$'),
  message text not null check (char_length(btrim(message)) between 10 and 1200),
  course_id uuid references public.courses (id) on delete set null,
  status text not null default 'new' check (status in ('new', 'contacted', 'closed')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index courses_published_order_idx
  on public.courses (sort_order, created_at desc)
  where is_published;
create index testimonials_approved_created_idx
  on public.testimonials (created_at desc)
  where approval_status = 'approved' and permission_confirmed;
create index enquiries_created_at_idx on public.enquiries (created_at desc);
create index enquiries_status_created_idx on public.enquiries (status, created_at desc);
create index courses_created_by_idx on public.courses (created_by);
create index testimonials_created_by_idx on public.testimonials (created_by);
create index enquiries_course_id_idx on public.enquiries (course_id);

create trigger profiles_set_updated_at
before update on public.profiles
for each row execute function public.set_updated_at();
create trigger site_settings_set_updated_at
before update on public.site_settings
for each row execute function public.set_updated_at();
create trigger courses_set_updated_at
before update on public.courses
for each row execute function public.set_updated_at();
create trigger testimonials_set_updated_at
before update on public.testimonials
for each row execute function public.set_updated_at();
create trigger enquiries_set_updated_at
before update on public.enquiries
for each row execute function public.set_updated_at();

alter table public.profiles enable row level security;
alter table public.site_settings enable row level security;
alter table public.courses enable row level security;
alter table public.testimonials enable row level security;
alter table public.enquiries enable row level security;

revoke all on table public.profiles, public.site_settings, public.courses,
  public.testimonials, public.enquiries from anon, authenticated;

grant select on table public.site_settings, public.courses, public.testimonials to anon, authenticated;
grant insert, update on table public.site_settings to authenticated;
grant select, insert, update, delete on table public.profiles, public.courses,
  public.testimonials to authenticated;
grant insert (name, email, message, course_id) on table public.enquiries to anon;
grant select, insert, update, delete on table public.enquiries to authenticated;

create policy "Public can read site settings"
on public.site_settings for select
to anon, authenticated
using (true);

create policy "Admins can insert site settings"
on public.site_settings for insert
to authenticated
with check ((select public.is_site_admin()));

create policy "Admins can update site settings"
on public.site_settings for update
to authenticated
using ((select public.is_site_admin()))
with check ((select public.is_site_admin()));

create policy "Admins can read their own profile"
on public.profiles for select
to authenticated
using ((select public.is_site_admin()) and id = (select auth.uid()));

create policy "Admins can create their own profile"
on public.profiles for insert
to authenticated
with check ((select public.is_site_admin()) and id = (select auth.uid()));

create policy "Admins can update their own profile"
on public.profiles for update
to authenticated
using ((select public.is_site_admin()) and id = (select auth.uid()))
with check ((select public.is_site_admin()) and id = (select auth.uid()));

create policy "Public can read published courses"
on public.courses for select
to anon, authenticated
using (is_published);

create policy "Admins can read all courses"
on public.courses for select
to authenticated
using ((select public.is_site_admin()));

create policy "Admins can create courses"
on public.courses for insert
to authenticated
with check ((select public.is_site_admin()));

create policy "Admins can update courses"
on public.courses for update
to authenticated
using ((select public.is_site_admin()))
with check ((select public.is_site_admin()));

create policy "Admins can delete courses"
on public.courses for delete
to authenticated
using ((select public.is_site_admin()));

create policy "Public can read approved testimonials"
on public.testimonials for select
to anon, authenticated
using (approval_status = 'approved' and permission_confirmed);

create policy "Admins can read all testimonials"
on public.testimonials for select
to authenticated
using ((select public.is_site_admin()));

create policy "Admins can create testimonials"
on public.testimonials for insert
to authenticated
with check ((select public.is_site_admin()));

create policy "Admins can update testimonials"
on public.testimonials for update
to authenticated
using ((select public.is_site_admin()))
with check ((select public.is_site_admin()));

create policy "Admins can delete testimonials"
on public.testimonials for delete
to authenticated
using ((select public.is_site_admin()));

create policy "Visitors can submit validated enquiries"
on public.enquiries for insert
to anon
with check (
  status = 'new'
  and char_length(btrim(name)) between 2 and 80
  and char_length(btrim(message)) between 10 and 1200
  and (course_id is null or exists (
    select 1 from public.courses
    where courses.id = enquiries.course_id and courses.is_published
  ))
);

create policy "Admins can read enquiries"
on public.enquiries for select
to authenticated
using ((select public.is_site_admin()));

create policy "Admins can update enquiries"
on public.enquiries for update
to authenticated
using ((select public.is_site_admin()))
with check ((select public.is_site_admin()));

create policy "Admins can delete enquiries"
on public.enquiries for delete
to authenticated
using ((select public.is_site_admin()));

insert into public.site_settings (
  id,
  hero_heading,
  hero_heading_accent,
  hero_description,
  about_heading,
  about_intro,
  about_description,
  trading_journey,
  contact_intro
)
values (
  'main',
  'Trade with purpose.',
  'Grow with discipline.',
  'A clearer approach to the markets starts with a stronger process. Learn the principles, develop your own plan, and make every decision with intention.',
  'Make the market make more sense.',
  'Trading isn’t about finding a shortcut. It’s about learning to read the market, manage uncertainty, and follow a plan you understand.',
  'This space is for practical forex education: a place to build your foundations, ask better questions, and develop a personal approach at a considered pace.',
  '',
  'Tell me what you’re looking to learn. Get in touch to ask about courses and mentorship.'
)
on conflict (id) do nothing;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('site-media', 'site-media', true, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;

create policy "Admins can list site media"
on storage.objects for select
to authenticated
using (bucket_id = 'site-media' and (select public.is_site_admin()));

create policy "Admins can upload site media"
on storage.objects for insert
to authenticated
with check (
  bucket_id = 'site-media'
  and (select public.is_site_admin())
  and (storage.foldername(name))[1] in ('profiles', 'courses', 'testimonials', 'general')
);

create policy "Admins can update site media"
on storage.objects for update
to authenticated
using (bucket_id = 'site-media' and (select public.is_site_admin()))
with check (
  bucket_id = 'site-media'
  and (select public.is_site_admin())
  and (storage.foldername(name))[1] in ('profiles', 'courses', 'testimonials', 'general')
);

create policy "Admins can delete site media"
on storage.objects for delete
to authenticated
using (bucket_id = 'site-media' and (select public.is_site_admin()));