"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Star } from "lucide-react";
import { type LucideIcon } from "lucide-react";

interface ToolCardProps {
  title: string;
  description: string;
  icon: LucideIcon;
  href: string;
  color: string;
  popular?: boolean;
}

const colorMap: Record<string, { bg: string; text: string; hover: string }> = {
  purple: {
    bg: "bg-purple-100 dark:bg-purple-900/30",
    text: "text-purple-600 dark:text-purple-400",
    hover: "group-hover:bg-purple-200 dark:group-hover:bg-purple-900/50",
  },
  blue: {
    bg: "bg-blue-100 dark:bg-blue-900/30",
    text: "text-blue-600 dark:text-blue-400",
    hover: "group-hover:bg-blue-200 dark:group-hover:bg-blue-900/50",
  },
  green: {
    bg: "bg-green-100 dark:bg-green-900/30",
    text: "text-green-600 dark:text-green-400",
    hover: "group-hover:bg-green-200 dark:group-hover:bg-green-900/50",
  },
  red: {
    bg: "bg-red-100 dark:bg-red-900/30",
    text: "text-red-600 dark:text-red-400",
    hover: "group-hover:bg-red-200 dark:group-hover:bg-red-900/50",
  },
  orange: {
    bg: "bg-orange-100 dark:bg-orange-900/30",
    text: "text-orange-600 dark:text-orange-400",
    hover: "group-hover:bg-orange-200 dark:group-hover:bg-orange-900/50",
  },
  cyan: {
    bg: "bg-cyan-100 dark:bg-cyan-900/30",
    text: "text-cyan-600 dark:text-cyan-400",
    hover: "group-hover:bg-cyan-200 dark:group-hover:bg-cyan-900/50",
  },
  pink: {
    bg: "bg-pink-100 dark:bg-pink-900/30",
    text: "text-pink-600 dark:text-pink-400",
    hover: "group-hover:bg-pink-200 dark:group-hover:bg-pink-900/50",
  },
  yellow: {
    bg: "bg-yellow-100 dark:bg-yellow-900/30",
    text: "text-yellow-600 dark:text-yellow-400",
    hover: "group-hover:bg-yellow-200 dark:group-hover:bg-yellow-900/50",
  },
};

export function ToolCard({
  title,
  description,
  icon: Icon,
  href,
  color = "purple",
  popular = false,
}: ToolCardProps) {
  const colors = colorMap[color] || colorMap.purple;

  return (
    <Link href={href}>
      <motion.div
        whileHover={{ y: -4, scale: 1.02 }}
        transition={{ type: "spring", stiffness: 300, damping: 20 }}
        className="group relative bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 p-6 shadow-sm hover:shadow-lg dark:hover:shadow-purple-900/20 transition-shadow"
      >
        {popular && (
          <div className="absolute -top-2 -right-2 flex items-center gap-1 bg-gradient-to-r from-purple-600 to-violet-600 text-white text-xs font-semibold px-2 py-1 rounded-full">
            <Star className="h-3 w-3 fill-current" />
            Popular
          </div>
        )}

        <div className={`inline-flex p-3 rounded-xl ${colors.bg} ${colors.hover} transition-colors mb-4`}>
          <Icon className={`h-6 w-6 ${colors.text}`} />
        </div>

        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
          {title}
        </h3>

        <p className="text-sm text-gray-600 dark:text-gray-400 mb-4 line-clamp-2">
          {description}
        </p>

        <div className="flex items-center text-sm font-medium text-purple-600 dark:text-purple-400 opacity-0 group-hover:opacity-100 transition-opacity">
          Try it now
          <ArrowRight className="ml-1 h-4 w-4 group-hover:translate-x-1 transition-transform" />
        </div>
      </motion.div>
    </Link>
  );
}
