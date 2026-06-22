# Copyright 2026 Google LLC
# Licensed under the Apache License, Version 2.0 (the "License");
# you may not use this file except in compliance with the License.
# You may obtain a copy of the License at
#     https://www.apache.org/licenses/LICENSE-2.0

import os
import logging
import google.auth
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from google.adk.cli.fast_api import get_fast_api_app
from app.tools import MOCK_HOSPITALS, MOCK_SHELTERS, MOCK_RESOURCES, MISSING_PERSONS_DB

# Setup local Python logger as fallback
logging.basicConfig(level=logging.INFO)
local_logger = logging.getLogger("resqai")

# Safe GCP credential checking for telemetry & logging
project_id = None
logging_client = None
logger = None

try:
    from app.app_utils.telemetry import setup_telemetry
    setup_telemetry()
except Exception as e:
    local_logger.warning(f"Could not setup telemetry: {e}")

try:
    _, project_id = google.auth.default()
except Exception as e:
    local_logger.warning(f"Could not load default GCP credentials: {e}")

try:
    if project_id:
        from google.cloud import logging as google_cloud_logging
        logging_client = google_cloud_logging.Client()
        logger = logging_client.logger(__name__)
except Exception as e:
    local_logger.warning(f"Could not initialize Google Cloud Logging: {e}")

# If GCP logger failed or is not available, use local logger wrapper
class FallbackLogger:
    def log_struct(self, data: dict, severity: str = "INFO"):
        local_logger.info(f"[{severity}] Event Logged: {data}")

if not logger:
    logger = FallbackLogger()

# Origins config for CORS
allow_origins = ["*"]  # Allow all for local React testing
if os.getenv("ALLOW_ORIGINS"):
    allow_origins.extend(os.getenv("ALLOW_ORIGINS", "").split(","))

# Artifact bucket for ADK (created by Terraform, passed via env var)
logs_bucket_name = os.environ.get("LOGS_BUCKET_NAME")

AGENT_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
session_service_uri = None
artifact_service_uri = f"gs://{logs_bucket_name}" if logs_bucket_name else None

# Build fast API app
app: FastAPI = get_fast_api_app(
    agents_dir=AGENT_DIR,
    web=True,
    artifact_service_uri=artifact_service_uri,
    allow_origins=allow_origins,
    session_service_uri=session_service_uri,
    otel_to_cloud=False,  # Set to False to prevent telemetry upload crashes locally
)

app.title = "resqai"
app.description = "API for interacting with the Agent resqai"

# Add CORS Middleware to allow requests from the React frontend port
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Allows all origins
    allow_credentials=True,
    allow_methods=["*"],  # Allows all methods
    allow_headers=["*"],  # Allows all headers
)

from app.app_utils.typing import Feedback
@app.post("/feedback")
def collect_feedback(feedback: Feedback) -> dict[str, str]:
    """Collect and log feedback."""
    logger.log_struct(feedback.model_dump(), severity="INFO")
    return {"status": "success"}

# Add helper endpoint to return mock data for frontend charts/map
@app.get("/api/mock-disasters")
def get_mock_disasters() -> dict:
    return {
        "disasters": [
            {"city": "Mumbai", "type": "Flood", "risk": "High", "lat": 19.0760, "lng": 72.8777},
            {"city": "Delhi", "type": "Severe Heatwave", "risk": "Medium-High", "lat": 28.7041, "lng": 77.1025},
            {"city": "Odisha", "type": "Cyclone", "risk": "Critical", "lat": 20.9517, "lng": 85.0985},
            {"city": "Uttarakhand", "type": "Landslide", "risk": "High", "lat": 30.0668, "lng": 79.0193}
        ]
    }

@app.get("/api/hospitals")
def get_hospitals() -> dict:
    return {"hospitals": MOCK_HOSPITALS}

@app.get("/api/shelters")
def get_shelters() -> dict:
    return {"shelters": MOCK_SHELTERS}

@app.get("/api/resources")
def get_resources() -> dict:
    return {"resources": MOCK_RESOURCES}

@app.get("/api/missing-persons")
def get_missing_persons() -> dict:
    return {"missing_persons": MISSING_PERSONS_DB}

# Main execution
if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
