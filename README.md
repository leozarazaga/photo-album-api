# Photo Album API

![Express](https://img.shields.io/badge/Express-4.22.x-000000?logo=express&logoColor=white)
![Prisma](https://img.shields.io/badge/Prisma-5.10.2-2D3748?logo=prisma&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4.x-4169E1?logo=postgresql&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5.9.3-3178C6?logo=typescript)
![Code Style](https://img.shields.io/badge/Code%20Style-ESLint%209.39%20%2B%20Type%20Coverage-blue)

A RESTful backend API built with Express, TypeScript, and Prisma. The project strictly follows the **Model-View-Controller (MVC)** architectural pattern (with JSON payloads acting as the View layer) to maintain a decoupled, highly testable, and clean separation of concerns.

## Features

- **User Authentication:** Secure registration, login, and token refreshing via JWT.
- **Profile Management:** View and update authenticated user details.
- **Album Management:** Create, view, update, and delete photo albums.
- **Photo Management:** Create, view, update, and delete individual photos.
- **Relations:** Seamlessly link or unlink multiple photos to/from specific albums.

## Architecture Overview

- **Models:** Handled via Prisma ORM (`prisma/schema.prisma`) to define PostgreSQL table structures, relational schemas, and data types.
- **Controllers:** Process incoming client HTTP requests, handle user input parsing, and send down declarative JSON data structures.
- **Services:** Abstract business logic away from controllers to query database clients natively via Prisma operations.
- **Routes:** Isolate router configuration layouts to bind your controllers smoothly to targeted endpoint patterns.
- **Validations & Middlewares:** Secure your routes against improper payloads using Express Validator constraints and enforce authentication layers seamlessly via custom JWT verification.

## Data Flow

The application processes incoming requests via a unidirectional flow through specialized layers before returning a JSON payload (which acts as the project's **View** layer).

```text
Client ──> Router ──> Middleware ──> Controller ──> Service ──> Prisma/DB
                                                                     │
Client <── JSON Payload (View) <─── Controller <── Service <─────────┘
```

## Tech Stack

- **Backend:** Node.js, Express, TypeScript
- **Database & ORM:** PostgreSQL, Prisma
- **Security:** JWT (JSON Web Tokens), bcrypt

## Getting Started

### 1. Installation

To set up this project locally, run the following commands:

```bash
git clone git@github.com:leozarazaga/photo-album-api.git
cd photo-album-api
npm install
```

### 2. Environment Configuration

1. Create a file named `.env` in the root directory of the project.
2. Open the `.env.example` file, copy all of its contents, and paste them into your new `.env` file.
3. Update the `DATABASE_URL` with your own database connection string.
4. Replace the JWT secrets with your own secure, random strings.

### 3. Database Setup & Seeding

Run the Prisma migration tool to generate your database tables and populate them with the initial seed data:

```bash
npx prisma migrate dev
```

### 4. Running the Project

Start the development server with:

```bash
npm run dev
```

## Quality Checks

Run linting, type checking, and type coverage with:

```bash
npm run check
```

This runs:

- ESLint
- TypeScript strict checks
- Type coverage (requires 100%)

## Documentation

- [REST API Reference](./docs/api.md)
