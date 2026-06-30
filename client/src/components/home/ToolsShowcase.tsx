"use client";

import React from "react";
import { motion } from "framer-motion";
import {
  Merge,
  Scissors,
  FileDown,
  FileUp,
  FileText,
  FileImage,
  Lock,
  Unlock,
  RotateCcw,
  FileSignature,
  Stamp,
  FileOutput,
  FileInput,
  Layers,
} from "lucide-react";
import { ToolCard } from "@/components/shared/ToolCard";

const tools = [
  {
    title: "Merge PDF",
    description: "Combine multiple PDF files into a single document.",
    icon: Merge,
    href: "/tools/merge-pdf",
    color: "purple",
    popular: true,
  },
  {
    title: "Split PDF",
    description: "Extract pages from your PDF into separate files.",
    icon: Scissors,
    href: "/tools/split-pdf",
    color: "blue",
    popular: true,
  },
  {
    title: "Compress PDF",
    description: "Reduce file size while maintaining quality.",
    icon: FileDown,
    href: "/tools/compress-pdf",
    color: "green",
    popular: true,
  },
  {
    title: "PDF to Word",
    description: "Convert PDF documents to editable Word files.",
    icon: FileText,
    href: "/tools/pdf-to-word",
    color: "orange",
    popular: true,
  },
  {
    title: "Word to PDF",
    description: "Convert Word documents to PDF format.",
    icon: FileUp,
    href: "/tools/word-to-pdf",
    color: "blue",
    popular: false,
  },
  {
    title: "PDF to Image",
    description: "Convert PDF pages to JPG or PNG images.",
    icon: FileImage,
    href: "/tools/pdf-to-image",
    color: "pink",
    popular: false,
  },
  {
    title: "Image to PDF",
    description: "Create PDF from multiple images.",
    icon: FileImage,
    href: "/tools/image-to-pdf",
    color: "cyan",
    popular: false,
  },
  {
    title: "Protect PDF",
    description: "Add password protection to your PDF files.",
    icon: Lock,
    href: "/tools/protect-pdf",
    color: "red",
    popular: false,
  },
  {
    title: "Unlock PDF",
    description: "Remove password protection from PDF files.",
    icon: Unlock,
    href: "/tools/unlock-pdf",
    color: "green",
    popular: false,
  },
  {
    title: "Rotate PDF",
    description: "Rotate PDF pages to the correct orientation.",
    icon: RotateCcw,
    href: "/tools/rotate-pdf",
    color: "purple",
    popular: false,
  },
  {
    title: "PDF to Excel",
    description: "Extract tables from PDF to Excel spreadsheets.",
    icon: FileOutput,
    href: "/tools/pdf-to-excel",
    color: "green",
    popular: false,
  },
  {
    title: "Add Watermark",
    description: "Add text or image watermarks to your PDFs.",
    icon: Stamp,
    href: "/tools/add-watermark",
    color: "yellow",
    popular: false,
  },
  {
    title: "Add Page Numbers",
    description: "Insert page numbers into your PDF documents.",
    icon: FileInput,
    href: "/tools/add-page-numbers",
    color: "orange",
    popular: false,
  },
  {
    title: "Merge Files",
    description: "Combine PDF, images, and other files into one.",
    icon: Layers,
    href: "/tools/merge-files",
    color: "violet",
    popular: false,
  },
];

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.05,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.4 },
  },
};

export function ToolsShowcase() {
  return (
    <section className="py-20 bg-white dark:bg-gray-950">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="text-center mb-12"
        >
          <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 dark:text-white">
            Powerful{" "}
            <span className="bg-gradient-to-r from-purple-600 to-violet-600 bg-clip-text text-transparent">
              PDF Tools
            </span>
          </h2>
          <p className="mt-4 text-lg text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
            Everything you need to work with PDFs, completely free.
          </p>
        </motion.div>

        {/* Tools Grid */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6"
        >
          {tools.map((tool) => (
            <motion.div key={tool.href} variants={itemVariants}>
              <ToolCard {...tool} />
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
