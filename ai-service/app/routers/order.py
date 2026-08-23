"""
app/routers/order.py – Order Processing & Management API Router
"""

try:
    from fastapi import APIRouter, Depends, HTTPException
    from sqlalchemy.orm import Session
except ImportError:
    class APIRouter:
        def __init__(self, **kwargs): pass
        def get(self, *a, **kw): return lambda f: f
        def post(self, *a, **kw): return lambda f: f
    def Depends(x): return None
    class HTTPException(Exception):
        def __init__(self, status_code=500, detail=""): pass
    class Session: pass
from app.database import get_db
from app.schemas.order import OrderCreate, OrderResponse, OrderListResponse
from app.models.sql_models import Order, OrderItem, Product, Transaction
from app.services.db_service import init_db_seed

router = APIRouter(prefix="/orders", tags=["Orders"])

@router.get("", response_model=OrderListResponse)
@router.get("/", response_model=OrderListResponse)
def get_orders(db: Session = Depends(get_db)):
    """
    Retrieve list of orders.
    """
    init_db_seed(db)
    orders = db.query(Order).all()
    return {
        "success": True,
        "count": len(orders),
        "data": orders
    }

@router.post("", response_model=OrderResponse)
@router.post("/", response_model=OrderResponse)
def create_order(order_in: OrderCreate, db: Session = Depends(get_db)):
    """
    Place a new order and calculate platform commission & vendor payout.
    """
    total_amount = sum(item.quantity * item.unit_price for item in order_in.items)
    commission = round(total_amount * 0.10, 2)
    payout = round(total_amount - commission, 2)

    order = Order(
        customer_id=order_in.customer_id,
        vendor_id=order_in.vendor_id or 1,
        total_amount=total_amount,
        platform_commission=commission,
        vendor_payout=payout,
        status="completed",
        payment_method=order_in.payment_method or "Credit Card",
        shipping_region=order_in.shipping_region or "North America"
    )
    db.add(order)
    db.commit()
    db.refresh(order)

    for item in order_in.items:
        order_item = OrderItem(
            order_id=order.id,
            product_id=item.product_id,
            quantity=item.quantity,
            unit_price=item.unit_price
        )
        db.add(order_item)

        # Update stock count
        prod = db.query(Product).filter(Product.id == item.product_id).first()
        if prod:
            prod.stock = max(0, prod.stock - item.quantity)
            prod.sales_count += item.quantity

    # Record transaction
    txn = Transaction(
        order_id=order.id,
        vendor_id=order.vendor_id,
        type="sale",
        amount=total_amount,
        commission=commission,
        net_payout=payout
    )
    db.add(txn)
    db.commit()

    return order

@router.get("/{order_id}", response_model=OrderResponse)
def get_order_by_id(order_id: int, db: Session = Depends(get_db)):
    """
    Get order details by Order ID.
    """
    order = db.query(Order).filter(Order.id == order_id).first()
    if not order:
        raise HTTPException(status_code=404, detail=f"Order with id {order_id} not found")
    return order
