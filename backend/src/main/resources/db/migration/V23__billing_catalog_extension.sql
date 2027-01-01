alter table invoice add column user_id bigint references app_user (id);
update invoice set user_id = (select s.user_id from subscription s where s.id = invoice.subscription_id);
alter table invoice alter column user_id set not null;
alter table invoice alter column subscription_id drop not null;
create index idx_invoice_user on invoice (user_id);

alter table subscription add column granted_by bigint references app_user (id);
alter table subscription add column grant_reason text;
