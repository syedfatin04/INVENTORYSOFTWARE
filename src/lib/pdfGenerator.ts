import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

export interface InvoiceData {
  invoiceNumber: string;
  date: string;
  dueDate: string;
  customer: string;
  items: { name: string; quantity: number; price: number; total: number }[];
  subtotal: number;
  tax: number;
  total: number;
  status: string;
  notes?: string;
  terms?: string;
}

export interface QuotationData {
  quoteNumber: string;
  date: string;
  validUntil: string;
  customer: string;
  items: { name: string; quantity: number; price: number; total: number }[];
  subtotal: number;
  tax: number;
  total: number;
  status: string;
  notes?: string;
  terms?: string;
}

export async function generateInvoicePDF(data: InvoiceData): Promise<void> {
  const pdf = new jsPDF();
  const pageWidth = pdf.internal.pageSize.getWidth();
  const pageHeight = pdf.internal.pageSize.getHeight();
  const margin = 20;
  const contentWidth = pageWidth - 2 * margin;
  
  // Header
  pdf.setFontSize(24);
  pdf.setFont('helvetica', 'bold');
  pdf.text('INVOICE', margin, 30);
  
  pdf.setFontSize(10);
  pdf.setFont('helvetica', 'normal');
  pdf.text(`Invoice #: ${data.invoiceNumber}`, margin, 45);
  pdf.text(`Date: ${data.date}`, margin, 52);
  pdf.text(`Due Date: ${data.dueDate}`, margin, 59);
  
  // Customer Info
  pdf.setFontSize(12);
  pdf.setFont('helvetica', 'bold');
  pdf.text('Bill To:', margin, 75);
  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(10);
  pdf.text(data.customer, margin, 82);
  
  // Status Badge
  pdf.setFontSize(10);
  pdf.setFont('helvetica', 'bold');
  const statusText = `Status: ${data.status.toUpperCase()}`;
  const statusWidth = pdf.getTextWidth(statusText);
  pdf.text(statusText, pageWidth - margin - statusWidth, 45);
  
  // Table Headers
  let yPosition = 100;
  pdf.setFontSize(10);
  pdf.setFont('helvetica', 'bold');
  pdf.text('Description', margin, yPosition);
  pdf.text('Quantity', margin + 100, yPosition);
  pdf.text('Price', margin + 140, yPosition);
  pdf.text('Total', margin + 180, yPosition);
  
  // Line
  pdf.line(margin, yPosition + 5, pageWidth - margin, yPosition + 5);
  yPosition += 10;
  
  // Items
  pdf.setFont('helvetica', 'normal');
  data.items.forEach((item) => {
    pdf.text(item.name, margin, yPosition);
    pdf.text(item.quantity.toString(), margin + 100, yPosition);
    pdf.text(`$${item.price.toFixed(2)}`, margin + 140, yPosition);
    pdf.text(`$${item.total.toFixed(2)}`, margin + 180, yPosition);
    yPosition += 8;
  });
  
  // Line
  pdf.line(margin, yPosition, pageWidth - margin, yPosition);
  yPosition += 10;
  
  // Totals
  pdf.setFont('helvetica', 'bold');
  pdf.text('Subtotal:', margin + 140, yPosition);
  pdf.text(`$${data.subtotal.toFixed(2)}`, margin + 180, yPosition);
  yPosition += 8;
  
  pdf.text('Tax:', margin + 140, yPosition);
  pdf.text(`$${data.tax.toFixed(2)}`, margin + 180, yPosition);
  yPosition += 8;
  
  pdf.setFontSize(12);
  pdf.text('Total:', margin + 140, yPosition);
  pdf.text(`$${data.total.toFixed(2)}`, margin + 180, yPosition);
  
  // Notes and Terms
  if (data.notes || data.terms) {
    yPosition += 20;
    pdf.setFontSize(10);
    pdf.setFont('helvetica', 'bold');
    if (data.notes) {
      pdf.text('Notes:', margin, yPosition);
      pdf.setFont('helvetica', 'normal');
      const noteLines = pdf.splitTextToSize(data.notes, contentWidth);
      noteLines.forEach((line: string) => {
        yPosition += 6;
        pdf.text(line, margin, yPosition);
      });
    }
    
    if (data.terms) {
      yPosition += 15;
      pdf.setFont('helvetica', 'bold');
      pdf.text('Terms:', margin, yPosition);
      pdf.setFont('helvetica', 'normal');
      const termLines = pdf.splitTextToSize(data.terms, contentWidth);
      termLines.forEach((line: string) => {
        yPosition += 6;
        pdf.text(line, margin, yPosition);
      });
    }
  }
  
  // Footer
  pdf.setFontSize(8);
  pdf.setFont('helvetica', 'italic');
  pdf.text('Thank you for your business!', margin, pageHeight - 20);
  
  // Save the PDF
  pdf.save(`invoice-${data.invoiceNumber}.pdf`);
}

