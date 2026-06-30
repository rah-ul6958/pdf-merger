"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import {
  FileText,
  Merge,
  Scissors,
  FileDown,
  Lock,
  Unlock,
  RotateCw,
  Image,
  Type,
  ArrowUpDown,
  Trash2,
  Droplets,
  Zap,
  Shield,
  Clock,
  Star,
  ChevronRight,
  Check,
  Quote,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

const fadeUp = {
  initial: { opacity: 0, y: 30 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.6 },
};

const staggerContainer = {
  animate: { transition: { staggerChildren: 0.1 } },
};

const tools = [
  { name: "Merge PDF", description: "Combine multiple PDFs into one", icon: Merge, href: "/merge-pdf", color: "bg-blue-500/10 text-blue-600" },
  { name: "Split PDF", description: "Split a PDF into multiple files", icon: Scissors, href: "/split-pdf", color: "bg-orange-500/10 text-orange-600" },
  { name: "Compress PDF", description: "Reduce PDF file size", icon: FileDown, href: "/compress-pdf", color: "bg-green-500/10 text-green-600" },
  { name: "PDF to Word", description: "Convert PDF to editable Word", icon: FileText, href: "/pdf-to-word", color: "bg-blue-500/10 text-blue-600" },
  { name: "Protect PDF", description: "Add password protection", icon: Lock, href: "/protect-pdf", color: "bg-red-500/10 text-red-600" },
  { name: "Unlock PDF", description: "Remove PDF password", icon: Unlock, href: "/unlock-pdf", color: "bg-green-500/10 text-green-600" },
  { name: "Rotate PDF", description: "Rotate PDF pages", icon: RotateCw, href: "/rotate-pdf", color: "bg-teal-500/10 text-teal-600" },
  { name: "JPG to PDF", description: "Convert JPG images to PDF", icon: Image, href: "/jpg-to-pdf", color: "bg-pink-500/10 text-pink-600" },
  { name: "Extract Text", description: "Extract text from PDF", icon: Type, href: "/extract-text", color: "bg-cyan-500/10 text-cyan-600" },
];

const features = [
  { icon: Zap, title: "Lightning Fast", description: "Process files in seconds with our optimized cloud infrastructure." },
  { icon: Shield, title: "Secure & Private", description: "Your files are encrypted and automatically deleted after processing." },
  { icon: Clock, title: "24/7 Available", description: "Access our tools anytime, anywhere from any device." },
  { icon: FileText, title: "No Installation", description: "Works entirely in your browser. No software to download." },
];

const testimonials = [
  { name: "Sarah Johnson", role: "Marketing Manager", content: "PDFTools Pro has saved me countless hours. The merge and compress tools are incredibly fast!", rating: 5 },
  { name: "Michael Chen", role: "Software Developer", content: "The best PDF tool I've used. Clean interface, powerful features, and completely free for basic use.", rating: 5 },
  { name: "Emily Davis", role: "Legal Assistant", content: "Being able to password protect and unlock PDFs on the go is a game-changer for our firm.", rating: 5 },
];

