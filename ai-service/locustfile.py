"""
locustfile.py - ShopSense Milestone 4 Performance & Load Testing Suite
Production Locust file with realistic user personas, JWT authentication,
and comprehensive failure/exception tracking.

Usage (Web UI):
    locust -f locustfile.py --host=http://localhost:8000

Usage (Headless - 10 users):
    locust -f locustfile.py --headless -u 10 -r 2 --run-time 60s \
           --host http://localhost:8000 --csv results_10u --html report_10u.html

Usage (Headless - 50 users):
    locust -f locustfile.py --headless -u 50 -r 10 --run-time 60s \
           --host http://localhost:8000 --csv results_50u --html report_50u.html

Usage (Headless - 100 users):
    locust -f locustfile.py --headless -u 100 -r 20 --run-time 60s \
           --host http://localhost:8000 --csv results_100u --html report_100u.html

Environment Variables:
    SHOP_SENSE_BASE_URL       - Override base URL
    SHOP_SENSE_TEST_EMAIL     - Login email (default: admin@shopsense.com)
    SHOP_SENSE_TEST_PASSWORD  - Login password (default: ShopSense@2024)
"""

import os
import json
import logging
import traceback
from collections import defaultdict
try:
    import locust  # type: ignore # pyright: ignore
    from locust import HttpUser, task, between, events  # type: ignore # pyright: ignore
except Exception:
    class HttpUser: pass
    def task(*a, **kw): return lambda f: f
    def between(*a, **kw): return lambda: 1
    class _DummyEvent:
        def add_listener(self, f): return f
    class _DummyGroup:
        request = _DummyEvent()
        user_error = _DummyEvent()
        test_start = _DummyEvent()
        test_stop = _DummyEvent()
    events = _DummyGroup()

# ─────────────────────────────────────────────────────────────────────────────
# Failure & Exception Tracking
# ─────────────────────────────────────────────────────────────────────────────

_failure_counts: dict = defaultdict(int)
_exception_list: list = []
_total_requests: int = 0
_total_failures: int = 0

logger = logging.getLogger("shopsense.locust")


def _get_auth_token(client) -> str:
    """Login and return JWT access token, or empty string on failure."""
    email = os.getenv("SHOP_SENSE_TEST_EMAIL", "admin@shopsense.com")
    password = os.getenv("SHOP_SENSE_TEST_PASSWORD", "ShopSense@2024")
    try:
        resp = client.post(
            "/api/auth/login",
            json={"email": email, "password": password},
            name="/api/auth/login [setup]",
            catch_response=True,
        )
        if resp.status_code == 200:
            data = resp.json()
            token = (data.get("token")
                     or data.get("access_token")
                     or data.get("data", {}).get("token", ""))
            resp.success()
            return token
        else:
            resp.failure(f"Login failed: {resp.status_code}")
            return ""
    except Exception as e:
        logger.warning(f"Login error: {e}")
        return ""


# ─────────────────────────────────────────────────────────────────────────────
# User Persona 1: Anonymous Visitor (no auth)
# Weight=2 – represents ~16% of load
# ─────────────────────────────────────────────────────────────────────────────

class AnonymousUser(HttpUser):
    """
    Unauthenticated visitors browsing public product catalog.
    Tests: health, public product listing, root endpoint.
    """
    weight = 2
    wait_time = between(1, 3)

    @task(5)
    def health_check(self):
        with self.client.get("/health", catch_response=True, name="/health") as resp:
            if resp.status_code == 200:
                data = resp.json()
                if data.get("status") != "healthy":
                    resp.failure("Health status not 'healthy'")
                else:
                    resp.success()

    @task(3)
    def health_database_check(self):
        self.client.get("/health/database", name="/health/database")

    @task(4)
    def browse_products(self):
        self.client.get("/api/products", name="/api/products [list]")

    @task(2)
    def view_root(self):
        self.client.get("/", name="/ [root]")


# ─────────────────────────────────────────────────────────────────────────────
# User Persona 2: Customer (authenticated)
# Weight=4 – represents ~33% of load
# ─────────────────────────────────────────────────────────────────────────────

