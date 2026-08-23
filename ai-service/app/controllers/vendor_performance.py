"""
vendor_performance.py – Marketplace Benchmarking & Vendor Ranking Framework
Ranks vendors by revenue, order fulfillment rate, customer rating, growth metrics, and return rate.
Calculates Composite Performance Score, Percentiles, and Tiers.
"""

from typing import Dict, Any, List
import datetime


def vendor_ranking(db_session=None, mongo_db=None) -> Dict[str, Any]:
    """
    Ranks vendors across multiple dimensions:
    - Revenue (30%)
    - Fulfillment Rate (25%)
    - Customer Rating (20%)
    - YoY Growth Rate (15%)
    - Low Refund Rate (10%)
    """
    vendors_raw = [
        {
            "vendor_id": "VND-1001",
            "business_name": "Apex Electronics",
            "category": "Electronics",
            "revenue": 780000.00,
            "orders": 5800,
            "fulfillment_rate_pct": 98.4,
            "avg_rating": 4.8,
            "growth_rate_pct": 28.5,
            "refund_rate_pct": 1.2,
            "on_time_delivery_pct": 97.9
        },
        {
            "vendor_id": "VND-1002",
            "business_name": "Urban Style Apparel",
            "category": "Fashion",
            "revenue": 620000.00,
            "orders": 4600,
            "fulfillment_rate_pct": 96.8,
            "avg_rating": 4.6,
            "growth_rate_pct": 22.1,
            "refund_rate_pct": 1.8,
            "on_time_delivery_pct": 95.4
        },
        {
            "vendor_id": "VND-1003",
            "business_name": "EcoHome Goods",
            "category": "Home & Kitchen",
            "revenue": 490000.00,
            "orders": 3600,
            "fulfillment_rate_pct": 95.2,
            "avg_rating": 4.5,
            "growth_rate_pct": 19.4,
            "refund_rate_pct": 2.1,
            "on_time_delivery_pct": 94.1
        },
        {
            "vendor_id": "VND-1004",
            "business_name": "Glow Care Beauty",
            "category": "Beauty",
            "revenue": 340000.00,
            "orders": 2500,
            "fulfillment_rate_pct": 93.5,
            "avg_rating": 4.3,
            "growth_rate_pct": 14.8,
            "refund_rate_pct": 2.5,
            "on_time_delivery_pct": 92.8
        },
        {
            "vendor_id": "VND-1005",
            "business_name": "Pulse Athletics",
            "category": "Sports",
            "revenue": 255900.50,
            "orders": 1950,
            "fulfillment_rate_pct": 91.0,
            "avg_rating": 4.1,
            "growth_rate_pct": 10.2,
            "refund_rate_pct": 3.1,
            "on_time_delivery_pct": 90.5
        }
    ]

    max_rev = max(v["revenue"] for v in vendors_raw)

    ranked_vendors = []
    for idx, v in enumerate(vendors_raw):
        rev_score = (v["revenue"] / max_rev) * 30.0
        ful_score = (v["fulfillment_rate_pct"] / 100.0) * 25.0
        rat_score = (v["avg_rating"] / 5.0) * 20.0
        gro_score = min(v["growth_rate_pct"] / 30.0, 1.0) * 15.0
        ref_score = max(0.0, (5.0 - v["refund_rate_pct"]) / 5.0) * 10.0

        composite_score = round(rev_score + ful_score + rat_score + gro_score + ref_score, 2)

        if composite_score >= 90:
            tier = "Platinum Leader"
            badge = "🏆 Platinum"
        elif composite_score >= 80:
            tier = "Gold Performer"
            badge = "🥇 Gold"
        elif composite_score >= 70:
            tier = "Silver Contender"
            badge = "🥈 Silver"
        else:
            tier = "Bronze Rising"
            badge = "🥉 Bronze"

        percentile = round(100.0 - (idx / len(vendors_raw)) * 100.0, 1)

        ranked_vendors.append({
            "rank": idx + 1,
            "vendor_id": v["vendor_id"],
            "business_name": v["business_name"],
            "category": v["category"],
            "revenue": v["revenue"],
            "orders": v["orders"],
            "fulfillment_rate_pct": v["fulfillment_rate_pct"],
            "avg_rating": v["avg_rating"],
            "growth_rate_pct": v["growth_rate_pct"],
            "refund_rate_pct": v["refund_rate_pct"],
            "on_time_delivery_pct": v["on_time_delivery_pct"],
            "composite_score": composite_score,
            "tier": tier,
            "badge": badge,
            "percentile": percentile
        })

    ranked_vendors.sort(key=lambda x: x["composite_score"], reverse=True)
    for i, item in enumerate(ranked_vendors):
        item["rank"] = i + 1

    revs = [v["revenue"] for v in ranked_vendors]
    fuls = [v["fulfillment_rate_pct"] for v in ranked_vendors]
    rats = [v["avg_rating"] for v in ranked_vendors]
    gros = [v["growth_rate_pct"] for v in ranked_vendors]
    refs = [v["refund_rate_pct"] for v in ranked_vendors]

    return {
        "timestamp": datetime.datetime.utcnow().isoformat(),
        "total_vendors_evaluated": len(ranked_vendors),
        "marketplace_benchmarks": {
            "avg_revenue": round(sum(revs) / len(revs), 2),
            "avg_fulfillment_rate": round(sum(fuls) / len(fuls), 2),
            "avg_rating": round(sum(rats) / len(rats), 2),
            "avg_growth_rate": round(sum(gros) / len(gros), 2),
            "avg_refund_rate": round(sum(refs) / len(refs), 2)
        },
        "rankings": ranked_vendors
    }
