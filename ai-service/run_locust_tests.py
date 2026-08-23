#!/usr/bin/env python3
"""
run_locust_tests.py - ShopSense Milestone 4 Automated Locust Runner
Executes headless load tests at 10, 50, and 100 concurrent users.
Generates CSV + HTML reports in ./locust_reports/

Usage:
    python run_locust_tests.py
    python run_locust_tests.py --host http://localhost:8000
    python run_locust_tests.py --users 10 50 100 --duration 60

Requirements:
    pip install locust
"""

import os
import sys
import time
import shutil
import argparse
import subprocess
import json
from pathlib import Path
from datetime import datetime

# ── Configuration ──────────────────────────────────────────────────────────────

LOCUST_FILE = Path(__file__).parent / "locustfile.py"
REPORT_DIR = Path(__file__).parent / "locust_reports"

DEFAULT_HOST = os.getenv("SHOP_SENSE_BASE_URL", "http://localhost:8000")
DEFAULT_USERS = [10, 50, 100]
DEFAULT_DURATION = "60s"


def parse_args():
    parser = argparse.ArgumentParser(
        description="ShopSense Locust Load Test Runner"
    )
    parser.add_argument(
        "--host", default=DEFAULT_HOST,
        help=f"Base URL of the API service (default: {DEFAULT_HOST})"
    )
    parser.add_argument(
        "--users", nargs="+", type=int, default=DEFAULT_USERS,
        help=f"Number of concurrent users to test (default: {DEFAULT_USERS})"
    )
    parser.add_argument(
        "--duration", default=DEFAULT_DURATION,
        help=f"Duration of each test run (default: {DEFAULT_DURATION})"
    )
    parser.add_argument(
        "--spawn-rate", type=int, default=None,
        help="Users spawned per second (default: users/5)"
    )
    return parser.parse_args()


def check_locust_installed():
    """Verify Locust is installed and accessible."""
    if not shutil.which("locust"):
        print("❌ Locust not found. Install with: pip install locust")
        sys.exit(1)
    result = subprocess.run(["locust", "--version"], capture_output=True, text=True)
    version = result.stdout.strip() or result.stderr.strip()
    print(f"✅ Locust installed: {version}")


def check_api_health(host: str) -> bool:
    """Check if the API is reachable before running tests."""
    try:
        import urllib.request
        url = f"{host}/health"
        with urllib.request.urlopen(url, timeout=5) as resp:
            data = json.loads(resp.read())
            if data.get("status") in ("healthy", "ok"):
                print(f"✅ API is healthy at {host}")
                return True
            print(f"⚠️  API responded but status={data.get('status')}")
            return True
    except Exception as e:
        print(f"⚠️  API health check failed: {e}")
        print("   Tests will still run – some failures are expected if service is offline.")
        return False


def run_locust_test(host: str, num_users: int, spawn_rate: int, duration: str, report_dir: Path):
    """Execute a single headless Locust test run and return result summary."""
    timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
    csv_prefix = str(report_dir / f"locust_u{num_users}_{timestamp}")
    html_report = str(report_dir / f"locust_u{num_users}_{timestamp}.html")
    log_file = str(report_dir / f"locust_u{num_users}_{timestamp}.log")

    cmd = [
        "locust",
        "-f", str(LOCUST_FILE),
        "--headless",
        f"--users={num_users}",
        f"--spawn-rate={spawn_rate}",
        f"--run-time={duration}",
        f"--host={host}",
        f"--csv={csv_prefix}",
        f"--html={html_report}",
        "--exit-code-on-error=0",
    ]

    print(f"\n{'='*60}")
    print(f"  🚀 Running Locust test: {num_users} users | Spawn rate: {spawn_rate}/s | Duration: {duration}")
    print(f"{'='*60}")
    print(f"  Command: {' '.join(cmd)}")
    print()

    start_time = time.time()

    with open(log_file, "w") as log_f:
        result = subprocess.run(
            cmd,
            stdout=subprocess.PIPE,
            stderr=subprocess.STDOUT,
            text=True,
            timeout=300,  # 5-minute hard timeout
        )
        log_f.write(result.stdout)

    elapsed = time.time() - start_time

    # Print the last 30 lines of output
    lines = result.stdout.strip().splitlines()
    for line in lines[-30:]:
        print(f"  {line}")

    # Parse CSV results if available
    stats_csv = Path(f"{csv_prefix}_stats.csv")
    summary = {
        "users": num_users,
        "duration": duration,
        "spawn_rate": spawn_rate,
        "elapsed_seconds": round(elapsed, 1),
        "return_code": result.returncode,
        "html_report": html_report,
        "csv_prefix": csv_prefix,
    }

    if stats_csv.exists():
        try:
            import csv
            with open(stats_csv) as f:
                reader = csv.DictReader(f)
                rows = list(reader)
                # Aggregated row is typically the last "Aggregated" row
                for row in rows:
                    if "Aggregated" in row.get("Name", ""):
                        summary.update({
                            "total_requests": int(row.get("Request Count", 0)),
                            "failure_count": int(row.get("Failure Count", 0)),
                            "median_response_ms": float(row.get("Median Response Time", 0)),
                            "p95_response_ms": float(row.get("95%", 0)),
                            "p99_response_ms": float(row.get("99%", 0)),
                            "avg_response_ms": float(row.get("Average Response Time", 0)),
                            "max_response_ms": float(row.get("Max Response Time", 0)),
                            "rps": float(row.get("Requests/s", 0)),
                            "failure_rate_pct": round(
                                int(row.get("Failure Count", 0)) /
                                max(int(row.get("Request Count", 1)), 1) * 100, 2
                            ),
                        })
                        break
        except Exception as e:
            print(f"  ⚠️  Could not parse CSV stats: {e}")

    return summary


