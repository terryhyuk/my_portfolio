# Portfolio architecture and ERD

This describes the implementation on `redesign/portfolio`. The diagram includes the pending additive `project_links` migration. It describes the branch schema, which must be verified separately against production before release.

## Application architecture

```mermaid
flowchart LR
    visitor["Visitor browser"] --> ui["React + Vite SPA · Vercel"]
    admin["Admin browser"] --> ui
    ui -->|"GET project, profile and architecture content"| publicApi["FastAPI public routes · Render"]
    ui -->|"POST /auth/login · numeric ID and password"| login["FastAPI login · bcrypt verification"]
    login -->|"JWT returned to UI · localStorage"| ui
    ui -->|"Bearer JWT · project CRUD and content editing"| guard["FastAPI auth dependency · verifies JWT"]
    guard --> writes["Project and profile write routes"]
    publicApi --> orm["SQLAlchemy"]
    login --> orm
    writes --> orm
    orm --> database[("Portfolio PostgreSQL")]
    ui -->|"Firebase SDK · upload project and diagram images"| storage[("Firebase Storage")]
    storage -->|"Download URL persisted through FastAPI"| ui
    ui -->|"Read images by URL"| storage
```

React Router handles home, project detail, architecture, guestbook, and login routes. Public project details resolve the numeric ID from the existing project collection. Guestbook and visit routes use the same Portfolio database. The backend also exposes a separate authenticated filesystem upload endpoint and public static file path. Current project and diagram editors use Firebase Storage. DoTogether is linked externally and keeps its own database and API.

## Entity relationships

```mermaid
erDiagram
    USER |o--o{ PORTFOLIO : owns
    USER |o--o{ GUESTBOOK : receives
    USER |o--o{ VISIT_LOG : receives

    USER {
        integer id PK
        varchar_255 pw "required bcrypt hash for admin login"
        text about_me
        varchar_255 about_this_web_img "ERD image URL"
        text about_this_web "section copy serialized as JSON text"
        varchar_255 architecture "architecture image URL"
        text skill
    }
    PORTFOLIO {
        integer number PK
        integer user_id FK
        varchar_255 title "required"
        text story
        varchar_255 image_url
        varchar_255 ios_link "legacy App Store link"
        varchar_255 android_link "legacy Google Play link"
        jsonb project_links "required array, default []"
        text skill
        timestamp created_at "default now()"
    }
    GUESTBOOK {
        integer guest_id PK
        integer user_id FK
        varchar_100 name "required"
        varchar_255 user_pw "required entry edit credential"
        text content "required"
        text reply
        timestamp created_at "default now()"
    }
    VISIT_LOG {
        integer id_number PK
        integer user_id FK
        varchar_50 ip_address "required"
        timestamp visit_date "required"
    }
```

Entity names represent the lowercase SQL table names. Each child foreign key can be null and uses `ON DELETE CASCADE`. The parent-side ORM relationships also use delete-orphan. PostgreSQL constrains `portfolio.project_links` to a JSON array. The write API validates supported types and HTTP(S) URLs. JSON link entries belong to the project row.

## Project creation and link management

1. Click **Terry Yoon** five times, then sign in on the existing admin login screen. React attaches the returned bearer token to protected API requests.
2. Open **All Projects → New project** or select **Edit** on an existing project. Enter the title, technologies, and story. An optional image file is uploaded to Firebase Storage before the API save. An edit with no replacement file retains the saved image URL.
3. Select **Add link**, choose **Live Demo**, **GitHub**, **App Store**, or **Google Play**, and enter an HTTP(S) URL. Add more rows as needed or select **Remove** on a row. The row order is the public display order.
4. Save. The editor sends `POST /portfolio/` or `PUT /portfolio/{number}`; FastAPI validates the bearer token and stores the project fields and link array. The UI refreshes the list. Existing IDs and detail URLs are retained on edits.
5. Cards and detail pages display available links. During compatibility, the first App Store and Google Play entries are mirrored into the legacy columns. Legacy clients can still submit those fields. The migration must be applied to the Portfolio database before the updated backend and editor are released.

## About This Website drafts

Review the existing published copy before pasting these texts into **Edit website**. The architecture and ERD file controls can be left empty to retain the existing uploaded images. For a future diagram refresh, choose the matching prepared upload files: [Architecture PNG](portfolio-architecture.png) and [ERD PNG](portfolio-erd.png).

| Editor field | Paste-ready text |
|---|---|
| Technologies | React, Vite, React Router, FastAPI, SQLAlchemy, PostgreSQL, Firebase Storage |
| Why I built this website | I built this portfolio to present web and mobile projects in one place and keep the content editable from the site. Each project has a detail page with its story, technology stack, image, and relevant links. |
| Why React? | React and React Router let me share project presentation across cards and detail pages while keeping the editor state local. The responsive interface supports desktop and mobile layouts and respects reduced-motion preferences. |
| Backend and database | FastAPI provides the portfolio API and validates project writes. SQLAlchemy maps projects, site content, guestbook entries, and visits to PostgreSQL. Project links use an ordered JSONB array so the same model can support a live demo, source repository, or mobile app stores. |
| Database and storage | PostgreSQL holds project and site content. The editor uploads project images and diagrams to Firebase Storage and saves their download URLs through FastAPI. |
| Admin access | I use an admin sign-in to create, edit, and remove projects, manage links and images, and update the portfolio copy and diagrams. The API verifies a bearer token on protected writes. |
