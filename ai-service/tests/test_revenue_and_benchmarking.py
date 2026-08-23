"""
test_revenue_and_benchmarking.py – Unit Tests for Analytics Controllers
"""

import sys
import os
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))

from app.controllers.analytics import compute_revenue_analysis
from app.controllers.vendor_performance import vendor_ranking


def test_revenue_analysis_computation():
    res = compute_revenue_analysis()
    assert res["summary"]["gmv"] > 0
    assert res["summary"]["net_profit"] > 0
    assert res["summary"]["profit_margin_pct"] == 25.0
    assert len(res["vendor_revenue"]) == 5
    assert len(res["regional_revenue"]) == 5
    assert len(res["category_revenue"]) == 5


def test_vendor_ranking_algorithm():
    res = vendor_ranking()
    rankings = res["rankings"]
    assert len(rankings) == 5
    # Verify rankings are strictly descending by composite score
    for i in range(len(rankings) - 1):
        assert rankings[i]["composite_score"] >= rankings[i + 1]["composite_score"]
        assert rankings[i]["rank"] == i + 1

    top_vendor = rankings[0]
    assert "Platinum" in top_vendor["badge"]
    assert top_vendor["composite_score"] >= 90.0
