"use client";

import { motion } from "framer-motion";
import { HelpCircle } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";

const faqs = [
  {
    question: "What is PDFTools Pro?",
    answer: "PDFTools Pro is a comprehensive online platform offering a wide range of PDF tools. You can merge, split, compress, convert, protect, unlock, and edit PDF files directly in your browser — no software installation required.",
  },
  {
    question: "Is it really free?",
    answer: "Yes! Our Free plan includes 5 files per day with access to basic PDF tools at no cost. For power users, we offer Pro ($9.99/mo) and Enterprise ($29.99/mo) plans with unlimited files, all tools, and premium features.",
  },
  {
    question: "Are my files secure?",
    answer: "Absolutely. Security is our top priority. All files are encrypted during transfer and storage. Files are automatically deleted from our servers after processing. We never access, read, or share your documents.",
  },
  {
    question: "What file formats are supported?",
    answer: "We support PDF as the primary format. For conversions, we handle Word documents (.doc, .docx), images (.jpg, .jpeg, .png, .gif, .bmp, .tiff), and text files (.txt). We're constantly adding support for more formats.",
  },
  {
    question: "How do I merge multiple PDFs?",
    answer: "Simply go to the Merge PDF tool, upload all the PDF files you want to combine, arrange them in your desired order by dragging and dropping, then click 'Merge PDFs'. Your combined PDF will be ready for download in seconds.",
  },
  {
    question: "Can I use PDFTools Pro on mobile?",
    answer: "Yes! PDFTools Pro is fully responsive and works on all devices including smartphones and tablets. You can access all tools through your mobile browser without any limitations.",
  },
  {
    question: "What's the maximum file size?",
    answer: "Free plan: 100MB per file. Pro plan: 1GB per file. Enterprise plan: 10GB per file. If you need to process larger files, contact our Enterprise team for custom solutions.",
  },
  {
    question: "Do you offer an API?",
    answer: "Yes, API access is available with our Enterprise plan. Our RESTful API allows you to integrate PDF processing directly into your applications. Full documentation and SDKs are provided.",
  },
  {
    question: "How do I cancel my subscription?",
    answer: "You can cancel your subscription at any time from your account settings. Go to Dashboard > Settings > Account, and click 'Cancel Subscription'. Your access will continue until the end of your current billing period.",
  },
  {
    question: "How can I contact support?",
    answer: "You can reach our support team through the Contact page, by emailing support@pdftoolspro.com, or through the live chat available on our website. Pro users get priority support with faster response times.",
  },
  {
    question: "Do you offer refunds?",
    answer: "Yes! We offer a 30-day money-back guarantee on all paid plans. If you're not satisfied with our service, contact us within 30 days of your purchase for a full refund.",
  },
  {
    question: "Can I process multiple files at once?",
    answer: "Pro and Enterprise users can process multiple files simultaneously with our batch processing feature. Free users can process files one at a time, up to 5 files per day.",
  },
];

export default function FAQPage() {
  return (
    <div className="min-h-screen px-4 py-12">
      <div className="mx-auto max-w-3xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <HelpCircle className="mx-auto h-12 w-12 text-primary mb-4" />
          <h1 className="text-4xl font-bold sm:text-5xl">
            Frequently Asked <span className="gradient-text">Questions</span>
          </h1>
          <p className="mt-4 text-lg text-muted-foreground">
            Everything you need to know about PDFTools Pro
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <Accordion type="single" collapsible className="space-y-4">
            {faqs.map((faq, index) => (
              <AccordionItem
                key={index}
                value={`item-${index}`}
                className="rounded-lg border px-4"
              >
                <AccordionTrigger className="text-left font-medium">
                  {faq.question}
                </AccordionTrigger>
                <AccordionContent className="text-muted-foreground">
                  {faq.answer}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mt-16 text-center"
        >
          <Card>
            <CardContent className="flex flex-col items-center gap-4 p-8">
              <h3 className="text-xl font-semibold">Still have questions?</h3>
              <p className="text-muted-foreground">
                Can&apos;t find the answer you&apos;re looking for? Contact our support team.
              </p>
              <a
                href="/contact"
                className="inline-flex h-10 items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-colors"
              >
                Contact Support
              </a>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}
