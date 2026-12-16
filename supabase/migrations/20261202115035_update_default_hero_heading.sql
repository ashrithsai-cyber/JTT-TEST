update public.site_settings
set
  hero_heading = 'Your Trading Journey',
  hero_heading_accent = 'Starts Here.'
where id = 'main'
  and hero_heading = 'Trade with purpose.'
  and hero_heading_accent = 'Grow with discipline.';