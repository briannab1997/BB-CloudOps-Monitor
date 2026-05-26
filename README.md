# CloudOps Monitor

CloudOps Monitor is a mock cloud operations dashboard built for my software engineering portfolio. I wanted this project to feel different from a typical CRUD app, so I focused on service health, incident response, deployments, and a small mock API layer that makes the dashboard feel closer to the kind of tooling a support, DevOps, or enterprise software team might use.

![CloudOps Monitor dashboard](assets/cloudops-monitor.png)

## Why I Built It

I have a mix of software engineering, QA, healthcare operations, and enterprise systems experience, so I wanted a project that connects those pieces. CloudOps Monitor shows that I can think through reliability workflows, organize operational data, and build an interface that helps someone quickly understand what needs attention.

This is a static demo, which means it can run on GitHub Pages without a live backend or paid cloud resources. The backend behavior is mocked in JavaScript, but the app still uses an API-style structure so the project can grow into a real Node, AWS, or Azure backend later.

## Screenshots

### Dashboard

![CloudOps Monitor dashboard](assets/cloudops-monitor.png)

### Incident Queue

![CloudOps Monitor incident queue](assets/cloudops-incidents.png)

## What It Does

- Shows service health across production-style services
- Tracks open incidents, uptime, latency, and deployments
- Lets users create, monitor, and resolve incidents
- Includes filters for searching incident status and service details
- Shows deployment history and active alert thresholds
- Includes a mock API response viewer for services, incidents, deployments, alerts, and summary data
- Saves demo changes in local storage and includes a reset option

## Tech Stack

- HTML
- CSS
- JavaScript
- Local storage
- Mock API service layer
- Node test runner
- GitHub Pages-ready static structure

## Run Locally

```bash
npm start
```

Then open:

```text
http://localhost:8000
```

## Run Tests

```bash
npm test
```

## What I Would Add Next

- A real Node/Express API
- AWS Lambda or Azure Functions endpoints
- DynamoDB, Cosmos DB, or PostgreSQL storage
- User roles for engineers, managers, and admins
- Authentication and audit logging
- More detailed service history charts

## Portfolio Note

This project is meant to show backend thinking in a front-end friendly way. It is intentionally built as a free static demo, but the structure leaves room to connect it to real cloud services later.
