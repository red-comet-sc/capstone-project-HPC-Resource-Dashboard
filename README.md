# HPC Resource Dashboard - PBSPulse

A comprehensive web-based dashboard for monitoring and analyzing High-Performance Computing (HPC) job resources. The system provides real-time and historical insights into job performance, including CPU, memory, storage, and I/O efficiency metrics.

## Features

-   **Home Page**
    Allows users to submit log files from HPC system for resource usage analysis, providing file validation and error handling, and displays a list of the 10 most recent jobs for easy access.

-   **Display Job Details**
    Offers a comprehensive, visual analysis of a single job, presenting core metrics like CPU and Memory with a colored level scheme, alongside actionable performance suggestions and usage breakdowns in a Pie Chart.

## Project Structure

```
.
├── backend
│   ├── alembic
│   ├── alembic.ini
│   ├── app
│   │   ├── __init__.py
│   │   ├── adapters
│   │   │   ├── job_stats.py
│   │   │   ├── parser.py
│   │   │   ├── payloads.py
│   │   │   ├── payloads_ts.py
│   │   │   └── timeseries_ingest.py
│   │   ├── crud.py
│   │   ├── db
│   │   │   ├── base.py
│   │   │   └── session.py
│   │   ├── deps.py
│   │   ├── main.py
│   │   ├── models
│   │   │   ├── __init__.py
│   │   │   ├── job_metadata.py
│   │   │   └── job_timeseries_data.py
│   │   ├── routers
│   │   │   ├── __init__.py
│   │   │   ├── cpu.py
│   │   │   ├── delete_job.py
│   │   │   ├── gpu.py
│   │   │   ├── heatmap.py
│   │   │   ├── job_metadata.py
│   │   │   ├── list_jobs.py
│   │   │   ├── list_recent_jobs.py
│   │   │   ├── memory.py
│   │   │   ├── optimization.py
│   │   │   ├── per_gpu.py
│   │   │   ├── upload.py
│   │   │   └── waste.py
│   │   └── schemas
│   │       ├── jobs.py
│   │       └── jobs_ts.py
│   ├── data
│   │   ├── pbs_final_snapshot.json
│   │   ├── pbs_final_snapshot.txt
│   │   ├── pbs_gpu_snapshot.txt
│   │   ├── psutil_usage.json
│   │   ├── psutil_usage.log
│   │   ├── psutil_usage_gpu_short.json
│   │   └── psutil_usage_gpu_short.log
│   ├── Dockerfile
│   ├── pyproject.toml
│   ├── pytest.ini
│   ├── README.md
│   ├── scripts
│   │   └── parser_print.py
│   ├── tests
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
│   └── uv.lock
├── compose.yaml
├── frontend
│   ├── eslint.config.js
│   ├── index.html
│   ├── nginx.conf
│   ├── package-lock.json
│   ├── package.json
│   ├── public
│   │   └── vite.svg
│   ├── README.md
│   ├── src
│   │   ├── api
│   │   │   ├── apiIntegration.js
│   │   │   ├── client.js
│   │   │   ├── jobListingsApi.js
│   │   │   ├── mockApi.js
│   │   │   └── realApi.js
│   │   ├── App.css
│   │   ├── App.jsx
│   │   ├── assets
│   │   │   └── react.svg
│   │   ├── components
│   │   │   ├── ChartCard.jsx
│   │   │   ├── fileUpload
│   │   │   ├── FileUpload.jsx
│   │   │   ├── heatmap
│   │   │   ├── IOCard.jsx
│   │   │   ├── jobComparePage
│   │   │   ├── jobDetailsPage
│   │   │   ├── jobListingsTable
│   │   │   ├── Modal.jsx
│   │   │   ├── Navbar.jsx
│   │   │   ├── RecentUploads.jsx
│   │   │   ├── ResourceWasteAnalysisCard.jsx
│   │   │   ├── reusables
│   │   │   ├── ThemeDropDown.jsx
│   │   │   └── ThemeToggle.jsx
│   │   ├── config
│   │   │   └── apiConfig.js
│   │   ├── context
│   │   │   └── ThemeContext.jsx
│   │   ├── hooks
│   │   │   ├── useChartHooks.js
│   │   │   ├── useExpandableRows.js
│   │   │   ├── useFileUpload.js
│   │   │   ├── useHeatmapData.js
│   │   │   ├── useJobData.js
│   │   │   ├── useJobListings.js
│   │   │   ├── useJobMerics.js
│   │   │   ├── useMediaQuery.js
│   │   │   └── useTablePageTransition.js
│   │   ├── index.css
│   │   ├── main.jsx
│   │   ├── mocks
│   │   │   └── mockData.js
│   │   ├── output.css
│   │   ├── pages
│   │   │   ├── __tests__
│   │   │   ├── ExportPage.jsx
│   │   │   ├── HeatmapsPage.jsx
│   │   │   ├── HomePage.jsx
│   │   │   ├── JobComparsionPage.jsx
│   │   │   ├── JobDetailsPage.jsx
│   │   │   ├── JobExplorerPage.jsx
│   │   │   ├── SettingsPage.jsx
│   │   │   ├── UploadStep1.jsx
│   │   │   └── UploadStep2.jsx
│   │   ├── services
│   │   │   ├── dropDownMetricsService.js
│   │   │   ├── heatmapService.js
│   │   │   ├── jobMetricsService.js
│   │   │   ├── jobsListingService.js
│   │   │   └── timeSeriesService.js
│   │   ├── styles
│   │   │   ├── copyButton.css
│   │   │   ├── JobDetailsPage.css
│   │   │   ├── jobExplorerPage.css
│   │   │   └── table.css
│   │   ├── test
│   │   │   └── setup.js
│   │   └── utils
│   │       ├── chartUtils.js
│   │       ├── classScheme.js
│   │       ├── fileValidation.js
│   │       ├── filterUtils.js
│   │       ├── heatmapDataTransformer.js
│   │       ├── jobDataTransformers.js
│   │       ├── scrollUtils.js
│   │       ├── tableDataFormatters.js
│   │       ├── theme.js
│   │       └── valueFormatter.js
│   └── vite.config.js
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
