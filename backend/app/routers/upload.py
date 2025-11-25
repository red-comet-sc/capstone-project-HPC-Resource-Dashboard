from fastapi import (
    APIRouter,
    Depends,
    Form,
    Header,
    HTTPException,
    Request,
    Response,
    UploadFile,
    status,
)
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app import crud
from app.adapters.payloads import to_payload
from app.adapters.payloads_ts import parse_gpu_log_lines
from app.adapters.timeseries_ingest import copy_timeseries_snapshots
from app.deps import get_db
from app.models import Job
from app.adapters.parser import parse_pbs_text_to_snapshot
from app.routers.job_metadata import get_job_metadata
from app.schemas.jobs import JobCreatePayload

router = APIRouter(prefix="/jobs", tags=["jobs"])


@router.post("/upload", status_code=status.HTTP_201_CREATED)
def upload_job(
    request: Request,
    response: Response,
    file: UploadFile,
    project_name: str | None = Form(None),
    db: Session = Depends(get_db),
    prefer: str | None = Header(None),
):
    """
    Accept a PBS log file and a customised job name,
    parse it and validate as JobCreatePayload,
    then persist to the database.

    Args:
    - file: The pbs log that needs to parse and persistant.
    - project_name: Customised name for uploaded job name.
    - db: The database session dependency.
    - prefer: "return=minimal" when only need job id.
    """

    # TODO: Need to be more robust about exception handling
    try:
        # Type Check
        if not (file.content_type and file.content_type.startswith("text/")):
            raise HTTPException(
                status_code=415, detail="Uploaded file must be text type"
            )

        raw = file.file.read()

        # Decode as utf-8
        try:
            text = raw.decode("utf-8")
        except UnicodeDecodeError:
            raise HTTPException(
                status_code=400, detail="Unable to decode uploaded file"
            )

        # Parse to dict
        try:
            snapshot = parse_pbs_text_to_snapshot(text)
        except Exception as e:
            raise HTTPException(status_code=400, detail=f"Can't parse PBS log: {e}")

        # Validate payload
        try:
            payload_model: JobCreatePayload = to_payload(snapshot, project_name)
        except Exception:
            raise HTTPException(status_code=422, detail="Not a valid log file")

        # Create job
        try:
            job = crud.create_job_from_payload(
                db, payload_model.model_dump(exclude_none=True)
            )
        except Exception:
            raise HTTPException(
                status_code=422,
                detail={
                    "message": "Duplicate job",
                    "job_id": payload_model.job_id,
                },
            )

        job_id = str(job.job_id)

        # Get new job URL
        location_url = request.url_for("get_job_metadata", job_id=job_id).path
        response.headers["Location"] = str(location_url)

        # Parse Prefer header
        prefer_v = (prefer or "").strip().lower()
        mini_flag = prefer_v == "return=minimal"

        # Only return job id as minimal
        if mini_flag:
            response.headers["Preference-Applied"] = "return=minimal"
            return {"job_id": job_id}

        full_job = get_job_metadata(job_id=job_id, db=db)

        # Express that fully returned as default behaviour
        response.headers["Preference-Applied"] = "return=representation"
        return full_job

    except HTTPException:
        raise
    except Exception:
        raise HTTPException(status_code=500, detail="Server Error")


@router.post("/upload-timeseries", status_code=status.HTTP_201_CREATED)
def upload_ts_data(
    file: UploadFile,
    job_id: str = Form(...),
    db: Session = Depends(get_db),
):  
    """
    Upload ts JSONL log for an existing job and bulk-ingest snapshots.

    Args:
    - file: The pbs log that needs to parse and persistant.
    - job_id: The time series data have to bind one job
    \f
    - db: The database session dependency.
    """
    # TODO: should consider supporting upload job and ts files simultaneously.
    # TODO: should consider supportingt concurrent uploads.

    if not job_id:
        raise HTTPException(status_code=400, detail="job_id is required")

    # job_id existence check
    job = db.get(Job, job_id)
    if job is None:
        raise HTTPException(status_code=404, detail="Job not found")
    
    try:
        # Type Check
        # FIXME: Need to change with frontend
        if not (file.content_type and file.content_type.startswith("application/")):
            raise HTTPException(
                status_code=415, detail="Uploaded file must be text type"
            )

        raw = file.file.read()
        
        # Decode as utf-8
        try:
            text = raw.decode("utf-8")
        except UnicodeDecodeError:
            raise HTTPException(
                status_code=400, detail="Unable to decode uploaded file"
            )

        # Parse and validate payload
        try:
            resources, gpus = parse_gpu_log_lines(text.splitlines(), job_id=job_id)
        except Exception:
            raise HTTPException(status_code=422, detail="Not a valid log file")

        # Empty
        if not resources and not gpus:
            raise HTTPException(status_code=400, detail="0 inserted, empty file")

        # Create ts records
        try:
            summary = copy_timeseries_snapshots(
                db,
                resources=resources,
                gpus=gpus,
            )
        except IntegrityError:
            raise HTTPException(status_code=422, detail="Duplicated record")
        # TODO: conflict checking
        except Exception as exc:
            raise HTTPException(status_code=400, detail=f"Failed to ingest timeseries data: {exc}")

        # Return job_id and insertion counts
        return {"job_id": job_id, **summary}

    except HTTPException:
        raise
    except Exception:
        raise HTTPException(status_code=500, detail="Server Error")
