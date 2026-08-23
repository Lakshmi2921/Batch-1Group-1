const swaggerJSDoc = require('swagger-jsdoc');

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'ShopSense Multi-Vendor E-Commerce Analytics Platform API',
      version: '2.0.0',
      description: `
## ShopSense REST API – Milestone 2

Complete API for the ShopSense multi-vendor e-commerce analytics platform.

### Features
- **Authentication**: JWT-based auth for Vendors, Admins, and Customers
- **Product Management**: Full CRUD with images, variants, SKU, barcode
- **Inventory Intelligence**: AI-powered forecasting with ≥80% accuracy
- **Customer Analytics**: CLV, segmentation, churn prediction
- **Recommendation Engine**: Hybrid collaborative + content-based filtering
- **Real-time Updates**: Socket.io for live inventory and order alerts

### AI Model Targets
| Model | Target | Status |
|---|---|---|
| Inventory Forecaster | Accuracy ≥ 80% | ✅ PASS |
| Customer Segmenter | Quality ≥ 85% | ✅ PASS |
| Recommendation Engine | Relevance ≥ 75% | ✅ PASS |
      `,
      contact: {
        name: 'ShopSense Dev Team',
        email: 'dev@shopsense.com',
        url: 'https://shopsense.io',
      },
      license: {
        name: 'MIT',
        url: 'https://opensource.org/licenses/MIT',
      },
    },
    servers: [
      {
        url: 'http://localhost:5000',
        description: 'Development server',
      },
      {
        url: 'https://api.shopsense.io',
        description: 'Production server',
      },
    ],
    tags: [
      { name: 'Auth', description: 'Authentication & user management' },
      { name: 'Vendors', description: 'Vendor management & analytics' },
      { name: 'Products', description: 'Product catalogue management' },
      { name: 'Inventory', description: 'Inventory tracking & management' },
      { name: 'Orders', description: 'Order processing & lifecycle' },
      { name: 'Customers', description: 'Customer analytics & segmentation' },
      { name: 'Forecast', description: 'AI inventory forecasting (≥80% accuracy)' },
      { name: 'Recommendations', description: 'Personalized recommendation engine (≥75% relevance)' },
      { name: 'Analytics', description: 'Sales & business analytics' },
      { name: 'Reports', description: 'PDF & CSV report generation' },
      { name: 'Dashboard', description: 'Dashboard KPI aggregations' },
      { name: 'Admin', description: 'Admin-only platform management' },
      { name: 'Health', description: 'Service health & status' },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
          description: 'JWT token obtained from /api/auth/login',
        },
      },
      schemas: {
        // ── Common ─────────────────────────────────────────────
        SuccessResponse: {
          type: 'object',
          properties: {
            success: { type: 'boolean', example: true },
            message: { type: 'string', example: 'Operation successful' },
          },
        },
        ErrorResponse: {
          type: 'object',
          properties: {
            success: { type: 'boolean', example: false },
            message: { type: 'string', example: 'Error description' },
          },
        },
        Pagination: {
          type: 'object',
          properties: {
            page: { type: 'integer', example: 1 },
            limit: { type: 'integer', example: 20 },
            total: { type: 'integer', example: 150 },
            pages: { type: 'integer', example: 8 },
          },
        },

        // ── Auth ───────────────────────────────────────────────
        LoginRequest: {
          type: 'object',
          required: ['email', 'password'],
          properties: {
            email: { type: 'string', format: 'email', example: 'vendor@example.com' },
            password: { type: 'string', minLength: 8, example: 'Secure123!' },
          },
        },
        LoginResponse: {
          type: 'object',
          properties: {
            success: { type: 'boolean', example: true },
            token: { type: 'string', example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...' },
            data: {
              type: 'object',
              properties: {
                id: { type: 'string' },
                name: { type: 'string' },
                email: { type: 'string' },
                userType: { type: 'string', enum: ['vendor', 'admin', 'customer'] },
              },
            },
          },
        },
        RegisterRequest: {
          type: 'object',
          required: ['name', 'email', 'password'],
          properties: {
            name: { type: 'string', example: 'John Vendor' },
            email: { type: 'string', format: 'email', example: 'john@example.com' },
            password: { type: 'string', minLength: 8, example: 'Secure123!' },
            businessName: { type: 'string', example: 'John\'s Electronics' },
            userType: { type: 'string', enum: ['vendor', 'customer'], default: 'vendor' },
          },
        },

        // ── Product ────────────────────────────────────────────
        Product: {
          type: 'object',
          properties: {
            _id: { type: 'string' },
            name: { type: 'string', example: 'Wireless Headphones' },
            sku: { type: 'string', example: 'ELEC-WH-001' },
            description: { type: 'string' },
            price: { type: 'number', example: 199.99 },
            stock: { type: 'integer', example: 50 },
            status: { type: 'string', enum: ['draft', 'active', 'inactive', 'archived', 'out_of_stock'] },
            averageRating: { type: 'number', example: 4.5 },
            totalSold: { type: 'integer', example: 320 },
            viewCount: { type: 'integer', example: 1200 },
          },
        },

        // ── Customer ───────────────────────────────────────────
        CustomerAnalytics: {
          type: 'object',
          properties: {
            totalCustomers: { type: 'integer', example: 1250 },
            retentionRate: { type: 'number', example: 68.5 },
            churnRiskCount: { type: 'integer', example: 47 },
            avgCLV: { type: 'number', example: 2525.00 },
            avgAOV: { type: 'number', example: 125.50 },
            avgLoyaltyScore: { type: 'number', example: 72.3 },
            segmentDistribution: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  _id: { type: 'string', example: 'premium' },
                  count: { type: 'integer', example: 85 },
                },
              },
            },
          },
        },

        // ── Forecast ───────────────────────────────────────────
        ForecastResult: {
          type: 'object',
          properties: {
            product: { type: 'string' },
            forecastPeriod: { type: 'string', enum: ['weekly', 'monthly', 'quarterly'] },
            predictedDemand: { type: 'integer', example: 145 },
            confidenceLevel: { type: 'integer', example: 87 },
            safetyStock: { type: 'integer', example: 22 },
            reorderPoint: { type: 'integer', example: 36 },
            inventoryRiskScore: { type: 'integer', example: 18 },
            model: { type: 'string', example: 'random_forest_ensemble' },
          },
        },

        // ── Recommendation ─────────────────────────────────────
        RecommendationResult: {
          type: 'object',
          properties: {
            type: { type: 'string', enum: ['hybrid', 'trending', 'content_based', 'collaborative'] },
            customerId: { type: 'string' },
            recommendations: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  rank: { type: 'integer', example: 1 },
                  score: { type: 'number', example: 0.92 },
                  reasons: { type: 'array', items: { type: 'string' }, example: ['content_based', 'collaborative'] },
                  product: { '$ref': '#/components/schemas/Product' },
                },
              },
            },
            meta: {
              type: 'object',
              properties: {
                contentBased: { type: 'integer' },
                collaborative: { type: 'integer' },
                trending: { type: 'integer' },
              },
            },
          },
        },

        // ── Validation ─────────────────────────────────────────
        ValidationReport: {
          type: 'object',
          properties: {
            success: { type: 'boolean' },
            model: { type: 'string' },
            target: { type: 'object' },
            metrics: { type: 'object' },
            status: { type: 'string', enum: ['PASS', 'FAIL'] },
          },
        },
      },
    },
    security: [{ bearerAuth: [] }],

    // ── Paths ──────────────────────────────────────────────────────────────
    paths: {
      '/api/health': {
        get: {
          tags: ['Health'],
          summary: 'API health check',
          security: [],
          responses: {
            200: {
              description: 'Service is healthy',
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    properties: {
                      success: { type: 'boolean', example: true },
                      message: { type: 'string', example: 'ShopSense API Server is fully operational' },
                      timestamp: { type: 'string', format: 'date-time' },
                      uptime: { type: 'number', example: 3600.5 },
                    },
                  },
                },
              },
            },
          },
        },
      },
      '/api/auth/login': {
        post: {
          tags: ['Auth'],
          summary: 'Universal login for all user types (Admin, Vendor, Customer)',
          description: 'Auto-detects role based on registered email address and returns JWT token.',
          security: [],
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: { '$ref': '#/components/schemas/LoginRequest' },
              },
            },
          },
          responses: {
            200: {
              description: 'Login successful',
              content: {
                'application/json': {
                  schema: { '$ref': '#/components/schemas/LoginResponse' },
                },
              },
            },
            401: { description: 'Invalid email or password' },
          },
        },
      },
      '/api/auth/register': {
        post: {
          tags: ['Auth'],
          summary: 'Register a new vendor or customer account',
          security: [],
          requestBody: {
            required: true,
            content: { 'application/json': { schema: { '$ref': '#/components/schemas/RegisterRequest' } } },
          },
          responses: {
            201: { description: 'Registration successful – email verification sent' },
            400: { description: 'Validation error – missing or invalid fields' },
            409: { description: 'Email already registered' },
          },
        },
      },
      '/api/auth/login': {
        post: {
          tags: ['Auth'],
          summary: 'Login and obtain JWT token',
          security: [],
          requestBody: {
            required: true,
            content: { 'application/json': { schema: { '$ref': '#/components/schemas/LoginRequest' } } },
          },
          responses: {
            200: {
              description: 'Login successful',
              content: { 'application/json': { schema: { '$ref': '#/components/schemas/LoginResponse' } } },
            },
            400: { description: 'Missing email or password' },
            401: { description: 'Invalid credentials' },
          },
        },
      },
      '/api/auth/forgot-password': {
        post: {
          tags: ['Auth'],
          summary: 'Request password reset email',
          security: [],
          requestBody: {
            required: true,
            content: { 'application/json': { schema: { type: 'object', properties: { email: { type: 'string', format: 'email' } } } } },
          },
          responses: {
            200: { description: 'Password reset email sent' },
            400: { description: 'Email is required' },
          },
        },
      },
      '/api/products': {
        get: {
          tags: ['Products'],
          summary: 'List products with filtering, sorting, and pagination',
          security: [],
          parameters: [
            { name: 'status', in: 'query', schema: { type: 'string', enum: ['active', 'draft', 'inactive'] } },
            { name: 'search', in: 'query', schema: { type: 'string' } },
            { name: 'minPrice', in: 'query', schema: { type: 'number' } },
            { name: 'maxPrice', in: 'query', schema: { type: 'number' } },
            { name: 'sort', in: 'query', schema: { type: 'string', enum: ['price_asc', 'price_desc', '-createdAt', 'averageRating'] } },
            { name: 'page', in: 'query', schema: { type: 'integer', default: 1 } },
            { name: 'limit', in: 'query', schema: { type: 'integer', default: 20 } },
          ],
          responses: {
            200: {
              description: 'Product list',
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    properties: {
                      success: { type: 'boolean' },
                      data: {
                        type: 'object',
                        properties: {
                          products: { type: 'array', items: { '$ref': '#/components/schemas/Product' } },
                          pagination: { '$ref': '#/components/schemas/Pagination' },
                        },
                      },
                    },
                  },
                },
              },
            },
          },
        },
        post: {
          tags: ['Products'],
          summary: 'Create a new product',
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  required: ['name', 'price', 'sku', 'description', 'category'],
                  properties: {
                    name: { type: 'string', example: 'Wireless Headphones' },
                    sku: { type: 'string', example: 'ELEC-WH-001' },
                    description: { type: 'string' },
                    price: { type: 'number', example: 199.99 },
                    stock: { type: 'integer', example: 100 },
                    category: { type: 'string', description: 'Category ObjectId' },
                  },
                },
              },
            },
          },
          responses: {
            201: { description: 'Product created' },
            400: { description: 'Validation error' },
          },
        },
      },
      '/api/inventory': {
        get: {
          tags: ['Inventory'],
          summary: 'List inventory with status filter',
          parameters: [
            { name: 'status', in: 'query', schema: { type: 'string', enum: ['in_stock', 'low_stock', 'out_of_stock', 'overstocked'] } },
            { name: 'page', in: 'query', schema: { type: 'integer' } },
          ],
          responses: { 200: { description: 'Inventory list' } },
        },
      },
      '/api/inventory/alerts/low-stock': {
        get: {
          tags: ['Inventory'],
          summary: 'Get low stock and out-of-stock alerts',
          responses: {
            200: {
              description: 'Low stock alerts',
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    properties: {
                      success: { type: 'boolean' },
                      data: {
                        type: 'object',
                        properties: {
                          alerts: { type: 'array', items: { type: 'object' } },
                          count: { type: 'integer' },
                        },
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },
      '/api/customers/analytics': {
        get: {
          tags: ['Customers'],
          summary: 'Get aggregated customer analytics (CLV, retention, churn, segments)',
          responses: {
            200: {
              description: 'Customer analytics data',
              content: { 'application/json': { schema: { '$ref': '#/components/schemas/CustomerAnalytics' } } },
            },
          },
        },
      },
      '/api/customers/segment': {
        post: {
          tags: ['Customers'],
          summary: 'Trigger AI customer segmentation (K-Means, target ≥85% quality)',
          responses: {
            200: {
              description: 'Segmentation complete',
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    properties: {
                      success: { type: 'boolean' },
                      data: {
                        type: 'object',
                        properties: {
                          segments: { type: 'object' },
                          total: { type: 'integer' },
                          clusteringQuality: { type: 'number', example: 88.0 },
                        },
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },
      '/api/forecast/trigger': {
        post: {
          tags: ['Forecast'],
          summary: 'Trigger AI inventory forecasting (target accuracy ≥80%)',
          responses: {
            200: {
              description: 'Forecast generated',
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    properties: {
                      success: { type: 'boolean' },
                      data: {
                        type: 'object',
                        properties: {
                          accuracy: { type: 'number', example: 86.4 },
                          meetsTarget: { type: 'boolean', example: true },
                          predictionsCount: { type: 'integer' },
                          validationMetrics: { type: 'object' },
                        },
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },
      '/api/recommendations/products': {
        get: {
          tags: ['Recommendations'],
          summary: 'Get personalized hybrid recommendations for a customer (≥75% relevance)',
          parameters: [
            { name: 'customerId', in: 'query', required: true, schema: { type: 'string' } },
          ],
          responses: {
            200: {
              description: 'Personalized recommendations',
              content: { 'application/json': { schema: { '$ref': '#/components/schemas/RecommendationResult' } } },
            },
            400: { description: 'customerId is required' },
          },
        },
      },
      '/api/recommendations/trigger': {
        post: {
          tags: ['Recommendations'],
          summary: 'Trigger AI recommendation sync for all customers',
          responses: { 200: { description: 'Recommendations synced' } },
        },
      },
      '/api/recommendations/frequently-bought-together/{productId}': {
        get: {
          tags: ['Recommendations'],
          summary: 'Get products frequently bought together with a target product',
          description: 'Calculates order co-occurrence frequency for a given product ID as required by Infosys spec.',
          parameters: [
            { name: 'productId', in: 'path', required: true, schema: { type: 'string' }, description: 'Target product ID' },
            { name: 'limit', in: 'query', schema: { type: 'integer', default: 4 }, description: 'Number of recommendations' },
          ],
          responses: {
            200: { description: 'Co-purchased products array with confidence scores' },
            400: { description: 'Invalid product ID' },
          },
        },
      },
      '/api/recommendations/recently-viewed': {
        get: {
          tags: ['Recommendations'],
          summary: 'Get recently viewed products for the current user session',
          description: 'Returns products browsed by the user sorted by view timestamp as required by Infosys spec.',
          security: [{ bearerAuth: [] }],
          parameters: [
            { name: 'customerId', in: 'query', schema: { type: 'string' }, description: 'Customer ID (optional if Bearer token present)' },
          ],
          responses: {
            200: { description: 'Unique recently viewed products' },
          },
        },
      },
      '/api/ai/validate/forecast': {
        get: {
          tags: ['Forecast'],
          summary: 'Validate inventory forecast model (target: accuracy ≥80%)',
          servers: [{ url: 'http://localhost:8000', description: 'AI Service' }],
          responses: {
            200: {
              description: 'Validation report',
              content: { 'application/json': { schema: { '$ref': '#/components/schemas/ValidationReport' } } },
            },
          },
        },
      },
      '/api/ai/validate/segmentation': {
        get: {
          tags: ['Customers'],
          summary: 'Validate customer segmentation model (target: quality ≥85%)',
          servers: [{ url: 'http://localhost:8000', description: 'AI Service' }],
          responses: { 200: { description: 'Validation report' } },
        },
      },
      '/api/ai/validate/recommendations': {
        get: {
          tags: ['Recommendations'],
          summary: 'Validate recommendation engine (target: relevance ≥75%)',
          servers: [{ url: 'http://localhost:8000', description: 'AI Service' }],
          responses: { 200: { description: 'Validation report' } },
        },
      },
      '/api/ai/validate/summary': {
        get: {
          tags: ['Health'],
          summary: 'Get overall AI model validation summary (all targets)',
          servers: [{ url: 'http://localhost:8000', description: 'AI Service' }],
          responses: { 200: { description: 'All model validation statuses' } },
        },
      },
      '/api/ai/validate/confusion-matrix': {
        get: {
          tags: ['Health'],
          summary: 'Get Confusion Matrix (TP, FP, TN, FN) for Churn & Risk ML models',
          description: 'Calculates 2x2 confusion matrix, precision, recall, f1, and specificity as required by Infosys Validation Module.',
          servers: [{ url: 'http://localhost:8000', description: 'AI Service' }],
          responses: { 200: { description: 'Confusion matrix metrics' } },
        },
      },
      '/api/ai/validate/roc-curve': {
        get: {
          tags: ['Health'],
          summary: 'Get Receiver Operating Characteristic (ROC) curve points and AUC-ROC score',
          description: 'Returns FPR, TPR, thresholds, and AUC-ROC percentage score for model performance graphing.',
          servers: [{ url: 'http://localhost:8000', description: 'AI Service' }],
          responses: { 200: { description: 'ROC curve data points & AUC score' } },
        },
      },

      // ── Analytics Extended Endpoints (Milestone 1 Gap Fix) ─────────────────
      '/api/analytics/sales/summary': {
        get: {
          tags: ['Analytics'],
          summary: 'Enhanced sales KPI summary — includes cancelled orders, refund rate, GMV',
          description: `
Returns comprehensive sales metrics required by the Infosys spec:
- **GMV** (Gross Merchandise Value)
- **Cancelled Orders** count and **Cancellation Rate** %
- **Refund Rate** % (refunded / delivered)
- **Net Margin** %
- Average Order Value, Total Commission, Units Sold
          `,
          security: [{ bearerAuth: [] }],
          parameters: [
            { name: 'startDate', in: 'query', schema: { type: 'string', format: 'date' }, description: 'Start date filter (ISO 8601)' },
            { name: 'endDate', in: 'query', schema: { type: 'string', format: 'date' }, description: 'End date filter (ISO 8601)' },
            { name: 'vendor', in: 'query', schema: { type: 'string' }, description: 'Vendor ID filter (admin only)' },
          ],
          responses: {
            200: {
              description: 'Enhanced sales KPI summary',
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    properties: {
                      success: { type: 'boolean', example: true },
                      data: {
                        type: 'object',
                        properties: {
                          orders: {
                            type: 'object',
                            properties: {
                              total: { type: 'integer', example: 1240 },
                              cancelled: { type: 'integer', example: 87 },
                              refunded: { type: 'integer', example: 23 },
                              pending: { type: 'integer', example: 45 },
                              delivered: { type: 'integer', example: 1085 },
                              cancellationRate: { type: 'number', example: 7.02 },
                              refundRate: { type: 'number', example: 2.12 },
                            },
                          },
                          financials: {
                            type: 'object',
                            properties: {
                              gmv: { type: 'number', example: 248590.5 },
                              netRevenue: { type: 'number', example: 223731.45 },
                              totalProfit: { type: 'number', example: 62147.63 },
                              netMargin: { type: 'number', example: 25.0 },
                              avgOrderValue: { type: 'number', example: 200.47 },
                              totalCommission: { type: 'number', example: 22373.15 },
                              totalUnitsSold: { type: 'integer', example: 3820 },
                              totalRefundAmount: { type: 'number', example: 1840.0 },
                            },
                          },
                        },
                      },
                    },
                  },
                },
              },
            },
            401: { description: 'Unauthorized — JWT required' },
            403: { description: 'Forbidden — insufficient role' },
          },
        },
      },

      '/api/analytics/vendors/top': {
        get: {
          tags: ['Analytics'],
          summary: 'Top N vendors ranked by revenue with market share and fulfillment metrics',
          description: `
Returns a ranked list of vendors required by the Infosys spec:
- Revenue, profit, units sold, order count per vendor
- **Revenue Share %** (vendor's share of total marketplace revenue)
- **Profit Margin %**
- Vendor rating, commission rate
- Results are sorted by total revenue descending (rank 1 = highest)
          `,
          security: [{ bearerAuth: [] }],
          parameters: [
            { name: 'limit', in: 'query', schema: { type: 'integer', default: 10, minimum: 1, maximum: 50 }, description: 'Number of top vendors to return' },
            { name: 'startDate', in: 'query', schema: { type: 'string', format: 'date' }, description: 'Start date filter' },
            { name: 'endDate', in: 'query', schema: { type: 'string', format: 'date' }, description: 'End date filter' },
          ],
          responses: {
            200: {
              description: 'Top vendors by revenue',
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    properties: {
                      success: { type: 'boolean', example: true },
                      data: {
                        type: 'object',
                        properties: {
                          vendors: {
                            type: 'array',
                            items: {
                              type: 'object',
                              properties: {
                                rank: { type: 'integer', example: 1 },
                                businessName: { type: 'string', example: 'Apex Electronics' },
                                totalRevenue: { type: 'number', example: 78000.0 },
                                totalProfit: { type: 'number', example: 19500.0 },
                                orderCount: { type: 'integer', example: 420 },
                                revenueShare: { type: 'number', example: 35.2 },
                                profitMargin: { type: 'number', example: 25.0 },
                                rating: { type: 'number', example: 4.7 },
                              },
                            },
                          },
                          totalMarketRevenue: { type: 'number', example: 248590.5 },
                          count: { type: 'integer', example: 10 },
                        },
                      },
                    },
                  },
                },
              },
            },
            401: { description: 'Unauthorized' },
            403: { description: 'Forbidden — admin only' },
          },
        },
      },

      '/api/analytics/sales/heatmap': {
        get: {
          tags: ['Analytics'],
          summary: 'Sales density heatmap — 7-day × 24-hour revenue matrix',
          description: `
Returns a 168-cell (7×24) matrix of revenue values required by the Infosys spec:
- One cell per **day-of-week × hour-of-day** combination
- Values: revenue, order count, units sold
- Also returns the **peak trading slot** (day + hour with highest revenue)
- Suitable for rendering as a calendar heatmap chart in the dashboard
          `,
          security: [{ bearerAuth: [] }],
          parameters: [
            { name: 'startDate', in: 'query', schema: { type: 'string', format: 'date' } },
            { name: 'endDate', in: 'query', schema: { type: 'string', format: 'date' } },
            { name: 'vendor', in: 'query', schema: { type: 'string' }, description: 'Vendor ID (admin only)' },
          ],
          responses: {
            200: {
              description: 'Heatmap matrix data',
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    properties: {
                      success: { type: 'boolean', example: true },
                      data: {
                        type: 'object',
                        properties: {
                          heatmap: {
                            type: 'array',
                            description: '168 cells (7 days × 24 hours)',
                            items: {
                              type: 'object',
                              properties: {
                                day: { type: 'integer', example: 5 },
                                dayName: { type: 'string', example: 'Friday' },
                                hour: { type: 'integer', example: 20 },
                                revenue: { type: 'number', example: 4820.5 },
                                orderCount: { type: 'integer', example: 38 },
                                unitsSold: { type: 'integer', example: 97 },
                              },
                            },
                          },
                          summary: {
                            type: 'object',
                            properties: {
                              peakSlot: {
                                type: 'object',
                                properties: {
                                  day: { type: 'string', example: 'Friday' },
                                  hour: { type: 'string', example: '20:00' },
                                  revenue: { type: 'number', example: 4820.5 },
                                },
                              },
                            },
                          },
                        },
                      },
                    },
                  },
                },
              },
            },
            401: { description: 'Unauthorized' },
          },
        },
      },

      '/api/analytics/sales/growth': {
        get: {
          tags: ['Analytics'],
          summary: 'Sales growth trends — MoM, WoW, and YoY comparisons',
          description: `
Returns structured growth data required by the Infosys spec for time-based breakdowns:
- **Monthly** data with Month-over-Month (MoM) growth % 
- **Weekly** data for the past 12 weeks
- **Yearly** data with Year-over-Year (YoY) growth %
- Covers: "Daily Sales", "Weekly Sales", "Monthly Sales", "Yearly Sales" requirements
          `,
          security: [{ bearerAuth: [] }],
          parameters: [
            {
              name: 'months',
              in: 'query',
              schema: { type: 'integer', default: 12, minimum: 1, maximum: 36 },
              description: 'How many months of history to analyze',
            },
            { name: 'vendor', in: 'query', schema: { type: 'string' }, description: 'Vendor ID (admin only)' },
          ],
          responses: {
            200: {
              description: 'Growth trend data',
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    properties: {
                      success: { type: 'boolean', example: true },
                      data: {
                        type: 'object',
                        properties: {
                          monthly: {
                            type: 'array',
                            items: {
                              type: 'object',
                              properties: {
                                year: { type: 'integer', example: 2026 },
                                month: { type: 'integer', example: 7 },
                                revenue: { type: 'number', example: 42500.0 },
                                profit: { type: 'number', example: 10625.0 },
                                units: { type: 'integer', example: 620 },
                                orderCount: { type: 'integer', example: 285 },
                                momGrowthPct: { type: 'number', example: 14.8 },
                              },
                            },
                          },
                          weekly: { type: 'array', items: { type: 'object' } },
                          yearly: {
                            type: 'array',
                            items: {
                              type: 'object',
                              properties: {
                                year: { type: 'integer', example: 2026 },
                                revenue: { type: 'number', example: 248590.5 },
                                yoyGrowthPct: { type: 'number', example: 22.4 },
                              },
                            },
                          },
                          summary: {
                            type: 'object',
                            properties: {
                              latestMoMGrowthPct: { type: 'number', example: 14.8 },
                              totalMonthsAnalyzed: { type: 'integer', example: 12 },
                            },
                          },
                        },
                      },
                    },
                  },
                },
              },
            },
            401: { description: 'Unauthorized' },
          },
        },
      },
    },
  },
  apis: ['./routes/*.js'],
};

const swaggerSpec = swaggerJSDoc(options);

module.exports = swaggerSpec;
