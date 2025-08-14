export interface InvoiceItem {
  id: string;
  description: string;
  quantity: number;
  rate: number;
}

export interface BusinessDetails {
  name: string;
  address: string;
  contact: string;
  gst: string;
  logoUrl: string;
}

export interface ClientDetails {
  name: string;
  address: string;
  contact: string;
}

export interface InvoiceDetails {
  number: string;
  date: Date | undefined;
  dueDate: Date | undefined;
}

export interface InvoiceData {
  business: BusinessDetails;
  client: ClientDetails;
  invoice: InvoiceDetails;
  items: InvoiceItem[];
  taxRate: number;
}
