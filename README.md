# HPC Resource Dashboard - PBSPulse

A comprehensive web-based dashboard for monitoring and analyzing High-Performance Computing (HPC) job resources. The system provides real-time and historical insights into job performance, including CPU, memory, storage, and I/O efficiency metrics.

## Features

-   **Home Page**
    Allows users to submit log files from HPC system for resource usage analysis, providing file validation and error handling, and displays a list of the 10 most recent jobs for easy access.

-   **Display Job Details**
    Offers a comprehensive, visual analysis of a single job, presenting core metrics like CPU and Memory with a colored level scheme, alongside actionable performance suggestions and usage breakdowns in a Pie Chart.

## Project Structure

```
main/
├── backend/                      # FastAPI backend service
│   ├── app/                      # Core application code
│   │   ├── __init__.py
│   │   ├── main.py               # FastAPI application entry point
│   │   ├── database.py           # Database connection and session management
│   │   ├── models.py             # SQLAlchemy database models
│   │   ├── schemas.py            # Pydantic validation schemas
│   │   ├── crud.py               # Database CRUD operations
│   │   └── routers/              # API route modules
│   │       ├── __init__.py
│   │       └── jobs.py           # Job-related endpoints
│   ├── data/                     # Data files and samples
│   │   └── pbs_final_snapshot.json
│   ├── scripts/                  # Utility scripts
│   │   ├── parser.py             # PBS/Slurm log parser
│   │   └── seed_database.py      # Database seeding script
│   ├── Dockerfile
│   ├── requirements.txt
│   └── .env.example
│
├── frontend/                     # React frontend application
│   ├── src/
│   │   ├── assets/               # Static assets (images, fonts, etc.)
│   │   │
│   │   ├── components/           # React components
│   │   │   ├── fileUpload/       # File upload components
│   │   │   ├── jobDetailsPage/   # Job details page components
│   │   │   └── reusables/        # Reusable UI components
│   │   │   ├── OtherComponents.jsx
│   │   │
│   │   ├── hooks/                # Custom React hooks
│   │   │
│   │   ├── pages/                # Page components (routes)
│   │   │   ├── ExportPage.jsx
│   │   │   ├── HeatmapsPage.jsx
│   │   │   ├── HomePage.jsx
│   │   │   ├── JobComparisonPage.jsx
│   │   │   ├── JobDetailsPage.jsx
│   │   │   ├── JobExplorerPage.jsx
│   │   │   └── SettingsPage.jsx
│   │   │
│   │   ├── styles/               # CSS/styling files
│   │   │
│   │   ├── test/                 # Test configuration
│   │   │   └── setup.js          # Vitest setup file
│   │   │
│   │   ├── utils/                # Utility functions
│   │   │
│   │   ├── App.jsx               # Root React component
│   │   ├── main.jsx              # Application entry point
│   │   └── index.css             # Global styles
│   │
│   ├── __tests__/                # Test files
│   │
│   ├── public/                   # Public static files
│   ├── .gitignore
│   ├── package.json
│   ├── vite.config.js
│   └── vitest.config.js
│
├── compose.yml            # Whole app docker file
├── .gitignore
└── README.md
```

## Tech Stack

### Backend

-   **FastAPI** - Modern Python web framework
-   **PostgreSQL/TimescaleDB** - Time-series database
-   **SQLAlchemy** - ORM for database operations
-   **Pydantic** - Data validation
-   **Python 3.10+**

### Frontend

-   **React 18** - UI framework
-   **Vite** - Build tool and dev server
-   **React Router** - Client-side routing
-   **Recharts** - Data visualization library
-   **Tailwind CSS** - Utility-first CSS framework
-   **Lucide React** - Icon library
-   **Canvas Confetti** - Celebration animations

### Testing

-   **Vitest** - Unit and integration testing
-   **React Testing Library** - Component testing

### DevOps

-   **Docker** - Containerization
-   **Docker Compose** - Multi-container orchestration
-   **Nginx** - Reverse proxy and static file serving

## Getting Started

### Prerequisites

-   **Docker** and **Docker Compose** installed
-   **Node.js 18+** (for local development)
-   **Python 3.10+** (for local development)

### Quick Start with Docker

```bash
# Clone the repository
git clone <repository-url>
cd capstone-project-25t3-9900-w16a-cake

# Start all services
docker-compose up -d

# Access the application
# Frontend: http://localhost:3000
# Backend API: http://localhost:8000
# API Documentation: http://localhost:8000/docs
```

### Local Development Setup

#### Backend Setup

```bash
# 1. Initialize Environment Variables
# Create the local .env file from the example (you must edit this after running)
cp backend/.env.example backend/.env

# 2. Build and Run the Backend Service
# This command:
# - Builds the Docker image based on backend/Dockerfile.
# - Runs the 'command' in docker-compose.yml (copies .env, seeds DB, starts server).
# - Runs in detached mode (-d).
docker compose up --build -d

# 3. Verify Setup and Monitor Logs (Optional but Recommended)
# Check the output to ensure the database seed script ran successfully
# and that the Uvicorn server is running.
docker compose logs -f backend

# 4. Stop the Services when done
docker compose down
```

#### Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev
```

## Testing

### Frontend Tests

TODO

### Backend Tests

TODO

## Key Features Explained

### Job Details Page

-   **Metric Cards** - Display CPU, Memory, WallTime, and Storage usage
-   **Pie Charts** - Visual representation of allocated vs. used resources
-   **Optimization Suggestions** - Recommendations for better resource utilization
-   **Copyable Information** - Click-to-copy job IDs, scripts, and metadata

### File Upload

-   **Drag & Drop** - Easy file upload interface
-   **Multiple Formats** - Support for PBS and Slurm log formats
-   **Progress Tracking** - Real-time upload progress
-   **Recent Uploads** - View recently uploaded files

## 🔧 Configuration

### Environment Variables

#### Backend (.env)

```bash
DATABASE_URL=postgresql://user:password@localhost:5432/hpc_dashboard
SECRET_KEY=your-secret-key
DEBUG=True
```

#### Frontend (.env)

```bash
VITE_API_BASE_URL=http://localhost:8000
VITE_APP_TITLE=PBSPulse
```

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Team

COMP9900 - W16A-CAKE

-   Team members and roles

## Acknowledgments

-   **21st Century Weather** - Project client
-   **UNSW CSE** - Course support
-   **NCI Gadi & Pawsey Setonix** - HPC system access

## Support

For issues and questions:

-   Create an issue in the repository
-   Contact the development team
-   Refer to the project documentation

---

**Built with ❤️ for optimizing HPC resource utilization**
