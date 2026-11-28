-- ============================================================
--  بيوتي سنتر إيمي فؤاد — إعداد قاعدة البيانات والصلاحيات
--  يُلصق مرة واحدة في Supabase > SQL Editor > New query > Run
--  آمن إنك تشغله أكتر من مرة.
-- ============================================================

-- 1) جدول المشرفين: كل مشرف له إيميل ودور
create table if not exists public.admins (
  user_id    uuid primary key references auth.users(id) on delete cascade,
  email      text not null,
  role       text not null check (role in ('owner', 'editor')),
  created_at timestamptz not null default now()
);

-- 2) محتوى الموقع كله في صف واحد (JSON)
create table if not exists public.site_content (
  id         int primary key default 1,
  data       jsonb not null,
  updated_at timestamptz not null default now(),
  updated_by uuid,
  constraint site_content_single_row check (id = 1)
);

-- 3) دالتين للتحقق من الدور (بتشتغل جوه القواعد نفسها)
create or replace function public.is_admin()
returns boolean language sql security definer stable set search_path = public as $$
  select exists (select 1 from public.admins where user_id = auth.uid());
$$;

create or replace function public.is_owner()
returns boolean language sql security definer stable set search_path = public as $$
  select exists (select 1 from public.admins where user_id = auth.uid() and role = 'owner');
$$;

-- 4) تشغيل القفل على الجداول
alter table public.admins       enable row level security;
alter table public.site_content enable row level security;

-- المحتوى: أي حد يقرأ، المشرفين بس يكتبوا
drop policy if exists content_read  on public.site_content;
drop policy if exists content_write on public.site_content;
create policy content_read  on public.site_content for select to anon, authenticated using (true);
create policy content_write on public.site_content for all    to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- المشرفين: المشرفين يشوفوا القايمة، المالكين بس يضيفوا/يحذفوا/يغيروا الأدوار
drop policy if exists admins_read  on public.admins;
drop policy if exists admins_write on public.admins;
create policy admins_read  on public.admins for select to authenticated using (public.is_admin());
create policy admins_write on public.admins for all    to authenticated
  using (public.is_owner()) with check (public.is_owner());

-- 5) الصلاحيات (RLS بتحمي، والصلاحيات بتسمح)
grant usage on schema public to anon, authenticated;
grant select on public.site_content to anon, authenticated;
grant insert, update, delete on public.site_content to authenticated;
grant select on public.admins to authenticated;
grant insert, update, delete on public.admins to authenticated;

-- 6) تحديث وقت التعديل لوحده
create or replace function public.touch_site_content()
returns trigger language plpgsql as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists site_content_touch on public.site_content;
create trigger site_content_touch before update on public.site_content
  for each row execute function public.touch_site_content();

-- 7) مخزن الصور والفيديو: قراءة عامة، كتابة للمشرفين بس
insert into storage.buckets (id, name, public)
values ('photos', 'photos', true)
on conflict (id) do nothing;

drop policy if exists photos_read   on storage.objects;
drop policy if exists photos_insert on storage.objects;
drop policy if exists photos_update on storage.objects;
drop policy if exists photos_delete on storage.objects;

create policy photos_read   on storage.objects for select using (bucket_id = 'photos');
create policy photos_insert on storage.objects for insert to authenticated
  with check (bucket_id = 'photos' and public.is_admin());
create policy photos_update on storage.objects for update to authenticated
  using (bucket_id = 'photos' and public.is_admin());
create policy photos_delete on storage.objects for delete to authenticated
  using (bucket_id = 'photos' and public.is_admin());

-- 8) أول مالك (إنت). بدّل الإيميل وشغّل السطر ده لوحده:
-- insert into public.admins (user_id, email, role)
-- select id, email, 'owner' from auth.users where email = 'YOUR_EMAIL_HERE'
-- on conflict (user_id) do update set role = 'owner';

-- ملاحظة أمان:
-- - مفتاح service_role عمره ما يتحط في صفحة الويب.
-- - في Supabase > Authentication > Providers > Email: اقفل "Allow new users to sign up"
--   عشان محدش يعمل حساب لوحده؛ الدعوات بس.
