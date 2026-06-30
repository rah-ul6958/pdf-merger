"use client";

import { useState, useCallback } from "react";
import { useDropzone } from "react-dropzone";
import { toast } from "sonner";
import { Image, Upload, X, Loader2 } from "lucide-react";
import ToolPageLayout from "@/components/shared/ToolPageLayout";
import { toolsAPI } from "@/lib/api";
import { downloadBlob } from "@/lib/fileUtils";
import { formatFileSize } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";

export default function JpgToPdfPage() {
  const [files, setFiles] = useState<File[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);

  const onDrop = useCallback((acceptedFiles: File[]) => {
    const imageFiles = acceptedFiles.filter(
      (f) => f.type === "image/jpeg" || f.type === "image/png"
    );
    if (imageFiles.length === 0) {
      toast.error("Please upload JPG or PNG files");
      return;
    }
    setFiles((prev) => [...prev, ...imageFiles]);
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { "image/jpeg": [".jpg", ".jpeg"], "image/png": [".png"] },
    multiple: true,
  });

  const removeFile = (index: number) => setFiles((prev) => prev.filter((_, i) => i !== index));

  const handleConvert = async () => {
    if (files.length === 0) {
      toast.error("Please upload at least one image");
      return;
    }
    setIsProcessing(true);
    setProgress(0);
    const interval = setInterval(() => setProgress((p) => Math.min(p + 10, 90)), 300);
    try {
      const formData = new FormData();
      files.forEach((file) => formData.append("files", file));
      const response = await toolsAPI.jpgToPdf(formData);
      const blob = response.data;
      if (blob instanceof Blob && blob.type === "application/json") {
        const text = await blob.text();
        const json = JSON.parse(text);
        toast.error(json.message || "Failed to convert images");
        return;
      }
      downloadBlob(blob, "images.pdf");
      setProgress(100);
      toast.success("Images converted to PDF!");
    } catch (error: any) {
      toast.error(error?.message || error?.response?.data?.message || "Failed to convert images");
    } finally {
      clearInterval(interval);
      setIsProcessing(false);
    }
  };

  return (
    <ToolPageLayout title="JPG to PDF" description="Convert JPG images to PDF" icon={Image} color="pink">
      <div className="space-y-6">
        <div
          {...getRootProps()}
          className={`flex cursor-pointer flex-col items-center gap-4 rounded-lg border-2 border-dashed p-8 transition-colors ${isDragActive ? "border-primary bg-primary/5" : "hover:border-primary/50 hover:bg-primary/5"}`}
        >
          <input {...getInputProps()} />
          <div className="rounded-full bg-primary/10 p-4">
            <Upload className="h-8 w-8 text-primary" />
          </div>
          <div className="text-center">
            <p className="font-semibold">
              {isDragActive ? "Drop images here" : "Drag & drop images here"}
            </p>
            <p className="text-sm text-muted-foreground">Supports JPG and PNG files</p>
          </div>
        </div>

        {files.length > 0 && (
          <div className="space-y-2">
            <p className="text-sm font-medium">Images ({files.length})</p>
            {files.map((file, index) => (
              <div key={index} className="flex items-center gap-3 rounded-lg border p-3">
                <Image className="h-5 w-5 text-pink-500" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{file.name}</p>
                  <p className="text-xs text-muted-foreground">{formatFileSize(file.size)}</p>
                </div>
                <Button size="icon" variant="ghost" onClick={() => removeFile(index)}>
                  <X className="h-4 w-4" />
                </Button>
              </div>
            ))}
          </div>
        )}

        {isProcessing && (
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span>Converting...</span>
              <span>{progress}%</span>
            </div>
            <Progress value={progress} />
          </div>
        )}

        <div className="flex gap-3">
          <Button onClick={handleConvert} disabled={files.length === 0 || isProcessing} className="gap-2">
            {isProcessing ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" /> Converting...
              </>
            ) : (
              <>
                <Image className="h-4 w-4" /> Convert to PDF
              </>
            )}
          </Button>
        </div>
      </div>
    </ToolPageLayout>
  );
}
