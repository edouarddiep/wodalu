update block set type = 'STRENGTH_SKILL' where type in ('STRENGTH', 'SKILL');
update block set type = 'WOD_METCON' where type = 'METCON';
update block set type = 'FINISHER' where type = 'ACCESSORY';
