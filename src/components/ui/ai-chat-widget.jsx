"use client"

import { useState, useEffect, useRef } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Send, Bot, User, Sparkles, Shield, X, MessageCircle, Minimize2, Maximize2 } from "lucide-react"
import api from "@/lib/api"
import { useUser } from "@/context/UserContext"
import { useNavigate } from "react-router-dom"

const AIChatWidget = () => {
  const [isOpen, setIsOpen] = useState(false)
  const [isMinimized, setIsMinimized] = useState(false)
  const [messages, setMessages] = useState([])
  const [inputValue, setInputValue] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [sessionId] = useState(() => `session_${Date.now()}`)
  const [hasNewMessage, setHasNewMessage] = useState(false)
  const messagesEndRef = useRef(null)
  const { user } = useUser()
  const [typingText, setTypingText] = useState("")
  const [isTyping, setIsTyping] = useState(false)
  const navigate = useNavigate()

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  // Add welcome message when first opened
  useEffect(() => {
    if (isOpen && messages.length === 0) {
      const welcomeMessage = {
        id: Date.now(),
        type: "bot",
        content: {
          answer: `Hi ${user?.first_name || "there"}! 👋 I'm your AI insurance assistant. I can help you with policy questions, claims information, or any insurance-related queries. How can I assist you today?`,
          label: null,
        },
        timestamp: new Date(),
      }
      setMessages([welcomeMessage])
    }
  }, [isOpen, user])

  const typewriterEffect = (text, callback) => {
    setIsTyping(true)
    setTypingText("")
    let index = 0

    const timer = setInterval(() => {
      if (index < text.length) {
        setTypingText((prev) => prev + text.charAt(index))
        index++
      } else {
        clearInterval(timer)
        setIsTyping(false)
        setTypingText("")
        callback()
      }
    }, 30) // Adjust speed here (lower = faster)

    return timer
  }

  const sendMessage = async () => {
    if (!inputValue.trim() || isLoading) return

    const userMessage = {
      id: Date.now(),
      type: "user",
      content: inputValue,
      timestamp: new Date(),
    }

    setMessages((prev) => [...prev, userMessage])
    setInputValue("")
    setIsLoading(true)

    try {
      const response = await api.post("/chatbot-interaction/", {
        user_input: inputValue,
        session_id: sessionId,
        user_context: {
          user_id: user?.id,
          user_name: `${user?.first_name} ${user?.last_name}`,
          user_role: user?.role,
        },
      })

      const botResponseText = response.data.chatbot_response

      // Add placeholder message first
      const placeholderMessage = {
        id: Date.now() + 1,
        type: "bot",
        content: "",
        policies: null,
        timestamp: new Date(),
        isTyping: true,
      }

      setMessages((prev) => [...prev, placeholderMessage])

      // Start typewriter effect
      typewriterEffect(botResponseText, () => {
        setMessages((prev) =>
          prev.map((msg) =>
            msg.id === placeholderMessage.id
              ? { ...msg, content: botResponseText, isTyping: false, policies: response.data.policies_response }
              : msg,
          ),
        )
      })

      // Show notification if widget is closed
      if (!isOpen) {
        setHasNewMessage(true)
      }
    } catch (error) {
      const errorMessage = {
        id: Date.now() + 1,
        type: "bot",
        content: "Sorry, I'm having trouble processing your request right now. Please try again in a moment.",
        timestamp: new Date(),
      }
      setMessages((prev) => [...prev, errorMessage])
    } finally {
      setIsLoading(false)
    }
  }

  const handleKeyPress = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault()
      sendMessage()
    }
  }

  const openWidget = () => {
    setIsOpen(true)
    setHasNewMessage(false)
    setIsMinimized(false)
  }

  const closeWidget = () => {
    setIsOpen(false)
    setIsMinimized(false)
  }

  const toggleMinimize = () => {
    setIsMinimized(!isMinimized)
  }

  const renderMessage = (message) => {
    const isUser = message.type === "user"
    const content = message.isTyping
      ? typingText
      : typeof message.content === "string"
        ? message.content
        : message.content?.answer || message.content

    return (
      <div key={message.id} className={`flex gap-3 ${isUser ? "justify-end" : "justify-start"} mb-4`}>
        {!isUser && (
          <div className="flex-shrink-0 w-8 h-8 bg-blue-100 dark:bg-blue-900/50 rounded-full flex items-center justify-center">
            <Bot className="w-4 h-4 text-blue-600 dark:text-blue-400" />
          </div>
        )}

        <div className={`max-w-[85%] ${isUser ? "order-first" : ""}`}>
          <div
            className={`p-3 rounded-lg break-words ${
              isUser
                ? "bg-blue-600 text-white ml-auto"
                : "bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-gray-100"
            }`}
          >
            <div className="text-sm whitespace-pre-wrap">
              {content}
              {message.isTyping && <span className="animate-pulse">|</span>}
            </div>
            {!isUser && typeof message.content === "object" && message.content.label && (
              <Badge variant="secondary" className="text-xs mt-2">
                Category: {message.content.label}
              </Badge>
            )}
          </div>

          {/* Policy Recommendations */}
          {message.policies && message.policies.policies && (
            <div className="mt-3 space-y-2">
              <p className="text-xs text-muted-foreground flex items-center gap-1">
                <Shield className="w-3 h-3" />
                Recommended Policies:
              </p>
              {message.policies.policies.slice(0, 2).map((policy, index) => (
                <div
                  key={index}
                  className="p-3 bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg text-xs"
                >
                  <div className="font-medium text-gray-900 dark:text-gray-100">{policy.name}</div>
                  <div className="text-gray-600 dark:text-gray-300 mt-1 line-clamp-2">{policy.description}</div>
                  <div className="flex justify-between items-center mt-2">
                    <span className="text-green-600 dark:text-green-400 font-medium">
                      From GHS {policy.regular_price}/month
                    </span>
                    <Button
                      size="sm"
                      variant="outline"
                      className="text-xs h-6 px-2 bg-transparent"
                      onClick={() => navigate("/dashboard/policies")}
                    >
                      View
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="text-xs text-gray-400 dark:text-gray-500 mt-1">
            {message.timestamp.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
          </div>
        </div>

        {isUser && (
          <div className="flex-shrink-0 w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center">
            <User className="w-4 h-4 text-white" />
          </div>
        )}
      </div>
    )
  }

  const quickSuggestions = [
    "What insurance policies do you offer?",
    "How do I file a claim?",
    "Tell me about health insurance",
    "What's covered in auto insurance?",
  ]

  return (
    <>
      {/* Floating Chat Button */}
      <div className="fixed bottom-6 right-6 z-50">
        <Button
          onClick={openWidget}
          className={`relative w-14 h-14 rounded-full shadow-lg transition-all duration-300 ${
            hasNewMessage ? "bg-green-600 hover:bg-green-700 animate-pulse" : "bg-blue-600 hover:bg-blue-700"
          }`}
        >
          <MessageCircle className="w-6 h-6 text-white" />

          {/* Pulsing ring animation */}
          <span className="absolute inset-0 rounded-full bg-blue-600 animate-ping opacity-20"></span>

          {/* New message indicator */}
          {hasNewMessage && (
            <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 rounded-full flex items-center justify-center">
              <span className="w-2 h-2 bg-white rounded-full"></span>
            </span>
          )}
        </Button>
      </div>

      {/* Chat Widget Modal - Custom positioned instead of Dialog */}
      {isOpen && (
        <div className="fixed inset-0 z-50 pointer-events-none">
          <div className="absolute bottom-6 right-6 pointer-events-auto">
            <div
              className={`bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg shadow-xl transition-all duration-300 ${
                isMinimized ? "w-80 h-16" : "w-96 h-[600px]"
              }`}
            >
              {/* Header */}
              <div className="flex items-center justify-between p-4 pb-2 border-b border-gray-200 dark:border-gray-700">
                <div className="flex items-center gap-2 text-lg font-semibold text-gray-900 dark:text-gray-100">
                  <div className="relative">
                    <Sparkles className="w-5 h-5 text-blue-600" />
                    <span className="absolute -top-1 -right-1 w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
                  </div>
                  AI Assistant
                </div>
                <div className="flex items-center gap-1">
                  <Button variant="ghost" size="sm" onClick={toggleMinimize} className="h-8 w-8 p-0">
                    {isMinimized ? <Maximize2 className="h-4 w-4" /> : <Minimize2 className="h-4 w-4" />}
                  </Button>
                  <Button variant="ghost" size="sm" onClick={closeWidget} className="h-8 w-8 p-0">
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              </div>

              {!isMinimized && (
                <>
                  {/* Messages Area */}
                  <div className="flex flex-col h-[calc(600px-80px)]">
                    <ScrollArea className="flex-1 px-4 py-2 h-[calc(600px-140px)]">
                      <div className="space-y-4 min-h-full">
                        {messages.length === 0 && (
                          <div className="flex flex-col items-center justify-center h-full text-center p-6">
                            <Bot className="w-12 h-12 text-gray-400 mb-4" />
                            <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-2">
                              AI Insurance Assistant
                            </h3>
                            <p className="text-gray-600 dark:text-gray-400 text-sm mb-4">
                              Ask me anything about insurance policies, claims, or coverage options!
                            </p>
                            <div className="flex flex-wrap gap-2">
                              {quickSuggestions.slice(0, 2).map((suggestion, index) => (
                                <Button
                                  key={index}
                                  variant="outline"
                                  size="sm"
                                  className="text-xs h-8 px-3 bg-transparent"
                                  onClick={() => setInputValue(suggestion)}
                                >
                                  {suggestion}
                                </Button>
                              ))}
                            </div>
                          </div>
                        )}

                        {messages.map(renderMessage)}

                        {isLoading && (
                          <div className="flex gap-3 justify-start mb-4">
                            <div className="flex-shrink-0 w-8 h-8 bg-blue-100 dark:bg-blue-900/50 rounded-full flex items-center justify-center">
                              <Bot className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                            </div>
                            <div className="bg-gray-100 dark:bg-gray-800 p-3 rounded-lg">
                              <div className="flex space-x-1">
                                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                                <div
                                  className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"
                                  style={{ animationDelay: "0.1s" }}
                                ></div>
                                <div
                                  className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"
                                  style={{ animationDelay: "0.2s" }}
                                ></div>
                              </div>
                            </div>
                          </div>
                        )}

                        <div ref={messagesEndRef} />
                      </div>
                    </ScrollArea>

                    {/* Input Area */}
                    <div className="p-4 border-t border-gray-200 dark:border-gray-700">
                      <div className="flex gap-2">
                        <Input
                          value={inputValue}
                          onChange={(e) => setInputValue(e.target.value)}
                          onKeyPress={handleKeyPress}
                          placeholder="Ask me anything..."
                          disabled={isLoading}
                          className="flex-1 text-sm"
                        />
                        <Button
                          onClick={sendMessage}
                          disabled={isLoading || !inputValue.trim()}
                          size="sm"
                          className="px-3"
                        >
                          <Send className="w-4 h-4" />
                        </Button>
                      </div>

                      {/* Quick suggestions when no messages */}
                      {messages.length <= 1 && (
                        <div className="flex flex-wrap gap-1 mt-2">
                          {quickSuggestions.slice(2).map((suggestion, index) => (
                            <Button
                              key={index}
                              variant="ghost"
                              size="sm"
                              className="text-xs h-6 px-2 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
                              onClick={() => setInputValue(suggestion)}
                            >
                              {suggestion}
                            </Button>
                          ))}
                        </div>
                      )}

                      <p className="text-xs text-gray-500 dark:text-gray-400 mt-2 text-center">
                        Powered by AI • Responses may vary
                      </p>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  )
}

export default AIChatWidget
