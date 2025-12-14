import { useState } from 'react'
import { useAuth } from '../contexts/AuthContext'
import { supabase } from '../lib/supabase'
import { Button } from '../components/ui/Button'
import { Input } from '../components/ui/Input'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/Card'
import { Badge } from '../components/ui/Badge'
import { Crown, Check, Sparkles } from 'lucide-react'

export default function Premium() {
  const { profile, refreshProfile } = useAuth()
  const [premiumKey, setPremiumKey] = useState('')
  const [loading, setLoading] = useState(false)

  const activatePremiumKey = async () => {
    if (!premiumKey.trim()) return

    try {
      setLoading(true)

      // Check if key exists and is unused
      const { data: key, error: keyError } = await supabase
        .from('premium_keys')
        .select('*')
        .eq('key', premiumKey.trim())
        .is('used_by', null)
        .single()

      if (keyError || !key) {
        alert('Geçersiz veya kullanılmış key')
        return
      }

      // Mark key as used
      const expiresAt = new Date()
      expiresAt.setDate(expiresAt.getDate() + key.duration_days)

      await supabase
        .from('premium_keys')
        .update({
          used_by: profile!.id,
          used_at: new Date().toISOString(),
          expires_at: expiresAt.toISOString(),
        })
        .eq('id', key.id)

      // Activate premium
      await supabase
        .from('profiles')
        .update({ is_premium: true })
        .eq('id', profile!.id)

      // Create or update subscription
      await supabase.from('subscriptions').upsert({
        user_id: profile!.id,
        status: 'active',
        current_period_end: expiresAt.toISOString(),
      })

      await refreshProfile()
      setPremiumKey('')
      alert('Premium aktif edildi!')
    } catch (err: any) {
      alert(err.message || 'Hata oluştu')
    } finally {
      setLoading(false)
    }
  }

  if (profile?.is_premium) {
    return (
      <div className="max-w-4xl space-y-6">
        <div className="text-center py-12">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-primary/10 mb-6">
            <Crown className="w-10 h-10 text-primary" />
          </div>
          <h1 className="text-4xl font-bold text-foreground mb-4">
            Premium Üyesiniz!
          </h1>
          <p className="text-lg text-muted-foreground mb-8">
            Tüm premium özelliklerden yararlanıyorsunuz
          </p>
          <Badge variant="success" className="text-lg px-6 py-2">
            <Sparkles className="w-5 h-5 mr-2" />
            Premium Aktif
          </Badge>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Premium Özellikler</CardTitle>
            <CardDescription>Aktif premium avantajlarınız</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg">
              <Check className="w-5 h-5 text-primary" />
              <span>Günde 300 AI mesajı</span>
            </div>
            <div className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg">
              <Check className="w-5 h-5 text-primary" />
              <span>Dosya ekleri (10MB'a kadar)</span>
            </div>
            <div className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg">
              <Check className="w-5 h-5 text-primary" />
              <span>Öncelikli destek</span>
            </div>
            <div className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg">
              <Check className="w-5 h-5 text-primary" />
              <span>Geçmiş export (JSON)</span>
            </div>
            <div className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg">
              <Check className="w-5 h-5 text-primary" />
              <span>PRO rozeti</span>
            </div>
            <div className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg">
              <Check className="w-5 h-5 text-primary" />
              <span>Yeni özelliklere erken erişim</span>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="max-w-4xl space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground mb-2">Premium'a Geçin</h1>
        <p className="text-muted-foreground">
          Daha fazla özellik ve yüksek limitler için premium olun
        </p>
      </div>

      {/* Premium key activation */}
      <Card>
        <CardHeader>
          <CardTitle>Premium Key Aktif Et</CardTitle>
          <CardDescription>
            Premium key'iniz varsa buradan aktif edebilirsiniz
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex gap-2">
              <Input
                value={premiumKey}
                onChange={(e) => setPremiumKey(e.target.value)}
                placeholder="XXXXXXXX-XXXX-XXXX-XXXX"
                disabled={loading}
              />
              <Button
                onClick={activatePremiumKey}
                disabled={loading || !premiumKey.trim()}
              >
                {loading ? 'Aktif ediliyor...' : 'Aktif Et'}
              </Button>
            </div>
            <p className="text-sm text-muted-foreground">
              Premium key almak için admin ile iletişime geçin.
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Features comparison */}
      <div className="grid md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Free</CardTitle>
            <CardDescription>Temel özellikler</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-center gap-3">
              <Check className="w-5 h-5 text-muted-foreground" />
              <span className="text-muted-foreground">Günde 25 AI mesajı</span>
            </div>
            <div className="flex items-center gap-3">
              <Check className="w-5 h-5 text-muted-foreground" />
              <span className="text-muted-foreground">Temel sohbet</span>
            </div>
            <div className="flex items-center gap-3">
              <Check className="w-5 h-5 text-muted-foreground" />
              <span className="text-muted-foreground">Arkadaş & ekip</span>
            </div>
          </CardContent>
        </Card>

        <Card className="border-primary">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Premium</CardTitle>
                <CardDescription>Tüm özellikler</CardDescription>
              </div>
              <Crown className="w-6 h-6 text-primary" />
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-center gap-3">
              <Check className="w-5 h-5 text-primary" />
              <span>Günde 300 AI mesajı</span>
            </div>
            <div className="flex items-center gap-3">
              <Check className="w-5 h-5 text-primary" />
              <span>Dosya ekleri</span>
            </div>
            <div className="flex items-center gap-3">
              <Check className="w-5 h-5 text-primary" />
              <span>Öncelikli destek</span>
            </div>
            <div className="flex items-center gap-3">
              <Check className="w-5 h-5 text-primary" />
              <span>Export & PRO rozeti</span>
            </div>
            <div className="flex items-center gap-3">
              <Check className="w-5 h-5 text-primary" />
              <span>Erken erişim</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Payment info */}
      <Card>
        <CardHeader>
          <CardTitle>Ödeme Bilgisi</CardTitle>
          <CardDescription>Türkiye için özel bilgilendirme</CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            Şu anda Stripe entegrasyonu Türkiye için aktif değildir. Premium üyeliğe geçmek için
            Premium Key sistemi kullanılmaktadır. Key almak için lütfen admin ile iletişime geçin.
          </p>
        </CardContent>
      </Card>
    </div>
  )
}
