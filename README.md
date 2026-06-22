# ResQAI - AI-Powered Disaster Response & Relief Command Platform

ResQAI is a modern, state-of-the-art emergency response and disaster coordination command center. Built using a multi-agent AI system on the **Google Agent Development Kit (ADK)** and powered by **Gemini 2.5 Flash**, ResQAI streamlines crisis operations, resource tracking, shelter matching, and missing person reports to save lives during critical situations.

---

## 📸 Platform Screens

### 1. ResQAI Command Command Dashboard
The main control center featuring active monitoring status, live emergency hotline contact cards, and real-time system alerts.
![ResQAI Home Dashboard](images/homepage.png)

### 2. Live Resource & Incident Command Centre
Displays critical statistics for active incidents, evacuated citizens, and active relief teams, alongside a deployment status table for rescue assets (e.g., rescue boats, water tankers, drones).
![Command Centre Dashboard](images/dashboard.png)

### 3. Missing Person Registry
Allows family members and rescue teams to search, filter, and register reports of missing individuals, found citizens, and family reunions.
![Missing Person Registry](images/missing_persons.png)

---

## 🛠️ Key Workflows & Features

*   **🎙️ Multi-Agent AI Assistant:** An orchestration layer connecting 8 specialized sub-agents:
    *   `Incident Detector` - Identifies disaster types and verifies active weather warnings.
    *   `Risk Predictor` - Predicts threat levels, wind speeds, and hazard boundaries.
    *   `Alert Generator` - Formulates public warning broadcasts and safety guidelines.
    *   `Evacuation Router` - Calculates escape routes and bypass corridors.
    *   `Medical Assistant` - Coordinates hospital beds and offers triage instructions.
    *   `Shelter & Relief Agent` - Identifies open shelters and capacity states.
    *   `Resource Tracker` - Dispatches and tracks vehicles, boats, and drones.
    *   `Missing Person Finder` - Reports and searches the missing persons catalog.
*   **📊 Live Command Dashboard:** Monitors deployed equipment (NDRF/ODRAF/NGOs), hospital beds, active shelter capacity, and real-time evacuee counts.
*   **🛣️ Shelters & Roads Map:** Map visualizations indicating safe shelters, relief camps, and active road closures or flood-prone navigation zones.
*   **📦 Supply Matching Hub:** Matches donor supply shipments (blankets, clean water, medical supplies) to active shelter shortages.
*   **🤝 Volunteering Tasks:** Registers and matches civilian volunteers to critical rescue tasks.
*   **📋 Safety Registry:** A check-in registry where citizens can safety-mark themselves or verify the status of family members in danger zones.

---

## 💻 Tech Stack
*   **Backend:** Python 3.11+, FastAPI, Uvicorn, Google ADK (`google-adk`), Google GenAI SDK (`google-genai`).
*   **Frontend:** React 19, Vite, Leaflet Maps, Lucide Icons, Vanilla CSS.

---

## ⚙️ Running Locally

### 1. Prerequisites
Ensure you have the following installed:
*   [uv](https://docs.astral.sh/uv/getting-started/installation/) (Python package manager)
*   [Node.js](https://nodejs.org/) (for running the frontend)

Set your Gemini API Key in your environment:
*   **Windows (PowerShell):** `$env:GEMINI_API_KEY="your-api-key"`
*   **macOS/Linux:** `export GEMINI_API_KEY="your-api-key"`

### 2. Run the Backend API Server
Navigate to the root directory and install dependencies:
```bash
# Install dependencies
agents-cli install
```
Start the FastAPI server:
```bash
uv run python -m app.fast_api_app
```
The backend API documentation will be available at [http://localhost:8000/docs](http://localhost:8000/docs).

### 3. Run the Frontend App
Navigate to the `frontend/` directory, install dependencies, and start the development server:
```bash
cd frontend
npm install
npm run dev
```
Open [http://localhost:5173/](http://localhost:5173/) in your browser.

---

## 🧪 Testing

Run the integration and unit tests:
```bash
uv run pytest tests/integration
```

---

## 🛠️ Project Management Commands

| Command | What It Does |
|---|---|
| `agents-cli playground` | Launches the local ADK developer playground |
| `agents-cli lint` | Runs code quality checks and formatters |
| `agents-cli eval` | Runs agent quality evaluation metrics |
| `agents-cli deploy` | Deploys backend API to Google Cloud Run |