class CustomerUser(HttpUser):
    """
    Authenticated customers browsing products, checking recommendations,
    viewing order history and notifications.
    """
    weight = 4
    wait_time = between(2, 5)

    def on_start(self):
        self.token = _get_auth_token(self.client)
        self.headers = {"Authorization": f"Bearer {self.token}"} if self.token else {}

    @task(5)
    def browse_products(self):
        self.client.get("/api/products", name="/api/products [browse]", headers=self.headers)

    @task(3)
    def view_product_detail(self):
        self.client.get("/api/products?limit=1", name="/api/products [detail]", headers=self.headers)

    @task(3)
    def get_recommendations(self):
        self.client.get("/api/analytics/recommendations",
                        name="/api/analytics/recommendations [customer]",
                        headers=self.headers)

    @task(2)
    def check_order_history(self):
        self.client.get("/api/orders", name="/api/orders [history]", headers=self.headers)

    @task(2)
    def check_notifications(self):
        self.client.get("/api/notifications", name="/api/notifications", headers=self.headers)

    @task(1)
    def health_check(self):
        self.client.get("/health", name="/health [customer bg]")


# ─────────────────────────────────────────────────────────────────────────────
# User Persona 3: Vendor (authenticated – product/inventory management)
# Weight=3 – represents ~25% of load
# ─────────────────────────────────────────────────────────────────────────────

class VendorUser(HttpUser):
    """
    Authenticated vendors managing products, checking inventory,
    and reviewing vendor-specific analytics.
    """
    weight = 3
    wait_time = between(2, 6)

    def on_start(self):
        self.token = _get_auth_token(self.client)
        self.headers = {"Authorization": f"Bearer {self.token}"} if self.token else {}

    @task(4)
    def view_my_products(self):
        self.client.get("/api/products", name="/api/products [vendor]", headers=self.headers)

    @task(4)
    def check_inventory(self):
        self.client.get("/api/inventory", name="/api/inventory [vendor]", headers=self.headers)

    @task(3)
    def vendor_analytics(self):
        self.client.get("/api/analytics/vendors", name="/api/analytics/vendors", headers=self.headers)

    @task(2)
    def inventory_analytics(self):
        self.client.get("/api/analytics/inventory", name="/api/analytics/inventory", headers=self.headers)

    @task(2)
    def check_orders(self):
        self.client.get("/api/orders", name="/api/orders [vendor]", headers=self.headers)

    @task(1)
    def check_notifications(self):
        self.client.get("/api/notifications", name="/api/notifications [vendor]", headers=self.headers)


# ─────────────────────────────────────────────────────────────────────────────
# User Persona 4: Admin (platform analytics & management)
# Weight=1 – represents ~8% of load
# ─────────────────────────────────────────────────────────────────────────────

class AdminUser(HttpUser):
    """
    Platform admins monitoring revenue, customer analytics,
    vendor management, and platform health.
    """
    weight = 1
    wait_time = between(3, 8)

    def on_start(self):
        self.token = _get_auth_token(self.client)
        self.headers = {"Authorization": f"Bearer {self.token}"} if self.token else {}

    @task(5)
    def revenue_analytics(self):
        self.client.get("/api/analytics/revenue", name="/api/analytics/revenue", headers=self.headers)

    @task(4)
    def sales_analytics(self):
        self.client.get("/api/analytics/sales", name="/api/analytics/sales", headers=self.headers)

    @task(4)
    def customer_analytics(self):
        self.client.get("/api/analytics/customers", name="/api/analytics/customers", headers=self.headers)

    @task(3)
    def vendor_management(self):
        self.client.get("/api/vendors", name="/api/vendors [admin]", headers=self.headers)

    @task(2)
    def view_all_orders(self):
        self.client.get("/api/orders", name="/api/orders [admin]", headers=self.headers)

    @task(2)
    def support_tickets(self):
        self.client.get("/api/support", name="/api/support", headers=self.headers)

    @task(1)
    def health_check(self):
        self.client.get("/health", name="/health [admin]")
        self.client.get("/health/database", name="/health/database [admin]")


# ─────────────────────────────────────────────────────────────────────────────
# User Persona 5: Analytics Pipeline (heavy AI/ML endpoints)
# Weight=2 – represents ~16% of load
# ─────────────────────────────────────────────────────────────────────────────

