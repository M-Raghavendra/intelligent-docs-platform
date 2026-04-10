"use client"

import { useState, useRef } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Upload, FileText, CheckCircle, Loader2 } from "lucide-react"
import { cn } from "@/lib/utils"

interface UploadZoneProps {
    onUploadComplete: (filename: string) => void
}

export function UploadZone({ onUploadComplete }: UploadZoneProps) {
    const [isDragging, setIsDragging] = useState(false)
    const [isUploading, setIsUploading] = useState(false)
    const [uploadSuccess, setUploadSuccess] = useState(false)
    const fileInputRef = useRef<HTMLInputElement>(null)

    const handleDragOver = (e: React.DragEvent) => {
        e.preventDefault()
        setIsDragging(true)
    }

    const handleDragLeave = () => {
        setIsDragging(false)
    }

    const handleDrop = async (e: React.DragEvent) => {
        e.preventDefault()
        setIsDragging(false)
        const files = e.dataTransfer.files
        if (files.length > 0) {
            await uploadFile(files[0])
        }
    }

    const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files.length > 0) {
            await uploadFile(e.target.files[0])
        }
    }

    const uploadFile = async (file: File) => {
        setIsUploading(true)
        setUploadSuccess(false)

        const formData = new FormData()
        formData.append("file", file)

        try {
            const res = await fetch("http://localhost:8000/upload", {
                method: "POST",
                body: formData,
            })

            if (!res.ok) {
                const errorData = await res.json().catch(() => ({ detail: "Upload failed" }))
                throw new Error(errorData.detail || "Upload failed")
            }

            const data = await res.json()
            console.log("Upload successful:", data)
            setUploadSuccess(true)
            onUploadComplete(data.filename)
        } catch (error) {
            console.error("Upload error:", error)
            const errorMessage = error instanceof Error ? error.message : "Upload failed. Please try again."
            alert(`❌ ${errorMessage}\n\nPlease check the console for more details.`)
        } finally {
            setIsUploading(false)
        }
    }

    return (
        <div className="w-full max-w-xl mx-auto">
            <motion.div
                className={cn(
                    "relative border-2 border-dashed rounded-xl p-12 transition-all duration-300 ease-in-out text-center cursor-pointer glass-panel overflow-hidden",
                    isDragging ? "border-primary bg-primary/5 scale-[1.02]" : "border-white/10 hover:border-white/20"
                )}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                whileHover={{ y: -5 }}
            >
                <input
                    type="file"
                    ref={fileInputRef}
                    className="hidden"
                    accept=".pdf,.docx,.txt"
                    onChange={handleFileSelect}
                />

                <AnimatePresence mode="wait">
                    {isUploading ? (
                        <motion.div
                            key="uploading"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="flex flex-col items-center"
                        >
                            <Loader2 className="w-12 h-12 text-primary animate-spin mb-4" />
                            <p className="text-lg font-medium">Processing Document...</p>
                            <p className="text-sm text-muted-foreground">Extracting text & generating embeddings</p>
                        </motion.div>
                    ) : uploadSuccess ? (
                        <motion.div
                            key="success"
                            initial={{ opacity: 0, scale: 0.8 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0 }}
                            className="flex flex-col items-center"
                        >
                            <CheckCircle className="w-12 h-12 text-green-500 mb-4" />
                            <p className="text-lg font-medium text-green-400">Ready to Analyze!</p>
                            <p className="text-sm text-muted-foreground">Upload another file?</p>
                        </motion.div>
                    ) : (
                        <motion.div
                            key="idle"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="flex flex-col items-center"
                        >
                            <div className="w-16 h-16 bg-white/5 rounded-full flex items-center justify-center mb-6 ring-1 ring-white/10">
                                <Upload className="w-8 h-8 text-white/70" />
                            </div>
                            <h3 className="text-xl font-semibold mb-2">Upload Document</h3>
                            <p className="text-muted-foreground mb-6 max-w-xs mx-auto">
                                Drag & drop PDF, Word, or Text files here, or click to browse.
                            </p>
                            <div className="flex gap-4 text-xs text-white/30 uppercase tracking-wider">
                                <span className="flex items-center gap-1"><FileText className="w-3 h-3" /> PDF</span>
                                <span className="flex items-center gap-1"><FileText className="w-3 h-3" /> DOCX</span>
                                <span className="flex items-center gap-1"><FileText className="w-3 h-3" /> TXT</span>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </motion.div>
        </div>
    )
}
