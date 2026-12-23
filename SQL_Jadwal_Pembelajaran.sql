-- Jadwal Pembelajaran untuk LMS
create table if not exists public.study_schedules (
  id uuid primary key default gen_random_uuid(),
  subject text not null,
  lesson_date date not null,
  start_time time not null,
  end_time time not null,
  class_id uuid not null references public.classes(id) on delete cascade,
  teacher_id uuid not null references public.profiles(id) on delete restrict,
  teacher_name text not null,
  topic text,
  meeting_url text,
  created_by uuid not null references public.profiles(id) on delete restrict,
  created_at timestamptz not null default now(),
  constraint study_schedules_valid_time check (end_time > start_time)
);

create index if not exists study_schedules_class_date_idx
  on public.study_schedules (class_id, lesson_date, start_time);
create index if not exists study_schedules_teacher_date_idx
  on public.study_schedules (teacher_id, lesson_date, start_time);

alter table public.study_schedules enable row level security;

drop policy if exists "study schedules visible by role" on public.study_schedules;
create policy "study schedules visible by role"
on public.study_schedules for select to authenticated
using (public.is_admin() or teacher_id = auth.uid());

drop policy if exists "admin manages study schedules" on public.study_schedules;
create policy "admin manages study schedules"
on public.study_schedules for all to authenticated
using (public.is_admin())
with check (
  public.is_admin()
  and exists (
    select 1 from public.profiles p
    where p.id = teacher_id and p.role = 'guru'
  )
);
