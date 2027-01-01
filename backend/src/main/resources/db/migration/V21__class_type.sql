alter table class_slot add column class_type varchar(30) not null default 'CROSSFIT_WOD';
alter table class_slot alter column class_type drop default;

alter table class_template add column class_type varchar(30) not null default 'CROSSFIT_WOD';
alter table class_template alter column class_type drop default;
