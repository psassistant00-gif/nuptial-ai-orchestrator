import requests
import sys
import json
from datetime import datetime

class WeddingAPITester:
    def __init__(self, base_url="https://luxury-wedding-ai.preview.emergentagent.com"):
        self.base_url = base_url
        self.api_url = f"{base_url}/api"
        self.token = None
        self.user_id = None
        self.wedding_id = None
        self.guest_id = None
        self.vendor_id = None
        self.tests_run = 0
        self.tests_passed = 0
        self.errors = []

    def run_test(self, name, method, endpoint, expected_status, data=None, skip_auth=False):
        """Run a single API test"""
        url = f"{self.api_url}/{endpoint}"
        headers = {'Content-Type': 'application/json'}
        
        if self.token and not skip_auth:
            headers['Authorization'] = f'Bearer {self.token}'

        self.tests_run += 1
        print(f"\n🔍 Testing {name}...")
        
        try:
            if method == 'GET':
                response = requests.get(url, headers=headers, timeout=10)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=headers, timeout=10)
            elif method == 'PUT':
                response = requests.put(url, json=data, headers=headers, timeout=10)
            elif method == 'DELETE':
                response = requests.delete(url, headers=headers, timeout=10)

            success = response.status_code == expected_status
            if success:
                self.tests_passed += 1
                print(f"✅ {name} - Status: {response.status_code}")
                try:
                    return True, response.json()
                except:
                    return True, {}
            else:
                error_msg = f"❌ {name} - Expected {expected_status}, got {response.status_code}"
                print(error_msg)
                try:
                    print(f"Response: {response.json()}")
                except:
                    print(f"Response text: {response.text[:200]}")
                self.errors.append(error_msg)
                return False, {}

        except Exception as e:
            error_msg = f"❌ {name} - Error: {str(e)}"
            print(error_msg)
            self.errors.append(error_msg)
            return False, {}

    def test_api_health(self):
        """Test API health endpoint"""
        success, response = self.run_test(
            "API Health Check",
            "GET",
            "",
            200,
            skip_auth=True
        )
        return success

    def test_user_registration(self):
        """Test user registration"""
        test_email = f"test_user_{datetime.now().strftime('%H%M%S')}@pspl.com"
        success, response = self.run_test(
            "User Registration",
            "POST",
            "auth/register",
            200,
            data={
                "email": test_email,
                "password": "TestPass123!",
                "name": "Test Wedding Planner"
            },
            skip_auth=True
        )
        
        if success and 'token' in response:
            self.token = response['token']
            self.user_id = response['user']['id']
            print(f"✅ Registration successful - Token: {self.token[:20]}...")
            return True
        return False

    def test_user_login(self):
        """Test user login - use the same credentials from registration"""
        if not self.token:
            return False
            
        # Test with wrong password to ensure validation
        success, _ = self.run_test(
            "Login with Wrong Password",
            "POST", 
            "auth/login",
            401,
            data={
                "email": "test@pspl.com",
                "password": "wrongpass"
            },
            skip_auth=True
        )
        return success

    def test_get_user_profile(self):
        """Test getting current user profile"""
        success, response = self.run_test(
            "Get User Profile",
            "GET",
            "auth/me",
            200
        )
        return success and 'email' in response

    def test_create_wedding(self):
        """Test creating a wedding"""
        success, response = self.run_test(
            "Create Wedding",
            "POST",
            "weddings",
            200,
            data={
                "title": "The Royal Celebration",
                "couple_names": "Rajesh & Priya",
                "wedding_date": "2024-12-15",
                "location": "Udaipur Palace, Rajasthan"
            }
        )
        
        if success and 'id' in response:
            self.wedding_id = response['id']
            print(f"✅ Wedding created - ID: {self.wedding_id}")
            return True
        return False

    def test_get_weddings(self):
        """Test retrieving user's weddings"""
        success, response = self.run_test(
            "Get All Weddings",
            "GET",
            "weddings",
            200
        )
        return success and isinstance(response, list)

    def test_get_wedding_by_id(self):
        """Test getting specific wedding"""
        if not self.wedding_id:
            return False
            
        success, response = self.run_test(
            "Get Wedding by ID",
            "GET",
            f"weddings/{self.wedding_id}",
            200
        )
        return success and response.get('id') == self.wedding_id

    def test_create_guest(self):
        """Test creating a guest with full details"""
        if not self.wedding_id:
            return False
            
        success, response = self.run_test(
            "Create Guest with Full Details",
            "POST",
            "guests",
            200,
            data={
                "wedding_id": self.wedding_id,
                "name": "Amit Sharma",
                "email": "amit.sharma@email.com",
                "phone": "+91-9876543210",
                "rsvp_status": "confirmed",
                "guest_count": 2,
                "flight_number": "AI101",
                "arrival_date": "2024-12-14",
                "arrival_time": "18:30",
                "hotel_name": "Taj Lake Palace",
                "room_number": "201A",
                "pickup_required": True,
                "pickup_time": "19:00",
                "notes": "Vegetarian meals required"
            }
        )
        
        if success and 'id' in response:
            self.guest_id = response['id']
            print(f"✅ Guest created - ID: {self.guest_id}")
            return True
        return False

    def test_get_guests(self):
        """Test retrieving guests for wedding"""
        if not self.wedding_id:
            return False
            
        success, response = self.run_test(
            "Get Wedding Guests",
            "GET", 
            f"guests/{self.wedding_id}",
            200
        )
        return success and isinstance(response, list)

    def test_update_guest(self):
        """Test updating guest information"""
        if not self.guest_id:
            return False
            
        success, response = self.run_test(
            "Update Guest",
            "PUT",
            f"guests/{self.guest_id}",
            200,
            data={
                "name": "Amit Sharma Updated",
                "rsvp_status": "confirmed",
                "guest_count": 3,
                "pickup_time": "20:00"
            }
        )
        return success and response.get('name') == "Amit Sharma Updated"

    def test_create_vendor(self):
        """Test creating a vendor with payment details"""
        if not self.wedding_id:
            return False
            
        success, response = self.run_test(
            "Create Vendor with Payment Details",
            "POST",
            "vendors",
            200,
            data={
                "wedding_id": self.wedding_id,
                "name": "Royal Catering Services",
                "category": "Catering",
                "contact_person": "Chef Raman",
                "email": "raman@royalcatering.com",
                "phone": "+91-9123456789",
                "total_amount": 500000.0,
                "amount_paid": 150000.0,
                "setup_time": "6:00 AM - Wedding Day",
                "notes": "Specialty in Rajasthani cuisine",
                "contract_url": "https://docs.google.com/document/d/contract123"
            }
        )
        
        if success and 'id' in response:
            self.vendor_id = response['id']
            print(f"✅ Vendor created - ID: {self.vendor_id}")
            return True
        return False

    def test_get_vendors(self):
        """Test retrieving vendors for wedding"""
        if not self.wedding_id:
            return False
            
        success, response = self.run_test(
            "Get Wedding Vendors",
            "GET",
            f"vendors/{self.wedding_id}",
            200
        )
        return success and isinstance(response, list)

    def test_update_vendor(self):
        """Test updating vendor information"""
        if not self.vendor_id:
            return False
            
        success, response = self.run_test(
            "Update Vendor Payment",
            "PUT",
            f"vendors/{self.vendor_id}",
            200,
            data={
                "amount_paid": 250000.0,
                "notes": "Updated payment received - Balance due: 250000"
            }
        )
        return success and response.get('amount_paid') == 250000.0

    def test_delete_guest(self):
        """Test deleting a guest"""
        if not self.guest_id:
            return False
            
        success, response = self.run_test(
            "Delete Guest",
            "DELETE",
            f"guests/{self.guest_id}",
            200
        )
        return success

    def test_delete_vendor(self):
        """Test deleting a vendor"""
        if not self.vendor_id:
            return False
            
        success, response = self.run_test(
            "Delete Vendor",
            "DELETE",
            f"vendors/{self.vendor_id}",
            200
        )
        return success

    def test_ai_insights(self):
        """Test AI insights endpoint"""
        success, response = self.run_test(
            "AI Insights Generation",
            "POST",
            "ai/insights",
            200,
            data={
                "prompt": "Suggest elegant menu options for a luxury wedding in Udaipur with 150 guests",
                "context": {"wedding_type": "luxury", "location": "Udaipur", "guest_count": 150}
            }
        )
        return success and 'insight' in response

