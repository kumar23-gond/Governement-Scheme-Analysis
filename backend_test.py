import requests
import sys
import json
from datetime import datetime

class GovAnalyticsAPITester:
    def __init__(self, base_url="https://impactview.preview.emergentagent.com"):
        self.base_url = base_url
        self.api_url = f"{base_url}/api"
        self.tests_run = 0
        self.tests_passed = 0
        self.failed_tests = []
        self.passed_tests = []

    def run_test(self, name, method, endpoint, expected_status, data=None, timeout=30):
        """Run a single API test"""
        url = f"{self.api_url}/{endpoint}"
        headers = {'Content-Type': 'application/json'}

        self.tests_run += 1
        print(f"\n🔍 Testing {name}...")
        print(f"   URL: {url}")
        
        try:
            if method == 'GET':
                response = requests.get(url, headers=headers, timeout=timeout)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=headers, timeout=timeout)

            success = response.status_code == expected_status
            if success:
                self.tests_passed += 1
                self.passed_tests.append(name)
                print(f"✅ Passed - Status: {response.status_code}")
                try:
                    response_data = response.json()
                    if isinstance(response_data, dict):
                        # Print key metrics for verification
                        if 'total_schemes' in response_data:
                            print(f"   📊 Total Schemes: {response_data['total_schemes']}")
                        if 'total_expenditure' in response_data:
                            print(f"   💰 Total Expenditure: ₹{response_data['total_expenditure']:.2f}L")
                        if 'total_beneficiaries' in response_data:
                            print(f"   👥 Total Beneficiaries: {response_data['total_beneficiaries']:,}")
                        if 'schemes_count' in response_data:
                            print(f"   📈 Schemes Loaded: {response_data['schemes_count']}")
                        if 'count' in response_data:
                            print(f"   📋 Records Count: {response_data['count']}")
                        if 'schemes_analyzed' in response_data:
                            print(f"   🔬 Schemes Analyzed: {response_data['schemes_analyzed']}")
                        if 'predictions' in response_data:
                            print(f"   🔮 Predictions Generated: {len(response_data['predictions'])}")
                        if 'districts' in response_data:
                            print(f"   🗺️ Districts Found: {len(response_data['districts'])}")
                except:
                    pass
            else:
                self.failed_tests.append({
                    'name': name,
                    'expected': expected_status,
                    'actual': response.status_code,
                    'error': response.text[:200] if response.text else 'No response body'
                })
                print(f"❌ Failed - Expected {expected_status}, got {response.status_code}")
                print(f"   Error: {response.text[:200]}")

            return success, response.json() if success and response.text else {}

        except requests.exceptions.Timeout:
            self.failed_tests.append({
                'name': name,
                'expected': expected_status,
                'actual': 'TIMEOUT',
                'error': f'Request timed out after {timeout} seconds'
            })
            print(f"❌ Failed - Request timed out after {timeout} seconds")
            return False, {}
        except Exception as e:
            self.failed_tests.append({
                'name': name,
                'expected': expected_status,
                'actual': 'ERROR',
                'error': str(e)
            })
            print(f"❌ Failed - Error: {str(e)}")
            return False, {}

    def test_data_loading(self):
        """Test data loading endpoint"""
        return self.run_test(
            "Data Loading",
            "POST",
            "load-data",
            200,
            timeout=60  # Data loading might take longer
        )

    def test_scheme_stats(self):
        """Test scheme statistics"""
        return self.run_test(
            "Scheme Statistics",
            "GET",
            "schemes/stats",
            200
        )

    def test_get_schemes(self):
        """Test getting schemes with filters"""
        success1, _ = self.run_test(
            "Get All Schemes",
            "GET",
            "schemes?limit=100",
            200
        )
        
        success2, _ = self.run_test(
            "Get Schemes by Category",
            "GET",
            "schemes?category=Education&limit=50",
            200
        )
        
        success3, _ = self.run_test(
            "Get Schemes by Year",
            "GET",
            "schemes?year=2020&limit=50",
            200
        )
        
        return success1 and success2 and success3

    def test_economic_analysis(self):
        """Test economic impact analysis"""
        return self.run_test(
            "Economic Impact Analysis",
            "POST",
            "analysis/economic",
            200,
            data={"year": 2020, "category": "Education"},
            timeout=45  # AI analysis might take longer
        )

    def test_predictive_analysis(self):
        """Test predictive analytics"""
        return self.run_test(
            "Predictive Analysis - Beneficiaries",
            "POST",
            "analysis/predict",
            200,
            data={"metric": "beneficiaries", "periods": 5},
            timeout=45
        )

    def test_negative_impact_analysis(self):
        """Test negative impact analysis"""
        return self.run_test(
            "Negative Impact Analysis",
            "POST",
            "analysis/negative",
            200,
            data={"category": "Agriculture"},
            timeout=45
        )

    def test_districts_data(self):
        """Test districts endpoint"""
        return self.run_test(
            "Districts Data",
            "GET",
            "districts",
            200
        )

    def test_root_endpoint(self):
        """Test root API endpoint"""
        return self.run_test(
            "Root API Endpoint",
            "GET",
            "",
            200
        )

def main():
    print("🚀 Starting GovAnalytics API Testing...")
    print("=" * 60)
    
    tester = GovAnalyticsAPITester()
    
    # Test sequence
    print("\n📊 Phase 1: Basic API Health Check")
    tester.test_root_endpoint()
    
    print("\n📊 Phase 2: Data Loading")
    data_loaded, _ = tester.test_data_loading()
    
    if not data_loaded:
        print("\n❌ Data loading failed - stopping tests")
        print_results(tester)
        return 1
    
    print("\n📊 Phase 3: Core Data APIs")
    tester.test_scheme_stats()
    tester.test_get_schemes()
    tester.test_districts_data()
    
    print("\n📊 Phase 4: Analysis APIs")
    tester.test_economic_analysis()
    tester.test_predictive_analysis()
    tester.test_negative_impact_analysis()
    
    print_results(tester)
    return 0 if tester.tests_passed == tester.tests_run else 1

def print_results(tester):
    print("\n" + "=" * 60)
    print("📊 TEST RESULTS SUMMARY")
    print("=" * 60)
    print(f"✅ Tests Passed: {tester.tests_passed}/{tester.tests_run}")
    print(f"❌ Tests Failed: {len(tester.failed_tests)}")
    
    if tester.passed_tests:
        print(f"\n✅ PASSED TESTS:")
        for test in tester.passed_tests:
            print(f"   • {test}")
    
    if tester.failed_tests:
        print(f"\n❌ FAILED TESTS:")
        for test in tester.failed_tests:
            print(f"   • {test['name']}: Expected {test['expected']}, got {test['actual']}")
            print(f"     Error: {test['error']}")
    
    success_rate = (tester.tests_passed / tester.tests_run * 100) if tester.tests_run > 0 else 0
    print(f"\n📈 Success Rate: {success_rate:.1f}%")

if __name__ == "__main__":
    sys.exit(main())