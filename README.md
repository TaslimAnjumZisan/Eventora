# Eventora API

A RESTful event management and ticket booking API built with Node.js, Express, TypeScript, and PostgreSQL.

## Features

- User authentication with JWT
- Role-based authorization (Attendee & Organizer)
- Event management (CRUD)
- Event search
- Ticket booking and cancellation
- Seat availability management
- Input validation and centralized error handling
- Automatic database table and index initialization

## Technologies

Node.js · Express.js · TypeScript · PostgreSQL · Neon · pg · JWT · bcrypt

## Project Structure

```text
Eventora/
├── api/
│   └── index.ts
├── src/
│   ├── config/
│   ├── db/
│   ├── middleware/
│   ├── modules/
│   │   ├── auth/
│   │   ├── event/
│   │   └── booking/
│   ├── types/
│   ├── utils/
│   ├── app.ts
│   └── server.ts
├── .env.example
├── .gitignore
├── package.json
├── tsconfig.json
├── vercel.json
└── README.md
```

## Installation

Clone the repository:

```bash
git clone https://github.com/TaslimAnjumZisan/Eventora.git
cd Eventora
npm install
```

Create a `.env` file in the root directory:

```env
PORT=3000
DATABASE_URL=your_neon_database_url
JWT_SECRET=your_jwt_secret
JWT_EXPIRES_IN=1d
```

Start the development server:

```bash
npm run dev
```

Database tables and indexes are initialized automatically when the server starts.

## API Documentation

**Local API Base URL:**

```text
http://localhost:3000/api/v1
```

**Production API Base URL:**

```text
https://eventora-zisan3.vercel.app/api/v1
```

### Authentication

| Method | Endpoint | Access |
|---|---|---|
| POST | `/auth/signup` | Public |
| POST | `/auth/login` | Public |

**Signup body:**

```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "Password123",
  "role": "attendee"
}
```

**Login body:**

```json
{
  "email": "john@example.com",
  "password": "Password123"
}
```

### Events

| Method | Endpoint | Access |
|---|---|---|
| POST | `/events` | Organizer |
| GET | `/events` | Public |
| GET | `/events/:id` | Public |
| PATCH | `/events/:id` | Event Owner |
| DELETE | `/events/:id` | Event Owner |

**Create event body:**

```json
{
  "title": "Tech Conference 2027",
  "description": "A web development conference",
  "category": "Technology",
  "date": "2027-06-15T10:00:00",
  "location": "Dhaka, Bangladesh",
  "total_seats": 100,
  "price": 500
}
```

**Search events:**

```text
GET /events?search=technology
```

### Bookings

| Method | Endpoint | Access |
|---|---|---|
| POST | `/bookings` | Authenticated User |
| GET | `/bookings` | Authenticated User |
| PATCH | `/bookings/:id/cancel` | Booking Owner |

**Create booking body:**

```json
{
  "event_id": 1,
  "tickets_booked": 2
}
```

### Authorization

Protected endpoints require a JWT in the Authorization header:

```text
Authorization: Bearer <JWT>
```

A raw JWT token is also supported.

- **Attendee:** Browse events and book tickets.
- **Organizer:** Create and manage own events, and book other organizers' events.
- Organizers cannot book their own events.

## Deployment

**Live API:**  
https://eventora-zisan3.vercel.app/

**Production API Base URL:**  
https://eventora-zisan3.vercel.app/api/v1

**GitHub Repository:**  
https://github.com/TaslimAnjumZisan/Eventora

## Interview Videos

### Question 1: JWT Authentication Flow

[Watch Video 1](https://drive.google.com/file/d/1hFBxYAjzGjO9lOI2TIXKX0GYb6jw6NcW/view?usp=sharing)

### Question 2: Role-Based Access Control (RBAC)

[Watch Video 2](https://drive.google.com/file/d/1iMDWlZBtG1YBuWV7dh3e8vr2WWZy7uHp/view?usp=sharing)

## Author

**Md. Taslim Anjum Zisan**

[GitHub](https://github.com/TaslimAnjumZisan)