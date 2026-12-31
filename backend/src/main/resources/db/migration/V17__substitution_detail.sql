alter table score_substitution add column block_item_id bigint references block_item (id);
alter table score_substitution add column reps integer;
alter table score_substitution add column distance_meters numeric(8, 2);
create index idx_score_substitution_block_item on score_substitution (block_item_id);