def main():
    print("🏰 Wedding Operations API Testing Suite")
    print("=" * 50)
    
    tester = WeddingAPITester()
    
    # Test sequence
    test_results = []
    
    # Basic API tests
    test_results.append(("API Health", tester.test_api_health()))
    test_results.append(("User Registration", tester.test_user_registration()))
    test_results.append(("User Login (Wrong Password)", tester.test_user_login()))
    test_results.append(("Get User Profile", tester.test_get_user_profile()))
    
    # Wedding management tests
    test_results.append(("Create Wedding", tester.test_create_wedding()))
    test_results.append(("Get All Weddings", tester.test_get_weddings()))
    test_results.append(("Get Wedding by ID", tester.test_get_wedding_by_id()))
    
    # Guest management tests
    test_results.append(("Create Guest", tester.test_create_guest()))
    test_results.append(("Get Guests", tester.test_get_guests()))
    test_results.append(("Update Guest", tester.test_update_guest()))
    
    # Vendor management tests
    test_results.append(("Create Vendor", tester.test_create_vendor()))
    test_results.append(("Get Vendors", tester.test_get_vendors()))
    test_results.append(("Update Vendor", tester.test_update_vendor()))
    
    # Cleanup tests
    test_results.append(("Delete Guest", tester.test_delete_guest()))
    test_results.append(("Delete Vendor", tester.test_delete_vendor()))
    
    # AI features test
    test_results.append(("AI Insights", tester.test_ai_insights()))
    
    # Print results
    print(f"\n📊 Test Results Summary")
    print("=" * 30)
    print(f"Total Tests: {tester.tests_run}")
    print(f"Passed: {tester.tests_passed}")
    print(f"Failed: {len(tester.errors)}")
    print(f"Success Rate: {(tester.tests_passed / tester.tests_run * 100):.1f}%")
    
    if tester.errors:
        print(f"\n❌ Failed Tests:")
        for error in tester.errors:
            print(f"  • {error}")
    
    # Test context for frontend testing
    print(f"\n🔑 Test Data for Frontend Testing:")
    print(f"  • Wedding ID: {tester.wedding_id}")
    print(f"  • User Token: {tester.token[:20] if tester.token else 'None'}...")
    
    return 0 if len(tester.errors) == 0 else 1

if __name__ == "__main__":
    sys.exit(main())