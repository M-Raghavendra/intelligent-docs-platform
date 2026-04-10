"use client"

import { useState } from "react"
import { motion } from "framer-motion"
import { UploadZone } from "@/components/upload-zone"
import { ChatInterface } from "@/components/chat-interface"
import { SummaryView } from "@/components/summary-view"

export default function Home() {
    const [filename, setFilename] = useState<string | null>(null)

    return (
        <main className="min-h-screen bg-background text-foreground selection:bg-purple-500/30">
            {/* Background Gradients */}
            <div className="fixed inset-0 z-0 overflow-hidden pointer-events-none">
                <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-purple-500/10 rounded-full blur-[120px] animate-float" />
                <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-blue-500/10 rounded-full blur-[120px] animate-float" style={{ animationDelay: "2s" }} />
            </div>

            <div className="relative z-10 container mx-auto px-4 py-12 space-y-12">
                {/* Header */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-center space-y-4"
                >
                    <h1 className="text-5xl md:text-7xl font-bold tracking-tight glow-text bg-clip-text text-transparent bg-gradient-to-b from-white to-white/50">
                        Intelligent Docs
                    </h1>
                    <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto">
                        Summarize documents and ask questions with citation-backed answers using advanced AI.
                    </p>
                </motion.div>

                {/* Upload Section */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                >
                    <UploadZone onUploadComplete={setFilename} />
                </motion.div>

                {/* Content Section */}
                {filename && (
                    <motion.div
                        initial={{ opacity: 0, y: 40 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="grid lg:grid-cols-2 gap-8"
                    >
                        <div className="space-y-8">
                            <SummaryView filename={filename} />
                        </div>
                        <div className="space-y-8">
                            <ChatInterface />
                        </div>
                    </motion.div>
                )}
            </div>
        </main>
    )
}
