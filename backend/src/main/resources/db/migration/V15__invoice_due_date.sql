alter table invoice add column due_date date;
update invoice set due_date = (issued_at::date + interval '14 days')::date where due_date is null;
alter table invoice alter column due_date set not null;
