import os
import requests

token = os.environ.get("GEMINI_API_KEY")
print("Token starts with:", token[:10] if token else "None")

# Use a default project if GOOGLE_CLOUD_PROJECT is not set
project = os.environ.get("GOOGLE_CLOUD_PROJECT") or "resqai"
location = "us-central1"

url = f"https://{location}-aiplatform.googleapis.com/v1/projects/{project}/locations/{location}/publishers/google/models/gemini-2.5-flash:streamGenerateContent"

headers = {
    "Content-Type": "application/json",
    "Authorization": f"Bearer {token}"
}

payload = {
    "contents": [{"role": "user", "parts": [{"text": "Say hello!"}]}]
}

try:
    response = requests.post(url, json=payload, headers=headers)
    print("Status code:", response.status_code)
    print("Response text:", response.text[:500])
except Exception as e:
    print("Failed:", e)
