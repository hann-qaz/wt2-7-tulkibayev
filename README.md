# ReelTime

Tulkibayev Amirkhan, 250637<br>
Web Technologies 2 (Back End), Assignment 3<br>
Variant 7. Movie and TV Watchlist

ReelTime tracks movies and series, stores reviews and calculates how many days a series takes to finish. The watchlist rating belongs to the viewer. The report uses scores from reviews.

## Setup

Use Node.js 24 or newer, npm and PostgreSQL 14 or newer. Start PostgreSQL first. The database role needs permission to create tables and schemas.

```sh
git clone https://github.com/hann-qaz/wt2-7-tulkibayev.git
cd wt2-7-tulkibayev
npm install
createdb reeltime
cp .env.example .env
```

Set DATABASE_URL in .env to the connection string for the empty reeltime database. The example uses a sample username and password. PORT defaults to 3000. TVMAZE_URL is https://api.tvmaze.com and needs no key.

```sh
npm run db:setup
npm test
npm start
```

Run setup once per empty database. It runs db/schema.sql and db/seed.sql in one transaction. The seed includes 12 shows, their genres, five reviews and five calculations. Tests create and remove separate schemas.

Open [the watchlist](http://localhost:3000/shows). Use Add Show to create an entry. Open a title to edit it or read reviews. The [calculator](http://localhost:3000/calculator) saves results in [history](http://localhost:3000/history).

## Database

I used pg because the joins, parameters and transaction steps are easy to see in SQL. Express and EJS share the same repositories with the JSON routes. The application uses one pool and closes it on SIGINT or SIGTERM.

```mermaid
erDiagram
    shows ||--|{ show_genres : has
    genres ||--o{ show_genres : classifies
    shows ||--o{ reviews : receives
    shows {
        uuid id PK
        text title
        text type
        integer year
        text status
        float8 rating
        timestamptz created_at
        timestamptz updated_at
    }
    genres {
        uuid id PK
        text name UK
        timestamptz created_at
    }
    show_genres {
        uuid id PK
        uuid show_id FK
        uuid genre_id FK
        timestamptz created_at
    }
    reviews {
        uuid id PK
        uuid show_id FK
        text author
        integer score
        text text
        timestamptz created_at
    }
    calculations {
        uuid id PK
        jsonb input
        jsonb result
        timestamptz created_at
    }
```

Shows and genres have a many to many relationship through show_genres. Each pair is unique. One show can have many reviews. Each author can review a show once. Calculations are independent because the calculator also works without a saved show.

| Foreign key | ON DELETE | Reason |
| --- | --- | --- |
| show_genres.show_id | CASCADE | A link has no purpose after its show is deleted. |
| show_genres.genre_id | RESTRICT | A genre in use must stay on its shows. |
| reviews.show_id | RESTRICT | Deleting a show must preserve its reviews. |

The unique show index compares title, type and year and ignores case and extra spaces in titles. The two composite unique indexes start with show_id. A separate index covers genre_id. The title index supports title ordering. A substring search can still scan rows.

## JSON API

| Method | Path | Success | Errors |
| --- | --- | --- | --- |
| GET | /api/shows | 200 data and meta | 400 |
| GET | /api/shows/:id | 200 show with genres and reviews | 400, 404 |
| POST | /api/shows | 201 show and Location header | 400, 409 |
| PUT | /api/shows/:id | 200 updated show | 400, 404, 409 |
| DELETE | /api/shows/:id | 204 empty body | 400, 404, 409 |
| GET | /api/shows/:id/reviews | 200 review array | 400, 404 |
| POST | /api/shows/:id/reviews | 201 review | 400, 404, 409 |
| GET | /api/reports/ratings | 200 average scores | 400 |
| GET | /api/external/tvmaze?q=Dark | 200 series details | 400, 404, 502, 504 |

[Example search](http://localhost:3000/api/shows?q=Drama&type=series&sort=year&order=desc&page=1&limit=5) searches titles and genres. Filters are type and status. Sort accepts title, year or rating. Order accepts asc or desc. Defaults are title, asc, page 1 and limit 6. The maximum limit is 50. The response contains data and meta with page, limit and total.

POST and PUT accept the same fields. Type is movie or series. Status is plan, watching, done or dropped. At least one genre is required. Rating is optional and ranges from 1 to 10.

```json
{
  "title": "Moon",
  "type": "movie",
  "year": 2009,
  "genres": ["Drama", "Sci-Fi"],
  "status": "done",
  "rating": 8
}
```

A review needs an author, an integer score from 1 to 10 and text.

```json
{ "author": "Dana", "score": 9, "text": "The ending surprised me." }
```

The controller returns JSON for API routes and renders pages or redirects for forms. Both use validate(schema). The details query in models/shows.repository.js joins genre links, genres and reviews in one query. DISTINCT removes repeated values from the join. LEFT JOIN keeps shows without reviews. An invalid UUID returns 400. A valid UUID with no match returns 404.

The calculator also supports GET /api/calculate with episodes, episodeLength, hoursPerDay and startDate. GET /api/history lists calculations, GET /api/history.csv exports them and DELETE /api/history clears them.

## Transaction

Creating or editing a show uses one connection. BEGIN starts the transaction. The repository saves the show, replaces its links and adds any new genres. COMMIT saves all changes. An error runs ROLLBACK.

For a rollback example, send the Moon request with a genre of 81 characters. The database allows 80. The show insert succeeds first, then the genre constraint fails. The API returns 400 and a search for Moon finds no new row. The automated test also checks that a failed edit keeps the original title and links.

## Ratings report

[Ratings](http://localhost:3000/api/reports/ratings) lists shows with reviews, highest average first. Optional from and to dates use YYYY-MM-DD. Both dates are inclusive. The parameters are null when omitted.

```sql
SELECT s.id, s.title, count(r.id)::int AS reviews,
       round(avg(r.score), 2)::float AS average
FROM shows s JOIN reviews r ON r.show_id = s.id
WHERE ($1::date IS NULL OR r.created_at >= $1::date)
  AND ($2::date IS NULL OR r.created_at < $2::date + 1)
GROUP BY s.id, s.title
ORDER BY average DESC, s.title;
```

## TVMaze

[Dark with external data](http://localhost:3000/api/shows/0ed571dd-9e6a-4902-9bce-93c301899175?include=external) adds an external object without changing the saved show. The server requests embedded episodes from TVMaze. It returns title, poster URL, premiereYear, genres and episodeCount. The server extracts the year and counts the episodes.

Successful responses stay in memory for ten minutes. Open the same link twice after starting the server. Only the first request logs “Request to TVMaze”. An empty query returns 400, a missing series returns 404, an upstream failure or invalid JSON returns 502 and a five second timeout returns 504.

## Postman

Import [the collection](postman/7.postman_collection.json) and [the environment](postman/7.postman_environment.json). Select ReelTime local. Keep the main server running and start a second instance in another terminal for the 502 test.

```sh
PORT=3101 TVMAZE_URL=http://127.0.0.1:1 npm start
```

Run the collection in order on the seeded database with internet access. baseUrl uses port 3000. failureUrl uses port 3101. The collection saves showId after creating Moon, reads it, updates it and deletes it. Each run adds one review to Dark. The 19 requests include 38 status and response checks.

## Screenshots

### Watchlist

![Watchlist with filters](screenshots/a3/watchlist.png)

### Reviews

![Interstellar and its two reviews](screenshots/a3/reviews.png)

### TVMaze details

![Dark with its episode count and review](screenshots/a3/dark.png)
