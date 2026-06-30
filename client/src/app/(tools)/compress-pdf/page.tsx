"use client";

import { useState, useCallback } from "react";
import { useDropzone } from "react-dropzone";
import { toast } from "sonner";
import { FileDown, Upload, FileText, Download, Loader2 } from "lucide-react";
import ToolPageLayout from "@/components/shared/ToolPageLayout";
import { toolsAPI } from "@/lib/api";
import { downloadBlob } from "@/lib/fileUtils";
import { formatFileSize } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Card, CardContent } from "@/components/ui/card";

export default function CompressPdfPage() {
  const [file, setFile] = useState<File | null>(null);
  const [quality, setQuality] = useState<"low" | "medium" | "high">("medium");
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

  const estimatedSize = file
    ? quality === "low"
      ? file.size * 0.3
      : quality === "medium"
      ? file.size * 0.5
      : file.size * 0.7
    : 0;

  const handleCompress = async () => {
    if (!file) return;
    setIsProcessing(true);
    setProgress(0);
    const interval = setInterval(() => {
      setProgress((prev) => Math.min(prev + 10, 90));
    }, 300);

    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("quality", quality);

      const response = await toolsAPI.compressPdf(formData);

      const blob = response.data;
      if (blob instanceof Blob && blob.type === "application/json") {
        const text = await blob.text();
        const json = JSON.parse(text);
        toast.error(json.message || "Failed to compress PDF");
        return;
      }

      downloadBlob(blob, "compressed.pdf");
      setProgress(100);
      toast.success("PDF compressed successfully!");
    } catch (error: any) {
      toast.error(error?.message || error?.response?.data?.message || "Failed to compress PDF");
    } finally {
      clearInterval(interval);
      setIsProcessing(false);
    }
  };

  const qualityOptions = [
    { value: "low", label: "Low", desc: "Smallest file size, lower quality" },
    { value: "medium", label: "Medium", desc: "Balanced size and quality" },
    { value: "high", label: "High", desc: "Best quality, larger file" },
  ] as const;

  return (
    <ToolPageLayout
      title="Compress PDF"
      description="Reduce PDF file size without losing quality"
      icon={FileDown}
      color="green"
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
          <div className="space-y-3">
            <Label>Compression Level</Label>
            <div className="grid gap-3 sm:grid-cols-3">
              {qualityOptions.map((opt) => (
                <Card
                  key={opt.value}
                  className={`cursor-pointer transition-all ${
                    quality === opt.value
                      ? "border-primary ring-2 ring-primary/20"
                      : "hover:border-primary/50"
                  }`}
                  onClick={() => setQuality(opt.value)}
                >
                  <CardContent className="p-4 text-center">
                    <p className="font-semibold">{opt.label}</p>
                    <p className="text-xs text-muted-foreground mt-1">{opt.desc}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
            <div className="flex items-center justify-between rounded-lg bg-muted p-3 text-sm">
              <span>Original: {formatFileSize(file.size)}</span>
              <span>Estimated: {formatFileSize(estimatedSize)}</span>
            </div>
          </div>
        )}

        {isProcessing && (
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span>Compressing...</span>
              <span>{progress}%</span>
            </div>
            <Progress value={progress} />
          </div>
        )}

        <div className="flex gap-3">
          <Button onClick={handleCompress} disabled={!file || isProcessing} className="gap-2">
            {isProcessing ? (
              <><Loader2 className="h-4 w-4 animate-spin" /> Compressing...</>
            ) : (
              <><FileDown className="h-4 w-4" /> Compress PDF</>
            )}
          </Button>
        </div>
      </div>
    </ToolPageLayout>
  );
}
