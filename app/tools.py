# Copyright 2026 Google LLC
# Licensed under the Apache License, Version 2.0 (the "License");
# you may not use this file except in compliance with the License.
# You may obtain a copy of the License at
#     https://www.apache.org/licenses/LICENSE-2.0

import logging
from typing import Dict, List, Any

# Mock databases for disaster response
MOCK_WEATHER_ALERTS = {
    "mumbai": {
        "status": "Red Alert",
        "hazard": "Heavy Rainfall and Flooding",
        "wind_speed": "45 km/h",
        "rainfall_forecast": "150mm expected",
        "risk_level": "High",
        "safety_advisory": "Avoid low-lying areas in Andheri and Hindmata. Stay indoors. Keep emergency kits ready."
    },
    "delhi": {
        "status": "Orange Alert",
        "hazard": "Severe Heatwave and AQI Hazard",
        "temperature": "45°C",
        "aqi": "450",
        "risk_level": "Medium-High",
        "safety_advisory": "Avoid outdoor activities between 11 AM and 4 PM. Wear N95 masks."
    },
    "odisha": {
        "status": "Red Alert",
        "hazard": "Cyclone Warning",
        "wind_speed": "120 km/h",
        "rainfall_forecast": "200mm expected",
        "risk_level": "Critical",
        "safety_advisory": "Evacuate coastal districts immediately to concrete storm shelters."
    },
    "uttarakhand": {
        "status": "Orange Alert",
        "hazard": "Landslide Risk & Heavy Rain",
        "wind_speed": "15 km/h",
        "risk_level": "High",
        "safety_advisory": "Move away from steep slopes. Avoid mountain highways. Seek solid shelter."
    }
}

MOCK_HOSPITALS = [
    {
        "name": "AIIMS New Delhi",
        "location": "Delhi South",
        "beds_available": 14,
        "ambulances_available": 5,
        "specialties": ["Trauma", "Burn Care", "Emergency Surgery"],
        "contact": "108 or 011-26588500"
    },
    {
        "name": "Tata Memorial Hospital",
        "location": "Mumbai",
        "beds_available": 5,
        "ambulances_available": 2,
        "specialties": ["Oncology", "Trauma", "General Medicine"],
        "contact": "108 or 022-24177000"
    },
    {
        "name": "Kalinga Hospital",
        "location": "Bhubaneswar, Odisha",
        "beds_available": 0,
        "ambulances_available": 0,
        "specialties": ["Trauma", "Cardiology", "ICU"],
        "contact": "108 or 0674-2300570"
    },
    {
        "name": "Max Super Speciality",
        "location": "Dehradun, Uttarakhand",
        "beds_available": 32,
        "ambulances_available": 5,
        "specialties": ["First Aid", "Orthopedics", "Triage"],
        "contact": "108 or 0135-7193000"
    }
]

MOCK_SHELTERS = [
    {
        "name": "Bandra Kurla Complex Relief Camp",
        "location": "Mumbai",
        "capacity": 1500,
        "occupied": 1420,
        "supplies": ["Food", "Clean Water", "Medical Kits", "Blankets"],
        "status": "Almost Full",
        "hazard_clearance": "Safe from Flood"
    },
    {
        "name": "Govt High School Cyclone Shelter",
        "location": "Puri, Odisha",
        "capacity": 800,
        "occupied": 150,
        "supplies": ["Food", "Clean Water", "First Aid", "Generators"],
        "status": "Open",
        "hazard_clearance": "Safe from Cyclone"
    },
    {
        "name": "Doon Valley Community Hall",
        "location": "Dehradun, Uttarakhand",
        "capacity": 500,
        "occupied": 210,
        "supplies": ["Food", "Clean Water", "Beds", "Blankets", "Child Care"],
        "status": "Open",
        "hazard_clearance": "Safe from Landslide"
    }
]

MOCK_RESOURCES = [
    {
        "id": "NDRF-MH-01",
        "type": "Inflatable Rescue Boat",
        "status": "Active",
        "location": "Andheri East, Mumbai",
        "operator": "NDRF Battalion 5"
    },
    {
        "id": "NGO-DL-02",
        "type": "Emergency Water Tanker",
        "status": "Available",
        "location": "Delhi South",
        "operator": "Goonj NGO"
    },
    {
        "id": "ODRAF-OD-03",
        "type": "Cyclone Rescue Vehicle",
        "status": "Dispatched",
        "location": "Puri Coast",
        "operator": "ODRAF Odisha"
    },
    {
        "id": "NDRF-UK-04",
        "type": "Search & Rescue Drone Unit",
        "status": "Available",
        "location": "Dehradun Base",
        "operator": "NDRF Battalion 15"
    }
]

