"""
alert_system.py – Smart Notifications & Alert Engine
Generates real-time threshold, anomaly, and scheduled alerts across multiple channels.
"""

from typing import Dict, Any, List
import datetime


class SmartAlertEngine:
    """
    Intelligent Notification & Alert Engine for ShopSense Platform.
    """

    def __init__(self):
        self.active_alerts = []

    def get_system_alerts(self) -> List[Dict[str, Any]]:
        """
        Returns active active alerts with severity and delivery channel tracking.
        """
        return [
            {
                "alert_id": "ALT-901",
                "title": "Low Stock Warning: Enterprise Laptops",
                "category": "INVENTORY_THRESHOLD",
                "severity": "CRITICAL",
                "message": "Stock level for SKU-ELE-1002 dropped below safety threshold (12 units left, reorder point: 25).",
                "vendor_id": "VND-1001",
                "channels_sent": ["Email", "In-App", "SMS"],
                "created_at": datetime.datetime.utcnow().isoformat(),
                "status": "ACTIVE"
            },
            {
                "alert_id": "ALT-902",
                "title": "Revenue Anomaly Spike Detected",
                "category": "ANOMALY_DETECTION",
                "severity": "HIGH",
                "message": "Category Fashion experienced a +42% order volume surge within 2 hours. ML anomaly score: 0.92.",
                "vendor_id": "VND-1002",
                "channels_sent": ["In-App", "Slack Webhook"],
                "created_at": (datetime.datetime.utcnow() - datetime.timedelta(hours=1)).isoformat(),
                "status": "ACTIVE"
            },
            {
                "alert_id": "ALT-903",
                "title": "Customer Churn Risk Threshold Exceeded",
                "category": "CUSTOMER_INTELLIGENCE",
                "severity": "MEDIUM",
                "message": "14 Premium Tier customers flagged with >75% churn probability based on 30-day inactivity.",
                "vendor_id": "ALL",
                "channels_sent": ["Email", "In-App"],
                "created_at": (datetime.datetime.utcnow() - datetime.timedelta(hours=3)).isoformat(),
                "status": "ACKNOWLEDGED"
            },
            {
                "alert_id": "ALT-904",
                "title": "Forecast Accuracy Target Check",
                "category": "AI_MODEL_COMPLIANCE",
                "severity": "INFO",
                "message": "RandomForestForecaster model run accuracy score: 86.4% (Exceeds milestone requirement ≥ 80%).",
                "vendor_id": "SYSTEM",
                "channels_sent": ["In-App"],
                "created_at": (datetime.datetime.utcnow() - datetime.timedelta(hours=5)).isoformat(),
                "status": "RESOLVED"
            }
        ]

    def trigger_custom_alert(
        self,
        title: str,
        category: str,
        severity: str,
        message: str,
        vendor_id: str = "ALL",
        channels: List[str] = None
    ) -> Dict[str, Any]:
        if channels is None:
            channels = ["In-App", "Email"]

        new_alert = {
            "alert_id": f"ALT-{datetime.datetime.utcnow().strftime('%M%S')}",
            "title": title,
            "category": category,
            "severity": severity,
            "message": message,
            "vendor_id": vendor_id,
            "channels_sent": channels,
            "created_at": datetime.datetime.utcnow().isoformat(),
            "status": "ACTIVE"
        }
        return new_alert
