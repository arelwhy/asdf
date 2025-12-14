import { useAuth } from '../contexts/AuthContext'
import { Link } from 'react-router-dom'
import { Button } from '../components/ui/Button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/Card'
import { Badge } from '../components/ui/Badge'
import { MessageSquare, History, Users, Server, Crown, TrendingUp } from 'lucide-react'
import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

export default function Dashboard() {
  const { profile } = useAuth()
  const [stats, setStats] = useState({
    chatsCount: 0,
    messagesCount: 0,
    friendsCount: 0,
    serversCount: 0,
  })

  useEffect(() => {
    loadStats()
  }, [])

  const loadStats = async () => {
    try {
      const { data: chats } = await supabase
        .from('chats')
        .select('id', { count: 'exact' })
      
      const { data: messages } = await supabase
        .from('messages')
        .select('id', { count: 'exact' })
        .eq('role', 'user')
      
      const { data: friends } = await supabase
        .from('friends')
        .select('id', { count: 'exact' })
      
      const { data: servers } = await supabase
        .from('server_members')
        .select('id', { count: 'exact' })
      
      setStats({
        chatsCount: chats?.length || 0,
        messagesCount: messages?.length || 0,
        friendsCount: friends?.length || 0,
        serversCount: servers?.length || 0,
      })
    } catch (err) {
      console.error('Error loading stats:', err)
    }
  }

  const quickActions = [
    { name: 'Yeni Sohbet', icon: MessageSquare, href: '/app/chat', color: 'text-primary' },
    { name: 'Geçmiş', icon: History, href: '/app/history', color: 'text-blue-500' },
    { name: 'Arkadaşlar', icon: Users, href: '/app/friends', color: 'text-green-500' },
    { name: 'Ekipler', icon: Server, href: '/app/servers', color: 'text-purple-500' },
  ]

  const limit = profile?.is_premium ? 100 : 10
  const usage = profile?.daily_usage || 0
  const usagePercent = (usage / limit) * 100

  return (
    <div className="space-y-8">
      {/* Welcome header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground mb-2">
            Hoş geldin, {profile?.username || 'Kullanıcı'}!
          </h1>
          <p className="text-muted-foreground">
            Lera ile üretkenliğinizi artırın
          </p>
        </div>
        {profile?.is_premium && (
          <Badge variant="success" className="text-sm px-3 py-1">
            <Crown className="w-4 h-4 mr-1" />
            PRO
          </Badge>
        )}
      </div>

      {/* Daily usage */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span>Günlük Kullanım</span>
            <span className="text-sm font-normal text-muted-foreground">
              {usage} / {limit}
            </span>
          </CardTitle>
          <CardDescription>
            {profile?.is_premium ? 'Premium limitiniz' : 'Ücretsiz limitiniz'}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <div className="w-full bg-muted rounded-full h-3 overflow-hidden">
              <div
                className="h-full bg-primary transition-all"
                style={{ width: `${Math.min(usagePercent, 100)}%` }}
              />
            </div>
            {!profile?.is_premium && usage > 7 && (
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Limitinize yaklaşıyorsunuz</span>
                <Link to="/app/premium">
                  <Button size="sm" variant="outline">
                    Premium'a Geç
                  </Button>
                </Link>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Quick actions */}
      <div>
        <h2 className="text-xl font-semibold text-foreground mb-4">Hızlı Erişim</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {quickActions.map((action) => (
            <Link key={action.name} to={action.href}>
              <Card className="hover:bg-muted/50 transition-colors cursor-pointer">
                <CardContent className="p-6">
                  <action.icon className={`w-8 h-8 ${action.color} mb-3`} />
                  <p className="font-medium text-foreground">{action.name}</p>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      </div>

      {/* Stats */}
      <div>
        <h2 className="text-xl font-semibold text-foreground mb-4">İstatistikler</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-2xl font-bold text-foreground">{stats.chatsCount}</p>
                  <p className="text-sm text-muted-foreground">Sohbet</p>
                </div>
                <MessageSquare className="w-8 h-8 text-muted-foreground" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-2xl font-bold text-foreground">{stats.messagesCount}</p>
                  <p className="text-sm text-muted-foreground">Mesaj</p>
                </div>
                <TrendingUp className="w-8 h-8 text-muted-foreground" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-2xl font-bold text-foreground">{stats.friendsCount}</p>
                  <p className="text-sm text-muted-foreground">Arkadaş</p>
                </div>
                <Users className="w-8 h-8 text-muted-foreground" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-2xl font-bold text-foreground">{stats.serversCount}</p>
                  <p className="text-sm text-muted-foreground">Ekip</p>
                </div>
                <Server className="w-8 h-8 text-muted-foreground" />
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Premium CTA */}
      {!profile?.is_premium && (
        <Card className="bg-gradient-to-r from-primary/10 to-primary/5 border-primary/20">
          <CardContent className="p-8">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-2xl font-bold text-foreground mb-2">
                  Premium'a Geçin
                </h3>
                <p className="text-muted-foreground mb-4">
                  Yüksek limitler, öncelikli destek ve daha fazlası
                </p>
                <Link to="/app/premium">
                  <Button size="lg">
                    <Crown className="w-5 h-5 mr-2" />
                    Premium'u Keşfet
                  </Button>
                </Link>
              </div>
              <Crown className="w-24 h-24 text-primary/20 hidden md:block" />
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
