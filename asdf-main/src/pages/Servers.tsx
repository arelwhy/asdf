import { useState, useEffect } from 'react'
import { useAuth } from '../contexts/AuthContext'
import { supabase } from '../lib/supabase'
import { Button } from '../components/ui/Button'
import { Input } from '../components/ui/Input'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/Card'
import { Badge } from '../components/ui/Badge'
import { Server, Plus, Users, Copy, Check, Trash2 } from 'lucide-react'
import { generateInviteCode, copyToClipboard } from '../lib/utils'

interface ServerData {
  id: string
  name: string
  owner_id: string
  invite_code: string
  created_at: string
  member_count?: number
}

export default function Servers() {
  const { user } = useAuth()
  const [servers, setServers] = useState<ServerData[]>([])
  const [serverName, setServerName] = useState('')
  const [inviteCode, setInviteCode] = useState('')
  const [loading, setLoading] = useState(false)
  const [copiedCode, setCopiedCode] = useState<string | null>(null)

  useEffect(() => {
    loadServers()
  }, [])

  const loadServers = async () => {
    try {
      // Get servers where user is a member
      const { data: memberships, error } = await supabase
        .from('server_members')
        .select(`
          server_id,
          role,
          servers (
            id,
            name,
            owner_id,
            invite_code,
            created_at
          )
        `)

      if (!error && memberships) {
        const serverIds = memberships.map((m: any) => m.servers.id)
        
        // Get member counts
        const { data: counts } = await supabase
          .from('server_members')
          .select('server_id', { count: 'exact' })
          .in('server_id', serverIds)

        const countMap = new Map()
        counts?.forEach((c: any) => {
          countMap.set(c.server_id, (countMap.get(c.server_id) || 0) + 1)
        })

        const serversData = memberships.map((m: any) => ({
          ...m.servers,
          member_count: countMap.get(m.servers.id) || 0,
        }))

        setServers(serversData)
      }
    } catch (err) {
      console.error('Error loading servers:', err)
    }
  }

  const createServer = async () => {
    if (!serverName.trim()) return

    try {
      setLoading(true)
      const code = generateInviteCode()

      const { data: server, error } = await supabase
        .from('servers')
        .insert({
          name: serverName.trim(),
          owner_id: user!.id,
          invite_code: code,
        })
        .select()
        .single()

      if (error) throw error

      // Add owner as member
      await supabase.from('server_members').insert({
        server_id: server.id,
        user_id: user!.id,
        role: 'owner',
      })

      setServerName('')
      loadServers()
      alert('Ekip oluşturuldu!')
    } catch (err: any) {
      alert(err.message || 'Hata oluştu')
    } finally {
      setLoading(false)
    }
  }

  const joinServer = async () => {
    if (!inviteCode.trim()) return

    try {
      setLoading(true)

      // Find server by invite code
      const { data: server, error: serverError } = await supabase
        .from('servers')
        .select('id')
        .eq('invite_code', inviteCode.trim())
        .single()

      if (serverError || !server) {
        alert('Geçersiz davet kodu')
        return
      }

      // Join server
      const { error } = await supabase.from('server_members').insert({
        server_id: server.id,
        user_id: user!.id,
        role: 'member',
      })

      if (error) {
        if (error.code === '23505') {
          alert('Zaten bu ekibin üyesisiniz')
        } else {
          throw error
        }
      } else {
        setInviteCode('')
        loadServers()
        alert('Ekibe katıldınız!')
      }
    } catch (err: any) {
      alert(err.message || 'Hata oluştu')
    } finally {
      setLoading(false)
    }
  }

  const copyInviteCode = async (code: string) => {
    try {
      await copyToClipboard(code)
      setCopiedCode(code)
      setTimeout(() => setCopiedCode(null), 2000)
    } catch (err) {
      alert('Kopyalama başarısız')
    }
  }

  const leaveServer = async (serverId: string) => {
    if (!confirm('Bu ekipten ayrılmak istediğinizden emin misiniz?')) return

    try {
      await supabase
        .from('server_members')
        .delete()
        .eq('server_id', serverId)
        .eq('user_id', user!.id)

      loadServers()
    } catch (err: any) {
      alert(err.message || 'Hata oluştu')
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground mb-2">Ekipler</h1>
        <p className="text-muted-foreground">{servers.length} ekip</p>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Create server */}
        <Card>
          <CardHeader>
            <CardTitle>Ekip Oluştur</CardTitle>
            <CardDescription>Yeni bir ekip oluşturun</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <Input
                value={serverName}
                onChange={(e) => setServerName(e.target.value)}
                placeholder="Ekip adı"
                disabled={loading}
              />
              <Button
                onClick={createServer}
                disabled={loading || !serverName.trim()}
                className="w-full"
              >
                <Plus className="w-4 h-4 mr-2" />
                {loading ? 'Oluşturuluyor...' : 'Oluştur'}
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Join server */}
        <Card>
          <CardHeader>
            <CardTitle>Ekibe Katıl</CardTitle>
            <CardDescription>Davet koduyla katılın</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <Input
                value={inviteCode}
                onChange={(e) => setInviteCode(e.target.value)}
                placeholder="Davet kodu"
                disabled={loading}
              />
              <Button
                onClick={joinServer}
                disabled={loading || !inviteCode.trim()}
                className="w-full"
              >
                {loading ? 'Katılıyor...' : 'Katıl'}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Servers list */}
      <div>
        <h2 className="text-xl font-semibold text-foreground mb-4">Ekipleriniz</h2>
        {servers.length === 0 ? (
          <Card>
            <CardContent className="p-12 text-center">
              <Server className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">Henüz bir ekipte değilsiniz</p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid md:grid-cols-2 gap-4">
            {servers.map((server) => (
              <Card key={server.id}>
                <CardContent className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center">
                        <Server className="w-6 h-6 text-primary" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-foreground">{server.name}</h3>
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <Users className="w-4 h-4" />
                          <span>{server.member_count} üye</span>
                        </div>
                      </div>
                    </div>
                    {server.owner_id === user?.id && (
                      <Badge variant="secondary">Sahip</Badge>
                    )}
                  </div>
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      className="flex-1"
                      onClick={() => copyInviteCode(server.invite_code)}
                    >
                      {copiedCode === server.invite_code ? (
                        <Check className="w-4 h-4 mr-2" />
                      ) : (
                        <Copy className="w-4 h-4 mr-2" />
                      )}
                      Davet Kodu
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => leaveServer(server.id)}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
