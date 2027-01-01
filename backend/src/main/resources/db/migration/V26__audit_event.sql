create table audit_event (
    id            bigint generated always as identity primary key,
    actor_id      bigint references app_user (id),
    actor_name    varchar(120) not null,
    action        varchar(60)  not null,
    resource_type varchar(40)  not null,
    resource_id   varchar(40),
    details       text,
    created_at    timestamptz  not null default now()
);

create index idx_audit_event_created_at on audit_event (created_at desc);
