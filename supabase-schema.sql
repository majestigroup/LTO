create extension if not exists pgcrypto;

create table if not exists offers (
  id uuid primary key default gen_random_uuid(),
  url text unique not null,
  cleaned_url text,
  status text default 'pending',
  expert text,
  product_name text,
  price text,
  niche text,
  headline text,
  subheadline text,
  hero_media_type text,
  main_cta_text text,
  main_cta_color text,
  bonuses_json text,
  order_bumps_json text,
  platform text,
  sections_json text,
  checkout_url text,
  raw_markdown text,
  screenshot_url text,
  created_at timestamptz default now()
);
