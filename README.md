# HPC Resource Dashboard - PBSPulse

A comprehensive web-based dashboard for monitoring and analyzing High-Performance Computing (HPC) job resources. The system provides real-time and historical insights into job performance, including CPU, memory, storage, and I/O efficiency metrics.

## Features

-   **Home Page**
    Allows users to submit log files from HPC system for resource usage analysis, providing file validation and error handling, and displays a list of the 10 most recent jobs for easy access.

-   **Display Job Details**
    Offers a comprehensive, visual analysis of a single job, presenting core metrics like CPU and Memory with a colored level scheme, alongside actionable performance suggestions and usage breakdowns in a Pie Chart.

## Project Structure

```
.                                   # Project root
├── backend                         # Backend service (FastAPI + DB)
│   ├── alembic/...                 # Alembic database migrations
│   ├── alembic.ini                 # Alembic configuration
│   ├── app                         # Backend application package
│   │   ├── __init__.py
│   │   ├── adapters                # Log parsers and payload builders
│   │   │   ├── job_stats.py        # Compute job-level resource statistics
│   │   │   ├── parser.py           # Parse PBS snapshot text
│   │   │   ├── payloads.py         # Build job creation payloads
│   │   │   ├── payloads_ts.py      # Build time-series payloads
│   │   │   └── timeseries_ingest.py# Bulk-ingest time-series into DB
│   │   ├── crud.py                 # Database CRUD/query helpers
│   │   ├── db                      # DB base and session setup
│   │   │   ├── base.py
│   │   │   └── session.py
│   │   ├── deps.py                 # FastAPI dependencies (e.g. get_db)
│   │   ├── main.py                 # FastAPI app entrypoint and router setup
│   │   ├── models                  # SQLAlchemy ORM models
│   │   │   ├── __init__.py
│   │   │   ├── job_metadata.py     # Job metadata and allocation/usage tables
│   │   │   └── job_timeseries_data.py # Job time-series snapshot tables
│   │   ├── routers                 # API route modules
│   │   │   ├── __init__.py
│   │   │   ├── cpu.py              # CPU time-series endpoints
│   │   │   ├── delete_job.py       # Delete job endpoint
│   │   │   ├── gpu.py              # Aggregated GPU time-series endpoints
│   │   │   ├── heatmap.py          # Heatmap and waste trend endpoints
│   │   │   ├── job_metadata.py     # Job metadata/details endpoint
│   │   │   ├── list_jobs.py        # Paginated job listing endpoint
│   │   │   ├── list_recent_jobs.py # Recent jobs endpoint
│   │   │   ├── memory.py           # Memory usage summary endpoint
│   │   │   ├── optimization.py     # Optimization suggestions endpoint
│   │   │   ├── per_gpu.py          # Per-GPU time-series endpoints
│   │   │   ├── upload.py           # Upload snapshot and time-series logs
│   │   │   └── waste.py            # Resource waste analysis endpoint
│   │   └── schemas                 # Pydantic schemas for API IO
│   │       ├── jobs.py
│   │       └── jobs_ts.py
│   ├── data                        # Sample PBS and usage data
│   │   ├── pbs_final_snapshot.json
│   │   ├── pbs_final_snapshot.txt
│   │   ├── pbs_gpu_snapshot.txt
│   │   ├── psutil_usage.json
│   │   ├── psutil_usage.log
│   │   ├── psutil_usage_gpu_short.json
│   │   └── psutil_usage_gpu_short.log
│   ├── Dockerfile                  # Backend Docker image definition
│   ├── pyproject.toml              # Backend Python project and deps
│   ├── pytest.ini                  # Pytest configuration
│   ├── README.md                   # Backend README
│   ├── scripts                     # Backend helper scripts
│   │   └── parser_print.py
│   ├── tests                       # Backend test suite (pytest)
│   │   ├── delete_jobs.py
│   │   ├── get_jobs.py
│   │   ├── get_metadata.py
│   │   ├── get_recent_jobs.py
│   │   ├── test_cpu_gpu_downsample.py
│   │   ├── test_cpu_gpu_endpoints.py
│   │   ├── test_memory_usage.py
│   │   ├── test_optimization_suggestions.py
│   │   ├── test_resource_waste_analysis.py
│   │   ├── test_upload_snapshot.py
│   │   └── test_upload_timeseries.py
│   └── uv.lock                     # Backend dependency lockfile
├── compose.yaml                    # Docker Compose for services
├── frontend                        # Frontend SPA (React + Vite)
│   ├── eslint.config.js            # ESLint config
│   ├── index.html                  # Vite HTML entry
│   ├── nginx.conf                  # Nginx config for frontend
│   ├── package-lock.json           # NPM lockfile
│   ├── package.json                # Frontend deps and scripts
│   ├── public                      # Static assets
│   │   └── vite.svg
│   ├── README.md                   # Frontend README
│   ├── src                         # Frontend source code
│   │   ├── api                     # API client layer
│   │   │   ├── apiIntegration.js
│   │   │   ├── client.js
│   │   │   ├── jobListingsApi.js
│   │   │   ├── mockApi.js
│   │   │   └── realApi.js
│   │   ├── App.css
│   │   ├── App.jsx                 # Root React component and routing
│   │   ├── assets
│   │   │   └── react.svg
│   │   ├── components              # Reusable and page-level components
│   │   │   ├── fileUpload/
│   │   │   ├── heatmap/
│   │   │   ├── jobComparePage/
│   │   │   ├── jobDetailsPage/
│   │   │   ├── jobListingsTable/
│   │   │   ├── reusables/
│   │   │   └── ...
│   │   ├── config                  # Frontend configuration
│   │   │   └── apiConfig.js
│   │   ├── context                 # React context providers
│   │   │   └── ThemeContext.jsx
│   │   ├── hooks                   # Custom React hooks
│   │   │   ├── useChartHooks.js
│   │   │   ├── useExpandableRows.js
│   │   │   ├── useFileUpload.js
│   │   │   ├── ...
│   │   ├── index.css               # Global styles
│   │   ├── main.jsx                # React entrypoint
│   │   ├── mocks                   # Mock data for development
│   │   │   └── mockData.js
│   │   ├── output.css
│   │   ├── pages                   # Routed pages
│   │   │   ├── __tests__/          # Frontend page tests
│   │   │   │   ├── ExportPage.test.jsx
│   │   │   │   ├── HeatmapsPage.test.jsx
│   │   │   │   ├── UploadStep1.test.jsx
│   │   │   │   ├── UploadStep2.test.jsx
│   │   │   │   ├── JobComparsionPage.test.jsx
│   │   │   │   ├── JobDetailsPage.test.jsx
│   │   │   │   ├── JobExplorerPage.test.jsx
│   │   │   ├── ExportPage.jsx
│   │   │   ├── HeatmapsPage.jsx
│   │   │   ├── HomePage.jsx
│   │   │   ├── JobComparsionPage.jsx
│   │   │   ├── JobDetailsPage.jsx
│   │   │   ├── JobExplorerPage.jsx
│   │   │   ├── SettingsPage.jsx
│   │   │   ├── UploadStep1.jsx
│   │   │   └── UploadStep2.jsx
│   │   ├── services                # API-backed service helpers
│   │   │   ├── dropDownMetricsService.js
│   │   │   ├── heatmapService.js
│   │   │   ├── ...
│   │   ├── styles                  # Component/page-specific styles
│   │   │   ├── copyButton.css
│   │   │   ├── ...
│   │   ├── test                    # Frontend test setup
│   │   │   └── setup.js
│   │   └── utils                   # Shared utility functions
│   │       ├── chartUtils.js
│   │       ├── classScheme.js
│   │       ├── ...
│   └── vite.config.js              # Vite config
└── README.md                       # Top-level project README


```

## Tech Stack

### Backend

-   **FastAPI** - Modern Python web framework
-   **PostgreSQL/TimescaleDB** - Time-series database
-   **SQLAlchemy** - ORM for database operations
-   **Pydantic** - Data validation
-   **Python 3.14+**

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
-   **Node.js 20+** (for local development)
-   **Python 3.14+** (for local development)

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

For frontend setup, development guides, and testing instructions, see:

👉 [Frontend README](frontend/README.md)

### Backend Tests

For backend testing strategy and instructions, see:

👉 [Backend README](backend/README.md)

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
