create or replace function public.is_site_admin()
returns boolean
language sql
stable
security invoker
set search_path = ''
as $$
  select coalesce(
    (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'
    and (auth.jwt() ->> 'aal') = 'aal2',
    false
  );
$$;

drop policy "Visitors can submit validated enquiries" on public.enquiries;
revoke insert on public.enquiries from public, anon, authenticated;

alter table public.site_settings
  alter column header_ticker_text set default
    'ONLINE COURSE — ₹10,000 → ₹5,000 | COUPON: FOREX  •  OFFLINE COURSE — ₹33,999 → ₹16,999.50 | COUPON: CRYPTO';

update public.site_settings
set header_ticker_text =
  'ONLINE COURSE — ₹10,000 → ₹5,000 | COUPON: FOREX  •  OFFLINE COURSE — ₹33,999 → ₹16,999.50 | COUPON: CRYPTO'
where id = 'main'
  and header_ticker_text =
    'ONLINE COURSE — ₹10,000 | OFFLINE COURSE — ₹33,999 | Register Now to get 50% off — Apply Coupon: CRYPTO';