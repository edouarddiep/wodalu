-- Jackie fait partie des "Girls", pas des "Hero" (erreur de classification en V3)
update benchmark set category = 'GIRL' where name = 'Jackie';

insert into benchmark (name, category, description, score_type, time_cap_seconds) values
  ('Barbara', 'GIRL', '5 tours, 3 min de repos entre chaque : 20 Tractions, 30 Pompes, 40 Abdos, 50 Squats au poids du corps.', 'FOR_TIME', null),
  ('Chelsea', 'GIRL', 'Toutes les minutes pendant 30 min : 5 Tractions, 10 Pompes, 15 Squats au poids du corps. Score : nombre de tours complétés dans le temps imparti.', 'AMRAP', 1800),
  ('Eva', 'GIRL', '5 tours : 800 m de course, 30 Swings kettlebell (32/24 kg), 30 Tractions.', 'FOR_TIME', null),
  ('Isabel', 'GIRL', '30 Arrachés (61/43 kg) le plus vite possible.', 'FOR_TIME', null),
  ('Kelly', 'GIRL', '5 tours : 400 m de course, 30 Box Jumps (61/51 cm), 30 Wall Ball Shots (9/6 kg).', 'FOR_TIME', null),
  ('Linda', 'GIRL', '10-9-8-7-6-5-4-3-2-1 répétitions de Soulevé de terre (1,5x poids de corps), Développé couché (poids de corps), Épaulé (0,75x poids de corps).', 'FOR_TIME', null),
  ('Lynne', 'GIRL', '5 tours, sans limite de temps : un maximum de répétitions de Développé couché (poids de corps) et de Tractions.', 'REPS', null),
  ('Mary', 'GIRL', 'Le plus de tours possible en 20 min : 5 Pompes en équilibre, 10 Pistols (en alternance), 15 Tractions.', 'AMRAP', 1200),
  ('Nicole', 'GIRL', 'Le plus de tours possible en 20 min : 400 m de course, un maximum de Tractions à chaque tour.', 'AMRAP', 1200),
  ('Amanda', 'GIRL', '9-7-5 répétitions de Muscle-ups et d''Arrachés (61/43 kg).', 'FOR_TIME', null),
  ('Daniel', 'HERO', '50 Tractions, 400 m de course, 21 Thrusters (43 kg), 800 m de course, 21 Thrusters, 400 m de course, 50 Tractions.', 'FOR_TIME', null),
  ('Glen', 'HERO', '30 Épaulés-jetés (61 kg), 1000 m de course, 10 Montées de corde (4,5 m), 1000 m de course, 100 Burpees.', 'FOR_TIME', null),
  ('Hansen', 'HERO', '5 tours : 30 Swings kettlebell (24 kg), 30 Burpees, 30 GHD Sit-ups.', 'FOR_TIME', null),
  ('Tommy V', 'HERO', '21 Thrusters (61 kg), 12 Montées de corde (4,5 m), 15 Thrusters, 9 Montées de corde, 9 Thrusters, 6 Montées de corde.', 'FOR_TIME', null),
  ('Wittman', 'HERO', '7 tours : 15 Swings kettlebell (24 kg), 15 Épaulés power (61 kg), 15 Box Jumps (61 cm).', 'FOR_TIME', null);
