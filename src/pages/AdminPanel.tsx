import { useState, useEffect } from 'react'
import { useAuth } from '../contexts/AuthContext'
import { supabase } from '../lib/supabase'
import { Button } from '../components/ui/Button'
import { Input } from '../components/ui/Input'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/Card'
import { Badge } from '../components/ui/Badge'
import { Shield, Key, Users, Crown, Copy, Check } from 'lucide-react'
import { copyToClipboard } from '../lib/utils'

interface PremiumKey {
  id: string
  key: string
  duration_days: number
  created_at: string
  used_by: string | null
  used_at: string | null
}

interface Stats {
  totalUsers: number
  totalKeys: number
  activeKeys: number
  usedKeys: number
  activePremiumUsers: number
}

export default function AdminPanel() {
  const { isAdmin } = useAuth()
  const [duration, setDuration] = useState('30')
  const [keys, setKeys] = useState<PremiumKey[]>([])
  const [stats, setStats] = useState<Stats>({
    totalUsers: 0,
    totalKeys: 0,
    activeKeys: 0,
    usedKeys: 0,
    activePremiumUsers: 0,
  })
  const [loading, setLoading] = useState(false)
  const [copiedKey, setCopiedKey] = useState<string | null>(null)

  useEffect(() => {
    if (isAdmin) {
      loadKeys()
      loadStats()
    }
  }, [isAdmin])

  const loadKeys = async () => {
    try {
      const { data, error } = await supabase
        .from('premium_keys')
        .select('*')
        .order('created_at', { ascending: false })

      if (!error && data) {
        setKeys(data)
      }
    } catch (err) {
      console.error('Error loading keys:', err)
    }
  }

  const loadStats = async () => {
    try {
      const { data: users, count: totalUsers } = await supabase
        .from('profiles')
        .select('*', { count: 'exact', head: true })

      const { data: keys, count: totalKeys } = await supabase
        .from('premium_keys')
        .select('*', { count: 'exact', head: true })

      const { data: activeKeys, count: activeKeysCount } = await supabase
        .from('premium_keys')
        .select('*', { count: 'exact', head: true })
        .is('used_by', null)

      const { data: usedKeys, count: usedKeysCount } = await supabase
        .from('premium_keys')
        .select('*', { count: 'exact', head: true })
        .not('used_by', 'is', null)

      const { data: premiumUsers, count: premiumUsersCount } = await supabase
        .from('profiles')
        .select('*', { count: 'exact', head: true })
        .eq('is_premium', true)

      setStats({
        totalUsers: totalUsers || 0,
        totalKeys: totalKeys || 0,
        activeKeys: activeKeysCount || 0,
        usedKeys: usedKeysCount || 0,
        activePremiumUsers: premiumUsersCount || 0,
      })
    } catch (err) {
      console.error('Error loading stats:', err)
    }
  }

  const generateKey = async () => {
    const days = parseInt(duration)
    if (isNaN(days) || days <= 0) {
      alert('Geçerli bir süre girin')
      return
    }

    try {
      setLoading(true)

      // Generate unique key
      const key = `LERA-${Math.random().toString(36).substring(2, 10).toUpperCase()}-${Date.now().toString(36).toUpperCase()}`

      const { data: profile } = await supabase.auth.getUser()
      if (!profile.user) throw new Error('Not authenticated')

      const { error } = await supabase.from('premium_keys').insert({
        key,
        duration_days: days,
        created_by: profile.user.id,
      })

      if (error) throw error

      await loadKeys()
      await loadStats()
      alert(`Premium key oluşturuldu: ${key}`)
    } catch (err: any) {
      alert(err.message || 'Hata oluştu')
    } finally {
      setLoading(false)
    }
  }

  const copyKey = async (key: string) => {
    try {
      await copyToClipboard(key)
      setCopiedKey(key)
      setTimeout(() => setCopiedKey(null), 2000)
    } catch (err) {
      alert('Kopyalama başarısız')
    }
  }

  if (!isAdmin) {
    return (
      <div className="text-center py-12">
        <Shield className="w-16 h-16 text-destructive mx-auto mb-4" />
        <h2 className="text-2xl font-bold text-foreground mb-2">Erişim Engellendi</h2>
        <p className="text-muted-foreground">Bu sayfaya erişim yetkiniz yok.</p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Shield className="w-8 h-8 text-primary" />
        <div>
          <h1 className="text-3xl font-bold text-foreground">Admin Panel</h1>
          <p className="text-muted-foreground">Sistem yönetimi</p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="text-center">
              <Users className="w-8 h-8 text-muted-foreground mx-auto mb-2" />
              <p className="text-2xl font-bold text-foreground">{stats.totalUsers}</p>
              <p className="text-sm text-muted-foreground">Kullanıcı</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="text-center">
              <Key className="w-8 h-8 text-muted-foreground mx-auto mb-2" />
              <p className="text-2xl font-bold text-foreground">{stats.totalKeys}</p>
              <p className="text-sm text-muted-foreground">Toplam Key</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="text-center">
              <Key className="w-8 h-8 text-primary mx-auto mb-2" />
              <p className="text-2xl font-bold text-foreground">{stats.activeKeys}</p>
              <p className="text-sm text-muted-foreground">Aktif Key</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="text-center">
              <Check className="w-8 h-8 text-muted-foreground mx-auto mb-2" />
              <p className="text-2xl font-bold text-foreground">{stats.usedKeys}</p>
              <p className="text-sm text-muted-foreground">Kullanılan</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="text-center">
              <Crown className="w-8 h-8 text-primary mx-auto mb-2" />
              <p className="text-2xl font-bold text-foreground">{stats.activePremiumUsers}</p>
              <p className="text-sm text-muted-foreground">Premium</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Generate key */}
      <Card>
        <CardHeader>
          <CardTitle>Premium Key Oluştur</CardTitle>
          <CardDescription>Yeni premium key oluştur</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex gap-4">
            <div className="flex-1 space-y-2">
              <label className="text-sm font-medium">Süre (gün)</label>
              <Input
                type="number"
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
                placeholder="30"
                disabled={loading}
              />
            </div>
            <div className="flex items-end">
              <Button onClick={generateKey} disabled={loading}>
                <Key className="w-4 h-4 mr-2" />
                {loading ? 'Oluşturuluyor...' : 'Oluştur'}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Keys list */}
      <Card>
        <CardHeader>
          <CardTitle>Premium Key Listesi</CardTitle>
          <CardDescription>{keys.length} key</CardDescription>
        </CardHeader>
        <CardContent className="space-y-2">
          {keys.map((key) => (
            <div
              key={key.id}
              className="flex items-center justify-between p-3 bg-muted/50 rounded-lg"
            >
              <div className="flex-1 min-w-0">
                <p className="font-mono text-sm truncate">{key.key}</p>
                <p className="text-xs text-muted-foreground">
                  {key.duration_days} gün • {new Date(key.created_at).toLocaleDateString()}
                </p>
              </div>
              <div className="flex items-center gap-2">
                {key.used_by ? (
                  <Badge variant="secondary">Kullanıldı</Badge>
                ) : (
                  <Badge variant="success">Aktif</Badge>
                )}
                <Button
                  size="icon"
                  variant="ghost"
                  onClick={() => copyKey(key.key)}
                >
                  {copiedKey === key.key ? (
                    <Check className="w-4 h-4" />
                  ) : (
                    <Copy className="w-4 h-4" />
                  )}
                </Button>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  )
}
