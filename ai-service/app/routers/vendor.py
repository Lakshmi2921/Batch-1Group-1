"""
app/routers/vendor.py – Vendor Management API Router
"""

try:
    from fastapi import APIRouter, Depends, HTTPException
    from sqlalchemy.orm import Session
except ImportError:
    class APIRouter:
        def __init__(self, **kwargs): pass
        def get(self, *a, **kw): return lambda f: f
        def post(self, *a, **kw): return lambda f: f
        def put(self, *a, **kw): return lambda f: f
    def Depends(x): return None
    class HTTPException(Exception):
        def __init__(self, status_code=500, detail=""): pass
    class Session: pass
from typing import List
from app.database import get_db
from app.schemas.vendor import VendorCreate, VendorUpdate, VendorResponse, VendorListResponse
from app.models.sql_models import Vendor
from app.services.db_service import init_db_seed

router = APIRouter(prefix="/vendors", tags=["Vendors"])

@router.get("", response_model=VendorListResponse)
@router.get("/", response_model=VendorListResponse)
def get_vendors(db: Session = Depends(get_db)):
    """
    Retrieve all registered vendors.
    """
    init_db_seed(db)
    vendors = db.query(Vendor).all()
    return {
        "success": True,
        "count": len(vendors),
        "data": vendors
    }

@router.post("", response_model=VendorResponse)
@router.post("/", response_model=VendorResponse)
@router.post("/register", response_model=VendorResponse)
def create_vendor(vendor_in: VendorCreate, db: Session = Depends(get_db)):
    """
    Create a new vendor account.
    """
    vendor = Vendor(
        store_name=vendor_in.store_name,
        business_email=vendor_in.business_email,
        phone=vendor_in.phone,
        commission_rate=vendor_in.commission_rate or 0.10
    )
    db.add(vendor)
    db.commit()
    db.refresh(vendor)
    return vendor

@router.get("/{vendor_id}", response_model=VendorResponse)
def get_vendor(vendor_id: int, db: Session = Depends(get_db)):
    """Retrieve single vendor by ID."""
    vendor = db.query(Vendor).filter(Vendor.id == vendor_id).first()
    if not vendor:
        raise HTTPException(status_code=404, detail=f"Vendor with id {vendor_id} not found")
    return vendor

@router.put("/{vendor_id}", response_model=VendorResponse)
def update_vendor(vendor_id: int, vendor_in: VendorUpdate, db: Session = Depends(get_db)):
    """
    Update existing vendor profile or approval status.
    """
    vendor = db.query(Vendor).filter(Vendor.id == vendor_id).first()
    if not vendor:
        raise HTTPException(status_code=404, detail=f"Vendor with id {vendor_id} not found")

    if vendor_in.store_name is not None:
        vendor.store_name = vendor_in.store_name
    if vendor_in.business_email is not None:
        vendor.business_email = vendor_in.business_email
    if vendor_in.phone is not None:
        vendor.phone = vendor_in.phone
    if vendor_in.status is not None:
        vendor.status = vendor_in.status
    if vendor_in.rating is not None:
        vendor.rating = vendor_in.rating

    db.commit()
    db.refresh(vendor)
    return vendor

@router.get("/rankings")
def get_vendor_rankings(db: Session = Depends(get_db)):
    """
    Vendor Benchmarking & Ranking Framework.
    """
    init_db_seed(db)
    vendors = db.query(Vendor).all()
    rankings = []
    for idx, v in enumerate(sorted(vendors, key=lambda x: x.rating, reverse=True)):
        rankings.append({
            "rank": idx + 1,
            "vendor_id": v.id,
            "vendor_name": v.store_name,
            "rating": v.rating,
            "score": round(v.rating * 20.0, 1),
            "status": v.status
        })
    return {"success": True, "rankings": rankings}