export default function HomePage() {
  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-background via-background to-primary/5 px-4 py-24 sm:py-32">
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiMwMDAwMDAiIGZpbGwtb3BhY2l0eT0iMC4wMiI+PHBhdGggZD0iTTM2IDM0djZoNnYtNmgtNnptMC0zMHY2aDZ2LTZoLTZ6Ii8+PC9nPjwvZz48L3N2Zz4=')] opacity-50" />
        <div className="mx-auto max-w-7xl relative">
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-center"
          >
            <Badge variant="secondary" className="mb-4 px-4 py-1.5">
              Free Online PDF Tools
            </Badge>
            <h1 className="text-4xl font-bold tracking-tight sm:text-6xl lg:text-7xl">
              All Your PDF Tools{" "}
              <span className="gradient-text">in One Place</span>
            </h1>
            <p className="mx-auto mt-6 max-w-2xl text-lg text-muted-foreground sm:text-xl">
              Merge, split, compress, convert, and edit PDFs with ease.
              Professional-grade tools, completely free.
            </p>
            <div className="mt-10 flex flex-col items-center gap-4 sm:flex-row sm:justify-center">
              <Link href="/all-tools">
                <Button size="lg" className="gap-2 px-8">
                  Explore All Tools
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link href="/register">
                <Button size="lg" variant="outline" className="gap-2 px-8">
                  Get Started Free
                </Button>
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Tools Showcase */}
      <section className="px-4 py-20">
        <div className="mx-auto max-w-7xl">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <h2 className="text-3xl font-bold sm:text-4xl">
              Powerful PDF <span className="gradient-text">Tools</span>
            </h2>
            <p className="mt-4 text-muted-foreground">
              Everything you need to work with PDFs, right at your fingertips.
            </p>
          </motion.div>
          <motion.div
            variants={staggerContainer}
            initial="initial"
            whileInView="animate"
            viewport={{ once: true }}
            className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
          >
            {tools.map((tool) => (
              <motion.div key={tool.name} variants={fadeUp}>
                <Link href={tool.href}>
                  <Card className="group cursor-pointer transition-all hover:shadow-lg hover:border-primary/50 hover:-translate-y-1">
                    <CardContent className="flex items-center gap-4 p-6">
                      <div className={`rounded-xl p-3 ${tool.color}`}>
                        <tool.icon className="h-6 w-6" />
                      </div>
                      <div>
                        <h3 className="font-semibold group-hover:text-primary transition-colors">{tool.name}</h3>
                        <p className="text-sm text-muted-foreground">{tool.description}</p>
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              </motion.div>
            ))}
          </motion.div>
          <div className="mt-8 text-center">
            <Link href="/all-tools">
              <Button variant="outline" className="gap-2">
                View All 14 Tools
                <ChevronRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="bg-muted/50 px-4 py-20">
        <div className="mx-auto max-w-7xl">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <h2 className="text-3xl font-bold sm:text-4xl">
              Why Choose <span className="gradient-text">PDFTools Pro</span>?
            </h2>
          </motion.div>
          <motion.div
            variants={staggerContainer}
            initial="initial"
            whileInView="animate"
            viewport={{ once: true }}
            className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4"
          >
            {features.map((feature) => (
              <motion.div key={feature.title} variants={fadeUp}>
                <Card className="h-full text-center">
                  <CardContent className="flex flex-col items-center gap-4 p-6">
                    <div className="rounded-full bg-primary/10 p-4">
                      <feature.icon className="h-8 w-8 text-primary" />
                    </div>
                    <h3 className="text-lg font-semibold">{feature.title}</h3>
                    <p className="text-sm text-muted-foreground">{feature.description}</p>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="px-4 py-20">
        <div className="mx-auto max-w-7xl">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <h2 className="text-3xl font-bold sm:text-4xl">
              Loved by <span className="gradient-text">Thousands</span>
            </h2>
            <p className="mt-4 text-muted-foreground">
              See what our users have to say about PDFTools Pro.
            </p>
          </motion.div>
          <motion.div
            variants={staggerContainer}
            initial="initial"
            whileInView="animate"
            viewport={{ once: true }}
            className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
          >
            {testimonials.map((testimonial) => (
              <motion.div key={testimonial.name} variants={fadeUp}>
                <Card className="h-full">
                  <CardContent className="flex flex-col gap-4 p-6">
                    <Quote className="h-8 w-8 text-primary/30" />
                    <p className="text-muted-foreground flex-1">{testimonial.content}</p>
                    <div className="flex items-center gap-1">
                      {Array.from({ length: testimonial.rating }).map((_, i) => (
                        <Star key={i} className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                      ))}
                    </div>
                    <div>
                      <p className="font-semibold">{testimonial.name}</p>
                      <p className="text-sm text-muted-foreground">{testimonial.role}</p>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="px-4 py-20">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          className="mx-auto max-w-4xl"
        >
          <Card className="gradient-bg text-primary-foreground overflow-hidden">
            <CardContent className="relative flex flex-col items-center gap-6 p-12 text-center">
              <h2 className="text-3xl font-bold sm:text-4xl">
                Ready to Get Started?
              </h2>
              <p className="max-w-lg text-primary-foreground/80">
                Join thousands of users who trust PDFTools Pro for their PDF needs.
                It&apos;s free, fast, and secure.
              </p>
              <div className="flex gap-4">
                <Link href="/register">
                  <Button size="lg" variant="secondary" className="gap-2">
                    Sign Up Free
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </Link>
                <Link href="/all-tools">
                  <Button size="lg" variant="outline" className="border-primary-foreground/30 text-primary-foreground hover:bg-primary-foreground/10">
                    Try Tools Now
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </section>

      {/* Footer */}
      <footer className="border-t px-4 py-8">
        <div className="mx-auto flex max-w-7xl flex-col items-center gap-4 text-center text-sm text-muted-foreground sm:flex-row sm:justify-between sm:text-left">
          <p>&copy; 2026 PDFTools Pro. All rights reserved.</p>
          <div className="flex gap-4">
            <Link href="/about" className="hover:text-foreground transition-colors">About</Link>
            <Link href="/pricing" className="hover:text-foreground transition-colors">Pricing</Link>
            <Link href="/faq" className="hover:text-foreground transition-colors">FAQ</Link>
            <Link href="/contact" className="hover:text-foreground transition-colors">Contact</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
