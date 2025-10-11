# HPC Dashboard Project

This project is a dashboard for monitoring and analyzing High-Performance Computing (HPC) job resources. It features a FastAPI backend, a React/Vue frontend, and a PostgreSQL/TimescaleDB database, all orchestrated with Docker.

## Project Structure

```
main/
├── backend/                  # Contains all backend service code and configurations
│   ├── app/                  # Core FastAPI application source code
│   │   ├── __init__.py       # Makes the 'app' directory a Python package
│   │   ├── crud.py           # Contains Create, Read, Update, Delete (CRUD) database operations
│   │   ├── database.py       # Handles database connection, engine, and session setup
│   │   ├── main.py           # Main entry point for the FastAPI application
│   │   ├── models.py         # Defines database table structures using SQLAlchemy
│   │   ├── schemas.py        # Defines Pydantic schemas for API data validation
│   │   └── routers/          # Directory for API route modules
│   │       ├── __init__.py   # Makes the 'routers' directory a Python package
│   │       └── jobs.py       # Defines API endpoints related to 'jobs'
│   │
│   ├── data/                 # Stores raw or processed data files
│   │   └── pbs_final_snapshot.json # The JSON file used for seeding the database
│   │
│   ├── scripts/              # Contains helper or one-off operational scripts
│   │   ├── __init__.py       # Makes the 'scripts' directory a Python package
│   │   ├── parser.py         # Script to parse raw log files into JSON format
│   │   └── seed_database.py  # Script to populate the database with initial data
│   │
│   ├── .env.example          # Template for environment variables
│   ├── Dockerfile            # Instructions for building the backend Docker image
│   └── requirements.txt      # Python dependencies for the backend project
│
├── frontend/                 # Contains all frontend service code (React/Vue/etc.)\
frontend/
├── node_modules/              # npm dependencies
├── public/                    # Static assets served directly
│   └── (favicon, images, etc.)
│
├── src/
│   ├── api/                   # API integration layer
│   │   └── (API client, endpoints, etc.)
│   │
│   ├── assets/                # Static resources (images, fonts, icons)
│   │   └── (logo, images, etc.)
│   │
│   ├── components/            # Reusable React components
│   │   ├── FileUpload.jsx
│   │   ├── RecentUploads.jsx
│   │   └── (other shared components)
│   │
│   ├── pages/                 # Page-level components (route components)
│   │   ├── ExportPage.jsx
│   │   ├── HeatmapsPage.jsx
│   │   ├── HomePage.jsx
│   │   ├── JobComparsionPage.jsx
│   │   ├── JobDetailsPage.jsx
│   │   ├── JobExplorerPage.jsx
│   │   └── SettingsPage.jsx
│   │
│   ├── styles/                # CSS/styling files
│   │   ├── JobDetailsPage.css
│   │   ├── App.css
│   │   └── index.css
│   │
│   ├── App.jsx                # Main application component
│   ├── main.jsx               # Application entry point
│   └── (other config files)
│
├── .gitignore                # Specifies files and directories for Git to ignore
├── docker-compose.yml        # [Project Orchestrator] Defines and runs all services
└── README.md                 # This documentation file
```

## Getting Started
