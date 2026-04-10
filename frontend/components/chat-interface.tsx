"use client"

import { useState, useRef, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Send, Bot, User, Sparkles, BookOpen } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import ReactMarkdown from "react-markdown"
import remarkGfm from "remark-gfm"

interface Message {
    role: "user" | "assistant"
    content: string
    sources?: string[]
}

export function ChatInterface() {
    const [messages, setMessages] = useState<Message[]>([
        { role: "assistant", content: "Hello! I've analyzed your document. Ask me anything about it." }
    ])
    const [input, setInput] = useState("")
    const [isLoading, setIsLoading] = useState(false)
    const scrollRef = useRef<HTMLDivElement>(null)

    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight
        }
    }, [messages])

    const handleSend = async () => {
        if (!input.trim()) return

        const userMsg = { role: "user" as const, content: input }
        setMessages(prev => [...prev, userMsg])
        setInput("")
        setIsLoading(true)

        try {
            const res = await fetch("http://localhost:8000/chat", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ query: userMsg.content }),
            })

            if (!res.ok) throw new Error("Failed to get answer")

            const data = await res.json()
            setMessages(prev => [...prev, {
                role: "assistant",
                content: data.answer,
                sources: data.sources
            }])
        } catch (error) {
            console.error(error)
            setMessages(prev => [...prev, { role: "assistant", content: "Sorry, I encountered an error answering your question." }])
        } finally {
            setIsLoading(false)
        }
    }

    return (
        <div className="flex flex-col h-[600px] w-full max-w-4xl mx-auto glass-panel rounded-xl overflow-hidden">
            <div className="flex items-center p-4 border-b border-white/10 bg-white/5">
                <Sparkles className="w-5 h-5 text-purple-400 mr-2" />
                <h3 className="font-semibold">AI Assistant</h3>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-6" ref={scrollRef}>
                {messages.map((msg, idx) => (
                    <motion.div
                        key={idx}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className={cn(
                            "flex gap-4 max-w-[80%]",
                            msg.role === "user" ? "ml-auto flex-row-reverse" : ""
                        )}
                    >
                        <div className={cn(
                            "w-8 h-8 rounded-full flex items-center justify-center shrink-0",
                            msg.role === "user" ? "bg-blue-500/20 text-blue-400" : "bg-purple-500/20 text-purple-400"
                        )}>
                            {msg.role === "user" ? <User className="w-5 h-5" /> : <Bot className="w-5 h-5" />}
                        </div>

                        <div className="space-y-2">
                            <div className={cn(
                                "p-4 rounded-2xl text-sm leading-relaxed prose prose-invert max-w-none",
                                msg.role === "user"
                                    ? "bg-blue-500/10 border border-blue-500/20 text-blue-100 rounded-tr-none"
                                    : "bg-white/5 border border-white/10 text-gray-200 rounded-tl-none"
                            )}>
                                <ReactMarkdown remarkPlugins={[remarkGfm]}>
                                    {msg.content}
                                </ReactMarkdown>
                            </div>

                            {msg.sources && msg.sources.length > 0 && (
                                <div className="flex flex-wrap gap-2 mt-2">
                                    {msg.sources.map((source, i) => (
                                        <div key={i} className="text-xs bg-white/5 border border-white/10 px-2 py-1 rounded-md text-gray-400 flex items-center gap-1">
                                            <BookOpen className="w-3 h-3" />
                                            Source {i + 1}
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </motion.div>
                ))}

                {isLoading && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex gap-4">
                        <div className="w-8 h-8 rounded-full bg-purple-500/20 text-purple-400 flex items-center justify-center shrink-0">
                            <Bot className="w-5 h-5" />
                        </div>
                        <div className="bg-white/5 border border-white/10 p-4 rounded-2xl rounded-tl-none flex items-center gap-2">
                            <span className="w-2 h-2 bg-purple-400 rounded-full animate-bounce" />
                            <span className="w-2 h-2 bg-purple-400 rounded-full animate-bounce delay-100" />
                            <span className="w-2 h-2 bg-purple-400 rounded-full animate-bounce delay-200" />
                        </div>
                    </motion.div>
                )}
            </div>

            <div className="p-4 border-t border-white/10 bg-white/5">
                <div className="relative">
                    <input
                        type="text"
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        onKeyDown={(e) => e.key === "Enter" && handleSend()}
                        placeholder="Ask a question about the document..."
                        className="w-full bg-black/20 border border-white/10 rounded-xl py-3 pl-4 pr-12 text-sm focus:outline-none focus:border-purple-500/50 transition-colors placeholder:text-gray-600"
                    />
                    <Button
                        size="sm"
                        className="absolute right-2 top-1/2 -translate-y-1/2 bg-purple-500 hover:bg-purple-600 text-white h-8 w-8 p-0 rounded-lg"
                        onClick={handleSend}
                        disabled={isLoading}
                    >
                        <Send className="w-4 h-4" />
                    </Button>
                </div>
            </div>
        </div>
    )
}