# Shared In-memory DB for missing persons
MISSING_PERSONS_DB: List[Dict[str, Any]] = [
    {
        "name": "John Doe",
        "age": 42,
        "description": "Wearing blue jeans, a grey sweatshirt, around 6ft tall.",
        "contact": "+1-555-1122",
        "location": "Downtown Flooded Sector B",
        "status": "Missing"
    },
    {
        "name": "Sara Smith",
        "age": 10,
        "description": "Red hair, wearing pink boots and a yellow raincoat.",
        "contact": "+1-555-3344",
        "location": "Northside Shelter",
        "status": "Reunited with Family"
    }
]


def get_weather_alerts(city: str) -> Dict[str, Any]:
    """Retrieve active emergency weather warnings, hazards, and safety advisories for a location.

    Args:
        city: The name of the city or region to query weather risk info for.

    Returns:
        A dictionary containing warnings, wind speed, rainfall forecasts, risk levels, and safety advice.
    """
    logging.info(f"Tool called: get_weather_alerts with city='{city}'")
    key = city.lower().strip()
    # Fuzzy matching for keys
    matched_key = None
    for k in MOCK_WEATHER_ALERTS.keys():
        if k in key or key in k:
            matched_key = k
            break
            
    if matched_key:
        return {
            "status": "success",
            "city": city,
            "data": MOCK_WEATHER_ALERTS[matched_key]
        }
    else:
        return {
            "status": "warning",
            "city": city,
            "data": {
                "status": "No Active Alert",
                "hazard": "Unknown",
                "risk_level": "Moderate",
                "safety_advisory": "Stay updated with local news. Maintain regular emergency readiness."
            }
        }


def calculate_evacuation_route(start: str, destination: str, hazard_zones: List[str]) -> Dict[str, Any]:
    """Calculate the safest evacuation route between start and destination, avoiding hazardous sectors.

    Args:
        start: The starting location or current coordinate.
        destination: The desired safe target (e.g. name of shelter).
        hazard_zones: A list of dangerous or blocked areas to avoid (e.g., ['Sector A', 'Downtown Bridge']).

    Returns:
        A dictionary outlining safe road names, total travel distance, estimated duration, and step-by-step directions.
    """
    logging.info(f"Tool called: calculate_evacuation_route from='{start}' to='{destination}' avoiding={hazard_zones}")
    
    # Check if we should warn the user about hazard zones in their path
    avoided_steps = []
    for hazard in hazard_zones:
        avoided_steps.append(f"Blocked path: {hazard} avoided successfully.")
        
    directions = [
        f"Head north from {start} on Main St.",
        "Take a sharp left on bypass Highway 5 to avoid central flood zones.",
        "Drive for 3.5 km and take Exit 12 toward Safe Haven Ridge.",
        f"Arrive safely at {destination}."
    ]
    
    return {
        "status": "success",
        "route_found": True,
        "start": start,
        "destination": destination,
        "distance_km": 5.2,
        "estimated_duration_mins": 14,
        "avoided_hazards": avoided_steps,
        "directions": directions
    }


def query_nearby_hospitals(location: str, emergency_type: str) -> Dict[str, Any]:
    """Retrieve hospital resource details, triage availability, emergency specialties, and contact details.

    Args:
        location: The current location or sector to center the search on.
        emergency_type: The type of medical emergency (e.g. 'Trauma', 'Burn', 'Cardiac').

    Returns:
        A dictionary with a list of matching hospitals, open beds, and ambulance availability.
    """
    logging.info(f"Tool called: query_nearby_hospitals near='{location}' for type='{emergency_type}'")
    
    results = []
    for hosp in MOCK_HOSPITALS:
        # Match hospitals near location or general
        score = 0
        if hosp["location"].lower() in location.lower() or location.lower() in hosp["location"].lower():
            score += 2
        # Check if specialties match
        matches_specialty = False
        for spec in hosp["specialties"]:
            if emergency_type.lower() in spec.lower() or spec.lower() in emergency_type.lower():
                matches_specialty = True
                score += 3
                
        if score > 0 or not location:
            hosp_copy = hosp.copy()
            hosp_copy["match_score"] = score
            hosp_copy["emergency_match"] = matches_specialty
            results.append(hosp_copy)
            
    # Sort results by match score descending
    results.sort(key=lambda x: x.get("match_score", 0), reverse=True)
    
    return {
        "status": "success",
        "searched_location": location,
        "emergency_type": emergency_type,
        "hospitals": results if results else MOCK_HOSPITALS
    }


