-- Supabase Database Schema
-- Run this in the SQL Editor of your Supabase project (https://supabase.com)

-- Create profiles table
create table if not exists public.profiles (
  id uuid references auth.users on delete cascade primary key,
  email text,
  name text,
  phone text,
  location text,
  linkedin text,
  website text,
  summary text,
  updated_at timestamptz default now()
);

-- Enable RLS on profiles
alter table public.profiles enable row level security;

-- Policies for profiles
drop policy if exists "Allow public read-access to profiles" on public.profiles;
create policy "Allow public read-access to profiles"
  on public.profiles for select
  using (true);

drop policy if exists "Allow users to update their own profile" on public.profiles;
create policy "Allow users to update their own profile"
  on public.profiles for update
  using (auth.uid() = id);

drop policy if exists "Allow users to insert their own profile" on public.profiles;
create policy "Allow users to insert their own profile"
  on public.profiles for insert
  with check (auth.uid() = id);

-- Create resumes table
create table if not exists public.resumes (
  id text primary key, -- client-side ID or UUID
  user_id uuid references auth.users on delete cascade not null,
  title text not null,
  template text not null,
  theme_color text not null,
  font_family text not null,
  font_size text not null,
  header_align text not null,
  personal_info jsonb not null,
  sections jsonb not null,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Enable RLS on resumes
alter table public.resumes enable row level security;

-- Policies for resumes
drop policy if exists "Allow users to select their own resumes" on public.resumes;
create policy "Allow users to select their own resumes"
  on public.resumes for select
  using (auth.uid() = user_id);

drop policy if exists "Allow users to insert their own resumes" on public.resumes;
create policy "Allow users to insert their own resumes"
  on public.resumes for insert
  with check (auth.uid() = user_id);

drop policy if exists "Allow users to update their own resumes" on public.resumes;
create policy "Allow users to update their own resumes"
  on public.resumes for update
  using (auth.uid() = user_id);

drop policy if exists "Allow users to delete their own resumes" on public.resumes;
create policy "Allow users to delete their own resumes"
  on public.resumes for delete
  using (auth.uid() = user_id);

-- Create profile on signup trigger
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, email, name)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'name', new.raw_user_meta_data->>'full_name', '')
  );
  return new;
end;
$$ language plpgsql security definer;

-- Recreate trigger if it exists
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
