"use client";

import { useEffect, useState } from 'react';
import { type InvoiceData } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { format } from 'date-fns';
import InvoicePreview from '@/components/invoice-preview'; // Import the InvoicePreview component
import { Button } from '@/components/ui/button'; // Import Button component

export default function InvoicesPage() {
  const [invoices, setInvoices] = useState<InvoiceData[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedInvoice, setSelectedInvoice] = useState<InvoiceData | null>(null);

  useEffect(() => {
    const savedInvoices = localStorage.getItem('savedInvoices');
    if (savedInvoices) {
      try {
        // Parse the JSON string. Need to handle potential errors and date objects.
        const parsedInvoices: InvoiceData[] = JSON.parse(savedInvoices).map((invoice: InvoiceData) => ({
          ...invoice,
          invoice: {
            ...invoice.invoice,
            date: invoice.invoice.date ? new Date(invoice.invoice.date) : undefined,
            dueDate: invoice.invoice.dueDate ? new Date(invoice.invoice.dueDate) : undefined,
          }
        }));
        setInvoices(parsedInvoices);
      } catch (error) {
        console.error('Failed to parse invoices from local storage:', error);
        // Optionally clear invalid data or show an error message
        // localStorage.removeItem('savedInvoices');
      }
    }
    setLoading(false);
  }, []);

  const handlePrint = () => {
    if (selectedInvoice) {
      window.print();
    }
  };

  if (loading) {
    return <div className="container mx-auto p-6">Loading invoices...</div>;
  }

  return (
    <div className="container mx-auto p-6 grid grid-cols-1 md:grid-cols-3 gap-6">
      <div className="md:col-span-1">
        <h1 className="text-2xl font-bold mb-6">Saved Invoices</h1>

        {invoices.length === 0 ? (
          <p className="text-muted-foreground">No invoices found yet.</p>
        ) : (
          <div className="grid gap-4">
            {invoices.map((invoice, index) => (
              <Card key={index} onClick={() => setSelectedInvoice(invoice)} className="cursor-pointer hover:bg-muted/50">
                <CardHeader>
                  <CardTitle>Invoice #{invoice.invoice.number || 'N/A'}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">
                    Date: {invoice.invoice.date ? format(new Date(invoice.invoice.date), 'PPP') : 'N/A'}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
      <div className="md:col-span-2">
        <h2 className="text-2xl font-bold mb-6">Invoice Details</h2>
        {selectedInvoice ? (
          <>
            {/* Calculate subtotal, tax, and total for the selected invoice */}
            {(() => {
              const subtotal = selectedInvoice.items.reduce((sum, item) => sum + item.quantity * item.rate, 0);
              const taxAmount = subtotal * (selectedInvoice.taxRate / 100);
              const total = subtotal + taxAmount;
              return (
                <div className="mb-6">
                  <InvoicePreview
                    data={selectedInvoice}
                    subtotal={subtotal}
                    taxAmount={taxAmount}
                    total={total}
                  />
                   <div className="flex justify-end mt-4">
                     <Button onClick={handlePrint}>Print Invoice</Button>
                   </div>
                </div>
              );
            })()}
          </>
        ) : (
          <div className="text-muted-foreground">Select an invoice from the list to view details.</div>
        )}
      </div>
    </div>
  );
}
"use client";

import { useEffect, useState } from 'react';
import { type InvoiceData } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { format } from 'date-fns';

export default function InvoicesPage() {
  const [invoices, setInvoices] = useState<InvoiceData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const savedInvoices = localStorage.getItem('savedInvoices');
    if (savedInvoices) {
      try {
        // Parse the JSON string. Need to handle potential errors and date objects.
        const parsedInvoices: InvoiceData[] = JSON.parse(savedInvoices).map((invoice: InvoiceData) => ({
          ...invoice,
          invoice: {
            ...invoice.invoice,
            date: invoice.invoice.date ? new Date(invoice.invoice.date) : undefined,
            dueDate: invoice.invoice.dueDate ? new Date(invoice.invoice.dueDate) : undefined,
          }
        }));
        setInvoices(parsedInvoices);
      } catch (error) {
        console.error('Failed to parse invoices from local storage:', error);
        // Optionally clear invalid data or show an error message
        // localStorage.removeItem('savedInvoices');
      }
    }
    setLoading(false);
  }, []);

  if (loading) {
    return <div className="container mx-auto p-6">Loading invoices...</div>;
  }

  return (
    <div className="container mx-auto p-6">
      <h1 className="text-2xl font-bold mb-6">Saved Invoices</h1>

      {invoices.length === 0 ? (
        <p className="text-muted-foreground">No invoices found yet.</p>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {invoices.map((invoice) => (
            <Card key={invoice.invoice.number}>
              <CardHeader>
                <CardTitle>Invoice #{invoice.invoice.number || 'N/A'}</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  Date: {invoice.invoice.date ? format(new Date(invoice.invoice.date), 'PPP') : 'N/A'}
                </p>
                {/* Future: Add a link to view full invoice details */}
                {/* <a href={`/invoices/${invoice.invoice.number}`} className="text-primary hover:underline mt-2 inline-block">View Details</a> */}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}