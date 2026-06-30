"use client";

import { useState, useCallback } from "react";
import { useDropzone } from "react-dropzone";
import { toast } from "sonner";
import { RotateCw, Upload, FileText, Download, Loader2 } from "lucide-react";
import ToolPageLayout from "@/components/shared/ToolPageLayout";
import { toolsAPI } from "@/lib/api";
import { downloadBlob } from "@/lib/fileUtils";
import { formatFileSize } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Card, CardContent } from "@/components/ui/card";

export default function RotatePdfPage() {
  const [file, setFile] = useState<File | null>(null);
  const [degrees, setDegrees] = useState(90);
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

  const handleRotate = async () => {
    if (!file) return;
    setIsProcessing(true);
    setProgress(0);
    const interval = setInterval(
      () => setProgress((p) => Math.min(p + 10, 90)),
      300
    );
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("degrees", String(degrees));

      const response = await toolsAPI.rotatePdf(formData);

      const blob = response.data;
      if (blob instanceof Blob && blob.type === "application/json") {
        const text = await blob.text();
        const json = JSON.parse(text);
        toast.error(json.message || "Failed to rotate PDF");
        return;
      }

      const baseName = file.name.replace(/\.pdf$/i, "");
      downloadBlob(blob, `${baseName}_rotated_${degrees}.pdf`);
      setProgress(100);
      toast.success("PDF rotated successfully!");
    } catch (error: any) {
      toast.error(error?.message || "Failed to rotate PDF");
    } finally {
      clearInterval(interval);
      setIsProcessing(false);
    }
  };

  const rotationOptions = [
    { value: 90, label: "90\u00B0", desc: "Quarter turn" },
    { value: 180, label: "180\u00B0", desc: "Half turn" },
    { value: 270, label: "270\u00B0", desc: "Three-quarter turn" },
  ];

  return (
    <ToolPageLayout
      title="Rotate PDF"
      description="Rotate PDF pages to any orientation"
      icon={RotateCw}
      color="teal"
    >
      <div className="space-y-6">
        <div
          {...getRootProps()}
          className={`flex cursor-pointer flex-col items-center gap-4 rounded-lg border-2 border-dashed p-8 transition-colors ${
            isDragActive
              ? "border-primary bg-primary/5"
              : "hover:border-primary/50 hover:bg-primary/5"
          }`}
        >
          <input {...getInputProps()} />
          <div className="rounded-full bg-primary/10 p-4">
            <Upload className="h-8 w-8 text-primary" />
          </div>
          <div className="text-center">
            <p className="font-semibold">
              {isDragActive
                ? "Drop file here"
                : "Drag & drop a PDF file here"}
            </p>
            <p className="text-sm text-muted-foreground">
              or click to browse
            </p>
          </div>
        </div>

        {file && (
          <div className="flex items-center gap-3 rounded-lg border p-3">
            <FileText className="h-5 w-5 text-red-500" />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate">{file.name}</p>
              <p className="text-xs text-muted-foreground">
                {formatFileSize(file.size)}
              </p>
            </div>
          </div>
        )}

        {file && (
          <div className="space-y-3">
            <Label>Rotation Angle</Label>
            <div className="grid grid-cols-3 gap-3">
              {rotationOptions.map((opt) => (
                <Card
                  key={opt.value}
                  className={`cursor-pointer transition-all text-center ${
                    degrees === opt.value
                      ? "border-primary ring-2 ring-primary/20"
                      : "hover:border-primary/50"
                  }`}
                  onClick={() => setDegrees(opt.value)}
                >
                  <CardContent className="p-4">
                    <RotateCw
                      className={`mx-auto h-6 w-6 mb-2 ${
                        degrees === opt.value
                          ? "text-primary"
                          : "text-muted-foreground"
                      }`}
                      style={{ transform: `rotate(${opt.value}deg)` }}
                    />
                    <p className="font-semibold">{opt.label}</p>
                    <p className="text-xs text-muted-foreground">
                      {opt.desc}
                    </p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}

        {isProcessing && (
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span>Rotating...</span>
              <span>{progress}%</span>
            </div>
            <Progress value={progress} />
          </div>
        )}

        <div className="flex gap-3">
          <Button
            onClick={handleRotate}
            disabled={!file || isProcessing}
            className="gap-2"
          >
            {isProcessing ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" /> Rotating...
              </>
            ) : (
              <>
                <RotateCw className="h-4 w-4" /> Rotate PDF
              </>
            )}
          </Button>
        </div>
      </div>
    </ToolPageLayout>
  );
}
