# Chill App Backend

REST API for **Chill App**, a movie and series streaming catalogue. It handles user accounts with email verification, a movie and series catalogue with image uploads, genres, and a personal watchlist ("My List") for each user.

This project was built as a bootcamp assignment.

## Features

- Registration with hashed passwords (bcrypt) and email verification (Nodemailer)
- Login with username or email, returning a JWT
- Movie and series CRUD, with search, filtering and sorting
- Poster and backdrop uploads (Multer), served as static files
- Create, update and delete genres
- Personal watchlist for each logged-in user

## Tech Stack

| Purpose | Technology |
| --- | --- |
| Runtime | Node.js |
| Framework | Express 5 |
| Database | MySQL 8 |
| Database access | Sequelize 6 (models and raw SQL queries) with mysql2 |
| Authentication | jsonwebtoken, bcrypt |
| File upload | Multer |
| Email | Nodemailer (SMTP) |

## Project Structure

```text
.
├── public/uploads/       # Uploaded images (created automatically)
├── src/
│   ├── config/           # Database, SMTP and Multer setup
│   ├── controllers/      # Read the request, send the response
│   ├── db/db.sql         # Database schema
│   ├── middlewares/      # JWT authentication
│   ├── models/           # Sequelize models and associations
│   ├── routes/           # Endpoint definitions
│   ├── services/         # Business logic and database queries
│   ├── utils/            # Shared helpers
│   ├── app.js            # Express app
│   └── server.js         # Entry point: connects to the database, starts the server
├── .env.example
└── package.json
```

A request flows through `routes → middlewares → controllers → services → database`.

## Getting Started

### Prerequisites

- Node.js 20.19+ or 22.12+
- MySQL 8.0+
- An SMTP account for sending verification emails
- nodemon, installed globally: `npm install -g nodemon`

### Installation

1. Clone the repository and install the dependencies.

   ```bash
   git clone https://github.com/Eevyx19/chill-app-backend.git
   cd chill-app-backend
   npm install
   ```

2. Create the database and import the schema.

   ```bash
   mysql -u root -p -e "CREATE DATABASE chill_app"
   mysql -u root -p chill_app -e "source src/db/db.sql"
   ```

3. Create your environment file, then fill in the values described below.

   ```bash
   cp .env.example .env
   ```

4. Start the server.

   ```bash
   npm run dev
   ```

   To run it without nodemon, use `node src/server.js`.

The API is available at `http://localhost:3000/api`, or on the port you set in `PORT`.

### Environment Variables

| Variable | Description | Example |
| --- | --- | --- |
| `PORT` | Server port (default `3000`) | `3000` |
| `DB_NAME` | Database name | `chill_app` |
| `DB_HOST` | Database host | `localhost` |
| `DB_PORT` | Database port (default `3306`) | `3306` |
| `DB_USER` | Database user | `root` |
| `DB_PASSWORD` | Database password | `your_password` |
| `DB_DIALECT` | Sequelize dialect | `mysql` |
| `JWT_SECRET` | Secret used to sign tokens | `a_long_random_string` |
| `JWT_EXPIRES_IN` | Token lifetime (default `1d`) | `1d` |
| `SMTP_SERVER` | SMTP host | `smtp.example.com` |
| `SMTP_PORT` | SMTP port (not `465`, since implicit TLS is off) | `587` |
| `SMTP_USER` | SMTP username | `your_smtp_user` |
| `SMTP_EMAIL` | Sender address | `no-reply@example.com` |
| `SMTP_KEY` | SMTP password or key | `your_smtp_key` |
| `CLIENT_URL` | Base URL of the verification link | `http://localhost:3000/api` |

The verification link is built as `{CLIENT_URL}/auth/verify-email?token=...`, so `CLIENT_URL` must include `/api` when it points directly to this backend.

## API Reference

All paths are relative to `/api`. Endpoints marked 🔒 require this header:

```http
Authorization: Bearer <token>
```

| Method | Endpoint | Description |
| --- | --- | --- |
| `POST` | `/auth/register` | Create an account and send a verification email |
| `GET` | `/auth/verify-email?token=` | Verify an email address |
| `POST` | `/auth/login` | Log in and receive a JWT |
| `GET` | `/movies` | List movies and series |
| `GET` | `/movies/:id` | Get movie details |
| `POST` | `/movies` 🔒 | Create a movie |
| `PUT` | `/movies/:id` 🔒 | Update a movie |
| `DELETE` | `/movies/:id` 🔒 | Delete a movie and its images |
| `POST` | `/genres` 🔒 | Create a genre |
| `PUT` | `/genres/:id` 🔒 | Update a genre |
| `DELETE` | `/genres/:id` 🔒 | Delete a genre that no movie uses |
| `GET` | `/user/my-lists` 🔒 | Get the current user's list |
| `POST` | `/user/my-lists` 🔒 | Add a movie to the list |
| `DELETE` | `/user/my-lists` 🔒 | Remove a movie from the list |

