import requests
import sys
import json
from datetime import datetime

class ResumeAnalyzerTester:
    def __init__(self, base_url="https://resource-loader-fix.preview.emergentagent.com"):
        self.base_url = base_url
        self.api_url = f"{base_url}/api"
        self.tests_run = 0
        self.tests_passed = 0
        self.test_results = []

    def log_test(self, name, success, details=""):
        """Log test result"""
        self.tests_run += 1
        if success:
            self.tests_passed += 1
        
        result = {
            "test": name,
            "status": "PASS" if success else "FAIL",
            "details": details,
            "timestamp": datetime.now().isoformat()
        }
        self.test_results.append(result)
        
        status_icon = "✅" if success else "❌"
        print(f"{status_icon} {name}: {details}")

    def test_root_endpoint(self):
        """Test the root API endpoint"""
        try:
            response = requests.get(f"{self.api_url}/", timeout=10)
            success = response.status_code == 200
            details = f"Status: {response.status_code}"
            if success:
                data = response.json()
                details += f", Message: {data.get('message', 'No message')}"
            self.log_test("Root Endpoint", success, details)
            return success
        except Exception as e:
            self.log_test("Root Endpoint", False, f"Error: {str(e)}")
            return False

    def test_analyze_endpoint_validation(self):
        """Test analyze endpoint input validation"""
        test_cases = [
            {"data": {}, "expected": 422, "name": "Empty request"},
            {"data": {"resume_text": ""}, "expected": 422, "name": "Missing job description"},
            {"data": {"job_description": ""}, "expected": 422, "name": "Missing resume text"},
            {"data": {"resume_text": "", "job_description": ""}, "expected": 400, "name": "Empty fields"}
        ]
        
        all_passed = True
        for case in test_cases:
            try:
                response = requests.post(
                    f"{self.api_url}/analyze", 
                    json=case["data"], 
                    timeout=30
                )
                success = response.status_code == case["expected"]
                details = f"Expected {case['expected']}, got {response.status_code}"
                self.log_test(f"Validation - {case['name']}", success, details)
                if not success:
                    all_passed = False
            except Exception as e:
                self.log_test(f"Validation - {case['name']}", False, f"Error: {str(e)}")
                all_passed = False
        
        return all_passed

    def test_analyze_endpoint_success(self):
        """Test successful resume analysis"""
        sample_resume = """
        John Doe
        Software Engineer
        
        Experience:
        - 5 years of Python development
        - React and JavaScript expertise
        - AWS cloud services
        - Docker and Kubernetes
        
        Skills: Python, React, JavaScript, AWS, Docker, Kubernetes, FastAPI, MongoDB
        
        Education: BS Computer Science
        """
        
        sample_job_description = """
        Senior Software Engineer
        
        Requirements:
        - 3+ years Python experience
        - React/JavaScript skills
        - Cloud experience (AWS preferred)
        - Container technologies (Docker, Kubernetes)
        - FastAPI or similar framework experience
        - Database experience (MongoDB, PostgreSQL)
        
        Responsibilities:
        - Build scalable web applications
        - Work with cloud infrastructure
        - Collaborate with cross-functional teams
        """
        
        try:
            print("🔍 Testing resume analysis (this may take 10-15 seconds)...")
            response = requests.post(
                f"{self.api_url}/analyze",
                json={
                    "resume_text": sample_resume,
                    "job_description": sample_job_description
                },
                timeout=60  # Increased timeout for LLM processing
            )
            
            success = response.status_code == 200
            if success:
                data = response.json()
                # Validate response structure
                required_fields = [
                    "id", "match_score", "keyword_analysis", "ats_analysis", 
                    "strength_weakness", "recommendations", "summary", "timestamp"
                ]
                
                missing_fields = [field for field in required_fields if field not in data]
                if missing_fields:
                    success = False
                    details = f"Missing fields: {missing_fields}"
                else:
                    # Validate nested structures
                    keyword_fields = ["matching_keywords", "missing_keywords", "additional_resume_keywords"]
                    ats_fields = ["score", "formatting_issues", "improvements"]
                    strength_fields = ["strengths", "weaknesses"]
                    
                    validation_errors = []
                    
                    for field in keyword_fields:
                        if field not in data.get("keyword_analysis", {}):
                            validation_errors.append(f"keyword_analysis.{field}")
                    
                    for field in ats_fields:
                        if field not in data.get("ats_analysis", {}):
                            validation_errors.append(f"ats_analysis.{field}")
                    
                    for field in strength_fields:
                        if field not in data.get("strength_weakness", {}):
                            validation_errors.append(f"strength_weakness.{field}")
                    
                    if validation_errors:
                        success = False
                        details = f"Invalid structure: {validation_errors}"
                    else:
                        details = f"Match Score: {data['match_score']}%, ATS Score: {data['ats_analysis']['score']}%"
                        # Store analysis ID for later tests
                        self.analysis_id = data.get("id")
            else:
                try:
                    error_data = response.json()
                    details = f"Status: {response.status_code}, Error: {error_data.get('detail', 'Unknown error')}"
                except:
                    details = f"Status: {response.status_code}, Response: {response.text[:200]}"
            
            self.log_test("Resume Analysis", success, details)
            return success
            
        except requests.exceptions.Timeout:
            self.log_test("Resume Analysis", False, "Request timed out (LLM processing took too long)")
            return False
        except Exception as e:
            self.log_test("Resume Analysis", False, f"Error: {str(e)}")
            return False

    def test_get_analyses(self):
        """Test getting list of analyses"""
        try:
            response = requests.get(f"{self.api_url}/analyses", timeout=10)
            success = response.status_code == 200
            if success:
                data = response.json()
                details = f"Retrieved {len(data)} analyses"
            else:
                details = f"Status: {response.status_code}"
            self.log_test("Get Analyses List", success, details)
            return success
        except Exception as e:
            self.log_test("Get Analyses List", False, f"Error: {str(e)}")
            return False

    def test_get_specific_analysis(self):
        """Test getting specific analysis by ID"""
        if not hasattr(self, 'analysis_id') or not self.analysis_id:
            self.log_test("Get Specific Analysis", False, "No analysis ID available (previous test failed)")
            return False
        
        try:
            response = requests.get(f"{self.api_url}/analyses/{self.analysis_id}", timeout=10)
            success = response.status_code == 200
            if success:
                data = response.json()
                details = f"Retrieved analysis with ID: {self.analysis_id}"
            else:
                details = f"Status: {response.status_code}"
            self.log_test("Get Specific Analysis", success, details)
            return success
        except Exception as e:
            self.log_test("Get Specific Analysis", False, f"Error: {str(e)}")
            return False

    def test_status_endpoints(self):
        """Test status check endpoints"""
        # Test POST /status
        try:
            response = requests.post(
                f"{self.api_url}/status",
                json={"client_name": "test_client"},
                timeout=10
            )
            success = response.status_code == 200
            details = f"Status: {response.status_code}"
            self.log_test("Create Status Check", success, details)
        except Exception as e:
            self.log_test("Create Status Check", False, f"Error: {str(e)}")
            success = False
        
        # Test GET /status
        try:
            response = requests.get(f"{self.api_url}/status", timeout=10)
            get_success = response.status_code == 200
            if get_success:
                data = response.json()
                details = f"Retrieved {len(data)} status checks"
            else:
                details = f"Status: {response.status_code}"
            self.log_test("Get Status Checks", get_success, details)
        except Exception as e:
            self.log_test("Get Status Checks", False, f"Error: {str(e)}")
            get_success = False
        
        return success and get_success

    def run_all_tests(self):
        """Run all backend tests"""
        print("🚀 Starting Resume Analyzer Backend Tests")
        print(f"📍 Testing API at: {self.api_url}")
        print("=" * 60)
        
        # Run tests in order
        self.test_root_endpoint()
        self.test_analyze_endpoint_validation()
        self.test_analyze_endpoint_success()
        self.test_get_analyses()
        self.test_get_specific_analysis()
        self.test_status_endpoints()
        
        # Print summary
        print("\n" + "=" * 60)
        print(f"📊 Test Summary: {self.tests_passed}/{self.tests_run} tests passed")
        
        if self.tests_passed == self.tests_run:
            print("🎉 All backend tests passed!")
            return True
        else:
            print("⚠️  Some backend tests failed")
            failed_tests = [r for r in self.test_results if r["status"] == "FAIL"]
            print("\nFailed tests:")
            for test in failed_tests:
                print(f"  ❌ {test['test']}: {test['details']}")
            return False

def main():
    tester = ResumeAnalyzerTester()
    success = tester.run_all_tests()
    
    # Save detailed results
    with open("/app/backend_test_results.json", "w") as f:
        json.dump({
            "summary": {
                "total_tests": tester.tests_run,
                "passed_tests": tester.tests_passed,
                "success_rate": f"{(tester.tests_passed/tester.tests_run)*100:.1f}%" if tester.tests_run > 0 else "0%",
                "timestamp": datetime.now().isoformat()
            },
            "test_results": tester.test_results
        }, f, indent=2)
    
    return 0 if success else 1

if __name__ == "__main__":
    sys.exit(main())