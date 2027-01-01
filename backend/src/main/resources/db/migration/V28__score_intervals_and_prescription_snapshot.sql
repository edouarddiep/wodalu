alter table score add column prescription_snapshot text;

create table score_interval (
    id           bigint generated always as identity primary key,
    score_id     bigint not null references score (id) on delete cascade,
    round_number int not null,
    value        int not null,
    unique (score_id, round_number)
);
