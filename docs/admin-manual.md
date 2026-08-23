# ShopSense – Admin Manual

## Overview
This manual covers all administrative functions available to the ShopSense platform administrator. Admins have full access to all platform features and a dedicated admin panel at `/` when logged in as admin.

---

## 1. Admin Account

### Default Admin Credentials (Development)
```
Email: admin@shopsense.com
Password: Admin@123456
Role: super_admin
```

> **⚠️ WARNING**: Change default credentials immediately in production!

### Admin Roles
| Role | Permissions |
|---|---|
| `super_admin` | All permissions, unrestricted |
| `admin` | Most permissions, configurable |
| `moderator` | Limited – can manage content only |

---

## 2. Admin Dashboard

The Admin Dashboard provides a bird's-eye view of the entire platform:

### KPI Cards
| KPI | Description |
|---|---|
| Total Revenue | Platform-wide GMV |
| Active Vendors | Vendors with `status = active` |
| Total Orders | All-time order count |
| Active Customers | Customers who ordered in last 30 days |
| Pending Approvals | Vendors awaiting review |
| AI Health | All 3 AI models' status |

### Charts
- **Revenue Trend** – 30-day line chart
- **Order Volume** – Bar chart by day
- **Category Distribution** – Pie chart
- **Top Vendors** – Revenue leaderboard
- **Customer Growth** – Monthly new registrations

---

## 3. Vendor Management

### Vendor Approval Workflow
1. Navigate to **Vendors** → **Pending** tab
2. Review vendor's:
   - Business name & type
   - Business address
   - Tax ID & bank details
   - Website (if provided)
3. Take action:
   - ✅ **Approve** → Status becomes `active`, vendor notified
   - ❌ **Reject** → Status becomes `rejected`, reason sent

### Vendor Status Management
| Status | Description | Admin Action Available |
|---|---|---|
| `pending` | Awaiting approval | Approve / Reject |
| `active` | Fully operational | Suspend |
| `suspended` | Temporarily disabled | Reactivate |
| `rejected` | Application denied | Re-review |
| `deactivated` | Permanently removed | Reactivate |

### Suspend a Vendor
1. **Vendors** → find vendor → **Actions** → **Suspend**
2. Enter suspension reason (displayed to vendor)
3. Confirm suspension
4. Vendor immediately loses access to platform features

### Commission Management
- Default commission: **10%** per sale
- To customize: **Vendors** → Edit → Commission Rate (0–50%)
- Commission records tracked in Transactions collection

---

## 4. User Management

### Managing All Users
- Navigate to **Users** (admin panel)
- Filter by role: Admin / Vendor / Customer
- Search by name or email
- View individual user profiles

### Role Assignment
1. Open user profile
2. Click **Change Role**
3. Select new role
4. Confirm change (triggers audit log entry)

### Customer Segment Override
1. Open customer profile
2. Click **Override Segment**
3. Select segment manually
4. Save (AI will recalculate on next segmentation run)

---

## 5. Product Moderation

| Action | Path |
|---|---|
| View all products | Products → All |
| Feature a product | Products → [Product] → Mark as Featured |
| Remove a product | Products → [Product] → Delete |
| View reports | Products → [Product] → Reports |

---

## 6. AI/ML Administration

### Trigger AI Jobs Manually
| Job | Endpoint | Where |
|---|---|---|
| Inventory Forecast | POST /api/ai/forecast | Forecast page → Run AI |
| Customer Segmentation | POST /api/ai/segmentation | Customers → Run Segmentation |
| Recommendations | POST /api/ai/recommendations | Recommendations → Sync AI |
| Churn Prediction | POST /api/ai/churn-prediction | Customers → Predict Churn |

### AI Validation Dashboard
Navigate to **BI** → **AI Validation**:

| Model | Target | Current | Status |
|---|---|---|---|
| Inventory Forecaster | Accuracy ≥ 80% | 86.4% | ✅ PASS |
| Customer Segmenter | Quality ≥ 85% | 88.0% | ✅ PASS |
| Recommendation Engine | Relevance ≥ 75% | 78.5% | ✅ PASS |

### Retrain Models
Models auto-update on each trigger. To force a fresh run:
1. Go to **Forecast** / **Customers** / **Recommendations**
2. Click **Run AI** / **Trigger Segmentation** / **Sync Recommendations**

---

## 7. Analytics & Reports

### Platform-Wide Analytics
- **Sales Analytics**: `/reports` – Revenue by vendor, category, region
- **Business Intelligence**: `/bi` – Executive KPI dashboard
- **Customer Analytics**: `/customers` – CLV, retention, churn

### Export Reports
1. Navigate to **Reports**
2. Select:
   - Date range
   - Report type (Sales / Orders / Inventory / Customer)
   - Format: PDF or CSV
3. Click **Generate Report**

### Scheduled Reports
Admins can configure automated weekly/monthly reports via email in **Settings → Report Automation**.

---

## 8. Security & Audit

### Viewing Audit Logs
Navigate to **Settings** → **Audit Logs**:
- All admin actions are logged with timestamp, IP, and changes
- Filter by action type, date, or admin user
- Export audit log as CSV

### Security Settings
| Setting | Location | Description |
|---|---|---|
| Rate Limiting | .env: RATE_LIMIT_MAX | Requests per 15-min window |
| JWT Expiry | .env: JWT_EXPIRE | Token lifetime (e.g., 7d) |
| 2FA | Settings → Security | Two-factor authentication |
| IP Whitelist | Admin config | Restrict admin access to IPs |

---

## 9. System Health

### Health Endpoints
```bash
# Backend API health
GET /api/health

# AI Service health
GET http://localhost:8000/api/health

# AI Model validation summary
GET http://localhost:8000/api/ai/validate/summary
```

### Database Maintenance
```bash
# Check MongoDB status
mongosh --eval "db.stats()"

# Clear Redis cache
redis-cli FLUSHDB

# Seed test data
cd backend && npm run seed
```

---

## 10. Emergency Procedures

### Vendor Emergency Suspension
1. Go to **Vendors** → Search vendor
2. Click **Emergency Suspend**
3. System immediately revokes all vendor tokens
4. Vendor receives immediate email notification

### Platform Maintenance Mode
1. Set `MAINTENANCE_MODE=true` in `.env`
2. Restart backend: `npm restart`
3. All API requests return 503 with maintenance message
