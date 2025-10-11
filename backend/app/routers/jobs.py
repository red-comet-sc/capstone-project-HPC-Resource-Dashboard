from fastapi import (
    APIRouter,
    Depends,
    HTTPException,
    Response,
    UploadFile,
    status,
)
from app.parser import parse_pbs_text_to_snapshot
from sqlalchemy.orm import Session

from app import crud
from app.deps import get_db
from app.adapters.payloads import to_payload
from app.schemas.jobs import JobCreatePayload

router = APIRouter(prefix="/jobs", tags=["jobs"])


@router.post("/upload", status_code=status.HTTP_201_CREATED)
def upload_job(file: UploadFile, db: Session = Depends(get_db)):
    """
    Accept a PBS log file, parse it and validate as JobCreatePayload,
    then persist to the database.
    """

    # TODO: Need to be more robust about type and charset
    try:
        # Type Check
        if not (file.content_type and file.content_type.startswith("text/")):
            raise HTTPException(status_code=415, detail="Uploaded file must be text type")

        raw = file.file.read()

        # Decode as utf-8
        try:
            text = raw.decode("utf-8")
        except UnicodeDecodeError:
            raise HTTPException(
                status_code=400, detail="Unable to decode uploaded file"
            )

        # Parse to dict
        snapshot = parse_pbs_text_to_snapshot(text)
        # Validate fields via adapter
        payload_model: JobCreatePayload = to_payload(snapshot)
        # Create job
        crud.create_job_from_payload(db, payload_model.model_dump(exclude_none=True))

        return Response(status_code=status.HTTP_201_CREATED)

    except Exception as e:
        if isinstance(e, HTTPException):
            raise
        raise HTTPException(status_code=400, detail=str(e))
