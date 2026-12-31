create index idx_score_user on score (user_id);
create index idx_score_set_score on score_set (score_id);
create index idx_lift_record_score_set on lift_record (score_set_id);
