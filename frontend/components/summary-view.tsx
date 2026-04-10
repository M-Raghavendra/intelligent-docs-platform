"use client"

import { useState, useEffect } from "react"
import { motion } from "framer-motion"
import { FileText, AlignLeft, AlignCenter, AlignJustify, Copy, Check } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

interface SummaryViewProps {
    filename: string
}

export function SummaryView({ filename }: SummaryViewProps) {
    const [summary, setSummary] = useState<string | null>(null)
    const [loading, setLoading] = useState(false)
    const [length, setLength] = useState<"short" | "medium" | "long">("short")
    const [copied, setCopied] = useState(false)

    const generateSummary = async (len: "short" | "medium" | "long") => {
        setLength(len)
        setLoading(true)
        try {
            const res = await fetch(`http://localhost:8000/summarize/${filename}?length=${len}`, {
                method: "POST"
            })
            const data = await res.json()
            setSummary(data.summary)
        } catch (error) {
            console.error(error)
        } finally {
            setLoading(false)
        }
    }

    // Auto-generate short summary when component first loads
    useEffect(() => {
        generateSummary("short")
    }, [filename]) // Re-run when filename changes

    const copyToClipboard = () => {
        if (summary) {
            navigator.clipboard.writeText(summary)
            setCopied(true)
            setTimeout(() => setCopied(false), 2000)
        }
    }

    return (
        <div className="w-full max-w-4xl mx-auto glass-panel rounded-xl p-6 space-y-6">
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <FileText className="w-5 h-5 text-blue-400" />
                    <h3 className="font-semibold text-lg">Document Summary</h3>
                </div>

                <div className="flex bg-black/20 p-1 rounded-lg border border-white/10">
                    {(["short", "medium", "long"] as const).map((l) => (
                        <button
                            key={l}
                            onClick={() => generateSummary(l)}
                            className={cn(
                                "px-3 py-1 text-xs font-medium rounded-md transition-all capitalize",
                                length === l ? "bg-white/10 text-white shadow-sm" : "text-gray-500 hover:text-gray-300"
                            )}
                        >
                            {l}
                        </button>
                    ))}
                </div>
            </div>

            <div className="min-h-[200px] bg-black/20 rounded-xl p-6 border border-white/5 relative group">
                {loading ? (
                    <div className="absolute inset-0 flex items-center justify-center">
                        <div className="flex flex-col items-center gap-2">
                            <div className="w-6 h-6 border-2 border-blue-400 border-t-transparent rounded-full animate-spin" />
                            <span className="text-sm text-gray-500">Generating summary...</span>
                        </div>
                    </div>
                ) : summary ? (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="prose prose-invert max-w-none text-sm leading-relaxed text-gray-300"
                    >
                        {summary}
                    </motion.div>
                ) : (
                    <div className="absolute inset-0 flex items-center justify-center text-gray-600 text-sm">
                        Select a length to generate summary
                    </div>
                )}

                {summary && !loading && (
                    <Button
                        variant="ghost"
                        size="sm"
                        className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity"
                        onClick={copyToClipboard}
                    >
                        {copied ? <Check className="w-4 h-4 text-green-400" /> : <Copy className="w-4 h-4" />}
                    </Button>
                )}
            </div>
        </div>
    )
}
