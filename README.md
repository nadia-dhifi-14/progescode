# Progescode: Accounting Firm Management App

![Java](https://img.shields.io/badge/Java-17-orange)
![Spring Boot](https://img.shields.io/badge/Spring%20Boot-3.3-6DB33F?logo=springboot&logoColor=white)
![Angular](https://img.shields.io/badge/Angular-18-DD0031?logo=angular&logoColor=white)
![MySQL](https://img.shields.io/badge/MySQL%20%2F%20PostgreSQL-supported-4479A1?logo=mysql&logoColor=white)
![JWT](https://img.shields.io/badge/Auth-JWT-black)

A full-stack web application that helps an accounting firm manage its **client companies** and track their
**tax and social filings** (VAT, corporate tax, income tax, social security, advance payments) and **deadlines**.

> **Context.** This project is a portfolio re-implementation of the application I designed during my
> final-year internship (PFE, Licence in Software Engineering) at **Prestacode**, Sfax (February – June 2024):
> *"Design and development of a management web application for an accounting firm"*.
> It is a clean re-implementation written for this portfolio and does not contain Prestacode's proprietary
> code or any real client data.

![Dashboard](docs/screenshots/dashboard.png)

## Features

- **Secure authentication** with JSON Web Tokens (stateless, BCrypt-hashed passwords)
- **Role-based authorization**: `ADMIN` (full access, can delete clients) and `ACCOUNTANT` (day-to-day work)
- **Client management**: company name, tax ID (matricule fiscal), tax regime, contact details; live search
- **Filing tracking**: type, period, due date, amount, status (`To prepare` → `Filed` → `Paid`)
- **Automatic overdue detection** and filters by status, client or overdue only
- **Dashboard**: number of clients, filings to prepare, deadlines within 7 days, overdue filings
- **Validation on both sides**: Angular reactive forms + Bean Validation, with server errors shown next to the field
- **Automated tests** (JUnit 5, MockMvc) and continuous integration with GitHub Actions

## Architecture

```mermaid
flowchart LR
    U[Browser] --> A[Angular 18 SPA<br/>standalone components<br/>reactive forms]
    A -- "REST / JSON + JWT" --> C
    subgraph B[Spring Boot 3 backend]
        C[Controllers<br/>REST API] --> S[Services<br/>business rules]
        S --> R[Repositories<br/>Spring Data JPA]
        F[JWT filter +<br/>Spring Security] -.-> C
    end
    R --> D[(MySQL / PostgreSQL<br/>H2 in dev)]
```

The backend follows a layered **MVC** architecture: controllers expose the REST API and validate input,
services hold the business rules (deadlines, overdue status, unique tax IDs), and repositories handle
persistence with JPA. DTOs (Java records) separate the API contract from the database entities.
A global exception handler returns consistent JSON errors (400, 401, 403, 404, 409).

## Tech stack

| Layer | Technologies |
|---|---|
| Frontend | Angular 18 (standalone components, signals, reactive forms, lazy-loaded routes, HTTP interceptor, route guards) |
| Backend | Java 17, Spring Boot 3.3, Spring Web, Spring Data JPA (Hibernate), Spring Security, Bean Validation, JJWT |
| Database | MySQL 8 or PostgreSQL (profiles), H2 in-memory for development and tests |
| Tests & CI | JUnit 5, MockMvc, AssertJ, GitHub Actions |

## Getting started

### Prerequisites

- Java 17+ and Maven 3.9+ (or open the `backend` folder in IntelliJ IDEA)
- Node.js 20+ and npm

### 1. Start the backend

```bash
cd backend
mvn spring-boot:run
```

The API runs on **http://localhost:8080** with an in-memory H2 database and demo data
(three fictitious companies and a few filings).

To use MySQL instead (for example with the provided Docker Compose file):

```bash
docker compose up -d                                   # from the project root
cd backend
mvn spring-boot:run -Dspring-boot.run.profiles=mysql   # or: postgres
```

### 2. Start the frontend

```bash
cd frontend
npm install
npm start
```

Open **http://localhost:4200** and log in with a demo account:

| Role | E-mail | Password |
|---|---|---|
| Administrator | `admin@progescode.tn` | `Admin123!` |
| Accountant | `comptable@progescode.tn` | `Comptable123!` |

## REST API

All endpoints except login require the header `Authorization: Bearer <token>`.

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/auth/login` | Log in, returns a JWT |
| `GET` | `/api/auth/me` | Current user |
| `GET` | `/api/dashboard` | Key indicators and upcoming deadlines |
| `GET` | `/api/clients?search=` | List / search clients |
| `GET` `POST` `PUT` | `/api/clients`, `/api/clients/{id}` | Read, create, update a client |
| `DELETE` | `/api/clients/{id}` | Delete a client and its filings (**ADMIN only**) |
| `GET` | `/api/declarations?status=&clientId=&overdue=` | List filings with filters |
| `GET` `POST` `PUT` `DELETE` | `/api/declarations`, `/api/declarations/{id}` | Manage filings |
| `PATCH` | `/api/declarations/{id}/status` | Change a filing's status |

## Tests

```bash
cd backend
mvn test
```

Integration tests start the full application on an H2 database and cover authentication (valid and
invalid tokens), authorization (an accountant cannot delete a client), validation errors, duplicate tax IDs,
overdue detection and the dashboard figures.

## Project structure

```
progescode/
├── backend/                       Spring Boot REST API
│   └── src/main/java/com/progescode/
│       ├── auth/                  Login endpoint and DTOs
│       ├── security/              JWT service and filter, user details
│       ├── config/                Security, CORS, demo data
│       ├── client/                Client entity, repository, service, controller
│       ├── declaration/           Tax filing entity, repository, service, controller
│       ├── dashboard/             Dashboard indicators
│       └── common/                Error handling
├── frontend/                      Angular application
│   └── src/app/
│       ├── core/                  Models, API services, auth service, interceptor, guards
│       ├── shared/                Reusable components (page header, status badge, field error)
│       ├── layout/                Application shell with sidebar
│       └── pages/                 Login, dashboard, clients, declarations
├── docs/screenshots/
└── docker-compose.yml             MySQL for local development
```

## Screenshots

| Clients | Filings |
|---|---|
| ![Clients](docs/screenshots/clients.png) | ![Filings](docs/screenshots/declarations.png) |

## Author

**Nadia Dhifi**, AI Engineer & Full-Stack Developer
[GitHub](https://github.com/nadia-dhifi-14) · [LinkedIn](https://www.linkedin.com/in/nadia-dhifi-708549295)