class AnalyticsUser(HttpUser):
    """
    BI pipeline jobs and dashboard consumers hitting
    forecasting, segmentation, and validation endpoints.
    """
    weight = 2
    wait_time = between(5, 15)

    def on_start(self):
        self.token = _get_auth_token(self.client)
        self.headers = {"Authorization": f"Bearer {self.token}"} if self.token else {}

    @task(4)
    def forecast_analytics(self):
        self.client.get("/api/analytics/forecast",
                        name="/api/analytics/forecast", headers=self.headers)

    @task(4)
    def revenue_analytics(self):
        self.client.get("/api/analytics/revenue",
                        name="/api/analytics/revenue [analytics]", headers=self.headers)

    @task(3)
    def customer_segmentation(self):
        self.client.get("/api/analytics/customers",
                        name="/api/analytics/customers [segmentation]", headers=self.headers)

    @task(3)
    def recommendations_analytics(self):
        self.client.get("/api/analytics/recommendations",
                        name="/api/analytics/recommendations [analytics]", headers=self.headers)

    @task(2)
    def inventory_intelligence(self):
        self.client.get("/api/analytics/inventory",
                        name="/api/analytics/inventory [analytics]", headers=self.headers)

    @task(2)
    def mlflow_experiments(self):
        self.client.get("/api/mlflow/experiments",
                        name="/api/mlflow/experiments", headers=self.headers)

    @task(1)
    def validate_forecast_model(self):
        self.client.get("/api/ai/validate/forecast",
                        name="/api/ai/validate/forecast", headers=self.headers)

    @task(1)
    def validate_segmentation_model(self):
        self.client.get("/api/ai/validate/segmentation",
                        name="/api/ai/validate/segmentation", headers=self.headers)


# ─────────────────────────────────────────────────────────────────────────────
# Event Hooks – Global Failure & Exception Tracking
# ─────────────────────────────────────────────────────────────────────────────

@events.request.add_listener
def on_request(request_type, name, response_time, response_length,
               response, context, exception, **kwargs):
    """Track all requests, failures, and network exceptions."""
    global _total_requests, _total_failures
    _total_requests += 1

    if exception:
        _total_failures += 1
        _failure_counts[name] += 1
        logger.error(f"[EXCEPTION] {request_type} {name} -- {type(exception).__name__}: {exception}")
    elif response is not None:
        response_error = getattr(response, "error", None)
        if response_error:
            _total_failures += 1
            _failure_counts[name] += 1
            logger.warning(f"[FAILURE] {request_type} {name} -- {response_error}")
        elif response.status_code >= 400:
            _total_failures += 1
            _failure_counts[name] += 1
            logger.warning(f"[FAILURE] {request_type} {name} -- HTTP {response.status_code}")


@events.user_error.add_listener
def on_user_error(user_instance, exception, tb, **kwargs):
    """Capture unhandled task exceptions with full traceback."""
    tb_str = "".join(traceback.format_tb(tb))
    _exception_list.append({
        "user": type(user_instance).__name__,
        "exception": f"{type(exception).__name__}: {exception}",
        "traceback": tb_str,
    })
    logger.error(
        f"[USER ERROR] {type(user_instance).__name__} "
        f"raised {type(exception).__name__}: {exception}\n{tb_str}"
    )


@events.test_start.add_listener
def on_test_start(environment, **kwargs):
    """Reset counters at each test run start."""
    global _total_requests, _total_failures
    _total_requests = 0
    _total_failures = 0
    _failure_counts.clear()
    _exception_list.clear()
    print("\n" + "=" * 64)
    print("  ShopSense Milestone 4 – Load Test STARTED")
    print("  User Personas: Anonymous | Customer | Vendor | Admin | Analytics")
    print("=" * 64)


@events.test_stop.add_listener
def on_test_stop(environment, **kwargs):
    """Print full failures & exceptions summary at test end."""
    print("\n" + "=" * 64)
    print("  ShopSense Load Test – FINAL SUMMARY")
    print("=" * 64)
    print(f"  Total Requests : {_total_requests}")
    print(f"  Total Failures : {_total_failures}")
    failure_rate = (_total_failures / _total_requests * 100) if _total_requests else 0
    print(f"  Failure Rate   : {failure_rate:.2f}%")
    status = "PASS ✅" if failure_rate < 5 else "REVIEW ⚠️"
    print(f"  Status         : {status}")

    if _failure_counts:
        print("\n  [FAILURES BY ENDPOINT]")
        print("  " + "-" * 54)
        for endpoint, count in sorted(_failure_counts.items(), key=lambda x: -x[1]):
            print(f"  {count:>5}x  {endpoint}")
    else:
        print("\n  ✅ No failures recorded.")

    if _exception_list:
        print(f"\n  [EXCEPTIONS] {len(_exception_list)} unhandled exception(s):")
        print("  " + "-" * 54)
        for i, err in enumerate(_exception_list, 1):
            print(f"  [{i}] {err['user']}: {err['exception']}")
    else:
        print("\n  ✅ No unhandled exceptions recorded.")

    print("=" * 64 + "\n")
