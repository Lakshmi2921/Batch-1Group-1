"""
app/models/sql_models.py – SQLAlchemy Database Models for ShopSense Platform
"""

import datetime

try:
    from sqlalchemy import (
        Column, Integer, String, Float, Boolean, DateTime, ForeignKey, Text, JSON, Enum
    )
    from sqlalchemy.orm import relationship
except ImportError:
    # Dummy fallbacks for linter compatibility when packages are not installed in host environment
    class Column:
        def __init__(self, *args, **kwargs): pass
    Integer = String = Float = Boolean = DateTime = ForeignKey = Text = JSON = Enum = object
    def relationship(*args, **kwargs): return None

from app.database import Base

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), nullable=False)
    email = Column(String(120), unique=True, index=True, nullable=False)
    password_hash = Column(String(255), nullable=False)
    role = Column(String(20), default="customer", index=True) # admin, vendor, customer
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

class Vendor(Base):
    __tablename__ = "vendors"

    id = Column(Integer, primary_key=True, index=True)
    store_name = Column(String(100), nullable=False)
    business_email = Column(String(120), unique=True, nullable=False)
    phone = Column(String(20), nullable=True)
    status = Column(String(20), default="active", index=True) # pending, active, suspended
    rating = Column(Float, default=4.5)
    total_sales = Column(Float, default=0.0)
    commission_rate = Column(Float, default=0.10) # 10% platform fee
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    products = relationship("Product", back_populates="vendor")

class Customer(Base):
    __tablename__ = "customers"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), nullable=False)
    email = Column(String(120), unique=True, index=True, nullable=False)
    phone = Column(String(20), nullable=True)
    segment = Column(String(50), default="Regular Customers", index=True)
    lifetime_value = Column(Float, default=0.0)
    loyalty_score = Column(Float, default=50.0)
    purchase_frequency = Column(Float, default=1.0)
    average_order_value = Column(Float, default=0.0)
    churn_probability = Column(Float, default=0.1)
    retention_status = Column(String(20), default="active")
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

class Product(Base):
    __tablename__ = "products"

    id = Column(Integer, primary_key=True, index=True)
    vendor_id = Column(Integer, ForeignKey("vendors.id"), nullable=True)
    name = Column(String(150), nullable=False, index=True)
    description = Column(Text, nullable=True)
    category = Column(String(50), nullable=False, index=True)
    brand = Column(String(50), nullable=True)
    sku = Column(String(50), unique=True, index=True, nullable=False)
    price = Column(Float, nullable=False)
    cost_price = Column(Float, nullable=True, default=0.0)
    stock = Column(Integer, default=0)
    status = Column(String(20), default="active")
    sales_count = Column(Integer, default=0)
    rating = Column(Float, default=4.5)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    vendor = relationship("Vendor", back_populates="products")

class Inventory(Base):
    __tablename__ = "inventory"

    id = Column(Integer, primary_key=True, index=True)
    product_id = Column(Integer, ForeignKey("products.id"), unique=True, nullable=False)
    warehouse_location = Column(String(100), default="Main Warehouse")
    current_stock = Column(Integer, default=100)
    reserved_stock = Column(Integer, default=0)
    safety_stock = Column(Integer, default=20)
    reorder_point = Column(Integer, default=35)
    turnover_rate = Column(Float, default=4.2)
    last_restocked = Column(DateTime, default=datetime.datetime.utcnow)

class Order(Base):
    __tablename__ = "orders"

    id = Column(Integer, primary_key=True, index=True)
    customer_id = Column(Integer, ForeignKey("customers.id"), nullable=True)
    vendor_id = Column(Integer, ForeignKey("vendors.id"), nullable=True)
    total_amount = Column(Float, nullable=False)
    platform_commission = Column(Float, default=0.0)
    vendor_payout = Column(Float, default=0.0)
    status = Column(String(30), default="completed", index=True) # pending, completed, cancelled, refunded
    payment_method = Column(String(30), default="Credit Card")
    shipping_region = Column(String(50), default="North America")
    order_date = Column(DateTime, default=datetime.datetime.utcnow, index=True)

    items = relationship("OrderItem", back_populates="order")

