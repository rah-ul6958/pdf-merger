"use client";

import { useState, useCallback } from "react";
import { useDropzone } from "react-dropzone";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { Merge, Upload, X, GripVertical, Download, Loader2, FileText } from "lucide-react";
import ToolPageLayout from "@/components/shared/ToolPageLayout";
import { toolsAPI } from "@/lib/api";
import { downloadBlob } from "@/lib/fileUtils";
import { formatFileSize } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";

interface FileWithId extends File {
  id: string;
}

export default function MergePdfPage() {
  const [files, setFiles] = useState<FileWithId[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);

  const onDrop = useCallback((acceptedFiles: File[]) => {
    const pdfFiles = acceptedFiles
      .filter((f) => f.type === "application/pdf")
      .map((file) => Object.assign(file, { id: crypto.randomUUID() }) as FileWithId);
    if (pdfFiles.length === 0) {
      toast.error("Please upload PDF files only");
      return;
    }
    setFiles((prev) => [...prev, ...pdfFiles]);
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { "application/pdf": [".pdf"] },
    multiple: true,
  });

  const removeFile = (id: string) => {
    setFiles((prev) => prev.filter((f) => f.id !== id));
  };

  const handleMerge = async () => {
    if (files.length < 2) {
      toast.error("Please upload at least 2 PDF files");
      return;
    }
    setIsProcessing(true);
    setProgress(0);

    const interval = setInterval(() => {
      setProgress((prev) => Math.min(prev + 10, 90));
    }, 300);

    try {
      const formData = new FormData();
      files.forEach((file) => {
        formData.append("files", file);
      });

      const response = await toolsAPI.mergePdfs(formData);
      const blob = response.data;

      if (blob instanceof Blob && blob.type === "application/json") {
        const text = await blob.text();
        const json = JSON.parse(text);
        toast.error(json.message || "Failed to merge PDFs");
        return;
      }

      downloadBlob(blob, "merged.pdf");
      setProgress(100);
      toast.success("PDFs merged successfully!");
    } catch (error: any) {
      const msg = error?.message || error?.response?.data?.message || "Failed to merge PDFs";
      toast.error(msg);
    } finally {
      clearInterval(interval);
      setIsProcessing(false);
    }
  };

  return (
    <ToolPageLayout
      title="Merge PDF"
      description="Combine multiple PDF files into one"
      icon={Merge}
      color="blue"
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
              {isDragActive ? "Drop files here" : "Drag & drop PDF files here"}
            </p>
            <p className="text-sm text-muted-foreground">
              or click to browse. Select 2 or more files to merge.
            </p>
          </div>
        </div>

        {files.length > 0 && (
          <div className="space-y-2">
            <p className="text-sm font-medium">Files to merge ({files.length})</p>
            {files.map((file, index) => (
              <motion.div
                key={file.id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                className="flex items-center gap-3 rounded-lg border p-3"
              >
                <GripVertical className="h-4 w-4 text-muted-foreground" />
                <FileText className="h-5 w-5 text-red-500" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{file.name}</p>
                  <p className="text-xs text-muted-foreground">{formatFileSize(file.size)}</p>
                </div>
                <span className="text-xs text-muted-foreground">#{index + 1}</span>
                <Button size="icon" variant="ghost" onClick={() => removeFile(file.id)}>
                  <X className="h-4 w-4" />
                </Button>
              </motion.div>
            ))}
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
          <Button
            onClick={handleMerge}
            disabled={files.length < 2 || isProcessing}
            className="gap-2"
          >
            {isProcessing ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Merging...
              </>
            ) : (
              <>
                <Merge className="h-4 w-4" />
                Merge PDFs
              </>
            )}
          </Button>
        </div>
      </div>
    </ToolPageLayout>
  );
}
