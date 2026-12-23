import { jsPDF } from 'jspdf';

export const downloadInvoicePDF = (bill, customer) => {
  const doc = new jsPDF();

  // Header Banner
  doc.setFillColor(16, 42, 86);
  doc.rect(0, 0, 210, 38, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(22);
  doc.setFont('helvetica', 'bold');
  doc.text('TelecomPro', 16, 18);
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text('5G Next-Gen Telecommunication Services', 16, 26);

  doc.setFontSize(16);
  doc.setFont('helvetica', 'bold');
  doc.text('MONTHLY INVOICE', 194, 20, { align: 'right' });
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text(bill.billNumber || `INV-${bill._id?.slice(-6).toUpperCase()}`, 194, 28, { align: 'right' });

  // Customer & Bill Details
  doc.setTextColor(30, 41, 59);
  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.text('Billed To:', 16, 54);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.text(customer?.customerName || bill.customerId?.customerName || 'Valued Customer', 16, 61);
  doc.text(customer?.email || bill.customerId?.email || '', 16, 67);
  doc.text(customer?.phoneNumber || bill.customerId?.phoneNumber || '', 16, 73);
  if (customer?.address || bill.customerId?.address) {
    doc.text(customer?.address || bill.customerId?.address, 16, 79, { maxWidth: 90 });
  }

  doc.setFont('helvetica', 'bold');
  doc.text('Invoice Summary:', 130, 54);
  doc.setFont('helvetica', 'normal');
  doc.text(`Bill Date: ${new Date(bill.billDate).toLocaleDateString()}`, 130, 61);
  doc.text(`Due Date: ${new Date(bill.dueDate).toLocaleDateString()}`, 130, 67);
  doc.text(`Status: ${bill.paymentStatus}`, 130, 73);

  // Table Header
  doc.setFillColor(244, 247, 252);
  doc.rect(16, 98, 178, 10, 'F');
  doc.setFont('helvetica', 'bold');
  doc.text('Description', 20, 105);
  doc.text('Amount (INR)', 190, 105, { align: 'right' });

  // Line Items
  doc.setFont('helvetica', 'normal');
  const planName = bill.subscriptionId?.planId?.planName || 'Mobile Plan Subscription';
  doc.text(`${planName} (${bill.subscriptionId?.planId?.planType || '5G'})`, 20, 118);
  doc.text(`Rs. ${bill.planAmount ?? bill.amount}`, 190, 118, { align: 'right' });

  doc.text('Additional / Roaming / Value-Added Charges', 20, 128);
  doc.text(`Rs. ${bill.additionalCharges || 0}`, 190, 128, { align: 'right' });

  doc.setDrawColor(203, 213, 225);
  doc.line(16, 136, 194, 136);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.text('Total Amount Payable', 20, 146);
  doc.setTextColor(23, 105, 255);
  doc.text(`Rs. ${bill.amount}`, 190, 146, { align: 'right' });

  // Footer
  doc.setTextColor(100, 116, 139);
  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.text('This is a computer-generated invoice from TelecomPro Telecommunication Management System.', 105, 275, {
    align: 'center',
  });

  doc.save(`${bill.billNumber || 'TelecomPro-Invoice'}.pdf`);
};

export const downloadReceiptPDF = (payment, customer) => {
  const doc = new jsPDF();

  doc.setFillColor(16, 42, 86);
  doc.rect(0, 0, 210, 38, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(22);
  doc.setFont('helvetica', 'bold');
  doc.text('TelecomPro', 16, 18);
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text('Official Payment Receipt', 16, 26);

  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.text('PAYMENT RECEIPT', 194, 20, { align: 'right' });
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text(payment.transactionId, 194, 28, { align: 'right' });

  doc.setTextColor(16, 185, 129);
  doc.setFontSize(13);
  doc.setFont('helvetica', 'bold');
  doc.text('STATUS: PAYMENT SUCCESSFUL', 16, 52);

  doc.setTextColor(30, 41, 59);
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');

  const rows = [
    ['Customer Name', customer?.customerName || payment.customerId?.customerName || 'Customer'],
    ['Email', customer?.email || payment.customerId?.email || '-'],
    ['Transaction ID', payment.transactionId],
    ['Payment Date', new Date(payment.paymentDate).toLocaleString()],
    ['Payment Method', payment.paymentMethod],
    ['Invoice Number', payment.billId?.billNumber || payment.billId?._id || '-'],
    ['Amount Paid', `Rs. ${payment.amountPaid}`],
  ];

  let y = 66;
  rows.forEach(([label, val]) => {
    doc.setFont('helvetica', 'bold');
    doc.text(`${label}:`, 16, y);
    doc.setFont('helvetica', 'normal');
    doc.text(String(val), 75, y);
    doc.setDrawColor(241, 245, 249);
    doc.line(16, y + 3, 194, y + 3);
    y += 12;
  });

  doc.setTextColor(100, 116, 139);
  doc.setFontSize(9);
  doc.text('Thank you for choosing TelecomPro 5G Services.', 105, 275, { align: 'center' });

  doc.save(`Receipt-${payment.transactionId}.pdf`);
};
