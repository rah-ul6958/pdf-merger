"use client";

import { useState, useCallback } from "react";
import { useDropzone } from "react-dropzone";
import { toast } from "sonner";
import { ArrowUpDown, Upload, FileText, Download, Loader2 } from "lucide-react";
import ToolPageLayout from "@/components/shared/ToolPageLayout";
import { toolsAPI } from "@/lib/api";
import { downloadBlob } from "@/lib/fileUtils";
import { formatFileSize } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";

export default function RearrangePagesPage() {
  const [file, setFile] = useState<File | null>(null);
  const [pageOrder, setPageOrder] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);

  const onDrop = useCallback((acceptedFiles: File[]) => {
    const pdfFile = acceptedFiles.find((f) => f.type === "application/pdf");
    if (!pdfFile) {
      toast.error("Please upload a PDF file");
      return;
    }
    setFile(pdfFile);
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { "application/pdf": [".pdf"] },
    multiple: false,
  });

  const handleRearrange = async () => {
    if (!file) return;
    if (!pageOrder.trim()) {
      toast.error("Please enter the new page order");
      return;
    }
    setIsProcessing(true);
    setProgress(0);
    const interval = setInterval(() => setProgress((p) => Math.min(p + 10, 90)), 300);

    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("order", pageOrder);

      const response = await toolsAPI.rearrangePages(formData);

      const blob = response.data;
      if (blob instanceof Blob && blob.type === "application/json") {
        const text = await blob.text();
        const json = JSON.parse(text);
        toast.error(json.message || "Failed to rearrange pages");
        return;
      }

      downloadBlob(blob, "rearranged.pdf");
      setProgress(100);
      toast.success("Pages rearranged successfully!");
    } catch (error: any) {
      toast.error(error?.message || error?.response?.data?.message || "Failed to rearrange pages");
    } finally {
      clearInterval(interval);
      setIsProcessing(false);
    }
  };

  return (
    <ToolPageLayout title="Rearrange Pages" description="Change the order of pages in your PDF" icon={ArrowUpDown} color="violet">
      <div className="space-y-6">
        <div
          {...getRootProps()}
          className={`flex cursor-pointer flex-col items-center gap-4 rounded-lg border-2 border-dashed p-8 transition-colors ${
            isDragActive ? "border-primary bg-primary/5" : "hover:border-primary/50 hover:bg-primary/5"
          }`}
        >
          <input {...getInputProps()} />
          <div className="rounded-full bg-primary/10 p-4">
            <Upload className="h-8 w-8 text-primary" />
          </div>
          <div className="text-center">
            <p className="font-semibold">
              {isDragActive ? "Drop file here" : "Drag & drop a PDF file here"}
            </p>
            <p className="text-sm text-muted-foreground">or click to browse</p>
          </div>
        </div>

        {file && (
          <div className="flex items-center gap-3 rounded-lg border p-3">
            <FileText className="h-5 w-5 text-red-500" />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate">{file.name}</p>
              <p className="text-xs text-muted-foreground">{formatFileSize(file.size)}</p>
            </div>
          </div>
        )}

        {file && (
          <div className="space-y-2">
            <Label htmlFor="pageOrder">New Page Order</Label>
            <Input
              id="pageOrder"
              placeholder="e.g., 3,1,2,5,4"
              value={pageOrder}
              onChange={(e) => setPageOrder(e.target.value)}
            />
            <p className="text-xs text-muted-foreground">
              Enter page numbers in your desired order, separated by commas.
              You can repeat pages (e.g., 3,1,2,5,4).
            </p>
            <div className="flex flex-wrap gap-2 mt-2">
              <p className="text-xs text-muted-foreground">Quick actions:</p>
              <Button size="sm" variant="outline" onClick={() => setPageOrder("5,4,3,2,1")}>
                Reverse
              </Button>
              <Button size="sm" variant="outline" onClick={() => setPageOrder("2,1,4,3,6,5")}>
                Swap pairs
              </Button>
            </div>
          </div>
        )}

        {isProcessing && (
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span>Rearranging...</span>
              <span>{progress}%</span>
            </div>
            <Progress value={progress} />
          </div>
        )}

        <div className="flex gap-3">
          <Button onClick={handleRearrange} disabled={!file || isProcessing} className="gap-2">
            {isProcessing ? (
              <><Loader2 className="h-4 w-4 animate-spin" /> Rearranging...</>
            ) : (
              <><ArrowUpDown className="h-4 w-4" /> Rearrange Pages</>
            )}
          </Button>
        </div>
      </div>
    </ToolPageLayout>
  );
}
