"use client";

import { useState, useCallback } from "react";
import { useDropzone } from "react-dropzone";
import { toast } from "sonner";
import {
  Lock,
  Upload,
  FileText,
  Download,
  Loader2,
  Eye,
  EyeOff,
} from "lucide-react";
import ToolPageLayout from "@/components/shared/ToolPageLayout";
import { toolsAPI } from "@/lib/api";
import { downloadBlob } from "@/lib/fileUtils";
import { formatFileSize } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";

export default function ProtectPdfPage() {
  const [file, setFile] = useState<File | null>(null);
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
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

  const handleProtect = async () => {
    if (!file) return;
    if (!password) {
      toast.error("Please enter a password");
      return;
    }
    if (password !== confirmPassword) {
      toast.error("Passwords do not match");
      return;
    }
    if (password.length < 4) {
      toast.error("Password must be at least 4 characters");
      return;
    }

    setIsProcessing(true);
    setProgress(0);
    const interval = setInterval(
      () => setProgress((p) => Math.min(p + 10, 90)),
      300
    );
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("password", password);

      const response = await toolsAPI.protectPdf(formData);

      const blob = response.data;
      if (blob instanceof Blob && blob.type === "application/json") {
        const text = await blob.text();
        const json = JSON.parse(text);
        toast.error(json.message || "Failed to protect PDF");
        return;
      }

      const baseName = file.name.replace(/\.pdf$/i, "");
      downloadBlob(blob, `${baseName}_protected.pdf`);
      setProgress(100);
      toast.success("PDF protected successfully!");
    } catch (error: any) {
      toast.error(error?.message || "Failed to protect PDF");
    } finally {
      clearInterval(interval);
      setIsProcessing(false);
    }
  };

  return (
    <ToolPageLayout
      title="Protect PDF"
      description="Add password protection to your PDF"
      icon={Lock}
      color="red"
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
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="confirmPassword">Confirm Password</Label>
              <Input
                id="confirmPassword"
                type="password"
                placeholder="Confirm password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
              />
              {confirmPassword && password !== confirmPassword && (
                <p className="text-xs text-red-500">
                  Passwords do not match
                </p>
              )}
            </div>
          </div>
        )}

        {isProcessing && (
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span>Protecting...</span>
              <span>{progress}%</span>
            </div>
            <Progress value={progress} />
          </div>
        )}

        <div className="flex gap-3">
          <Button
            onClick={handleProtect}
            disabled={!file || isProcessing}
            className="gap-2"
          >
            {isProcessing ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" /> Protecting...
              </>
            ) : (
              <>
                <Lock className="h-4 w-4" /> Protect PDF
              </>
            )}
          </Button>
        </div>
      </div>
    </ToolPageLayout>
  );
}