class OrderItem(Base):
    __tablename__ = "order_items"

    id = Column(Integer, primary_key=True, index=True)
    order_id = Column(Integer, ForeignKey("orders.id"), nullable=False)
    product_id = Column(Integer, ForeignKey("products.id"), nullable=False)
    quantity = Column(Integer, default=1)
    unit_price = Column(Float, nullable=False)

    order = relationship("Order", back_populates="items")

class Payment(Base):
    __tablename__ = "payments"

    id = Column(Integer, primary_key=True, index=True)
    order_id = Column(Integer, ForeignKey("orders.id"), nullable=False)
    transaction_id = Column(String(100), unique=True, nullable=False)
    amount = Column(Float, nullable=False)
    payment_status = Column(String(30), default="success")
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

class Transaction(Base):
    __tablename__ = "transactions"

    id = Column(Integer, primary_key=True, index=True)
    order_id = Column(Integer, ForeignKey("orders.id"), nullable=True)
    vendor_id = Column(Integer, ForeignKey("vendors.id"), nullable=True)
    type = Column(String(30), default="sale") # sale, refund, payout
    amount = Column(Float, nullable=False)
    commission = Column(Float, default=0.0)
    net_payout = Column(Float, default=0.0)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

class Review(Base):
    __tablename__ = "reviews"

    id = Column(Integer, primary_key=True, index=True)
    product_id = Column(Integer, ForeignKey("products.id"), nullable=False)
    customer_id = Column(Integer, ForeignKey("customers.id"), nullable=True)
    rating = Column(Integer, default=5)
    comment = Column(Text, nullable=True)
    sentiment = Column(String(20), default="positive")
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

class Notification(Base):
    __tablename__ = "notifications"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, nullable=True)
    title = Column(String(150), nullable=False)
    message = Column(Text, nullable=False)
    type = Column(String(30), default="info") # info, alert, warning
    is_read = Column(Boolean, default=False)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

class SupportTicket(Base):
    __tablename__ = "support_tickets"

    id = Column(Integer, primary_key=True, index=True)
    customer_id = Column(Integer, ForeignKey("customers.id"), nullable=True)
    subject = Column(String(200), nullable=False)
    category = Column(String(50), default="General")
    priority = Column(String(20), default="medium")
    status = Column(String(20), default="open")
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

class Forecast(Base):
    __tablename__ = "forecasts"

    id = Column(Integer, primary_key=True, index=True)
    product_id = Column(Integer, ForeignKey("products.id"), nullable=False)
    forecast_date = Column(DateTime, default=datetime.datetime.utcnow)
    predicted_demand = Column(Integer, nullable=False)
    confidence_level = Column(Float, default=85.0)
    mae = Column(Float, default=1.8)
    rmse = Column(Float, default=2.5)
    mape = Column(Float, default=12.0)
    model_version = Column(String(30), default="v2.1")
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

class CustomerSegment(Base):
    __tablename__ = "customer_segments"

    id = Column(Integer, primary_key=True, index=True)
    customer_id = Column(Integer, ForeignKey("customers.id"), nullable=False)
    segment_name = Column(String(50), nullable=False)
    cluster_id = Column(Integer, default=0)
    silhouette_score = Column(Float, default=0.88)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

class Recommendation(Base):
    __tablename__ = "recommendations"

    id = Column(Integer, primary_key=True, index=True)
    customer_id = Column(Integer, ForeignKey("customers.id"), nullable=False)
    recommended_product_ids = Column(JSON, nullable=False) # list of product IDs
    algorithm = Column(String(50), default="Hybrid TF-IDF + Collaborative")
    score = Column(Float, default=0.85)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

class AuditLog(Base):
    __tablename__ = "audit_logs"

    id = Column(Integer, primary_key=True, index=True)
    action = Column(String(100), nullable=False)
    user = Column(String(100), default="system")
    details = Column(Text, nullable=True)
    ip_address = Column(String(45), nullable=True)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)
