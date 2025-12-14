import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { Card, CardContent } from '../components/ui/Card'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { User, Crown, ArrowLeft } from 'lucide-react'

interface PublicProfileData {
  username: string
  avatar_url: string | null
  is_premium: boolean
  created_at: string
}

export default function PublicProfile() {
  const { username } = useParams()
  const [profile, setProfile] = useState<PublicProfileData | null>(null)
  const [loading, setLoading] = useState(true)
  const [notFound, setNotFound] = useState(false)

  useEffect(() => {
    loadProfile()
  }, [username])

  const loadProfile = async () => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('username, avatar_url, is_premium, created_at')
        .eq('username', username)
        .single()

      if (error || !data) {
        setNotFound(true)
      } else {
        setProfile(data)
      }
    } catch (err) {
      console.error('Error loading profile:', err)
      setNotFound(true)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    )
  }

  if (notFound) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background px-4">
        <div className="text-center">
          <User className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
          <h1 className="text-2xl font-bold text-foreground mb-2">Kullanıcı Bulunamadı</h1>
          <p className="text-muted-foreground mb-6">@{username} bulunamadı</p>
          <Link to="/">
            <Button>
              <ArrowLeft className="w-4 h-4 mr-2" />
              Ana Sayfaya Dön
            </Button>
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card/50 backdrop-blur">
        <div className="container mx-auto px-6 py-4">
          <Link to="/" className="text-2xl font-bold text-primary">
            Lera
          </Link>
        </div>
      </header>

      {/* Profile */}
      <section className="container mx-auto px-6 py-12">
        <div className="max-w-2xl mx-auto">
          <Card>
            <CardContent className="p-12 text-center">
              <div className="inline-flex items-center justify-center w-32 h-32 rounded-full bg-primary/10 mb-6 overflow-hidden">
                {profile?.avatar_url ? (
                  <img
                    src={profile.avatar_url}
                    alt={profile.username}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <User className="w-16 h-16 text-primary" />
                )}
              </div>

              <div className="flex items-center justify-center gap-3 mb-2">
                <h1 className="text-3xl font-bold text-foreground">@{profile?.username}</h1>
                {profile?.is_premium && (
                  <Badge variant="success" className="text-sm">
                    <Crown className="w-4 h-4 mr-1" />
                    PRO
                  </Badge>
                )}
              </div>

              <p className="text-muted-foreground mb-8">
                Lera kullanıcısı • {new Date(profile?.created_at || '').getFullYear()} yılından beri
              </p>

              <div className="flex gap-4 justify-center">
                <Link to="/register">
                  <Button>Lera'ya Katıl</Button>
                </Link>
                <Link to="/">
                  <Button variant="outline">Ana Sayfa</Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>
    </div>
  )
}
