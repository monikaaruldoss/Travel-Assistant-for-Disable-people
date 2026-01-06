# app_logic.py (Simulated Back-End Logic)

# 1. Dummy Database for Demonstration
# Represents data stored in PostgreSQL or MongoDB
TRAVEL_DATA = {
    "927624BAD059": {
        "disability_profile": "Physical/Mobility Challenges",
        "trip_details": {"destination": "Chennai", "duration_days": 3, "weather": "Hot"},
    },
    "927624BAD052": {
        "disability_profile": "Visually Impaired",
        "trip_details": {"destination": "Kashmir", "duration_days": 7, "weather": "Cold"},
    },
}

# 2. Personalized Packing List Generator
def generate_personalized_list(user_id):
    """Generates a packing list based on user profile and trip details."""
    user_info = TRAVEL_DATA.get(user_id)
    if not user_info:
        return "User not found."

    profile = user_info["disability_profile"]
    details = user_info["trip_details"]
    
    # Base List
    packing_list = [
        {"item": "Passport/ID", "required": True, "packed": False, "location": "Compartment 1"},
        {"item": "Medication", "required": True, "packed": False, "location": "Compartment 2"},
        {"item": "Clothing (Generic)", "required": False, "packed": False, "location": "Main Area"},
    ]

    # [cite_start]Customization based on Disability Profile [cite: 42]
    if "Mobility Challenges" in profile:
        packing_list.append({"item": "Portable Ramp/Transfer Aids", "required": True, "packed": False, "location": "Outside Pocket"})
        packing_list.append({"item": "Wheelchair Manuals/Tools", "required": False, "packed": False, "location": "Outside Pocket"})
    
    # Customization based on Trip Details
    if details["weather"] == "Cold":
        packing_list.append({"item": "Heavy Jacket/Thermal Layers", "required": True, "packed": False, "location": "Main Area"})
        
    # [cite_start]Customization for Multi-Sensory Guidance [cite: 42]
    if "Visually Impaired" in profile:
        # [cite_start]Voice-guided packing lists [cite: 36]
        print("--- Voice-Guided Packing List Activated ---") 

    return packing_list

# [cite_start]3. Mock AI Object Recognition Service [cite: 38]
def mock_ai_recognition(expected_item, camera_input):
    """Simulates the AI confirming an item by camera input."""
    
    # Simulate success if input matches expected item
    if camera_input.lower() == expected_item.lower():
        return {
            "status": "success",
            "message": f"Confirmed: {expected_item}.", 
            "haptic_code": "confirmation_tap"
        }
    else:
        # Simulate an error
        return {
            "status": "fail",
            "message": f"I see a {camera_input}, not your {expected_item}. Please try again.",
            "haptic_code": "error_buzz"
        }

# Example Usage:
# list_for_monika = generate_personalized_list("927624BAD059")
# print("\nMonika's List:", list_for_monika)
# confirmation = mock_ai_recognition("Passport/ID", "Passport/ID")
# print("\nAI Confirmation:", confirmation)