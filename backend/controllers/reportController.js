const Sales = require('../models/Sales');
const Product = require('../models/Product');
const PDFDocument = require('pdfkit');
const { createObjectCsvWriter } = require('csv-writer');
const fs = require('fs');
const path = require('path');

// @desc    Export Sales & Performance Report (CSV)
// @route   GET /api/reports/csv
const exportCSVReport = async (req, res, next) => {
  try {
    const query = {};
    if (req.userType === 'vendor') query.vendor = req.userId;

    const sales = await Sales.find(query)
      .populate('product', 'name sku')
      .populate('customer', 'name email')
      .sort('-saleDate');

    const tempDir = path.join(__dirname, '../scratch');
    if (!fs.existsSync(tempDir)) {
      fs.mkdirSync(tempDir, { recursive: true });
    }
    const filePath = path.join(tempDir, `report-${Date.now()}.csv`);

    const csvWriter = createObjectCsvWriter({
      path: filePath,
      header: [
        { id: 'date', title: 'DATE' },
        { id: 'sku', title: 'SKU' },
        { id: 'product', title: 'PRODUCT' },
        { id: 'qty', title: 'QTY' },
        { id: 'price', title: 'PRICE' },
        { id: 'total', title: 'TOTAL REVENUE' },
        { id: 'profit', title: 'NET PROFIT' },
        { id: 'region', title: 'REGION' },
      ],
    });

    const records = sales.map((s) => ({
      date: s.saleDate.toISOString().split('T')[0],
      sku: s.product?.sku || 'N/A',
      product: s.product?.name || 'N/A',
      qty: s.quantity,
      price: s.unitPrice,
      total: s.totalPrice,
      profit: s.profit,
      region: s.region || 'Global',
    }));

    await csvWriter.writeRecords(records);

    res.download(filePath, 'shopsense-sales-report.csv', (err) => {
      if (err) next(err);
      // Clean up async
      fs.unlink(filePath, () => {});
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Export Executive Sales Report (PDF)
// @route   GET /api/reports/pdf
const exportPDFReport = async (req, res, next) => {
  try {
    const query = {};
    if (req.userType === 'vendor') query.vendor = req.userId;

    const sales = await Sales.find(query).populate('product', 'name sku');

    const doc = new PDFDocument({ margin: 50 });
    let filename = 'shopsense-sales-report.pdf';
    
    // Set headers
    res.setHeader('Content-disposition', `attachment; filename="${filename}"`);
    res.setHeader('Content-type', 'application/pdf');

    doc.pipe(res);

    // Document header
    doc.fontSize(20).text('ShopSense Analytics Report', { align: 'center' });
    doc.moveDown();
    doc.fontSize(12).text(`Generated: ${new Date().toLocaleDateString()}`);
    doc.text(`Scope: ${req.userType === 'vendor' ? 'Vendor Account' : 'Global Marketplace'}`);
    doc.moveDown();
    doc.lineWidth(1).moveTo(50, 120).lineTo(550, 120).stroke();
    doc.moveDown(2);

    // Calculated fields
    const totalRev = sales.reduce((sum, s) => sum + s.totalPrice, 0);
    const totalProf = sales.reduce((sum, s) => sum + s.profit, 0);
    const totalQty = sales.reduce((sum, s) => sum + s.quantity, 0);

    doc.fontSize(14).text('Performance Highlights', { underline: true });
    doc.moveDown();
    doc.fontSize(12).text(`Gross Revenue: $${totalRev.toFixed(2)}`);
    doc.text(`Total Net Profit: $${totalProf.toFixed(2)}`);
    doc.text(`Units Sold: ${totalQty}`);
    doc.moveDown(2);

    // List recent sales
    doc.fontSize(14).text('Recent Transactions', { underline: true });
    doc.moveDown();
    sales.slice(0, 10).forEach((s, idx) => {
      doc.fontSize(10).text(
        `${idx + 1}. Product: ${s.product?.name || 'N/A'} (SKU: ${s.product?.sku || 'N/A'}) - Qty: ${s.quantity} | Total: $${s.totalPrice.toFixed(2)}`
      );
    });

    doc.end();
  } catch (error) {
    next(error);
  }
};

module.exports = {
  exportCSVReport,
  exportPDFReport,
};
