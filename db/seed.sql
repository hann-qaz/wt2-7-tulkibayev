INSERT INTO shows (id, title, type, year, status, rating) VALUES
  ('dac22846-5315-43ba-9838-53567497aa0f', 'Interstellar', 'movie', 2014, 'done', 10),
  ('364c4139-bc6b-42a6-8dff-c86674336be3', 'Breaking Bad', 'series', 2008, 'watching', 9),
  ('132aaf3f-f157-46c2-9e1c-c49ad38b5aaf', 'Dune: Part Two', 'movie', 2024, 'plan', NULL),
  ('30df6714-fd0f-4acb-ab36-c50aa8d90932', 'The Bear', 'series', 2022, 'watching', 8),
  ('2911cd31-1ea9-4ade-aa24-d3dd004b3c08', 'Spirited Away', 'movie', 2001, 'done', 9),
  ('0ed571dd-9e6a-4902-9bce-93c301899175', 'Dark', 'series', 2017, 'done', 9),
  ('10510535-7d4a-4f67-ab76-13ddf0f5e4e9', 'Arrival', 'movie', 2016, 'plan', NULL),
  ('1ac40814-c60e-4357-bcf2-1ab7b808cd97', 'Arcane', 'series', 2021, 'done', 9),
  ('34c60369-9c00-40d6-82d4-1aff35116edc', 'Tenet', 'movie', 2020, 'dropped', 6),
  ('71a4a1b1-1e24-4a85-a16e-2aba94b324cd', 'Severance', 'series', 2022, 'watching', 9),
  ('b7814693-da00-4993-b952-fe71a130447a', 'The Grand Budapest Hotel', 'movie', 2014, 'done', 8),
  ('eda7aef7-79cf-4deb-8dc6-1745dfb7cae7', 'Stranger Things', 'series', 2016, 'dropped', 7);

INSERT INTO genres (name) VALUES
  ('Action'),
  ('Adventure'),
  ('Animation'),
  ('Comedy'),
  ('Crime'),
  ('Drama'),
  ('Fantasy'),
  ('Horror'),
  ('Mystery'),
  ('Sci-Fi'),
  ('Thriller');

INSERT INTO show_genres (show_id, genre_id)
SELECT links.show_id::uuid, genres.id FROM (VALUES
  ('dac22846-5315-43ba-9838-53567497aa0f', 'Sci-Fi'),
  ('dac22846-5315-43ba-9838-53567497aa0f', 'Drama'),
  ('364c4139-bc6b-42a6-8dff-c86674336be3', 'Crime'),
  ('364c4139-bc6b-42a6-8dff-c86674336be3', 'Drama'),
  ('132aaf3f-f157-46c2-9e1c-c49ad38b5aaf', 'Sci-Fi'),
  ('132aaf3f-f157-46c2-9e1c-c49ad38b5aaf', 'Adventure'),
  ('30df6714-fd0f-4acb-ab36-c50aa8d90932', 'Comedy'),
  ('30df6714-fd0f-4acb-ab36-c50aa8d90932', 'Drama'),
  ('2911cd31-1ea9-4ade-aa24-d3dd004b3c08', 'Animation'),
  ('2911cd31-1ea9-4ade-aa24-d3dd004b3c08', 'Fantasy'),
  ('0ed571dd-9e6a-4902-9bce-93c301899175', 'Sci-Fi'),
  ('0ed571dd-9e6a-4902-9bce-93c301899175', 'Mystery'),
  ('0ed571dd-9e6a-4902-9bce-93c301899175', 'Drama'),
  ('10510535-7d4a-4f67-ab76-13ddf0f5e4e9', 'Sci-Fi'),
  ('10510535-7d4a-4f67-ab76-13ddf0f5e4e9', 'Drama'),
  ('1ac40814-c60e-4357-bcf2-1ab7b808cd97', 'Animation'),
  ('1ac40814-c60e-4357-bcf2-1ab7b808cd97', 'Action'),
  ('1ac40814-c60e-4357-bcf2-1ab7b808cd97', 'Drama'),
  ('34c60369-9c00-40d6-82d4-1aff35116edc', 'Sci-Fi'),
  ('34c60369-9c00-40d6-82d4-1aff35116edc', 'Thriller'),
  ('71a4a1b1-1e24-4a85-a16e-2aba94b324cd', 'Sci-Fi'),
  ('71a4a1b1-1e24-4a85-a16e-2aba94b324cd', 'Drama'),
  ('71a4a1b1-1e24-4a85-a16e-2aba94b324cd', 'Mystery'),
  ('b7814693-da00-4993-b952-fe71a130447a', 'Comedy'),
  ('b7814693-da00-4993-b952-fe71a130447a', 'Adventure'),
  ('eda7aef7-79cf-4deb-8dc6-1745dfb7cae7', 'Sci-Fi'),
  ('eda7aef7-79cf-4deb-8dc6-1745dfb7cae7', 'Horror'),
  ('eda7aef7-79cf-4deb-8dc6-1745dfb7cae7', 'Drama')
) AS links(show_id, name) JOIN genres USING (name);

INSERT INTO reviews (show_id, author, score, text) VALUES
  ('dac22846-5315-43ba-9838-53567497aa0f', 'Tulkibayev Amirkhan', 10, 'The docking scene is my favorite.'),
  ('dac22846-5315-43ba-9838-53567497aa0f', 'Dana', 9, 'Loved the music.'),
  ('364c4139-bc6b-42a6-8dff-c86674336be3', 'Arman', 10, 'A strong final season.'),
  ('132aaf3f-f157-46c2-9e1c-c49ad38b5aaf', 'Aida', 8, 'Great desert scenes.'),
  ('0ed571dd-9e6a-4902-9bce-93c301899175', 'Mira', 9, 'The timeline takes some patience.');

INSERT INTO calculations (input, result) VALUES
  ('{"episodes": 10, "episodeLength": 45, "hoursPerDay": 2, "startDate": "2026-12-14"}', '{"totalWatchTime": "7:30", "daysNeeded": 4, "finishDate": "2026-12-17", "category": "week"}'),
  ('{"episodes":4,"episodeLength":45,"hoursPerDay":2,"startDate":"2026-12-14"}', '{"totalWatchTime":"3:00","daysNeeded":2,"finishDate":"2026-12-15","category":"weekend"}'),
  ('{"episodes":8,"episodeLength":45,"hoursPerDay":2,"startDate":"2026-12-14"}', '{"totalWatchTime":"6:00","daysNeeded":3,"finishDate":"2026-12-16","category":"week"}'),
  ('{"episodes":12,"episodeLength":45,"hoursPerDay":2,"startDate":"2026-12-14"}', '{"totalWatchTime":"9:00","daysNeeded":5,"finishDate":"2026-12-18","category":"week"}'),
  ('{"episodes":24,"episodeLength":45,"hoursPerDay":2,"startDate":"2026-12-14"}', '{"totalWatchTime":"18:00","daysNeeded":9,"finishDate":"2026-12-22","category":"long run"}');
