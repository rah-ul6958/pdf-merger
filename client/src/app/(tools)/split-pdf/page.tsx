"use client";

import { useState, useCallback } from "react";
import { useDropzone } from "react-dropzone";
import { toast } from "sonner";
import { Scissors, Upload, FileText, Download, Loader2 } from "lucide-react";
import ToolPageLayout from "@/components/shared/ToolPageLayout";
import { toolsAPI } from "@/lib/api";
import { downloadBlob } from "@/lib/fileUtils";
import { formatFileSize } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";

export default function SplitPdfPage() {
  const [file, setFile] = useState<File | null>(null);
  const [pageRanges, setPageRanges] = useState("");
  const [splitMode, setSplitMode] = useState<"ranges" | "every">("ranges");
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

  const handleSplit = async () => {
    if (!file) return;
    if (splitMode === "ranges" && !pageRanges.trim()) {
      toast.error("Please enter page ranges");
      return;
    }
    setIsProcessing(true);
    setProgress(0);
    const interval = setInterval(() => {
      setProgress((prev) => Math.min(prev + 10, 90));
    }, 300);

    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("pages", splitMode === "every" ? "1-999" : pageRanges);

      const response = await toolsAPI.splitPdf(formData);

      const blob = response.data;
      if (blob instanceof Blob && blob.type === "application/json") {
        const text = await blob.text();
        const json = JSON.parse(text);
        toast.error(json.message || "Failed to split PDF");
        return;
      }

      downloadBlob(blob, "split_page.pdf");
      setProgress(100);
      toast.success("PDF split successfully!");
    } catch (error: any) {
      toast.error(error?.message || error?.response?.data?.message || "Failed to split PDF");
    } finally {
      clearInterval(interval);
      setIsProcessing(false);
    }
  };

  return (
    <ToolPageLayout
      title="Split PDF"
      description="Split a PDF into multiple files"
      icon={Scissors}
      color="orange"
    >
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
          <div className="space-y-4">
            <Label>Split Method</Label>
            <RadioGroup value={splitMode} onValueChange={(v) => setSplitMode(v as "ranges" | "every")}>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="ranges" id="ranges" />
                <Label htmlFor="ranges" className="cursor-pointer">Split by page ranges</Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="every" id="every" />
                <Label htmlFor="every" className="cursor-pointer">Extract every page</Label>
              </div>
            </RadioGroup>

            {splitMode === "ranges" && (
              <div className="space-y-2">
                <Label htmlFor="ranges-input">Page ranges (e.g., 1-3, 5, 7-10)</Label>
                <Input
                  id="ranges-input"
                  placeholder="1-3, 5, 7-10"
                  value={pageRanges}
                  onChange={(e) => setPageRanges(e.target.value)}
                />
              </div>
            )}
          </div>
        )}

        {isProcessing && (
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span>Processing...</span>
              <span>{progress}%</span>
            </div>
            <Progress value={progress} />
          </div>
        )}

        <div className="flex gap-3">
          <Button onClick={handleSplit} disabled={!file || isProcessing} className="gap-2">
            {isProcessing ? (
              <><Loader2 className="h-4 w-4 animate-spin" /> Splitting...</>
            ) : (
              <><Scissors className="h-4 w-4" /> Split PDF</>
            )}
          </Button>
        </div>
      </div>
    </ToolPageLayout>
  );
}
