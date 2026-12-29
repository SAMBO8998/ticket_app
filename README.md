# Event Ticket Registration System

Database System Course - Project 09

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

## Business rules

- A ticket type cannot be sold beyond its capacity.
- Total ticket capacity of an event cannot exceed the venue capacity.
- One active registration per attendee per event.
- Only published events accept registrations.
- Organizers manage only their own events and related records.
- Paid payments can only be refunded, not deleted.

## Assumptions

- Only staff can log in.
- Attendees are shared records, visible to users with `attendee.view`.
- A paid payment covers the full ticket price.

## References

- Laravel: https://laravel.com/docs/12.x
- React: https://react.dev
- Vite: https://vite.dev
- Tailwind CSS: https://tailwindcss.com/docs
- AI assistance: Claude (Anthropic) was used for design and code.
