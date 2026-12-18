# ReelTime

## Project description

ReelTime is a watchlist for movies and TV series. It also includes the binge time calculator from Assignment 1. The server renders pages with EJS and stores records in JSON files.

## Student information

| Field | Value |
| --- | --- |
| Student | Tulkibayev Amirkhan |
| Student ID | 250637 |
| Course | Web Technologies 2 (Back End) |
| Assignment | 2. Web Application Architecture with Express |
| Variant | 7. Movie and TV Watchlist |

## Technologies

Node.js 24, npm, Express 5, EJS, HTML, CSS and JavaScript. The project uses CommonJS modules. Supertest is a development dependency for HTTP tests.

## Installation and running

```sh
git clone https://github.com/hann-qaz/wt2-7-tulkibayev.git
cd wt2-7-tulkibayev
npm install
npm test
npm start
```

Open [ReelTime](http://localhost:3000) and select **Open watchlist**. The project includes 12 shows. For development, `npm run dev` restarts the server when a source file changes.

## Environment variables

| Variable | Default | Purpose |
| --- | --- | --- |
| `PORT` | `3000` | HTTP port |
| `DATA_DIR` | `data` in the project | Folder containing `shows.json` and the calculation history |

Both settings are optional. Example values are in `.env.example`. The app reads variables from the process environment. On macOS and Linux, `PORT=4000 npm start` runs the server on port 4000.

## Project structure

| Location | Responsibility |
| --- | --- |
| `app.js` | Configures and exports the Express app |
| `server.js` | Starts the HTTP server |
| `routes/` | Connects paths and methods to middleware and controllers |
| `controllers/` | Reads requests and sends pages, redirects or JSON |
| `services/` | Checks duplicates, filters and sorts shows, runs the calculator |
| `models/` | Reads and writes JSON files |
| `middlewares/` | Logs requests, checks forms, finds shows by ID and handles errors |
| `views/` | EJS pages with a shared header and footer |
| `public/` | Styles, illustration and browser form checks |
| `lib/` | Show schema and the original calculator and input checks |
| `data/` | Watchlist, sample calculation and local history |
| `tests/` | Calculator, validation, API and browser route tests |

## Features

Add a movie or series, open its details, edit its status or rating and delete it after confirmation. Each record has a UUID and creation and update timestamps. Changes are saved in `data/shows.json`.

The calculator accepts the number of episodes, episode length in minutes, hours per day and a start date. Ten episodes of 45 minutes take 7 hours and 30 minutes. At two hours per day the show takes four days, counting the start date. Successful calculations are saved in `data/history.json`. The server creates the history file on first use.

## Page routes

| Method | Path | Result |
| --- | --- | --- |
| GET | `/` | Home |
| GET | `/shows` | Watchlist with filters and pagination |
| GET | `/shows/new` | Empty form |
| POST | `/shows` | Create and redirect to details |
| GET | `/shows/:id` | Show details |
| GET | `/shows/:id/edit` | Filled form |
| POST | `/shows/:id` | Update and redirect to details |
| POST | `/shows/:id/delete` | Delete and redirect to the list |
| GET | `/calculator` | Calculator form or result for a query |
| POST | `/calculate` | Calculate from form fields |
| GET | `/history` | Last 10 calculations |
| GET | `/about` | Project and student details |

Successful watchlist changes return HTTP 303. The next page displays a confirmation message.

## API endpoints

| Method | Path | Result |
| --- | --- | --- |
| GET | `/api/shows` | JSON array of matching shows |
| GET | `/api/shows/:id` | One show as JSON |
| GET | `/api/calculate` | Input, result and calculation time |
| GET | `/api/history` | Newest calculations first, default 20, limit 1 to 100 |
| GET | `/api/history.csv` | All calculations as a CSV download |
| DELETE | `/api/history` | Clear calculator history and return 204 |

## Search, filters and sorting

Both watchlist routes accept the same query parameters.

| Parameter | Accepted values |
| --- | --- |
| `q` | Part of a title or genre, ignoring case |
| `type` | `movie` or `series` |
| `status` | `plan`, `watching`, `done` or `dropped` |
| `sort` | `title` (default), `year` or `rating` |
| `order` | `asc` (default) or `desc` |
| `page` | Positive integer, starting at 1 |
| `limit` | 1 to 100, default 6 when paginating |

The list shows six cards per page by default. Previous and Next keep the filters. The API returns all matches unless `page` or `limit` is supplied. Unrated shows appear last when sorting by rating.

```sh
curl 'http://localhost:3000/api/shows?q=Drama&type=series&sort=rating&order=desc'
curl 'http://localhost:3000/api/shows?status=done&page=1&limit=2'
curl 'http://localhost:3000/api/calculate?episodes=10&episodeLength=45&hoursPerDay=2&startDate=2026-12-14'
```

## Business rule

A title, type and release year must form a unique combination. The service ignores letter case and extra spaces in the title. Adding `DARK` as a 2017 series when `Dark` already exists returns 409 with a message on the form. Editing that same record is allowed.

## Validation

The title must contain 1 to 200 characters after trimming. The year must be a whole number from 1888 through next year. Type and status use the options above. Select at least one genre or enter custom genres separated by commas. Rating is optional and accepts numbers from 1 to 10.

Invalid input returns 400 with all field errors and the submitted values. Missing shows return 404. Unexpected server errors return a generic 500 response. EJS escapes user input before displaying it.

## Testing

`npm test` uses `node:test` and Supertest. The tests run against temporary data. They cover the original calculator, CRUD operations, validation, duplicate requests, sorting, pagination, HTML escaping, errors and persistence after a restart.

To reproduce a form error without browser validation, send this request.

```sh
curl -i -d 'title=Moon&type=movie&year=1850&status=plan&genres=Drama' http://localhost:3000/shows
```

## Decisions

Express setup is separate from the server so tests can import the app directly. The HTML pages and API use the same controllers and services to keep their results consistent. Each repository queues writes so simultaneous updates cannot overwrite each other. The duplicate check runs inside that queue. A 303 redirect after a successful watchlist change lets the browser refresh the result without repeating the form submission.

## Screenshots

### Home

![ReelTime home](screenshots/a2/home.jpg)

### Filtered watchlist

![Drama series sorted by rating](screenshots/a2/shows.jpg)

### Show details

![Dark and its genres, status and rating](screenshots/a2/details.jpg)

### Form errors

![Invalid year and rating with missing genres](screenshots/a2/error.jpg)

### Missing show

![HTTP 404 for an unknown show](screenshots/a2/missing.jpg)

### Escaping test

The test title `<script>alert(1)</script>` appeared as text. The browser displayed no alert.

![Escaped title on the details page](screenshots/a2/xss.jpg)

### Calculator

![Binge time calculator](screenshots/a2/calculator.jpg)

### Postman

![Postman response for Interstellar](screenshots/a2/postman.jpg)
