# Event Ticket Registration System

Database System Course - Project 09

## Features

- Login and logout with role-based permissions
- Dashboard with event, registration, check-in and revenue summaries (based on permissions)
- CRUD for venues, events, ticket types, attendees, registrations, payments, staff, users and roles
- Search and summary cards on each list page
- Ticket capacity control and attendee check-in
- Responsive layout for desktop and phone

## Technology

- Backend: PHP 8.2+, Laravel 12 REST API, Laravel Sanctum
- Frontend: React, Vite, Tailwind CSS, Axios, React Router
- Database: PostgreSQL

## Requirements

PHP 8.2+ (with `pdo_pgsql`), Composer, Node.js 20.19+, PostgreSQL

## Setup

### 1. Database

Create an empty PostgreSQL database named `ticket_app`.

### 2. Backend

```bash
composer install
copy .env.example .env
php artisan key:generate
```

Set these values in `.env`:

```
DB_CONNECTION=pgsql
DB_HOST=127.0.0.1
DB_PORT=5432
DB_DATABASE=ticket_app
DB_USERNAME=postgres
DB_PASSWORD=your_password
```

```bash
php artisan migrate:fresh --seed
php artisan serve
```

> `migrate:fresh` deletes all existing data in the database.

### 3. Frontend (second terminal)

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:5173

## Demo accounts (password: `password`)

| Email                  | Role           |
| ---------------------- | -------------- |
| admin@example.com      | Admin          |
| organizer1@example.com | Organizer      |
| organizer2@example.com | Organizer      |
| checkin@example.com    | Check-in Staff |

These accounts are created by the seeder and are for testing only.

## Business rules

- A ticket type cannot be sold beyond its capacity.
- Total ticket capacity of an event cannot exceed the venue capacity.
- One active registration per attendee per event.
- Only published events accept registrations.
- Organizers manage only their own events and related records.
- A paid payment cannot be deleted; it can only be refunded.

## Assumptions

- Only staff can log in.
- Attendees are shared records, visible to users with `attendee.view`.
- A paid payment covers the full ticket price.

## Documentation

- [Data dictionary, assumptions and schema](docs/DATABASE.md)
- [Test report](docs/TEST_REPORT.md)

## References

- Laravel: https://laravel.com/docs/12.x
- React: https://react.dev
- Vite: https://vite.dev
- Tailwind CSS: https://tailwindcss.com/docs
- Font Awesome: https://fontawesome.com
- AI assistance: Claude (Anthropic) was used for design and code.