def print_results_table(summaries: list):
    """Print a formatted results table."""
    print("\n" + "=" * 80)
    print("  SHOPSENSE MILESTONE 4 – LOCUST PERFORMANCE TEST RESULTS")
    print("=" * 80)
    print(f"  {'Users':>6} | {'RPS':>8} | {'Avg(ms)':>8} | {'P95(ms)':>8} | {'P99(ms)':>8} | {'Fail%':>7} | {'Status':>8}")
    print("  " + "-" * 74)

    for s in summaries:
        users = s.get("users", "?")
        rps = f"{s.get('rps', 0):.1f}"
        avg = f"{s.get('avg_response_ms', 0):.0f}"
        p95 = f"{s.get('p95_response_ms', 0):.0f}"
        p99 = f"{s.get('p99_response_ms', 0):.0f}"
        fail_pct = s.get("failure_rate_pct", 0)
        fail_str = f"{fail_pct:.1f}%"
        status = "✅ PASS" if fail_pct < 10 else "⚠️  REVIEW"
        print(f"  {users:>6} | {rps:>8} | {avg:>8} | {p95:>8} | {p99:>8} | {fail_str:>7} | {status:>8}")

    print("=" * 80)


def save_json_results(summaries: list, report_dir: Path):
    """Save machine-readable JSON results."""
    output_path = report_dir / f"performance_results_{datetime.now().strftime('%Y%m%d_%H%M%S')}.json"
    with open(output_path, "w") as f:
        json.dump({
            "timestamp": datetime.now().isoformat(),
            "tool": "Locust",
            "version": "2.19.0",
            "results": summaries,
        }, f, indent=2)
    print(f"\n  📄 JSON results saved: {output_path}")
    return output_path


def main():
    args = parse_args()
    print("╔══════════════════════════════════════════════════════════════╗")
    print("║  ShopSense Milestone 4 – Automated Locust Performance Runner  ║")
    print("╚══════════════════════════════════════════════════════════════╝")
    print(f"  Target Host  : {args.host}")
    print(f"  User Loads   : {args.users}")
    print(f"  Duration Each: {args.duration}")
    print()

    check_locust_installed()
    check_api_health(args.host)

    # Create report directory
    REPORT_DIR.mkdir(parents=True, exist_ok=True)
    print(f"\n  📁 Reports will be saved to: {REPORT_DIR.absolute()}\n")

    summaries = []

    for num_users in args.users:
        spawn_rate = args.spawn_rate or max(1, num_users // 5)
        try:
            summary = run_locust_test(
                host=args.host,
                num_users=num_users,
                spawn_rate=spawn_rate,
                duration=args.duration,
                report_dir=REPORT_DIR,
            )
            summaries.append(summary)
            print(f"\n  ✅ Completed {num_users}-user test.")
            # Cool-down between tests
            if num_users != args.users[-1]:
                print("  ⏳ Cool-down: 10 seconds before next test...")
                time.sleep(10)
        except subprocess.TimeoutExpired:
            print(f"  ❌ Test with {num_users} users timed out after 5 minutes")
        except Exception as e:
            print(f"  ❌ Test with {num_users} users failed: {e}")

    if summaries:
        print_results_table(summaries)
        save_json_results(summaries, REPORT_DIR)

    print(f"\n  📊 HTML Reports: {REPORT_DIR.absolute()}")
    print("  Done! ✅\n")


if __name__ == "__main__":
    main()
