"use client";

import { useState, useCallback } from "react";
import { useDropzone } from "react-dropzone";
import { toast } from "sonner";
import { Droplets, Upload, FileText, Download, Loader2 } from "lucide-react";
import ToolPageLayout from "@/components/shared/ToolPageLayout";
import { toolsAPI } from "@/lib/api";
import { downloadBlob } from "@/lib/fileUtils";
import { formatFileSize } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export default function AddWatermarkPage() {
  const [file, setFile] = useState<File | null>(null);
  const [watermarkText, setWatermarkText] = useState("");
  const [position, setPosition] = useState("center");
  const [fontSize, setFontSize] = useState("50");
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

  const handleAddWatermark = async () => {
    if (!file) return;
    if (!watermarkText.trim()) {
      toast.error("Please enter watermark text");
      return;
    }
    setIsProcessing(true);
    setProgress(0);
    const interval = setInterval(() => setProgress((p) => Math.min(p + 10, 90)), 300);

    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("text", watermarkText);
      formData.append("position", position);
      formData.append("fontSize", fontSize);

      const response = await toolsAPI.addWatermark(formData);

      const blob = response.data;
      if (blob instanceof Blob && blob.type === "application/json") {
        const text = await blob.text();
        const json = JSON.parse(text);
        toast.error(json.message || "Failed to add watermark");
        return;
      }

      downloadBlob(blob, "watermarked.pdf");
      setProgress(100);
      toast.success("Watermark added successfully!");
    } catch (error: any) {
      toast.error(error?.message || error?.response?.data?.message || "Failed to add watermark");
    } finally {
      clearInterval(interval);
      setIsProcessing(false);
    }
  };

  return (
    <ToolPageLayout title="Add Watermark" description="Add text watermark to your PDF" icon={Droplets} color="indigo">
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
            <div className="space-y-2">
              <Label htmlFor="watermarkText">Watermark Text</Label>
              <Input
                id="watermarkText"
                placeholder="Enter watermark text (e.g., CONFIDENTIAL)"
                value={watermarkText}
                onChange={(e) => setWatermarkText(e.target.value)}
              />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label>Position</Label>
                <Select value={position} onValueChange={setPosition}>
                  <SelectTrigger className="w-full"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="center">Center</SelectItem>
                    <SelectItem value="top-left">Top Left</SelectItem>
                    <SelectItem value="top-right">Top Right</SelectItem>
                    <SelectItem value="bottom-left">Bottom Left</SelectItem>
                    <SelectItem value="bottom-right">Bottom Right</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="fontSize">Font Size</Label>
                <Input
                  id="fontSize"
                  type="number"
                  min="10"
                  max="200"
                  value={fontSize}
                  onChange={(e) => setFontSize(e.target.value)}
                />
              </div>
            </div>
          </div>
        )}

        {isProcessing && (
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span>Adding watermark...</span>
              <span>{progress}%</span>
            </div>
            <Progress value={progress} />
          </div>
        )}

        <div className="flex gap-3">
          <Button onClick={handleAddWatermark} disabled={!file || isProcessing} className="gap-2">
            {isProcessing ? (
              <><Loader2 className="h-4 w-4 animate-spin" /> Processing...</>
            ) : (
              <><Droplets className="h-4 w-4" /> Add Watermark</>
            )}
          </Button>
        </div>
      </div>
    </ToolPageLayout>
  );
}
