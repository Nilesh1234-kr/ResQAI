import os
import httpx

api_key = os.environ.get("GEMINI_API_KEY")
url = f"https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key={api_key}"

print("--- Test A: Key in Query Parameter ---")
data = {
    "contents": [{"parts": [{"text": "Say Hello!"}]}]
}
try:
    response = httpx.post(url, json=data)
    print("Status code:", response.status_code)
    print("Response JSON:", response.json())
except Exception as e:
    print("Failed Test A:", e)

print("\n--- Test B: Key in x-goog-api-key Header ---")
url_no_key = "https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent"
headers = {"x-goog-api-key": api_key}
try:
    response = httpx.post(url_no_key, json=data, headers=headers)
    print("Status code:", response.status_code)
    print("Response JSON:", response.json())
except Exception as e:
    print("Failed Test B:", e)

print("\n--- Test C: Key in Authorization Header (with Bearer prefix) ---")
headers_auth = {"Authorization": f"Bearer {api_key}"}
try:
    response = httpx.post(url_no_key, json=data, headers=headers_auth)
    print("Status code:", response.status_code)
    print("Response JSON:", response.json())
except Exception as e:
    print("Failed Test C:", e)
