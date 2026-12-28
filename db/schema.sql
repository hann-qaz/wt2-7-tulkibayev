CREATE TABLE shows (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL CHECK (length(trim(title)) BETWEEN 1 AND 200),
  type text NOT NULL CHECK (type IN ('movie', 'series')),
  year integer NOT NULL CHECK (year >= 1888),
  status text NOT NULL CHECK (status IN ('plan','watching','done','dropped')),
  rating double precision CHECK (rating BETWEEN 1 AND 10),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX unique_show ON shows (lower(regexp_replace(trim(title), '[[:space:]]+', ' ', 'g')), type, year);
CREATE INDEX shows_title ON shows (title);

CREATE TABLE genres (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL UNIQUE CHECK (length(trim(name)) BETWEEN 1 AND 80),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE show_genres (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  show_id uuid NOT NULL REFERENCES shows ON DELETE CASCADE,
  genre_id uuid NOT NULL REFERENCES genres ON DELETE RESTRICT,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (show_id, genre_id)
);
CREATE INDEX links_genre ON show_genres (genre_id);

CREATE TABLE reviews (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  show_id uuid NOT NULL REFERENCES shows ON DELETE RESTRICT,
  author text NOT NULL CHECK (length(trim(author)) BETWEEN 1 AND 80),
  score integer NOT NULL CHECK (score BETWEEN 1 AND 10),
  text text NOT NULL CHECK (length(trim(text)) BETWEEN 1 AND 2000),
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (show_id, author)
);

CREATE TABLE calculations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  input jsonb NOT NULL,
  result jsonb NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