### Response Format

```json
{
  "success": true,
  "message": "Movies berhasil ditampilkan",
  "data": []
}
```

Errors handled by the controllers return `"success": false` and a `message`. Response messages are in Indonesian. Adding or removing a My List item returns no `data`, and the email verification endpoint returns an HTML page on success.

### Authentication

**Register:** `POST /auth/register`

```json
{
  "username": "johndoe",
  "fullName": "John Doe",
  "email": "john@example.com",
  "password": "secret123"
}
```

**Login:** `POST /auth/login`

The `identifier` can be a username or an email. The email must be verified first.

```json
{
  "identifier": "johndoe",
  "password": "secret123"
}
```

The token is returned in `data.token`, next to the user's profile in `data.user`.

### Movies

**List:** `GET /movies` accepts these optional query parameters:

| Parameter | Description |
| --- | --- |
| `search` | Match part of the title |
| `mediaType` | `movie` or `series` |
| `ageRating` | `SU`, `13+`, `17+` or `21+` (write `+` as `%2B` in URLs) |
| `releaseYear` | For example `2024` |
| `sort` | `id` (default), `title` or `rating` |
| `order` | `ASC` or `DESC` (default) |

```http
GET /api/movies?search=love&mediaType=series&sort=rating&order=DESC
```

**Create and update:** `POST /movies` and `PUT /movies/:id` use `multipart/form-data`:

| Field | Required | Notes |
| --- | --- | --- |
| `title` | Yes | Up to 100 characters |
| `description` | Yes | |
| `rating` | Yes | One decimal place, for example `8.5` |
| `ageRating` | Yes | `SU`, `13+`, `17+` or `21+` |
| `mediaType` | Yes | `movie` or `series` |
| `releaseYear` | Yes | For example `2024` |
| `isPremium` | Yes | `0` or `1` |
| `duration` | Yes | Whole number |
| `cast` | No | JSON array, for example `["Actor A", "Actor B"]` |
| `filmMaker` | No | JSON array, for example `["Director A"]` |
| `genreIds` | No | JSON array of existing genre IDs, for example `[1, 2]` |
| `posterUrl` | No | Image file |
| `backdropUrl` | No | Image file |

```bash
curl -X POST http://localhost:3000/api/movies \
  -H "Authorization: Bearer <token>" \
  -F "title=Example Movie" \
  -F "description=A short synopsis" \
  -F "rating=8.5" \
  -F "ageRating=13+" \
  -F "mediaType=movie" \
  -F "releaseYear=2024" \
  -F "isPremium=0" \
  -F "duration=120" \
  -F 'cast=["Actor A", "Actor B"]' \
  -F 'filmMaker=["Director A"]' \
  -F 'genreIds=[1, 2]' \
  -F "posterUrl=@poster.jpg" \
  -F "backdropUrl=@backdrop.jpg"
```

`PUT` replaces the whole movie. Optional fields you leave out are cleared, including the images and genres.

The API returns image filenames only. Open an image at `http://localhost:3000/uploads/<filename>`, without the `/api` prefix.

### Genres

`POST /genres` and `PUT /genres/:id` take a JSON body:

```json
{ "name": "Action" }
```

### My List

`POST /user/my-lists` and `DELETE /user/my-lists` take a JSON body:

```json
{ "movieId": 1 }
```

## Database Schema

```mermaid
erDiagram
    users ||--o{ my_lists : has
    movies ||--o{ my_lists : "saved in"
    movies ||--o{ movie_details : has
    movies ||--o{ movie_genres : has
    genres ||--o{ movie_genres : categorizes

    users {
        int id PK
        varchar username UK
        varchar email
        varchar password
        varchar full_name
        varchar token
    }
    movies {
        int id PK
        varchar title
        text description
        decimal rating
        enum age_rating
        enum media_type
        smallint release_year
        varchar poster_url
        varchar backdrop_url
        tinyint is_premium
    }
    movie_details {
        int id PK
        int movie_id FK
        smallint duration
        json cast
        json film_maker
    }
    genres {
        int id PK
        varchar name
    }
    movie_genres {
        int id PK
        int movie_id FK
        int genre_id FK
    }
    my_lists {
        int id PK
        int user_id FK
        int movie_id FK
    }
```

`users.token` holds the email verification token and becomes `NULL` once the email is verified. The application creates one `movie_details` row for each movie.

## Known Limitations

- `PUT /genres/:id` currently fails because of a parameter name mismatch in its query.
- In `GET /movies/:id`, `id` is the ID of the `movie_details` row, not the movie ID.
- Errors caught by the controllers always return status `500`, including "not found" and "wrong password" errors.
- There are no user roles, so any logged-in user can manage movies and genres.
- Uploads are not checked for file type or size.
- The code imports `utils/AppError`, but the file is named `appError.js`. This works on Windows and fails on case-sensitive systems such as Linux.
- There are no automated tests yet.