def search_shelters(location: str, needs_food: bool) -> Dict[str, Any]:
    """Find nearby active shelters, safety clearance statuses, and resource availabilities.

    Args:
        location: The current area or sector of the user.
        needs_food: Whether the shelter must currently have food/water supplies available.

    Returns:
        A dictionary with matching shelters, capacities, occupied status, and supplies list.
    """
    logging.info(f"Tool called: search_shelters near='{location}', needs_food={needs_food}")
    
    matches = []
    for shelter in MOCK_SHELTERS:
        score = 0
        if shelter["location"].lower() in location.lower() or location.lower() in shelter["location"].lower():
            score += 2
            
        if needs_food and ("Food" in shelter["supplies"] or "Clean Water" in shelter["supplies"]):
            score += 1
            
        shelter_copy = shelter.copy()
        shelter_copy["match_score"] = score
        matches.append(shelter_copy)
        
    matches.sort(key=lambda x: x.get("match_score", 0), reverse=True)
    
    return {
        "status": "success",
        "location": location,
        "shelters": matches
    }


def log_missing_person(name: str, age: int, description: str, contact: str, location: str) -> Dict[str, Any]:
    """Log a report for a missing person to register them in the safety directory database.

    Args:
        name: Full name of the missing person.
        age: Age of the missing person.
        description: Physical description, clothing, characteristics.
        contact: Contact number of the reporter.
        location: Last known location of the missing person.

    Returns:
        A dictionary indicating confirmation, ticket ID, and registration success.
    """
    logging.info(f"Tool called: log_missing_person name='{name}', age={age}")
    
    new_person = {
        "name": name,
        "age": age,
        "description": description,
        "contact": contact,
        "location": location,
        "status": "Missing"
    }
    MISSING_PERSONS_DB.append(new_person)
    
    return {
        "status": "success",
        "message": "Missing person successfully registered in safety system.",
        "record": new_person,
        "ticket_id": f"MISS-{len(MISSING_PERSONS_DB):03d}"
    }


def query_missing_person(name: str) -> Dict[str, Any]:
    """Search the safety directory database to find matches or status updates for missing persons.

    Args:
        name: Name (or partial name) of the person to search for.

    Returns:
        A dictionary indicating if matches were found, and their recorded status.
    """
    logging.info(f"Tool called: query_missing_person name='{name}'")
    
    matches = []
    search_name = name.lower().strip()
    for person in MISSING_PERSONS_DB:
        if search_name in person["name"].lower():
            matches.append(person)
            
    if matches:
        return {
            "status": "success",
            "found": True,
            "count": len(matches),
            "results": matches
        }
    else:
        return {
            "status": "success",
            "found": False,
            "count": 0,
            "message": f"No records found matching name '{name}'."
        }


def track_rescue_resources(resource_type: str, location: str) -> Dict[str, Any]:
    """Locate and track disaster response resources (e.g. boats, helicopters, generators) in a region.

    Args:
        resource_type: The type of resource to find (e.g. 'boat', 'drone', 'food', 'generator').
        location: The region or sector to look for the resource.

    Returns:
        A dictionary listing available resources, status, current location, and operators.
    """
    logging.info(f"Tool called: track_rescue_resources type='{resource_type}' in='{location}'")
    
    results = []
    for res in MOCK_RESOURCES:
        matches_type = resource_type.lower() in res["type"].lower()
        matches_location = location.lower() in res["location"].lower() if location else True
        
        if matches_type or (not resource_type and matches_location):
            results.append(res)
            
    return {
        "status": "success",
        "resource_type": resource_type,
        "location_filter": location,
        "resources": results if results else MOCK_RESOURCES
    }
