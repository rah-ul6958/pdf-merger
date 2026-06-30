"use client";

import { useState, useCallback } from "react";
import { useDropzone } from "react-dropzone";
import { toast } from "sonner";
import { Type, Upload, FileText, Download, Loader2, Copy, Check } from "lucide-react";
import ToolPageLayout from "@/components/shared/ToolPageLayout";
import { toolsAPI } from "@/lib/api";
import { formatFileSize } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Progress } from "@/components/ui/progress";

export default function ExtractTextPage() {
  const [file, setFile] = useState<File | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [extractedText, setExtractedText] = useState("");
  const [copied, setCopied] = useState(false);

  const onDrop = useCallback((acceptedFiles: File[]) => {
    const pdfFile = acceptedFiles.find((f) => f.type === "application/pdf");
    if (!pdfFile) {
      toast.error("Please upload a PDF file");
      return;
    }
    setFile(pdfFile);
    setExtractedText("");
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { "application/pdf": [".pdf"] },
    multiple: false,
  });

  const handleExtract = async () => {
    if (!file) return;
    setIsProcessing(true);
    setProgress(0);
    const interval = setInterval(() => setProgress((p) => Math.min(p + 10, 90)), 300);

    try {
      const formData = new FormData();
      formData.append("file", file);

      const response = await toolsAPI.extractText(formData);
      const data = response.data;

      if (data.success && data.data?.text) {
        setExtractedText(data.data.text);
        setProgress(100);
        toast.success("Text extracted successfully!");
      } else {
        toast.error(data.message || "Failed to extract text");
      }
    } catch (error: any) {
      toast.error(error?.message || error?.response?.data?.message || "Failed to extract text");
    } finally {
      clearInterval(interval);
      setIsProcessing(false);
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(extractedText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadTxt = () => {
    const blob = new Blob([extractedText], { type: "text/plain" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "extracted-text.txt";
    document.body.appendChild(a);
    a.click();
    window.URL.revokeObjectURL(url);
    document.body.removeChild(a);
  };

  return (
    <ToolPageLayout title="Extract Text" description="Extract text content from PDF files" icon={Type} color="cyan">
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

        {isProcessing && (
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span>Extracting text...</span>
              <span>{progress}%</span>
            </div>
            <Progress value={progress} />
          </div>
        )}

        {extractedText && (
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium">Extracted Text ({extractedText.length} characters)</p>
              <div className="flex gap-2">
                <Button size="sm" variant="outline" onClick={handleCopy} className="gap-1">
                  {copied ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                  {copied ? "Copied" : "Copy"}
                </Button>
                <Button size="sm" variant="outline" onClick={handleDownloadTxt} className="gap-1">
                  <Download className="h-3 w-3" /> Download .txt
                </Button>
              </div>
            </div>
            <Textarea
              value={extractedText}
              readOnly
              rows={12}
              className="font-mono text-sm"
            />
          </div>
        )}

        <Button onClick={handleExtract} disabled={!file || isProcessing} className="gap-2">
          {isProcessing ? (
            <><Loader2 className="h-4 w-4 animate-spin" /> Extracting...</>
          ) : (
            <><Type className="h-4 w-4" /> Extract Text</>
          )}
        </Button>
      </div>
    </ToolPageLayout>
  );
}