export async function generateQuotationPDF(data: QuotationData): Promise<void> {
  const pdf = new jsPDF();
  const pageWidth = pdf.internal.pageSize.getWidth();
  const pageHeight = pdf.internal.pageSize.getHeight();
  const margin = 20;
  const contentWidth = pageWidth - 2 * margin;
  
  // Header
  pdf.setFontSize(24);
  pdf.setFont('helvetica', 'bold');
  pdf.text('QUOTATION', margin, 30);
  
  pdf.setFontSize(10);
  pdf.setFont('helvetica', 'normal');
  pdf.text(`Quote #: ${data.quoteNumber}`, margin, 45);
  pdf.text(`Date: ${data.date}`, margin, 52);
  pdf.text(`Valid Until: ${data.validUntil}`, margin, 59);
  
  // Customer Info
  pdf.setFontSize(12);
  pdf.setFont('helvetica', 'bold');
  pdf.text('Customer:', margin, 75);
  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(10);
  pdf.text(data.customer, margin, 82);
  
  // Status Badge
  pdf.setFontSize(10);
  pdf.setFont('helvetica', 'bold');
  const statusText = `Status: ${data.status.toUpperCase()}`;
  const statusWidth = pdf.getTextWidth(statusText);
  pdf.text(statusText, pageWidth - margin - statusWidth, 45);
  
  // Table Headers
  let yPosition = 100;
  pdf.setFontSize(10);
  pdf.setFont('helvetica', 'bold');
  pdf.text('Description', margin, yPosition);
  pdf.text('Quantity', margin + 100, yPosition);
  pdf.text('Price', margin + 140, yPosition);
  pdf.text('Total', margin + 180, yPosition);
  
  // Line
  pdf.line(margin, yPosition + 5, pageWidth - margin, yPosition + 5);
  yPosition += 10;
  
  // Items
  pdf.setFont('helvetica', 'normal');
  data.items.forEach((item) => {
    pdf.text(item.name, margin, yPosition);
    pdf.text(item.quantity.toString(), margin + 100, yPosition);
    pdf.text(`$${item.price.toFixed(2)}`, margin + 140, yPosition);
    pdf.text(`$${item.total.toFixed(2)}`, margin + 180, yPosition);
    yPosition += 8;
  });
  
  // Line
  pdf.line(margin, yPosition, pageWidth - margin, yPosition);
  yPosition += 10;
  
  // Totals
  pdf.setFont('helvetica', 'bold');
  pdf.text('Subtotal:', margin + 140, yPosition);
  pdf.text(`$${data.subtotal.toFixed(2)}`, margin + 180, yPosition);
  yPosition += 8;
  
  pdf.text('Tax:', margin + 140, yPosition);
  pdf.text(`$${data.tax.toFixed(2)}`, margin + 180, yPosition);
  yPosition += 8;
  
  pdf.setFontSize(12);
  pdf.text('Total:', margin + 140, yPosition);
  pdf.text(`$${data.total.toFixed(2)}`, margin + 180, yPosition);
  
  // Notes and Terms
  if (data.notes || data.terms) {
    yPosition += 20;
    pdf.setFontSize(10);
    pdf.setFont('helvetica', 'bold');
    if (data.notes) {
      pdf.text('Notes:', margin, yPosition);
      pdf.setFont('helvetica', 'normal');
      const noteLines = pdf.splitTextToSize(data.notes, contentWidth);
      noteLines.forEach((line: string) => {
        yPosition += 6;
        pdf.text(line, margin, yPosition);
      });
    }
    
    if (data.terms) {
      yPosition += 15;
      pdf.setFont('helvetica', 'bold');
      pdf.text('Terms:', margin, yPosition);
      pdf.setFont('helvetica', 'normal');
      const termLines = pdf.splitTextToSize(data.terms, contentWidth);
      termLines.forEach((line: string) => {
        yPosition += 6;
        pdf.text(line, margin, yPosition);
      });
    }
  }
  
  // Footer
  pdf.setFontSize(8);
  pdf.setFont('helvetica', 'italic');
  pdf.text('This quotation is valid until ' + data.validUntil, margin, pageHeight - 20);
  pdf.text('Thank you for considering our services!', margin, pageHeight - 15);
  
  // Save the PDF
  pdf.save(`quotation-${data.quoteNumber}.pdf`);
}
