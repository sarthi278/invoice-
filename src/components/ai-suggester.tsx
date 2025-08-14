"use client";

import { useState } from "react";
import { suggestInvoiceItems, SuggestInvoiceItemsOutput } from "@/ai/flows/suggest-invoice-items";
import type { InvoiceItem } from "@/lib/types";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Sparkles, Wand2 } from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

interface AISuggesterProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  onAddItem: (item: Omit<InvoiceItem, "id" | "quantity">) => void;
}

export default function AISuggester({ isOpen, onOpenChange, onAddItem }: AISuggesterProps) {
  const [keywords, setKeywords] = useState("");
  const [suggestions, setSuggestions] = useState<SuggestInvoiceItemsOutput['suggestions']>([]);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const handleSuggest = async () => {
    if (!keywords.trim()) {
      toast({
        variant: "destructive",
        title: "Keywords required",
        description: "Please enter some keywords to get suggestions.",
      });
      return;
    }
    setIsLoading(true);
    setSuggestions([]);
    try {
      const result = await suggestInvoiceItems({ keywords });
      setSuggestions(result.suggestions);
    } catch (error) {
      console.error("AI suggestion error:", error);
      toast({
        variant: "destructive",
        title: "AI Suggestion Failed",
        description: "Could not fetch suggestions. Please try again.",
      });
    } finally {
      setIsLoading(false);
    }
  };
  
  const handleSuggestionClick = (suggestion: SuggestInvoiceItemsOutput['suggestions'][0]) => {
    onAddItem({
        description: suggestion.description,
        rate: suggestion.price
    });
    toast({
        title: "Item Added",
        description: `"${suggestion.description}" was added to your invoice.`
    })
  }

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[625px]">
        <DialogHeader>
          <DialogTitle className="flex items-center font-headline">
            <Sparkles className="w-6 h-6 mr-2 text-accent" />
            AI-Powered Item Suggestions
          </DialogTitle>
          <DialogDescription>
            Enter keywords about a product or service, and let AI suggest item
            descriptions and prices for your invoice.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="keywords" className="text-right">
              Keywords
            </Label>
            <Input
              id="keywords"
              value={keywords}
              onChange={(e) => setKeywords(e.target.value)}
              className="col-span-3"
              placeholder="e.g., 'website design', 'marketing consultation'"
              onKeyDown={(e) => e.key === 'Enter' && handleSuggest()}
            />
          </div>
        </div>
        <DialogFooter>
          <Button onClick={handleSuggest} disabled={isLoading} variant="outline" className="bg-accent/10 border-accent/50 text-accent hover:bg-accent/20">
            {isLoading ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <Wand2 className="mr-2 h-4 w-4" />
            )}
            {isLoading ? "Generating..." : "Get Suggestions"}
          </Button>
        </DialogFooter>

        {suggestions.length > 0 && (
          <div className="mt-4 max-h-[300px] overflow-y-auto">
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>Description</TableHead>
                        <TableHead className="text-right">Price</TableHead>
                        <TableHead className="text-right">Action</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {suggestions.map((suggestion, index) => (
                        <TableRow key={index}>
                            <TableCell>{suggestion.description}</TableCell>
                            <TableCell className="text-right">${suggestion.price.toFixed(2)}</TableCell>
                            <TableCell className="text-right">
                                <Button size="sm" onClick={() => handleSuggestionClick(suggestion)}>Add</Button>
                            </TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
