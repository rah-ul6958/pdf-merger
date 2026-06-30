"use client";

import { motion } from "framer-motion";
import { Target, Shield, Sparkles, Rocket, Users, Award, Calendar } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";

const team = [
  { name: "Alex Thompson", role: "CEO & Founder", avatar: "", initials: "AT" },
  { name: "Sarah Chen", role: "CTO", avatar: "", initials: "SC" },
  { name: "Michael Rodriguez", role: "Head of Design", avatar: "", initials: "MR" },
];

const values = [
  { icon: Rocket, title: "Innovation", description: "We constantly push boundaries to build better, faster, and more intuitive PDF tools." },
  { icon: Shield, title: "Security", description: "Your privacy is our priority. All files are encrypted and auto-deleted after processing." },
  { icon: Sparkles, title: "Simplicity", description: "Powerful doesn't have to be complicated. Our tools are designed for everyone." },
];

const milestones = [
  { year: "2022", title: "Founded", description: "PDFTools Pro was born from a simple idea: PDF tools should be free and easy." },
  { year: "2023", title: "10K Users", description: "Reached our first 10,000 users within the first year of launch." },
  { year: "2024", title: "Pro Launch", description: "Launched Pro plan with advanced features and priority support." },
  { year: "2025", title: "1M Files", description: "Processed over 1 million PDF files for users worldwide." },
  { year: "2026", title: "Enterprise", description: "Launched Enterprise plan with API access and custom branding." },
];

const staggerContainer = {
  animate: { transition: { staggerChildren: 0.1 } },
};

const fadeUp = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.5 },
};

export default function AboutPage() {
  return (
    <div className="min-h-screen">
      {/* Hero */}
      <section className="px-4 py-20">
        <div className="mx-auto max-w-4xl text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <Badge variant="secondary" className="mb-4">About Us</Badge>
            <h1 className="text-4xl font-bold sm:text-5xl lg:text-6xl">
              About <span className="gradient-text">PDFTools Pro</span>
            </h1>
            <p className="mt-6 text-lg text-muted-foreground max-w-2xl mx-auto">
              We&apos;re on a mission to make PDF editing accessible to everyone.
              No expensive software, no complicated interfaces — just powerful tools that work.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Mission */}
      <section className="bg-muted/50 px-4 py-20">
        <div className="mx-auto max-w-4xl text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <Target className="mx-auto h-12 w-12 text-primary" />
            <h2 className="mt-6 text-3xl font-bold">Our Mission</h2>
            <p className="mt-4 text-lg text-muted-foreground">
              To provide the most powerful, user-friendly, and secure PDF tools available online.
              We believe everyone deserves access to professional-grade document management,
              regardless of their technical expertise or budget.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Team */}
      <section className="px-4 py-20">
        <div className="mx-auto max-w-5xl">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <h2 className="text-3xl font-bold">
              Meet Our <span className="gradient-text">Team</span>
            </h2>
            <p className="mt-4 text-muted-foreground">
              The passionate people behind PDFTools Pro
            </p>
          </motion.div>
          <motion.div
            variants={staggerContainer}
            initial="initial"
            whileInView="animate"
            viewport={{ once: true }}
            className="grid gap-6 sm:grid-cols-3"
          >
            {team.map((member) => (
              <motion.div key={member.name} variants={fadeUp}>
                <Card className="text-center">
                  <CardContent className="flex flex-col items-center gap-4 p-8">
                    <Avatar className="h-24 w-24">
                      <AvatarImage src={member.avatar} alt={member.name} />
                      <AvatarFallback className="text-2xl bg-primary/10 text-primary">
                        {member.initials}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <h3 className="text-lg font-semibold">{member.name}</h3>
                      <p className="text-sm text-muted-foreground">{member.role}</p>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Values */}
      <section className="bg-muted/50 px-4 py-20">
        <div className="mx-auto max-w-5xl">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <h2 className="text-3xl font-bold">
              Our <span className="gradient-text">Values</span>
            </h2>
          </motion.div>
          <motion.div
            variants={staggerContainer}
            initial="initial"
            whileInView="animate"
            viewport={{ once: true }}
            className="grid gap-6 sm:grid-cols-3"
          >
            {values.map((value) => (
              <motion.div key={value.title} variants={fadeUp}>
                <Card className="h-full">
                  <CardContent className="flex flex-col items-center gap-4 p-8 text-center">
                    <div className="rounded-full bg-primary/10 p-4">
                      <value.icon className="h-8 w-8 text-primary" />
                    </div>
                    <h3 className="text-xl font-semibold">{value.title}</h3>
                    <p className="text-muted-foreground">{value.description}</p>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Timeline */}
      <section className="px-4 py-20">
        <div className="mx-auto max-w-3xl">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <h2 className="text-3xl font-bold">
              Our <span className="gradient-text">Journey</span>
            </h2>
          </motion.div>
          <div className="relative">
            <div className="absolute left-4 top-0 bottom-0 w-px bg-border" />
            <motion.div
              variants={staggerContainer}
              initial="initial"
              whileInView="animate"
              viewport={{ once: true }}
              className="space-y-8"
            >
              {milestones.map((milestone, index) => (
                <motion.div
                  key={milestone.year}
                  variants={fadeUp}
                  className="relative flex gap-6"
                >
                  <div className="relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground text-sm font-bold">
                    {milestone.year.slice(2)}
                  </div>
                  <Card className="flex-1">
                    <CardContent className="p-6">
                      <div className="flex items-center gap-2 mb-1">
                        <Badge variant="outline">{milestone.year}</Badge>
                        <h3 className="font-semibold">{milestone.title}</h3>
                      </div>
                      <p className="text-sm text-muted-foreground">{milestone.description}</p>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </motion.div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="bg-muted/50 px-4 py-20">
        <div className="mx-auto max-w-5xl">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="grid gap-6 sm:grid-cols-4 text-center"
          >
            {[
              { icon: Users, label: "Active Users", value: "50K+" },
              { icon: Award, label: "Files Processed", value: "5M+" },
              { icon: Shield, label: "Uptime", value: "99.9%" },
              { icon: Calendar, label: "Years Running", value: "4+" },
            ].map((stat) => (
              <Card key={stat.label}>
                <CardContent className="flex flex-col items-center gap-2 p-6">
                  <stat.icon className="h-8 w-8 text-primary" />
                  <p className="text-3xl font-bold">{stat.value}</p>
                  <p className="text-sm text-muted-foreground">{stat.label}</p>
                </CardContent>
              </Card>
            ))}
          </motion.div>
        </div>
      </section>
    </div>
  );
}
