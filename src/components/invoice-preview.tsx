"use client";

import type { InvoiceData } from "@/lib/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import Image from "next/image";
import { FileText, Building2, User } from "lucide-react";
import { format } from "date-fns";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

interface InvoicePreviewProps {
  data: InvoiceData;
  subtotal: number;
  taxAmount: number;
  total: number;
}

export default function InvoicePreview({
  data,
  subtotal,
  taxAmount,
  total,
}: InvoicePreviewProps) {
  const { business, client, invoice, items, taxRate } = data;

  const formatDate = (date: Date | undefined) => {
    return date ? format(date, "PPP") : "N/A";
  };
  
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "INR",
    }).format(amount);
  };

  return (
    <Card id="invoice-preview" className="w-full max-w-4xl mx-auto shadow-lg">
      <CardHeader className="bg-muted/30">
        <div className="flex justify-between items-start">
          <div>
            <h1 className="text-3xl font-headline font-bold text-primary">
              INVOICE
            </h1>
            <p className="text-muted-foreground">#{invoice.number || "INV-001"}</p>
          </div>
          <div className="w-32 h-32 relative">
            {business.logoUrl ? (
                <Image
                    src={business.logoUrl}
                    alt="Business Logo"
                    fill
                    className="object-contain"
                />
            ) : (
                <div className="bg-muted w-full h-full flex items-center justify-center rounded-md" data-ai-hint="company logo">
                    <FileText className="w-12 h-12 text-muted-foreground" />
                </div>
            )}
          </div>
        </div>
      </CardHeader>
      <CardContent className="p-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
          <div className="md:col-span-2">
            <h2 className="text-lg font-semibold text-primary flex items-center mb-2">
              <Building2 className="mr-2" /> From
            </h2>
            <p className="font-bold">{business.name || "Your Company"}</p>
            <p className="text-muted-foreground">{business.address || "123 Business St, City"}</p>
            <p className="text-muted-foreground">{business.contact || "contact@yourcompany.com"}</p>
            {business.gst && <p className="text-muted-foreground">GST: {business.gst}</p>}
          </div>
          <div>
            <h2 className="text-lg font-semibold text-primary flex items-center mb-2">
              <User className="mr-2" /> To
            </h2>
            <p className="font-bold">{client.name || "Client Name"}</p>
            <p className="text-muted-foreground">{client.address || "456 Client Ave, Town"}</p>
            <p className="text-muted-foreground">{client.contact || "client@email.com"}</p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-6 mb-6 bg-muted/30 p-4 rounded-lg">
            <div>
                <p className="text-sm text-muted-foreground">Invoice Date</p>
                <p className="font-semibold">{formatDate(invoice.date)}</p>
            </div>
            <div>
                <p className="text-sm text-muted-foreground">Due Date</p>
                <p className="font-semibold">{formatDate(invoice.dueDate)}</p>
            </div>
        </div>

        <Separator className="my-6" />

        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="font-bold text-primary">Description</TableHead>
              <TableHead className="text-right font-bold text-primary">Quantity</TableHead>
              <TableHead className="text-right font-bold text-primary">Rate</TableHead>
              <TableHead className="text-right font-bold text-primary">Amount</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {items.length > 0 ? (
              items.map((item) => (
                <TableRow key={item.id}>
                  <TableCell>{item.description}</TableCell>
                  <TableCell className="text-right">{item.quantity}</TableCell>
                  <TableCell className="text-right">{formatCurrency(item.rate)}</TableCell>
                  <TableCell className="text-right">{formatCurrency(item.quantity * item.rate)}</TableCell>
                </TableRow>
              ))
            ) : (
                <TableRow>
                    <TableCell colSpan={4} className="text-center text-muted-foreground py-8">
                        No items added yet.
                    </TableCell>
                </TableRow>
            )}
          </TableBody>
        </Table>

        <Separator className="my-6" />

        <div className="flex justify-end">
            <div className="w-full max-w-xs">
                <div className="flex justify-between mb-2">
                    <span className="text-muted-foreground">Subtotal</span>
                    <span>{formatCurrency(subtotal)}</span>
                </div>
                <div className="flex justify-between mb-2">
                    <span className="text-muted-foreground">Tax ({taxRate}%)</span>
                    <span>{formatCurrency(taxAmount)}</span>
                </div>
                <Separator className="my-2" />
                <div className="flex justify-between font-bold text-lg text-primary">
                    <span>Total</span>
                    <span>{formatCurrency(total)}</span>
                </div>
            </div>
        </div>

        <div className="mt-8 border-t pt-6">
            <h3 className="text-lg font-semibold text-primary mb-2">Bank Details</h3>
            <p><span className="font-medium">Bank Name:</span> State Bank of India</p>
            <p><span className="font-medium">Account Number:</span> 00700200014095</p>
            <p><span className="font-medium">IFSC CODE:</span> SBIN03555261</p>
        </div>

        <div className="mt-12 text-center text-muted-foreground text-sm">
            <p>Thank you for your business!</p>
            {invoice.notes && <p className="mt-2">{invoice.notes}</p>}
        </div>
      </CardContent>
    </Card>
  );
}
