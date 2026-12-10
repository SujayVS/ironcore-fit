begin;
create table public.shared_plans (
 id bigint generated always as identity primary key,
 kind text not null check(kind in ('Workout','Meal')),
 title text not null check(char_length(trim(title)) between 1 and 160),
 slot text,
 details text not null check(char_length(trim(details)) between 1 and 500),
 active boolean not null default true,
 created_at timestamptz not null default now(),
 check((kind='Workout' and slot is null) or (kind='Meal' and slot is not null and slot in ('Breakfast','Lunch','Snack','Dinner')))
);
alter table public.shared_plans enable row level security;
revoke all on public.shared_plans from anon,authenticated;
grant select on public.shared_plans to authenticated;
grant insert(kind,title,slot,details),update(active) on public.shared_plans to authenticated;
create policy shared_plans_read on public.shared_plans for select to authenticated using((select private.my_role()) in ('member','trainer','admin') and (active or (select private.my_role())='admin'));
create policy shared_plans_publish on public.shared_plans for insert to authenticated with check((select private.my_role())='admin' and active);
create policy shared_plans_archive on public.shared_plans for update to authenticated using((select private.my_role())='admin') with check((select private.my_role())='admin');
insert into public.shared_plans(kind,title,slot,details) values
 ('Workout','Gym orientation',null,'Meet your trainer, learn the space and equipment rules, and ask about comfortable activities.'),
 ('Workout','Gentle movement',null,'Choose comfortable movement such as an easy walk or mobility session. Take breaks and stop if anything hurts.'),
 ('Workout','Rest and recovery',null,'Make time for rest, hydration and sleep. Adjust activities to how you feel.'),
 ('Meal','Idli with sambar and fruit','Breakfast','A flexible breakfast idea with grains, lentils and fruit.'),
 ('Meal','Rice, dal, vegetables and curd','Lunch','A balanced meal idea; adjust to your preferences and appetite.'),
 ('Meal','Fruit and yoghurt','Snack','A simple snack option; choose alternatives for allergies or preferences.'),
 ('Meal','Roti, vegetable sabzi and chana','Dinner','A flexible dinner idea with grains, vegetables and legumes.');
insert into public.announcements(body) values
 ('Welcome to IRONCORE FIT! Explore the shared workout ideas and meal planner in your member portal.'),
 ('Member reminder: book a trainer session if you have questions about equipment or your activity schedule.'),
 ('Gym etiquette: bring water, return equipment after use, and tell staff if anything needs maintenance.');
commit;