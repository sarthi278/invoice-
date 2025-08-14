"use client";

import { useState, useEffect } from "react";
import type { InvoiceData, InvoiceItem } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { DatePicker } from "@/components/date-picker";
import InvoicePreview from "@/components/invoice-preview";
import { db } from "@/lib/firebase";
import AISuggester from "@/components/ai-suggester";
import { Download, PlusCircle, Sparkles, Trash2, FileText } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";
import { addDoc, collection } from "firebase/firestore";

const initialInvoiceData: InvoiceData = {

  business: {
    name: "",
    address: "",
    contact: "",
    gst: "",
    logoUrl: "",
  },
  client: {
    name: "",
    address: "",
    contact: "",
  },
  invoice: {
    number: `INV-${new Date().getFullYear()}-001`,
    date: new Date(),
    dueDate: new Date(new Date().setDate(new Date().getDate() + 30)),
  },
  items: [],
  taxRate: 0,
};

export default function InvoiceCreator() {
  const [invoiceData, setInvoiceData] =
    useState<InvoiceData>(initialInvoiceData);
  const [subtotal, setSubtotal] = useState(0);
  const [taxAmount, setTaxAmount] = useState(0);
  const [total, setTotal] = useState(0);
  const [isSuggesterOpen, setIsSuggesterOpen] = useState(false);
  const [isMounted, setIsMounted] = useState(false);

  const { toast } = useToast();

  useEffect(() => {
    setIsMounted(true);
  }, []);

  useEffect(() => {
    const newSubtotal = invoiceData.items.reduce(
      (acc, item) => acc + item.quantity * item.rate,
      0
    );
    const newTaxAmount = newSubtotal * (invoiceData.taxRate / 100);
    setSubtotal(newSubtotal);
    setTaxAmount(newTaxAmount);
    setTotal(newSubtotal + newTaxAmount);
  }, [invoiceData.items, invoiceData.taxRate]);

  const handleInputChange = (
    section: keyof InvoiceData,
    field: string,
    value: any
  ) => {
    setInvoiceData((prev) => ({
      ...prev,
      [section]: {
        ...(prev[section as keyof typeof prev] as object),
        [field]: value,
      },
    }));
  };

  const handleItemChange = (id: string, field: keyof InvoiceItem, value: any) => {
    setInvoiceData((prev) => ({
      ...prev,
      items: prev.items.map((item) =>
        item.id === id ? { ...item, [field]: value } : item
      ),
    }));
  };

  const addItem = () => {
    const newItem: InvoiceItem = {
      id: crypto.randomUUID(),
      description: "",
      quantity: 1,
      rate: 0,
    };
    setInvoiceData((prev) => ({ ...prev, items: [...prev.items, newItem] }));
  };
  
  const addSuggestedItem = (item: Omit<InvoiceItem, "id" | "quantity">) => {
    const newItem: InvoiceItem = {
        id: crypto.randomUUID(),
        ...item,
        quantity: 1,
    }
     setInvoiceData((prev) => ({ ...prev, items: [...prev.items, newItem] }));
  }

  const removeItem = (id: string) => {
    setInvoiceData((prev) => ({
      ...prev,
      items: prev.items.filter((item) => item.id !== id),
    }));
  };

  const handleDownload = () => {
    const invoiceElement = document.getElementById("invoice-preview");
    if (invoiceElement) {
        toast({ title: "Generating PDF...", description: "Please wait a moment." });
        html2canvas(invoiceElement, { scale: 2 }).then((canvas) => {
            const imgData = canvas.toDataURL("image/png");
            const pdf = new jsPDF("p", "mm", "a4");
            const pdfWidth = pdf.internal.pageSize.getWidth();
            const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
            pdf.addImage(imgData, "PNG", 0, 0, pdfWidth, pdfHeight);

            // Save invoice data to Firestore
            try {
              addDoc(collection(db, "invoices"), invoiceData);
              toast({ title: "Invoice Saved!", description: `Invoice ${invoiceData.invoice.number} has been saved.` });
            } catch (error) {
              toast({ title: "Error Saving Invoice", description: "Could not save invoice to Firestore.", variant: "destructive" });
              console.error("Error saving invoice to Firestore:", error);
            }
            pdf.save(`invoice-${invoiceData.invoice.number}.pdf`);
        });
    }
  };


  if (!isMounted) {
    return null; // or a loading spinner
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="flex items-center gap-3">
            <div className="bg-primary/10 p-3 rounded-lg">
                <FileText className="w-8 h-8 text-primary"/>
            </div>
            <div>
                <h1 className="text-3xl lg:text-4xl font-headline font-bold text-primary">
                InvoiceWise
                </h1>
                <p className="text-muted-foreground">Create and manage your invoices professionally.</p>
            </div>
        </div>
        <div className="flex gap-2 w-full sm:w-auto">
            <Button onClick={() => setIsSuggesterOpen(true)} variant="outline" className="w-full sm:w-auto bg-accent/10 border-accent/50 text-accent hover:bg-accent/20">
                <Sparkles className="mr-2" />
                AI Suggestions
            </Button>
            <Button onClick={handleDownload} className="w-full sm:w-auto">
                <Download className="mr-2" />
                Download PDF
            </Button>
            <Button onClick={() => window.print()} variant="outline" className="w-full sm:w-auto">

                Print Invoice
 </Button>
        </div>

      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-8 items-start">
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Invoice Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="invoice-number">Invoice Number</Label>
                <Input
                  id="invoice-number"
                  value={invoiceData.invoice.number}
                  onChange={(e) =>
                    handleInputChange("invoice", "number", e.target.value)
                  }
                />
              </div>
              <div className="space-y-2">
                <Label>Invoice Date</Label>
                <DatePicker
                  date={invoiceData.invoice.date}
                  setDate={(date) => handleInputChange("invoice", "date", date)}
                />
              </div>
              <div className="space-y-2">
                <Label>Due Date</Label>
                <DatePicker
                  date={invoiceData.invoice.dueDate}
                  setDate={(date) => handleInputChange("invoice", "dueDate", date)}
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Business Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
               <div className="space-y-2">
                    <Label htmlFor="business-name">Name</Label>
                    <Input id="business-name" value={invoiceData.business.name} onChange={(e) => handleInputChange('business', 'name', e.target.value)} />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="business-address">Address</Label>
                    <Input id="business-address" value={invoiceData.business.address} onChange={(e) => handleInputChange('business', 'address', e.target.value)} />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="business-contact">Contact</Label>
                    <Input id="business-contact" value={invoiceData.business.contact} onChange={(e) => handleInputChange('business', 'contact', e.target.value)} />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="business-gst">GST Number</Label>
                    <Input id="business-gst" value={invoiceData.business.gst} onChange={(e) => handleInputChange('business', 'gst', e.target.value)} />
                </div>
                 <div className="space-y-2">
                    <Label htmlFor="business-logo">Logo URL</Label>
                    <Input id="business-logo" value={invoiceData.business.logoUrl} onChange={(e) => handleInputChange('business', 'logoUrl', e.target.value)} placeholder="https://your-logo.com/logo.png"/>
                </div>
            </CardContent>
          </Card>

           <Card>
            <CardHeader>
              <CardTitle>Client Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
                 <div className="space-y-2">
                    <Label htmlFor="client-name">Name</Label>
                    <Input id="client-name" value={invoiceData.client.name} onChange={(e) => handleInputChange('client', 'name', e.target.value)} />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="client-address">Address</Label>
                    <Input id="client-address" value={invoiceData.client.address} onChange={(e) => handleInputChange('client', 'address', e.target.value)} />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="client-contact">Phone/Email</Label>
                    <Input id="client-contact" value={invoiceData.client.contact} onChange={(e) => handleInputChange('client', 'contact', e.target.value)} />
                </div>
            </CardContent>
          </Card>

            <Card>
                <CardHeader>
                    <CardTitle>Items</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="space-y-4">
                        {invoiceData.items.map((item, index) => (
                            <div key={item.id} className="p-4 border rounded-lg space-y-2 relative">
                                <Label>Item {index + 1}</Label>
                                <Input placeholder="Description" value={item.description} onChange={(e) => handleItemChange(item.id, 'description', e.target.value)} />
                                <div className="grid grid-cols-2 gap-4">
                                    <Input type="number" placeholder="Quantity" value={item.quantity} onChange={(e) => handleItemChange(item.id, 'quantity', parseFloat(e.target.value) || 0)} />
                                    <Input type="number" placeholder="Rate" value={item.rate} onChange={(e) => handleItemChange(item.id, 'rate', parseFloat(e.target.value) || 0)} />
                                </div>
                                <Button variant="ghost" size="icon" className="absolute top-2 right-2 text-destructive hover:bg-destructive/10" onClick={() => removeItem(item.id)}>
                                    <Trash2 className="w-4 h-4" />
                                </Button>
                            </div>
                        ))}
                    </div>
                    <Button onClick={addItem} variant="outline" className="mt-4 w-full">
                        <PlusCircle className="mr-2" /> Add Item
                    </Button>
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle>Summary</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="flex justify-between items-center">
                        <Label>Subtotal</Label>
                        <span>₹{subtotal.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between items-center">
                        <Label htmlFor="tax-rate">Tax Rate (%)</Label>
                         <Input type="number" id="tax-rate" className="w-24" value={invoiceData.taxRate} onChange={(e) => setInvoiceData(prev => ({ ...prev, taxRate: parseFloat(e.target.value) || 0 }))} />
                    </div>
                     <div className="flex justify-between items-center">
                        <Label>Tax Amount</Label>
                        <span>₹{taxAmount.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between items-center font-bold text-lg">
                        <Label>Total</Label>
                        <span>₹{total.toFixed(2)}</span>
                    </div>
                </CardContent>
            </Card>
        </div>

        <div className="lg:col-span-3">
          <div className="sticky top-8">
            <InvoicePreview
              data={invoiceData}
              subtotal={subtotal}
              taxAmount={taxAmount}
              total={total}
            />
          </div>
        </div>
      </div>
      <AISuggester
        isOpen={isSuggesterOpen}
        onOpenChange={setIsSuggesterOpen}
        onAddItem={addSuggestedItem}
      />
    </div>
  );
}
