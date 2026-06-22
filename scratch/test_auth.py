import os
from google.genai import Client
from google.oauth2.credentials import Credentials

token = os.environ.get("GEMINI_API_KEY")

# Remove them from environment so the SDK doesn't pick them up as standard API keys
if "GEMINI_API_KEY" in os.environ:
    del os.environ["GEMINI_API_KEY"]
if "GOOGLE_API_KEY" in os.environ:
    del os.environ["GOOGLE_API_KEY"]

def test_config(name, **kwargs):
    print(f"\n--- Testing config: {name} ---")
    try:
        client = Client(**kwargs)
        response = client.models.generate_content(
            model="gemini-2.5-flash",
            contents="Say hello!",
        )
        print("Success! Response:", response.text)
        return True
    except Exception as e:
        print("Failed:", e)
        return False

creds = Credentials(token=token)

# Test: api_key="DUMMY", credentials=creds
test_config("api_key=DUMMY, credentials=creds", api_key="DUMMY", credentials=creds)
