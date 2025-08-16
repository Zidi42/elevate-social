import requests
import json

# Admin user data
admin_data = {
    "email": "admin@elevate.com",
    "password": "admin123",
    "name": "Admin User",
    "phone": "1234567890"
}

# Send request to create admin endpoint
response = requests.post(
    "http://localhost:5000/admin/create",
    json=admin_data,
    headers={"Content-Type": "application/json"}
)

# Print response
print(json.dumps(response.json(), indent=4))
print(f"Status code: {response.status_code}")