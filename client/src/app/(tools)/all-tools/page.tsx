"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  Search,
  Merge,
  Scissors,
  FileDown,
  FileText,
  Lock,
  Unlock,
  RotateCw,
  Image,
  Type,
  ArrowUpDown,
  Trash2,
  Droplets,
  File,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

const allTools = [
  { name: "Merge PDF", description: "Combine multiple PDFs into one file", icon: Merge, href: "/merge-pdf", category: "Organize", color: "bg-blue-500/10 text-blue-600" },
  { name: "Split PDF", description: "Split a PDF into multiple separate files", icon: Scissors, href: "/split-pdf", category: "Organize", color: "bg-orange-500/10 text-orange-600" },
  { name: "Compress PDF", description: "Reduce PDF file size without losing quality", icon: FileDown, href: "/compress-pdf", category: "Optimize", color: "bg-green-500/10 text-green-600" },
  { name: "PDF to Word", description: "Convert PDF to editable Word documents", icon: FileText, href: "/pdf-to-word", category: "Convert", color: "bg-blue-500/10 text-blue-600" },
  { name: "Word to PDF", description: "Convert Word documents to PDF format", icon: File, href: "/word-to-pdf", category: "Convert", color: "bg-purple-500/10 text-purple-600" },
  { name: "JPG to PDF", description: "Convert JPG images to PDF documents", icon: Image, href: "/jpg-to-pdf", category: "Convert", color: "bg-pink-500/10 text-pink-600" },
  { name: "PDF to JPG", description: "Convert PDF pages to JPG images", icon: Image, href: "/pdf-to-jpg", category: "Convert", color: "bg-yellow-500/10 text-yellow-600" },
  { name: "Rotate PDF", description: "Rotate PDF pages to any orientation", icon: RotateCw, href: "/rotate-pdf", category: "Organize", color: "bg-teal-500/10 text-teal-600" },
  { name: "Protect PDF", description: "Add password protection to PDF files", icon: Lock, href: "/protect-pdf", category: "Secure", color: "bg-red-500/10 text-red-600" },
  { name: "Unlock PDF", description: "Remove password from protected PDFs", icon: Unlock, href: "/unlock-pdf", category: "Secure", color: "bg-green-500/10 text-green-600" },
  { name: "Add Watermark", description: "Add text watermark to PDF pages", icon: Droplets, href: "/add-watermark", category: "Optimize", color: "bg-indigo-500/10 text-indigo-600" },
  { name: "Extract Text", description: "Extract text content from PDF files", icon: Type, href: "/extract-text", category: "Convert", color: "bg-cyan-500/10 text-cyan-600" },
  { name: "Delete Pages", description: "Remove unwanted pages from PDFs", icon: Trash2, href: "/delete-pages", category: "Organize", color: "bg-red-500/10 text-red-600" },
  { name: "Rearrange Pages", description: "Change the order of PDF pages", icon: ArrowUpDown, href: "/rearrange-pages", category: "Organize", color: "bg-violet-500/10 text-violet-600" },
];

const categories = ["All", "Convert", "Organize", "Optimize", "Secure"];

const staggerContainer = {
  animate: { transition: { staggerChildren: 0.05 } },
};

const fadeUp = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.4 },
};

export default function AllToolsPage() {
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");

  const filteredTools = useMemo(() => {
    return allTools.filter((tool) => {
      const matchesSearch =
        tool.name.toLowerCase().includes(search.toLowerCase()) ||
        tool.description.toLowerCase().includes(search.toLowerCase());
      const matchesCategory =
        activeCategory === "All" || tool.category === activeCategory;
      return matchesSearch && matchesCategory;
    });
  }, [search, activeCategory]);

  return (
    <div className="min-h-screen px-4 py-12">
      <div className="mx-auto max-w-7xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <h1 className="text-4xl font-bold sm:text-5xl">
            All <span className="gradient-text">PDF Tools</span>
          </h1>
          <p className="mt-4 text-lg text-muted-foreground">
            {allTools.length} powerful tools to handle any PDF task
          </p>
        </motion.div>

        {/* Search and Filter */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search tools..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-10"
            />
          </div>
          <div className="flex flex-wrap gap-2">
            {categories.map((category) => (
              <Badge
                key={category}
                variant={activeCategory === category ? "default" : "outline"}
                className="cursor-pointer transition-colors"
                onClick={() => setActiveCategory(category)}
              >
                {category}
              </Badge>
            ))}
          </div>
        </motion.div>

        {/* Tools Grid */}
        <motion.div
          variants={staggerContainer}
          initial="initial"
          animate="animate"
          className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
        >
          {filteredTools.map((tool) => (
            <motion.div key={tool.name} variants={fadeUp}>
              <Link href={tool.href}>
                <Card className="group h-full cursor-pointer transition-all hover:shadow-lg hover:border-primary/50 hover:-translate-y-1">
                  <CardContent className="flex items-center gap-4 p-6">
                    <div className={`rounded-xl p-3 ${tool.color} shrink-0`}>
                      <tool.icon className="h-6 w-6" />
                    </div>
                    <div className="min-w-0">
                      <h3 className="font-semibold group-hover:text-primary transition-colors">
                        {tool.name}
                      </h3>
                      <p className="text-sm text-muted-foreground line-clamp-2">
                        {tool.description}
                      </p>
                      <Badge variant="secondary" className="mt-2 text-xs">
                        {tool.category}
                      </Badge>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            </motion.div>
          ))}
        </motion.div>

        {filteredTools.length === 0 && (
          <div className="text-center py-12">
            <Search className="mx-auto h-12 w-12 text-muted-foreground/50" />
            <p className="mt-4 text-lg text-muted-foreground">No tools found</p>
            <p className="text-sm text-muted-foreground">Try adjusting your search or filter</p>
          </div>
        )}
      </div>
    </div>
  );
}
