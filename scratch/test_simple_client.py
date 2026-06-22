import os
from google.genai import Client

print("--- Test 1: Default Client() ---")
try:
    client = Client()
    r = client.models.generate_content(
        model="gemini-2.5-flash",
        contents="Say Hello!",
    )
    print("Test 1 SUCCESS:", r.text)
except Exception as e:
    print("Test 1 FAILED:", type(e), e)

print("\n--- Test 2: Client(api_key=GEMINI_API_KEY) ---")
try:
    api_key = os.environ.get("GEMINI_API_KEY")
    client = Client(api_key=api_key)
    r = client.models.generate_content(
        model="gemini-2.5-flash",
        contents="Say Hello!",
    )
    print("Test 2 SUCCESS:", r.text)
except Exception as e:
    print("Test 2 FAILED:", type(e), e)

print("\n--- Test 3: Vertex AI Client ---")
try:
    # Explicitly configure Vertex AI
    import google.auth
    _, project = google.auth.default()
    print("Found GCP Project:", project)
    client = Client(vertexai=True, project=project, location="us-east1")
    r = client.models.generate_content(
        model="gemini-2.5-flash",
        contents="Say Hello!",
    )
    print("Test 3 SUCCESS:", r.text)
except Exception as e:
    print("Test 3 FAILED:", type(e), e)
