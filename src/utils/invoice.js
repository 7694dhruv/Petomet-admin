import { jsPDF } from 'jspdf';

export const generateInvoicePDF = (order) => {
  const doc = new jsPDF('p', 'mm', 'a4');
  
  // Page boundaries (A4: 210mm x 297mm)
  const margin = 15;
  const contentWidth = 180;
  
  // Title / Logo Area
  doc.setFillColor(2, 132, 199); // Sky blue brand color
  doc.rect(15, 15, 10, 10, 'F');
  
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.setTextColor(30, 41, 59); // Slate 800
  doc.text('SOLYUG ENERGY', 28, 22);
  
  doc.setFontSize(8);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(100, 116, 139); // Slate 500
  doc.text('GSTIN: 24ABCDE1234F1Z5', 28, 26);
  
  // Invoice Title
  doc.setFontSize(20);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(2, 132, 199);
  doc.text('TAX INVOICE', 130, 23);
  
  // Divider
  doc.setDrawColor(226, 232, 240);
  doc.setLineWidth(0.5);
  doc.line(margin, 32, 210 - margin, 32);
  
  // Company & Invoice Metadata
  doc.setFontSize(9);
  doc.setTextColor(71, 85, 105);
  
  let y = 40;
  doc.setFont('helvetica', 'bold');
  doc.text('Solyug Energy Solutions', margin, y);
  doc.setFont('helvetica', 'normal');
  doc.text('302, Green Energy Park, S.G. Highway,', margin, y + 5);
  doc.text('Ahmedabad, Gujarat, 380054, India', margin, y + 10);
  doc.text('Email: support@solyug.com', margin, y + 15);
  doc.text('Phone: +91 9274252089', margin, y + 20);
  
  // Metadata Column (Right)
  const rightAlignX = 130;
  doc.setFont('helvetica', 'bold');
  doc.text('Invoice Details:', rightAlignX, y);
  doc.setFont('helvetica', 'normal');
  doc.text(`Invoice No: ${order.invoiceNumber || 'INV-TEMP'}`, rightAlignX, y + 5);
  doc.text(`Order No: ${order.orderNumber || 'ORD-TEMP'}`, rightAlignX, y + 10);
  doc.text(`Date: ${new Date(order.createdAt || Date.now()).toLocaleDateString()}`, rightAlignX, y + 15);
  doc.text(`Status: ${order.orderStatus || 'Pending'}`, rightAlignX, y + 20);
  
  doc.line(margin, y + 25, 210 - margin, y + 25);
  
  // Bill / Ship Info
  y = y + 31;
  doc.setFont('helvetica', 'bold');
  doc.text('BILL TO / SHIP TO:', margin, y);
  
  const ship = order.shippingDetails || {};
  doc.setFont('helvetica', 'normal');
  doc.text(`Customer: ${ship.fullName || 'N/A'}`, margin, y + 5);
  if (ship.companyName) {
    doc.text(`Company: ${ship.companyName}`, margin, y + 10);
  }
  doc.text(`Mobile: ${ship.mobileNumber || 'N/A'}`, margin, y + 15);
  doc.text(`Email: ${ship.email || 'N/A'}`, margin, y + 20);
  if (ship.gstNumber) {
    doc.text(`GSTIN: ${ship.gstNumber}`, margin, y + 25);
  }
  
  // Address wrap block
  const addrText = `${ship.fullAddress || ''}, ${ship.city || ''}, ${ship.state || ''}, ${ship.pincode || ''}, ${ship.country || ''}`;
  const splitAddress = doc.splitTextToSize(addrText, 85);
  doc.text('Address:', 120, y + 5);
  doc.text(splitAddress, 120, y + 10);
  
  y = y + 32;
  doc.line(margin, y, 210 - margin, y);
  
  // Products Table
  y = y + 7;
  doc.setFont('helvetica', 'bold');
  doc.setFillColor(248, 250, 252); // Table header bg
  doc.rect(margin, y, contentWidth, 8, 'F');
  
  doc.setTextColor(30, 41, 59);
  doc.text('Item Description', margin + 2, y + 5.5);
  doc.text('SKU', margin + 70, y + 5.5);
  doc.text('Qty', margin + 105, y + 5.5, { align: 'right' });
  doc.text('Price', margin + 135, y + 5.5, { align: 'right' });
  doc.text('GST', margin + 155, y + 5.5, { align: 'right' });
  doc.text('Total', margin + 180, y + 5.5, { align: 'right' });
  
  y = y + 8;
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(71, 85, 105);
  
  const items = order.invoiceSnapshot && order.invoiceSnapshot.length > 0 ? order.invoiceSnapshot : (order.items || []).map(item => ({
    name: item.productId?.name || 'Solar Energy Product',
    sku: item.productId?.SKU || 'N/A',
    quantity: item.quantity,
    price: item.price,
    gst: item.gst || 0,
    lineTotal: item.price * item.quantity
  }));
  
  items.forEach((item) => {
    if (y > 250) {
      doc.addPage();
      y = 20;
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8); // Set font size for table headers to 8
      doc.setFillColor(248, 250, 252);
      doc.rect(margin, y, contentWidth, 8, 'F');
      doc.text('Item Description', margin + 2, y + 5.5);
      doc.text('SKU', margin + 70, y + 5.5);
      doc.text('Qty', margin + 105, y + 5.5, { align: 'right' });
      doc.text('Price', margin + 135, y + 5.5, { align: 'right' });
      doc.text('GST', margin + 155, y + 5.5, { align: 'right' });
      doc.text('Total', margin + 180, y + 5.5, { align: 'right' });
      y = y + 8;
      doc.setFont('helvetica', 'normal');
    }
    
    const splitName = doc.splitTextToSize(item.name || '', 65); // Changed from 70 to 65 to match column width
    const lineCount = splitName.length;
    const rowHeight = lineCount * 5 + 2;
    
    doc.setFontSize(7.5); // Set table item font size to 7.5 to prevent horizontal overlap
    doc.text(splitName, margin + 2, y + 4.5);
    doc.text(item.sku || 'N/A', margin + 70, y + 4.5);
    doc.text(String(item.quantity), margin + 105, y + 4.5, { align: 'right' });
    doc.text(`Rs. ${item.price.toLocaleString()}`, margin + 135, y + 4.5, { align: 'right' });
    doc.text(`${item.gst}%`, margin + 155, y + 4.5, { align: 'right' });
    doc.text(`Rs. ${item.lineTotal.toLocaleString()}`, margin + 180, y + 4.5, { align: 'right' });
    
    y += rowHeight;
    doc.setDrawColor(241, 245, 249);
    doc.line(margin, y, 210 - margin, y);
  });
  
  // Total summary block
  y = y + 8;
  if (y > 240) {
    doc.addPage();
    y = 20;
  }
  
  doc.setDrawColor(226, 232, 240);
  doc.line(110, y, 210 - margin, y);
  
  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.text('Subtotal:', 120, y + 5);
  doc.text(`Rs. ${(order.subtotal || 0).toLocaleString()}`, margin + 178, y + 5, { align: 'right' });
  
  doc.text('GST Total:', 120, y + 10);
  doc.text(`Rs. ${(order.gstTotal || 0).toLocaleString()}`, margin + 178, y + 10, { align: 'right' });
  
  doc.text('Shipping:', 120, y + 15);
  doc.text('FREE', margin + 178, y + 15, { align: 'right' });
  
  doc.setFont('helvetica', 'bold');
  doc.text('Grand Total:', 120, y + 22);
  doc.text(`Rs. ${(order.grandTotal || 0).toLocaleString()}`, margin + 178, y + 22, { align: 'right' });
  
  // A4 Footer
  doc.setFontSize(7.5);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(148, 163, 184); // Slate 400
  doc.text('Terms & Conditions: This is a computer-generated tax invoice and does not require physical signature.', margin, 275);
  doc.text('Thank you for shopping with Solyug Energy.', margin, 280);
  doc.text('For support, email support@solyug.com or call +91 9274252089.', margin, 285);
  
  doc.save(`${order.invoiceNumber || 'Invoice'}.pdf`);
};
