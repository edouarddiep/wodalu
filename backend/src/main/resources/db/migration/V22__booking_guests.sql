alter table booking alter column user_id drop not null;
alter table booking add column guest_first_name varchar(100);
alter table booking add column guest_last_name varchar(100);
alter table booking add constraint chk_booking_member_xor_guest check (
    (user_id is not null and guest_first_name is null and guest_last_name is null)
    or (user_id is null and guest_first_name is not null and guest_last_name is not null)
);
