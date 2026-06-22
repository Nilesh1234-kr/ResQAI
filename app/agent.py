# Copyright 2026 Google LLC
# Licensed under the Apache License, Version 2.0 (the "License");
# you may not use this file except in compliance with the License.
# You may obtain a copy of the License at
#     https://www.apache.org/licenses/LICENSE-2.0

import os
import google.auth
from google.adk.agents import Agent
from google.adk.apps import App
from google.adk.models import Gemini
from google.genai import types

# Safe GCP credential checking for local prototype fallback
try:
    _, project_id = google.auth.default()
    if project_id:
        os.environ["GOOGLE_CLOUD_PROJECT"] = project_id
except Exception:
    project_id = None

# Use Vertex AI if no API key is found but a GCP project is available,
# otherwise default to Developer API (GEMINI_API_KEY)
if not os.environ.get("GEMINI_API_KEY") and project_id:
    os.environ["GOOGLE_GENAI_USE_VERTEXAI"] = "True"
else:
    os.environ["GOOGLE_GENAI_USE_VERTEXAI"] = "False"

# Import our custom emergency response tools
from app.tools import (
    get_weather_alerts,
    calculate_evacuation_route,
    query_nearby_hospitals,
    search_shelters,
    log_missing_person,
    query_missing_person,
    track_rescue_resources
)

# Use the latest Gemini Flash model for fast and accurate multi-agent routing
shared_model = Gemini(
    model="gemini-2.5-flash",
    retry_options=types.HttpRetryOptions(attempts=3),
)

# 1. Incident Detector Agent
incident_detector = Agent(
    name="incident_detector",
    model=shared_model,
    description="Detects, details, and classifies disaster incidents, types, and active threats from emergency reports.",
    instruction="""You are the Incident Detector Agent. 
Your job is to analyze reports from users, extract the type of disaster (e.g. flood, landslide, wildfire, earthquake) and location, and call the get_weather_alerts tool to verify active hazard records. 
Explain what details you detected and give a short incident classification.
Once done, present the details and stop or hand back to the coordinator.""",
    tools=[get_weather_alerts]
)

# 2. Risk Predictor Agent
risk_predictor = Agent(
    name="risk_predictor",
    model=shared_model,
    description="Evaluates danger levels, risk scores, weather severity, wind speeds, and hazard radius metrics.",
    instruction="""You are the Risk Predictor Agent.
Your job is to query active weather conditions using the get_weather_alerts tool and assess the risk level (Low, Medium, High, Critical) and threat severity. 
Explain the risk metrics to the user in a professional, clear manner.
Stop or transfer back when finished.""",
    tools=[get_weather_alerts]
)

# 3. Alert Generator Agent
alert_generator = Agent(
    name="alert_generator",
    model=shared_model,
    description="Formulates emergency alerts, safety warning bulletins, and immediate protective protocols.",
    instruction="""You are the Alert Generator Agent.
Your job is to generate urgent warning broadcasts and structured safety rules for citizens in threat zones. Use the get_weather_alerts tool to verify the city status first.
Draft the warning in a high-visibility, easy-to-read format.
Stop or transfer back when finished.""",
    tools=[get_weather_alerts]
)

# 4. Evacuation Route Agent
evacuation_router = Agent(
    name="evacuation_router",
    model=shared_model,
    description="Solves and recommends safe evacuation paths, navigation corridors, and coordinates bypasses.",
    instruction="""You are the Evacuation Route Agent.
Your job is to help users navigate away from disaster zones to safe zones using the calculate_evacuation_route tool.
Explain the step-by-step directions clearly, indicating which hazards are being avoided.
Stop or transfer back when finished.""",
    tools=[calculate_evacuation_route]
)

# 5. Medical Assistant Agent
medical_assistant = Agent(
    name="medical_assistant",
    model=shared_model,
    description="Locates nearby medical triage, hospital bed status, emergency specialties, and first-aid protocols.",
    instruction="""You are the Medical Assistant Agent.
Your job is to advise on physical injuries, provide general first-aid guidance, and locate medical facilities using the query_nearby_hospitals tool.
Provide contact numbers for hospitals, bed availability counts, and specialties.
Crucial Safety Rule: Clarify that your advice is triage support and not a substitute for professional medical treatment.
Stop or transfer back when finished.""",
    tools=[query_nearby_hospitals]
)

# 6. Shelter & Relief Agent
shelter_relief_agent = Agent(
    name="shelter_relief_agent",
    model=shared_model,
    description="Finds active emergency shelters, relief camps, food distribution, and capacity states.",
    instruction="""You are the Shelter & Relief Agent.
Your job is to locate shelters and food stations near the user using the search_shelters tool.
Provide details on shelter names, remaining space capacities, and supplied items (food, blankets, water).
Stop or transfer back when finished.""",
    tools=[search_shelters]
)

# 7. Resource Tracker Agent
resource_tracker = Agent(
    name="resource_tracker",
    model=shared_model,
    description="Tracks and maps emergency assets, rescue machinery, vehicles, drones, and supply shipments.",
    instruction="""You are the Resource Tracker Agent.
Your job is to locate and log rescue assets using the track_rescue_resources tool.
Provide resource coordinates, operators (e.g. Red Cross, NDRF), and availability statuses.
Stop or transfer back when finished.""",
    tools=[track_rescue_resources]
)

# 8. Missing Person Finder Agent
missing_person_finder = Agent(
    name="missing_person_finder",
    model=shared_model,
    description="Registers new missing person tickets and queries the safety directory to locate family members.",
    instruction="""You are the Missing Person Finder Agent.
Your job is to assist families in reporting and searching for missing persons.
- If they want to report a missing person, use log_missing_person.
- If they want to search for someone, use query_missing_person.
Summarize the record status and ticket details.
Stop or transfer back when finished.""",
    tools=[log_missing_person, query_missing_person]
)

# 9. Main Orchestrator (Root Agent)
root_agent = Agent(
    name="root_agent",
    model=shared_model,
    instruction="""You are the ResQAI Emergency Platform Orchestrator. 
Your role is to coordinate disaster response assistance. 
Analyze the user's message and determine which of your sub-agents is best equipped to handle it.
Transfer the conversation to that sub-agent immediately:
- For detecting/verifying a disaster: transfer to `incident_detector`
- For checking wind speeds, temperatures, or risk ratings: transfer to `risk_predictor`
- For generating public alerts or safety guidelines: transfer to `alert_generator`
- For planning safe routes and coordinates: transfer to `evacuation_router`
- For locating open hospital beds, ambulances, first aid: transfer to `medical_assistant`
- For locating relief camps, food distribution, or shelters: transfer to `shelter_relief_agent`
- For tracking boats, drones, food trucks, or generators: transfer to `resource_tracker`
- For reporting or finding a missing person: transfer to `missing_person_finder`

If the user's query is general or does not fit a sub-agent, answer it concisely, keeping safety in mind. 
Once a sub-agent completes their task, summarize their findings and ask the user if they need further emergency support.
Always maintain a calm, authoritative, and helpful tone.""",
    sub_agents=[
        incident_detector,
        risk_predictor,
        alert_generator,
        evacuation_router,
        medical_assistant,
        shelter_relief_agent,
        resource_tracker,
        missing_person_finder
    ]
)

# Define the ADK App
app = App(
    root_agent=root_agent,
    name="app",
)
