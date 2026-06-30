"use client";

import { ReactNode } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowLeft, LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface ToolPageLayoutProps {
  title: string;
  description: string;
  icon: LucideIcon;
  color: string;
  children: ReactNode;
}

const colorMap: Record<string, string> = {
  blue: "bg-blue-500/10 text-blue-600",
  orange: "bg-orange-500/10 text-orange-600",
  green: "bg-green-500/10 text-green-600",
  purple: "bg-purple-500/10 text-purple-600",
  pink: "bg-pink-500/10 text-pink-600",
  yellow: "bg-yellow-500/10 text-yellow-600",
  teal: "bg-teal-500/10 text-teal-600",
  red: "bg-red-500/10 text-red-600",
  indigo: "bg-indigo-500/10 text-indigo-600",
  cyan: "bg-cyan-500/10 text-cyan-600",
  violet: "bg-violet-500/10 text-violet-600",
};

export default function ToolPageLayout({
  title,
  description,
  icon: Icon,
  color,
  children,
}: ToolPageLayoutProps) {
  return (
    <div className="min-h-screen px-4 py-8">
      <div className="mx-auto max-w-4xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <Link href="/all-tools">
            <Button variant="ghost" size="sm" className="gap-2 mb-4">
              <ArrowLeft className="h-4 w-4" />
              All Tools
            </Button>
          </Link>
          <div className="flex items-center gap-4">
            <div className={cn("rounded-2xl p-4", colorMap[color] || colorMap.blue)}>
              <Icon className="h-8 w-8" />
            </div>
            <div>
              <h1 className="text-3xl font-bold">{title}</h1>
              <p className="text-muted-foreground">{description}</p>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <Card>
            <CardContent className="p-6">
              {children}
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}
