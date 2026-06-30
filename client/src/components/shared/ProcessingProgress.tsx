"use client";

import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Loader2, CheckCircle2, XCircle, Upload } from "lucide-react";

interface ProcessingProgressProps {
  status: "idle" | "uploading" | "processing" | "completed" | "error";
  progress: number;
  message?: string;
}

export function ProcessingProgress({
  status,
  progress,
  message,
}: ProcessingProgressProps) {
  const clampedProgress = Math.min(100, Math.max(0, progress));

  const getStatusIcon = () => {
    switch (status) {
      case "uploading":
      case "processing":
        return <Loader2 className="h-5 w-5 text-purple-500 animate-spin" />;
      case "completed":
        return <CheckCircle2 className="h-5 w-5 text-green-500" />;
      case "error":
        return <XCircle className="h-5 w-5 text-red-500" />;
      default:
        return <Upload className="h-5 w-5 text-gray-400" />;
    }
  };

  const getStatusText = () => {
    if (message) return message;
    switch (status) {
      case "uploading":
        return "Uploading files...";
      case "processing":
        return "Processing your files...";
      case "completed":
        return "Processing complete!";
      case "error":
        return "An error occurred. Please try again.";
      default:
        return "Ready to process";
    }
  };

  const getProgressBarColor = () => {
    switch (status) {
      case "completed":
        return "from-green-500 to-emerald-500";
      case "error":
        return "from-red-500 to-rose-500";
      default:
        return "from-purple-600 to-violet-600";
    }
  };

  return (
    <div className="w-full space-y-3">
      <div className="flex items-center gap-3">
        <AnimatePresence mode="wait">
          <motion.div
            key={status}
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.8, opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            {getStatusIcon()}
          </motion.div>
        </AnimatePresence>
        <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
          {getStatusText()}
        </span>
        {status !== "idle" && status !== "error" && (
          <span className="text-sm text-gray-500 dark:text-gray-400 ml-auto">
            {Math.round(clampedProgress)}%
          </span>
        )}
      </div>

      <div className="relative h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
        <motion.div
          className={`absolute inset-y-0 left-0 bg-gradient-to-r ${getProgressBarColor()} rounded-full`}
          initial={{ width: 0 }}
          animate={{ width: `${clampedProgress}%` }}
          transition={{ duration: 0.5, ease: "easeOut" }}
        />
        {(status === "uploading" || status === "processing") && (
          <motion.div
            className="absolute inset-y-0 left-0 bg-gradient-to-r from-white/20 to-transparent rounded-full"
            animate={{
              x: ["0%", "100%", "0%"],
            }}
            transition={{
              duration: 1.5,
              repeat: Infinity,
              ease: "easeInOut",
            }}
            style={{ width: `${clampedProgress}%` }}
          />
        )}
      </div>
    </div>
  );
}
