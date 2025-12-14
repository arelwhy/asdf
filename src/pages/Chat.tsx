import { useState, useEffect, useRef } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { supabase } from '../lib/supabase'
import { Button } from '../components/ui/Button'
import { Textarea } from '../components/ui/Textarea'
import { Send, Loader2, Paperclip, Crown, X } from 'lucide-react'
import { formatRelativeTime } from '../lib/utils'

interface Message {
  id: string
  role: 'user' | 'assistant' | 'system'
  content: string
  attachments?: any[]
  created_at: string
}

export default function Chat() {
  const { chatId } = useParams()
  const navigate = useNavigate()
  const { user, profile } = useAuth()
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [currentChatId, setCurrentChatId] = useState(chatId || '')
  const [showPaywall, setShowPaywall] = useState(false)
  const [attachments, setAttachments] = useState<File[]>([])
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (chatId) {
      loadMessages(chatId)
    }
  }, [chatId])

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  const loadMessages = async (id: string) => {
    try {
      const { data, error } = await supabase
        .from('messages')
        .select('*')
        .eq('chat_id', id)
        .order('created_at', { ascending: true })

      if (!error && data) {
        setMessages(data)
      }
    } catch (err) {
      console.error('Error loading messages:', err)
    }
  }

  const sendMessage = async () => {
    if (!input.trim() || loading) return

    const userMessage = input.trim()
    setInput('')
    setLoading(true)

    try {
      // Call Supabase Edge Function
      const { data: session } = await supabase.auth.getSession()
      if (!session.session) throw new Error('Not authenticated')

      const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
      const response = await fetch(`${supabaseUrl}/functions/v1/chat_stream`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${session.session.access_token}`,
        },
        body: JSON.stringify({
          chatId: currentChatId || undefined,
          message: userMessage,
        }),
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || 'Failed to send message')
      }

      const result = await response.json()
      
      // Update chat ID if new chat
      if (!currentChatId) {
        setCurrentChatId(result.chatId)
      }

      // Reload messages
      await loadMessages(result.chatId)
    } catch (err: any) {
      console.error('Error sending message:', err)
      alert(err.message || 'Mesaj gönderilemedi')
    } finally {
      setLoading(false)
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      sendMessage()
    }
  }

  const handleAttachmentClick = () => {
    if (!profile?.is_premium) {
      setShowPaywall(true)
    } else {
      fileInputRef.current?.click()
    }
  }

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || [])
    
    // Check limits: max 5 files, max 10MB each
    if (attachments.length + files.length > 5) {
      alert('Maksimum 5 dosya ekleyebilirsiniz')
      return
    }
    
    for (const file of files) {
      if (file.size > 10 * 1024 * 1024) {
        alert(`${file.name} çok büyük. Maksimum 10MB`)
        return
      }
    }
    
    setAttachments([...attachments, ...files])
  }

  const removeAttachment = (index: number) => {
    setAttachments(attachments.filter((_, i) => i !== index))
  }

  return (
    <div className=\"flex flex-col h-[calc(100vh-8rem)]\">
      {/* Header */}
      <div className=\"flex items-center justify-between pb-4 border-b border-border\">
        <div>
          <h1 className=\"text-2xl font-bold text-foreground\">AI Chat</h1>
          <p className=\"text-sm text-muted-foreground\">
            {messages.length > 0 ? `${messages.length} mesaj` : 'Yeni sohbet başlatın'}
          </p>
        </div>
      </div>

      {/* Messages */}
      <div className=\"flex-1 overflow-y-auto py-6 space-y-4\">
        {messages.length === 0 && !loading && (
          <div className=\"flex items-center justify-center h-full\">
            <div className=\"text-center\">
              <p className=\"text-muted-foreground mb-4\">Henüz mesaj yok</p>
              <p className=\"text-sm text-muted-foreground\">Aşağıdan bir mesaj göndererek başlayın</p>
            </div>
          </div>
        )}

        {messages.map((message) => (
          <div
            key={message.id}
            className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-[80%] rounded-lg px-4 py-3 ${\n                message.role === 'user'\n                  ? 'bg-primary text-primary-foreground'\n                  : 'bg-muted text-foreground'\n              }`}
            >
              <div className=\"flex items-start gap-3\">
                <div className=\"flex-1\">
                  <p className=\"text-sm whitespace-pre-wrap\">{message.content}</p>
                  <p className=\"text-xs opacity-70 mt-2\">\n                    {formatRelativeTime(message.created_at)}\n                  </p>
                </div>
              </div>
            </div>
          </div>
        ))}

        {loading && (
          <div className=\"flex justify-start\">
            <div className=\"bg-muted text-foreground rounded-lg px-4 py-3\">
              <Loader2 className=\"w-5 h-5 animate-spin\" />
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className=\"pt-4 border-t border-border\">
        {attachments.length > 0 && (
          <div className=\"flex gap-2 mb-3 flex-wrap\">
            {attachments.map((file, index) => (
              <div
                key={index}
                className=\"flex items-center gap-2 px-3 py-2 bg-muted rounded-lg text-sm\"
              >
                <Paperclip className=\"w-4 h-4\" />
                <span className=\"truncate max-w-[150px]\">{file.name}</span>
                <button
                  onClick={() => removeAttachment(index)}
                  className=\"text-muted-foreground hover:text-foreground\"
                >
                  <X className=\"w-4 h-4\" />
                </button>
              </div>
            ))}
          </div>
        )}
        <div className=\"flex gap-2\">
          <Textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder=\"Mesajınızı yazın... (Enter: gönder, Shift+Enter: yeni satır)\"
            className=\"min-h-[60px] max-h-[200px]\"
            disabled={loading}
          />
          <div className=\"flex flex-col gap-2\">
            <Button
              size=\"icon\"
              onClick={sendMessage}
              disabled={loading || !input.trim()}
              className=\"flex-shrink-0\"
              data-testid=\"chat-send-button\"
            >
              <Send className=\"w-4 h-4\" />
            </Button>
            <Button
              size=\"icon\"
              variant=\"outline\"
              onClick={handleAttachmentClick}
              title={profile?.is_premium ? 'Dosya ekle' : 'Premium özelliği'}
              data-testid=\"chat-attachment-button\"
            >
              <Paperclip className=\"w-4 h-4\" />
            </Button>
          </div>
        </div>
        <input
          ref={fileInputRef}
          type=\"file\"
          multiple
          accept=\"*/*\"
          className=\"hidden\"
          onChange={handleFileSelect}
        />
        <p className=\"text-xs text-muted-foreground mt-2\">
          AI yanıtları hatalı olabilir. Önemli kararlar için doğrulayın.
        </p>
      </div>

      {/* Paywall Modal */}
      {showPaywall && (
        <div className=\"fixed inset-0 bg-black/50 flex items-center justify-center z-50\" onClick={() => setShowPaywall(false)}>
          <div className=\"bg-card p-8 rounded-lg max-w-md w-full mx-4\" onClick={(e) => e.stopPropagation()}>
            <div className=\"text-center\">
              <div className=\"inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/10 mb-4\">
                <Crown className=\"w-8 h-8 text-primary\" />
              </div>
              <h2 className=\"text-2xl font-bold text-foreground mb-2\">Premium Özelliği</h2>
              <p className=\"text-muted-foreground mb-6\">
                Dosya ekleri Premium üyeler için sunulmaktadır. Premium'a geçerek bu özelliği ve daha fazlasını kullanabilirsiniz.
              </p>
              <div className=\"space-y-3\">
                <Button
                  className=\"w-full\"
                  onClick={() => {
                    setShowPaywall(false)
                    navigate('/app/premium')
                  }}
                  data-testid=\"paywall-upgrade-button\"
                >
                  <Crown className=\"w-4 h-4 mr-2\" />
                  Premium'a Geç
                </Button>
                <Button
                  variant=\"outline\"
                  className=\"w-full\"
                  onClick={() => setShowPaywall(false)}
                  data-testid=\"paywall-close-button\"
                >
                  Kapat
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
