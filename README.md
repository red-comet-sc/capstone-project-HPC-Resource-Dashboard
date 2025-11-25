# HPC Resource Dashboard - PBSPulse

A comprehensive web-based dashboard for monitoring and analyzing High-Performance Computing (HPC) job resources. The system provides real-time and historical insights into job performance, including CPU, memory, storage, and I/O efficiency metrics.

## Features

-   **Home Page**
    Allows users to submit log files from HPC system for resource usage analysis, providing file validation and error handling, and displays a list of the 10 most recent jobs for easy access.

-   **Display Job Details**
    Offers a comprehensive, visual analysis of a single job, presenting core metrics like CPU and Memory with a colored level scheme, alongside actionable performance suggestions and usage breakdowns in a Pie Chart.

## Project Structure

```
.                                   # Project root: backend, frontend and docs
├── backend                         # Backend service (FastAPI + database)
│   ├── alembic/...                 # Database migration scripts (Alembic)
│   ├── alembic.ini                 # Alembic configuration file
│   ├── app                         # Backend application package
│   │   ├── __init__.py             # Marks app as a Python package
│   │   ├── adapters                # Parsers, payload builders and stats helpers
│   │   │   ├── job_stats.py        # Build job-level CPU/GPU/memory statistics
│   │   │   ├── parser.py           # Parse PBS snapshot text into structured data
│   │   │   ├── payloads.py         # Convert parsed data into job payload models
│   │   │   ├── payloads_ts.py      # Build time-series payloads from JSONL logs
│   │   │   └── timeseries_ingest.py# Bulk-ingest time-series data into the database
│   │   ├── crud.py                 # Database CRUD helpers and query functions
│   │   ├── db                      # Database base classes and session setup
│   │   │   ├── base.py             # SQLAlchemy Base and model registration
│   │   │   └── session.py          # Engine and session factory configuration
│   │   ├── deps.py                 # FastAPI dependencies (e.g. get_db)
│   │   ├── main.py                 # FastAPI app entrypoint and router includes
│   │   ├── models                  # SQLAlchemy ORM models
│   │   │   ├── __init__.py         # Export ORM models from the package
│   │   │   ├── job_metadata.py     # Job, allocation and usage tables
│   │   │   └── job_timeseries_data.py # Time-series resource and GPU snapshot tables
│   │   ├── routers                 # API route definitions
│   │   │   ├── __init__.py         # Marks routers as a package
│   │   │   ├── cpu.py              # CPU usage time-series endpoints
│   │   │   ├── delete_job.py       # Endpoint to delete a job
│   │   │   ├── gpu.py              # Aggregated GPU usage time-series endpoints
│   │   │   ├── heatmap.py          # Heatmap and waste trend endpoints
│   │   │   ├── job_metadata.py     # Job metadata and resource stats endpoint
│   │   │   ├── list_jobs.py        # Paginated job list with filters and waste level
│   │   │   ├── list_recent_jobs.py # Recent uploaded jobs list endpoint
│   │   │   ├── memory.py           # Memory usage summary endpoint
│   │   │   ├── optimization.py     # Optimization suggestions endpoint
│   │   │   ├── per_gpu.py          # Per-GPU time-series endpoints
│   │   │   ├── upload.py           # Upload snapshot and time-series log endpoints
│   │   │   └── waste.py            # Resource waste analysis calculations and API
│   │   └── schemas                 # Pydantic schemas for API inputs/outputs
│   │       ├── jobs.py             # Job metadata and allocation/usage schemas
│   │       └── jobs_ts.py          # Time-series snapshot input schemas
│   ├── data                        # Sample PBS and resource usage data
│   │   ├── pbs_final_snapshot.json # Example PBS final snapshot in JSON
│   │   ├── pbs_final_snapshot.txt  # Example PBS final snapshot in raw text
│   │   ├── pbs_gpu_snapshot.txt    # Example PBS snapshot with GPU information
│   │   ├── psutil_usage.json       # Example psutil CPU/memory usage data (JSON)
│   │   ├── psutil_usage.log        # Example psutil usage log (text)
│   │   ├── psutil_usage_gpu_short.json # Short GPU usage sample in JSON
│   │   └── psutil_usage_gpu_short.log  # Short GPU usage sample log (text)
│   ├── Dockerfile                  # Backend Docker image definition
│   ├── pyproject.toml              # Backend Python dependencies and build config
│   ├── pytest.ini                  # Pytest configuration for backend tests
│   ├── README.md                   # Backend-specific documentation
│   ├── scripts                     # Helper scripts for backend development
│   │   └── parser_print.py         # Tool to parse sample PBS text and print JSON
│   ├── tests                       # Backend test suite
│   │   ├── delete_jobs.py          # Tests for delete job endpoint
│   │   ├── get_jobs.py             # Tests for job listing endpoint
│   │   ├── get_metadata.py         # Tests for job metadata endpoint
│   │   ├── get_recent_jobs.py      # Tests for recent jobs endpoint
│   │   ├── test_cpu_gpu_downsample.py # Tests for downsampling helpers
│   │   ├── test_cpu_gpu_endpoints.py  # Tests for CPU/GPU time-series endpoints
│   │   ├── test_memory_usage.py       # Tests for memory usage endpoint
│   │   ├── test_optimization_suggestions.py # Tests for optimization suggestions API
│   │   ├── test_resource_waste_analysis.py  # Tests for waste analysis endpoint
│   │   ├── test_upload_snapshot.py          # Tests for snapshot upload API
│   │   └── test_upload_timeseries.py        # Tests for time-series upload API
│   └── uv.lock                     # Backend dependency lock file
├── compose.yaml                    # Docker Compose for backend, frontend and services
├── frontend                        # Frontend single-page app (React + Vite)
│   ├── eslint.config.js            # ESLint configuration for frontend code
│   ├── index.html                  # Vite HTML entry template
│   ├── nginx.conf                  # Nginx config for serving the frontend
│   ├── package-lock.json           # NPM lockfile for frontend dependencies
│   ├── package.json                # Frontend dependencies and scripts
│   ├── public                      # Static assets served as-is
│   │   └── vite.svg                # Default Vite logo asset
│   ├── README.md                   # Frontend-specific documentation
│   ├── src                         # Frontend source code
│   │   ├── api                     # API client layer and job listing APIs
│   │   │   ├── apiIntegration.js   # Legacy integration entry for API calls
│   │   │   ├── client.js           # High-level API client for /jobs and health
│   │   │   ├── jobListingsApi.js   # API wrapper for job listing pages
│   │   │   ├── mockApi.js          # Mock implementation using local sample data
│   │   │   └── realApi.js          # Real implementation calling the backend API
│   │   ├── App.css                 # Global styles for the App component
│   │   ├── App.jsx                 # Root React component with routing and layout
│   │   ├── assets                  # Frontend static assets
│   │   │   └── react.svg           # React logo used in the UI
│   │   ├── components              # Reusable and page-level UI components
│   │   │   ├── fileUpload/         # Multi-step file upload UI components
│   │   │   ├── heatmap/            # Heatmap and waste trend visualization components
│   │   │   ├── jobComparePage/     # Components for job comparison view
│   │   │   ├── jobDetailsPage/     # Components for job details view
│   │   │   ├── jobListingsTable/   # Job listings table, filters and pagination
│   │   │   ├── reusables/          # Generic reusable UI components
│   │   │   └── ...                 # Other smaller component groups
│   │   ├── config                  # Configuration utilities
│   │   │   └── apiConfig.js        # Central API base URL and endpoint settings
│   │   ├── context                 # React context providers
│   │   │   └── ThemeContext.jsx    # Theme context for light/dark/system modes
│   │   ├── hooks                   # Custom React hooks
│   │   │   ├── useChartHooks.js    # Hooks for chart behavior and options
│   │   │   ├── useExpandableRows.js# Hook for expandable table rows
│   │   │   ├── useFileUpload.js    # Hook that manages file upload flow
│   │   │   ├── ...                 # Other hooks (jobs, heatmap, layout, etc.)
│   │   ├── index.css               # Global stylesheet and base styles
│   │   ├── main.jsx                # Frontend entrypoint that mounts React
│   │   ├── mocks                   # Mock data used in development
│   │   │   └── mockData.js         # Sample job and metric data
│   │   ├── output.css              # Generated CSS output (build artifact)
│   │   ├── pages                   # Top-level routed pages
│   │   │   ├── __tests__/          # Page component tests (Vitest + RTL)
│   │   │   │   ├── ExportPage.test.jsx       # Tests for ExportPage
│   │   │   │   ├── HeatmapsPage.test.jsx     # Tests for HeatmapsPage
│   │   │   │   ├── UploadStep1.test.jsx      # Tests for UploadStep1 page
│   │   │   │   ├── UploadStep2.test.jsx      # Tests for UploadStep2 page
│   │   │   │   ├── JobComparsionPage.test.jsx# Tests for job comparison page
│   │   │   │   ├── JobDetailsPage.test.jsx   # Tests for job details page
│   │   │   │   ├── JobExplorerPage.test.jsx  # Tests for job explorer page
│   │   │   ├── ExportPage.jsx      # Page for exporting job data
│   │   │   ├── HeatmapsPage.jsx    # Page showing heatmaps and waste trends
│   │   │   ├── HomePage.jsx        # Landing page with upload entry and recent jobs
│   │   │   ├── JobComparsionPage.jsx # Job comparison analysis page
│   │   │   ├── JobDetailsPage.jsx  # Detailed view of a single job
│   │   │   ├── JobExplorerPage.jsx # Job list and filter/browsing page
│   │   │   ├── SettingsPage.jsx    # Settings page (e.g. theme)
│   │   │   ├── UploadStep1.jsx     # First step of upload flow (snapshot file)
│   │   │   └── UploadStep2.jsx     # Second step of upload flow (time-series logs)
│   │   ├── services                # Service layer wrapping API calls
│   │   │   ├── dropDownMetricsService.js # Fetch metrics for dropdowns/cards
│   │   │   ├── heatmapService.js   # Service to get heatmap and waste trend data
│   │   │   ├── ...                 # Other services (job metrics, listings, time-series)
│   │   ├── styles                  # Standalone CSS modules
│   │   │   ├── copyButton.css      # Styles for copy-to-clipboard button
│   │   │   ├── ...                 # Other component or page-specific styles
│   │   ├── test                    # Frontend test setup utilities
│   │   │   └── setup.js            # Global Vitest + React Testing Library setup
│   │   └── utils                   # Shared utility functions
│   │       ├── chartUtils.js       # Helpers for preparing data for charts
│   │       ├── classScheme.js      # Class name and theme mapping helpers
│   │       ├── ...                 # Other utilities (formatters, scroll helpers, etc.)
│   └── vite.config.js              # Vite dev server and build configuration
└── README.md                       # Top-level project documentation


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
