'use client'

import { useState, useRef, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card } from '@/components/ui/card'
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog'
import { Send, RotateCcw, Loader2 } from 'lucide-react'

interface Message {
  id: string
  type: 'user' | 'agent'
  content: string
  timestamp: Date
  metadata?: {
    processing_time?: string
    confidence?: number
    sources_used?: string[]
  }
}

export default function HomePage() {
  const [messages, setMessages] = useState<Message[]>([])
  const [inputValue, setInputValue] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  useEffect(() => {
    // Add welcome message on mount
    const welcomeMessage: Message = {
      id: 'welcome-' + Date.now(),
      type: 'agent',
      content: "Hi! I'm here to help. Ask me anything about our FAQs and I'll provide instant answers from our knowledge base.",
      timestamp: new Date(),
    }
    setMessages([welcomeMessage])
  }, [])

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!inputValue.trim()) {
      return
    }

    // Add user message
    const userMessage: Message = {
      id: 'user-' + Date.now(),
      type: 'user',
      content: inputValue,
      timestamp: new Date(),
    }

    setMessages(prev => [...prev, userMessage])
    setInputValue('')
    setError(null)
    setIsLoading(true)

    try {
      const response = await fetch('/api/agent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: inputValue,
          agent_id: '6912e58b117cd315167e31f8',
        }),
      })

      if (!response.ok) {
        throw new Error('Failed to get response from support assistant')
      }

      const data = await response.json()

      // Handle agent response
      let agentContent = 'I encountered an issue processing your question. Please try again.'
      let metadata = {}

      if (data.success && data.response) {
        try {
          // If response is a string, try to parse it as JSON
          const parsedResponse = typeof data.response === 'string'
            ? JSON.parse(data.response)
            : data.response

          agentContent = parsedResponse.response || parsedResponse.answer || agentContent
          metadata = {
            processing_time: parsedResponse.metadata?.processing_time,
            confidence: parsedResponse.confidence,
            sources_used: parsedResponse.sources_used,
          }
        } catch {
          // If parsing fails, use response as string
          agentContent = typeof data.response === 'string' ? data.response : JSON.stringify(data.response)
        }
      }

      const agentMessage: Message = {
        id: 'agent-' + Date.now(),
        type: 'agent',
        content: agentContent,
        timestamp: new Date(),
        metadata: metadata as any,
      }

      setMessages(prev => [...prev, agentMessage])
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'An error occurred'
      setError(errorMessage)

      const errorAgentMessage: Message = {
        id: 'agent-error-' + Date.now(),
        type: 'agent',
        content: `I'm having trouble connecting to the support system. Please try again in a moment. Error: ${errorMessage}`,
        timestamp: new Date(),
      }

      setMessages(prev => [...prev, errorAgentMessage])
    } finally {
      setIsLoading(false)
    }
  }

  const handleClearChat = () => {
    const welcomeMessage: Message = {
      id: 'welcome-' + Date.now(),
      type: 'agent',
      content: "Hi! I'm here to help. Ask me anything about our FAQs and I'll provide instant answers from our knowledge base.",
      timestamp: new Date(),
    }
    setMessages([welcomeMessage])
    setError(null)
  }

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-blue-100 flex flex-col">
      {/* Header */}
      <header className="bg-white border-b border-blue-200 shadow-sm">
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold">?</span>
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-900">Support Assistant</h1>
              <p className="text-xs text-gray-500">FAQ Knowledge Base</p>
            </div>
          </div>
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button
                variant="ghost"
                size="sm"
                className="text-gray-600 hover:text-gray-900 hover:bg-gray-100"
              >
                <RotateCcw className="w-4 h-4 mr-2" />
                Clear Chat
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogTitle>Clear Chat History</AlertDialogTitle>
              <AlertDialogDescription>
                Are you sure you want to clear all messages? This action cannot be undone.
              </AlertDialogDescription>
              <div className="flex gap-3 justify-end">
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction onClick={handleClearChat}>Clear</AlertDialogAction>
              </div>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </header>

      {/* Chat Messages Area */}
      <div className="flex-1 overflow-y-auto">
        <div className="max-w-4xl mx-auto px-4 py-6 space-y-4">
          {messages.map(message => (
            <div
              key={message.id}
              className={`flex ${message.type === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-xl ${
                  message.type === 'user'
                    ? 'bg-blue-600 text-white rounded-lg rounded-tr-none'
                    : 'bg-white text-gray-900 rounded-lg rounded-tl-none border border-gray-200 shadow-sm'
                } px-4 py-3`}
              >
                <p className="text-sm leading-relaxed whitespace-pre-wrap break-words">
                  {message.content}
                </p>
                <div className="flex items-center gap-2 mt-2">
                  <span className={`text-xs ${
                    message.type === 'user' ? 'text-blue-100' : 'text-gray-500'
                  }`}>
                    {formatTime(message.timestamp)}
                  </span>
                  {message.metadata?.confidence !== undefined && (
                    <span className="text-xs text-gray-400">
                      Confidence: {(message.metadata.confidence * 100).toFixed(0)}%
                    </span>
                  )}
                </div>
                {message.metadata?.sources_used && message.metadata.sources_used.length > 0 && (
                  <div className="mt-2 pt-2 border-t border-gray-200 text-xs text-gray-600">
                    <p className="font-semibold mb-1">Sources:</p>
                    <ul className="space-y-1">
                      {message.metadata.sources_used.map((source, idx) => (
                        <li key={idx} className="flex items-start gap-1">
                          <span className="text-gray-400 mt-0.5">•</span>
                          <span>{source}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div>
          ))}

          {isLoading && (
            <div className="flex justify-start">
              <div className="bg-white text-gray-900 rounded-lg rounded-tl-none border border-gray-200 shadow-sm px-4 py-3">
                <div className="flex items-center gap-2">
                  <Loader2 className="w-4 h-4 text-blue-600 animate-spin" />
                  <span className="text-sm text-gray-600">Searching FAQ knowledge base...</span>
                </div>
              </div>
            </div>
          )}

          {error && !isLoading && (
            <div className="flex justify-center">
              <div className="bg-red-50 border border-red-200 rounded-lg px-4 py-3 text-sm text-red-800">
                {error}
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Input Area */}
      <div className="bg-white border-t border-blue-200 shadow-lg">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <form onSubmit={handleSendMessage} className="flex gap-2">
            <Input
              type="text"
              placeholder="Ask a question..."
              value={inputValue}
              onChange={e => setInputValue(e.target.value)}
              disabled={isLoading}
              className="flex-1 bg-gray-50 border-gray-300 text-gray-900 placeholder-gray-500"
            />
            <Button
              type="submit"
              disabled={isLoading || !inputValue.trim()}
              className="bg-blue-600 hover:bg-blue-700 text-white"
            >
              {isLoading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Send className="w-4 h-4" />
              )}
            </Button>
          </form>
          <p className="text-xs text-gray-500 mt-2">
            Press Enter to send. Our AI will search your FAQ knowledge base for answers.
          </p>
        </div>
      </div>
    </div>
  )
}
