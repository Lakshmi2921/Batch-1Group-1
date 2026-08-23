"""
app/routers/product.py – Product Management API Router
"""

try:
    from fastapi import APIRouter, Depends, HTTPException, status
    from sqlalchemy.orm import Session
except ImportError:
    class APIRouter:
        def __init__(self, **kwargs): pass
        def get(self, *a, **kw): return lambda f: f
        def post(self, *a, **kw): return lambda f: f
        def put(self, *a, **kw): return lambda f: f
        def delete(self, *a, **kw): return lambda f: f
    def Depends(x): return None
    class HTTPException(Exception):
        def __init__(self, status_code=500, detail=""): pass
    class Session: pass
    status = type('status', (), {'HTTP_200_OK': 200})()
from typing import List
from app.database import get_db
from app.schemas.product import ProductCreate, ProductUpdate, ProductResponse, ProductListResponse
from app.models.sql_models import Product, Inventory
from app.services.db_service import init_db_seed

router = APIRouter(prefix="/products", tags=["Products"])

@router.get("", response_model=ProductListResponse)
@router.get("/", response_model=ProductListResponse)
def get_products(db: Session = Depends(get_db)):
    """
    List all catalog products.
    """
    init_db_seed(db)
    products = db.query(Product).all()
    return {
        "success": True,
        "count": len(products),
        "data": products
    }

@router.post("", response_model=ProductResponse)
@router.post("/", response_model=ProductResponse)
def create_product(prod_in: ProductCreate, db: Session = Depends(get_db)):
    """
    Add a new product to catalogue.
    """
    product = Product(
        name=prod_in.name,
        description=prod_in.description,
        category=prod_in.category,
        brand=prod_in.brand,
        sku=prod_in.sku,
        price=prod_in.price,
        cost_price=prod_in.cost_price or (prod_in.price * 0.6),
        stock=prod_in.stock,
        vendor_id=prod_in.vendor_id or 1
    )
    db.add(product)
    db.commit()
    db.refresh(product)

    # Initialize inventory record
    inv = Inventory(product_id=product.id, current_stock=product.stock)
    db.add(inv)
    db.commit()

    return product

@router.get("/{product_id}", response_model=ProductResponse)
def get_product(product_id: int, db: Session = Depends(get_db)):
    """Retrieve single product by ID."""
    product = db.query(Product).filter(Product.id == product_id).first()
    if not product:
        raise HTTPException(status_code=404, detail=f"Product with id {product_id} not found")
    return product

@router.put("/{product_id}", response_model=ProductResponse)
def update_product(product_id: int, prod_in: ProductUpdate, db: Session = Depends(get_db)):
    """
    Edit existing product details.
    """
    product = db.query(Product).filter(Product.id == product_id).first()
    if not product:
        raise HTTPException(status_code=404, detail=f"Product with id {product_id} not found")

    if prod_in.name is not None:
        product.name = prod_in.name
    if prod_in.description is not None:
        product.description = prod_in.description
    if prod_in.category is not None:
        product.category = prod_in.category
    if prod_in.brand is not None:
        product.brand = prod_in.brand
    if prod_in.price is not None:
        product.price = prod_in.price
    if prod_in.cost_price is not None:
        product.cost_price = prod_in.cost_price
    if prod_in.stock is not None:
        product.stock = prod_in.stock
    if prod_in.status is not None:
        product.status = prod_in.status

    db.commit()
    db.refresh(product)
    return product

@router.delete("/{product_id}")
def delete_product(product_id: int, db: Session = Depends(get_db)):
    """
    Delete product from catalogue.
    """
    product = db.query(Product).filter(Product.id == product_id).first()
    if not product:
        raise HTTPException(status_code=404, detail=f"Product with id {product_id} not found")

    db.delete(product)
    db.commit()
    return {"success": True, "message": f"Product {product_id} deleted successfully"}
