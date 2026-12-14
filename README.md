# ReelTime — Binge Time Calculator

**Variant 7 · Movie and TV Watchlist**

Web Technologies 2 (Back End), Assignment 1

Tulkibayev Amirkhan · Student ID 250637

ReelTime estimates how long it takes to finish a series. Enter the episode count, the length of one episode, your daily viewing time and the start date. The calculator returns the total watch time, the number of days, the finish date and a category.

## Run locally

The project uses Node.js 24 and npm. All modules come with Node.js.

```sh
git clone https://github.com/hann-qaz/wt2-7-tulkibayev.git
cd wt2-7-tulkibayev
npm install
npm test
npm start
```

Open [localhost:3000](http://localhost:3000). For development, `npm run dev` restarts the server when a source file changes.

`PORT` is the only environment variable. It defaults to `3000`. To run on another port in macOS or Linux, use `PORT=4000 npm start`. The sample value is in `.env.example`. No configuration file is required.

## Calculation

| Field | Accepted values |
| --- | --- |
| `episodes` | 1 to 10000 whole episodes |
| `episodeLength` | 1 to 600 whole minutes |
| `hoursPerDay` | 0.25 to 24 hours in steps of 0.25 |
| `startDate` | Calendar date in YYYY-MM-DD format |

Ten episodes of 45 minutes take 450 minutes, or 7 hours and 30 minutes. With two hours a day, the first three days cover 360 minutes. The last 90 minutes fall on day four. Starting on December 14, 2026 gives a finish date of December 17.

| Category | Days needed |
| --- | --- |
| weekend | 1–2 |
| week | 3–7 |
| long run | 8 or more |

The categories depend on the duration, regardless of the day of the week.

## Endpoints

| Method | Path | Response |
| --- | --- | --- |
| GET | `/` | Calculator form |
| GET | `/style.css` | Stylesheet |
| POST | `/calculate` | HTML result from a URL-encoded form |
| GET | `/api/calculate` | JSON result using the four query parameters |
| GET | `/api/history` | Newest records first, with optional `limit` from 1 to 100, default 20 |
| DELETE | `/api/history` | Clears all records and returns 204 with an empty body |
| GET | `/history` | Last 10 calculations as HTML |
| GET | `/api/history.csv` | All records as a CSV download |
| GET | `/about` | Project and student details |

Both calculation routes save successful results. The server creates `data/history.json` on first use. Each record contains a UUID, the input, the result and a UTC timestamp. [The example record](data/seed.json) is separate so a fresh installation starts with an empty history.

## Examples

```sh
curl 'http://localhost:3000/api/calculate?episodes=10&episodeLength=45&hoursPerDay=2&startDate=2026-12-14'
```

```json
{
  "input": {
    "episodes": 10,
    "episodeLength": 45,
    "hoursPerDay": 2,
    "startDate": "2026-12-14"
  },
  "result": {
    "totalWatchTime": "7:30",
    "daysNeeded": 4,
    "finishDate": "2026-12-17",
    "category": "week"
  },
  "calculatedAt": "2026-12-14T16:01:18.206Z"
}
```

```sh
curl 'http://localhost:3000/api/history?limit=5'
curl -i -d 'episodes=0&episodeLength=45&hoursPerDay=25&startDate=2026-12-14' http://localhost:3000/calculate
```

The second request returns an HTML page with status 400 and both field errors. The API returns validation errors as JSON.

```json
{
  "error": "ValidationError",
  "details": {
    "episodes": "Episodes must be between 1 and 10000.",
    "hoursPerDay": "Hours per day must be between 0.25 and 24."
  }
}
```

Bodies larger than 10 KB return 413. Unknown paths return 404. An unsupported method on a known path returns 405 with an `Allow` header. If the history file is damaged, the server logs the error and returns 500 without overwriting the file.

## Decisions

The calculator uses minutes so a 15-minute viewing slot stays exact. Episodes can be split across days, and any remaining minutes count as one more day. The start date counts as day one, so the calculator adds one fewer day than the duration using UTC calendar dates. A route map keeps method checks in one place. A promise queue lets one request finish updating the history file before another reads it.

## Tests

`npm test` runs the built-in Node.js test runner. The tests cover the three categories, date changes, invalid fields, HTTP responses, parallel requests, restart persistence, CSV export and damaged history. HTTP tests use a temporary directory and a separate port.

## Screenshots

### Calculator

![Calculator form with ten episodes](screenshots/form.jpg)

### Result

![Four-day viewing plan](screenshots/result.jpg)

### Validation error

![HTTP 400 with two invalid fields](screenshots/error.jpg)

### Postman

![GET request and 200 OK JSON response in Postman](screenshots/postman.jpg)
