"""
tests/load_test.py – Locust Performance & Load Testing Suite for ShopSense Analytics
Command to execute:
  locust -f tests/load_test.py --host=http://localhost:8000
Web UI runs at: http://localhost:8089
"""

from locust import HttpUser, task, between


class ShopSenseUser(HttpUser):
    wait_time = between(0.1, 0.5)

    @task(2)
    def get_vendors(self):
        self.client.get("/vendors/")

    @task(3)
    def get_analytics(self):
        self.client.get("/analytics/revenue")

    @task(1)
    def get_rankings(self):
        self.client.get("/vendors/rankings")

    @task(1)
    def get_forecasting(self):
        self.client.get("/forecasting/predict?days_ahead=7")
