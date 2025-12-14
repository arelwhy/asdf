import { useAuth } from '../contexts/AuthContext'
import { useNavigate } from 'react-router-dom'
import { Button } from '../components/ui/Button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/Card'
import { Badge } from '../components/ui/Badge'
import { LogOut, User, Mail, Shield, Crown } from 'lucide-react'

export default function Settings() {
  const { user, profile, signOut } = useAuth()
  const navigate = useNavigate()

  const handleSignOut = async () => {
    await signOut()
    navigate('/login')
  }

  return (
    <div className="max-w-4xl space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground mb-2">Ayarlar</h1>
        <p className="text-muted-foreground">Hesap ayarlarınızı yönetin</p>
      </div>

      {/* Account info */}
      <Card>
        <CardHeader>
          <CardTitle>Hesap Bilgileri</CardTitle>
          <CardDescription>Hesap detaylarınız</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center gap-4 p-4 bg-muted/50 rounded-lg">
            <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
              <User className="w-6 h-6 text-primary" />
            </div>
            <div className="flex-1">
              <p className="font-medium text-foreground">{profile?.username}</p>
              <p className="text-sm text-muted-foreground">Kullanıcı adı</p>
            </div>
            {profile?.is_premium && (
              <Badge variant="success">
                <Crown className="w-3 h-3 mr-1" />
                PRO
              </Badge>
            )}
          </div>

          <div className="flex items-center gap-4 p-4 bg-muted/50 rounded-lg">
            <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
              <Mail className="w-6 h-6 text-primary" />
            </div>
            <div className="flex-1">
              <p className="font-medium text-foreground">{user?.email}</p>
              <p className="text-sm text-muted-foreground">E-posta</p>
            </div>
          </div>

          <div className="flex items-center gap-4 p-4 bg-muted/50 rounded-lg">
            <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
              <Shield className="w-6 h-6 text-primary" />
            </div>
            <div className="flex-1">
              <p className="font-mono text-sm text-foreground">{user?.id}</p>
              <p className="text-sm text-muted-foreground">Kullanıcı ID</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Premium upgrade */}
      {!profile?.is_premium && (
        <Card className="border-primary/30">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Crown className="w-5 h-5 text-primary" />
              Premium'a Geçin
            </CardTitle>
            <CardDescription>
              Daha fazla özellik ve yüksek limitler
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Günlük mesaj limiti:</span>
                <span className="font-semibold">10 → 100</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Dosya ekleri:</span>
                <span className="font-semibold">✓</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Öncelikli destek:</span>
                <span className="font-semibold">✓</span>
              </div>
              <Button className="w-full" onClick={() => navigate('/app/premium')}>
                Premium Planları Görüntüle
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Sign out */}
      <Card>
        <CardHeader>
          <CardTitle>Oturum</CardTitle>
          <CardDescription>Hesabınızdan çıkış yapın</CardDescription>
        </CardHeader>
        <CardContent>
          <Button 
            variant="destructive" 
            onClick={handleSignOut}
            className="w-full"
          >
            <LogOut className="w-4 h-4 mr-2" />
            Çıkış Yap
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}
