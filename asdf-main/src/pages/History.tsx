import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { Button } from '../components/ui/Button'
import { Input } from '../components/ui/Input'
import { Card, CardContent } from '../components/ui/Card'
import { MessageSquare, Trash2, Download, Search } from 'lucide-react'
import { formatRelativeTime } from '../lib/utils'

interface Chat {
  id: string
  title: string
  created_at: string
  updated_at: string
}

export default function History() {
  const navigate = useNavigate()
  const [chats, setChats] = useState<Chat[]>([])
  const [filteredChats, setFilteredChats] = useState<Chat[]>([])
  const [search, setSearch] = useState('')
  const [selectedChats, setSelectedChats] = useState<Set<string>>(new Set())
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadChats()
  }, [])

  useEffect(() => {
    if (search.trim()) {
      setFilteredChats(
        chats.filter((chat) =>
          chat.title.toLowerCase().includes(search.toLowerCase())
        )
      )
    } else {
      setFilteredChats(chats)
    }
  }, [search, chats])

  const loadChats = async () => {
    try {
      const { data, error } = await supabase
        .from('chats')
        .select('*')
        .order('updated_at', { ascending: false })

      if (!error && data) {
        setChats(data)
        setFilteredChats(data)
      }
    } catch (err) {
      console.error('Error loading chats:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (chatId: string) => {
    if (!confirm('Bu sohbeti silmek istediğinizden emin misiniz?')) return

    try {
      const { error } = await supabase.from('chats').delete().eq('id', chatId)
      if (error) throw error
      loadChats()
    } catch (err: any) {
      alert(err.message || 'Silme başarısız')
    }
  }

  const handleBulkDelete = async () => {
    if (selectedChats.size === 0) return
    if (!confirm(`${selectedChats.size} sohbeti silmek istediğinizden emin misiniz?`)) return

    try {
      const { error } = await supabase
        .from('chats')
        .delete()
        .in('id', Array.from(selectedChats))

      if (error) throw error
      setSelectedChats(new Set())
      loadChats()
    } catch (err: any) {
      alert(err.message || 'Silme başarısız')
    }
  }

  const handleExport = async (chatId: string) => {
    try {
      const { data: messages, error } = await supabase
        .from('messages')
        .select('*')
        .eq('chat_id', chatId)
        .order('created_at', { ascending: true })

      if (error) throw error

      const exportData = {
        chat: chats.find((c) => c.id === chatId),
        messages,
        exportedAt: new Date().toISOString(),
      }

      const blob = new Blob([JSON.stringify(exportData, null, 2)], {
        type: 'application/json',
      })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `chat-${chatId}.json`
      a.click()
      URL.revokeObjectURL(url)
    } catch (err: any) {
      alert(err.message || 'Export başarısız')
    }
  }

  const toggleSelect = (chatId: string) => {
    const newSelected = new Set(selectedChats)
    if (newSelected.has(chatId)) {
      newSelected.delete(chatId)
    } else {
      newSelected.add(chatId)
    }
    setSelectedChats(newSelected)
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground mb-2">Sohbet Geçmişi</h1>
          <p className="text-muted-foreground">{chats.length} sohbet</p>
        </div>
        {selectedChats.size > 0 && (
          <Button variant="destructive" onClick={handleBulkDelete}>
            <Trash2 className="w-4 h-4 mr-2" />
            {selectedChats.size} Sohbeti Sil
          </Button>
        )}
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-muted-foreground" />
        <Input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Sohbetlerde ara..."
          className="pl-10"
        />
      </div>

      {/* Chats list */}
      <div className="space-y-3">
        {filteredChats.length === 0 ? (
          <Card>
            <CardContent className="p-12 text-center">
              <MessageSquare className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">
                {search ? 'Sohbet bulunamadı' : 'Henüz sohbet yok'}
              </p>
            </CardContent>
          </Card>
        ) : (
          filteredChats.map((chat) => (
            <Card
              key={chat.id}
              className="hover:bg-muted/50 transition-colors cursor-pointer"
            >
              <CardContent className="p-4">
                <div className="flex items-center gap-4">
                  <input
                    type="checkbox"
                    checked={selectedChats.has(chat.id)}
                    onChange={() => toggleSelect(chat.id)}
                    className="w-4 h-4"
                  />
                  <div
                    className="flex-1 min-w-0"
                    onClick={() => navigate(`/app/chat/${chat.id}`)}
                  >
                    <h3 className="font-medium text-foreground truncate">{chat.title}</h3>
                    <p className="text-sm text-muted-foreground">
                      {formatRelativeTime(chat.updated_at)}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      size="icon"
                      variant="ghost"
                      onClick={(e) => {
                        e.stopPropagation()
                        handleExport(chat.id)
                      }}
                    >
                      <Download className="w-4 h-4" />
                    </Button>
                    <Button
                      size="icon"
                      variant="ghost"
                      onClick={(e) => {
                        e.stopPropagation()
                        handleDelete(chat.id)
                      }}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  )
}
