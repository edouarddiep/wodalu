create table program_import (
    id          bigint generated always as identity primary key,
    created_by  bigint not null references app_user (id),
    status      varchar(20) not null,
    draft_json  text not null,
    created_at  timestamptz not null default now(),
    updated_at  timestamptz not null default now()
);

create index idx_program_import_status on program_import (status);
