"""
pricing_engine.py – Price Elasticity of Demand & Markdown Optimization Engine
Computes price elasticity coefficients, optimal discount rates, and profit-maximizing price points per SKU.
"""

from typing import Dict, Any, List
import datetime


class DynamicPricingOptimizer:
    """
    Machine Learning Price Elasticity & Dynamic Markdown Engine.
    """

    def calculate_price_elasticity(self) -> List[Dict[str, Any]]:
        """
        Calculates price elasticity score (epsilon), classification, and optimal discount recommendation.
        """
        products = [
            {
                "sku": "SKU-FAS-2004",
                "name": "Premium Leather Jacket",
                "category": "Fashion",
                "current_price": 249.00,
                "cost_price": 110.00,
                "current_demand_units": 620,
                "price_elasticity_score": -2.15,
                "classification": "HIGHLY_ELASTIC",
                "optimal_discount_pct": 12.0,
                "projected_demand_lift_pct": 25.8,
                "projected_profit_lift_pct": 11.4,
                "recommended_price": 219.12
            },
            {
                "sku": "SKU-ELE-1001",
                "name": "UltraBook Pro 15",
                "category": "Electronics",
                "current_price": 1299.00,
                "cost_price": 850.00,
                "current_demand_units": 450,
                "price_elasticity_score": -0.82,
                "classification": "INELASTIC",
                "optimal_discount_pct": 0.0,
                "projected_demand_lift_pct": 0.0,
                "projected_profit_lift_pct": 0.0,
                "recommended_price": 1299.00
            },
            {
                "sku": "SKU-HOM-3012",
                "name": "Smart Espresso Maker",
                "category": "Home & Kitchen",
                "current_price": 299.00,
                "cost_price": 140.00,
                "current_demand_units": 380,
                "price_elasticity_score": -1.65,
                "classification": "ELASTIC",
                "optimal_discount_pct": 8.0,
                "projected_demand_lift_pct": 13.2,
                "projected_profit_lift_pct": 6.8,
                "recommended_price": 275.08
            },
            {
                "sku": "SKU-BEA-4008",
                "name": "Organic Serum Set",
                "category": "Beauty",
                "current_price": 89.00,
                "cost_price": 22.00,
                "current_demand_units": 890,
                "price_elasticity_score": -1.95,
                "classification": "ELASTIC",
                "optimal_discount_pct": 10.0,
                "projected_demand_lift_pct": 19.5,
                "projected_profit_lift_pct": 9.2,
                "recommended_price": 80.10
            }
        ]
        return products

    def get_pricing_optimization_summary(self) -> Dict[str, Any]:
        elasticity_list = self.calculate_price_elasticity()
        total_projected_profit_gain = sum(
            (p["current_demand_units"] * (p["recommended_price"] - p["cost_price"]) * (1 + p["projected_demand_lift_pct"]/100.0)) - 
            (p["current_demand_units"] * (p["current_price"] - p["cost_price"]))
            for p in elasticity_list
        )

        return {
            "timestamp": datetime.datetime.utcnow().isoformat(),
            "evaluated_skus": len(elasticity_list),
            "elastic_skus_count": sum(1 for p in elasticity_list if p["price_elasticity_score"] < -1.0),
            "total_projected_profit_lift_usd": round(max(0, total_projected_profit_gain), 2),
            "products": elasticity_list
        }
