alter table box_settings add column default_capacity integer not null default 12;
alter table box_settings add column waitlist_enabled boolean not null default true;
