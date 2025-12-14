import { Link } from 'react-router-dom'
import { Button } from '../components/ui/Button'
import { MessageSquare, Zap, Shield, History, Crown, Users } from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'

export default function Landing() {
  const { user } = useAuth()

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card/50 backdrop-blur">
        <div className="container mx-auto px-6 py-4 flex items-center justify-between">
          <h1 className="text-2xl font-bold text-primary">Lera</h1>
          <div className="flex items-center gap-4">
            {user ? (
              <Link to="/app">
                <Button>Dashboard'a Git</Button>
              </Link>
            ) : (
              <>
                <Link to="/login">
                  <Button variant="ghost">Giriş Yap</Button>
                </Link>
                <Link to="/register">
                  <Button>Başla</Button>
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="container mx-auto px-6 py-20 lg:py-32">
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="text-5xl lg:text-6xl font-bold text-foreground mb-6 leading-tight">
            Lera — Intelligent Workspace
          </h2>
          <p className="text-xl text-muted-foreground mb-8 leading-relaxed">
            Yapay zeka destekli profesyonel çalışma alanınız. Güçlü sohbet, ekip işbirliği ve premium özelliklerle üretkenliğinizi artırın.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/register">
              <Button size="lg" className="w-full sm:w-auto">Hemen Başla</Button>
            </Link>
            <Link to="/pricing">
              <Button size="lg" variant="outline" className="w-full sm:w-auto">Fiyatlandırma</Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="container mx-auto px-6 py-20 border-t border-border">
        <div className="max-w-5xl mx-auto">
          <h3 className="text-3xl font-bold text-center text-foreground mb-12">Özellikler</h3>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            <div className="bg-card border border-border rounded-lg p-6">
              <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                <MessageSquare className="w-6 h-6 text-primary" />
              </div>
              <h4 className="text-lg font-semibold text-foreground mb-2">AI Chat</h4>
              <p className="text-muted-foreground">
                Güçlü Gemini modeliyle akıcı sohbet. Dosya eki, streaming yanıtlar.
              </p>
            </div>

            <div className="bg-card border border-border rounded-lg p-6">
              <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                <History className="w-6 h-6 text-primary" />
              </div>
              <h4 className="text-lg font-semibold text-foreground mb-2">Geçmiş Yönetimi</h4>
              <p className="text-muted-foreground">
                Tüm sohbetlerinizi kayıt altında tutun. JSON export, arama, toplu silme.
              </p>
            </div>

            <div className="bg-card border border-border rounded-lg p-6">
              <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                <Users className="w-6 h-6 text-primary" />
              </div>
              <h4 className="text-lg font-semibold text-foreground mb-2">Arkadaşlar & Ekipler</h4>
              <p className="text-muted-foreground">
                Arkadaş ekleyin, ekip oluşturun, davet kodlarıyla büyüyün.
              </p>
            </div>

            <div className="bg-card border border-border rounded-lg p-6">
              <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                <Shield className="w-6 h-6 text-primary" />
              </div>
              <h4 className="text-lg font-semibold text-foreground mb-2">Güvenlik & Gizlilik</h4>
              <p className="text-muted-foreground">
                Supabase RLS ile veri güvenliği. Sadece sizin verilerinize erişim.
              </p>
            </div>

            <div className="bg-card border border-border rounded-lg p-6">
              <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                <Zap className="w-6 h-6 text-primary" />
              </div>
              <h4 className="text-lg font-semibold text-foreground mb-2">Hızlı & Yanıt Verici</h4>
              <p className="text-muted-foreground">
                Modern teknoloji yığınıyla optimize edilmiş performans.
              </p>
            </div>

            <div className="bg-card border border-border rounded-lg p-6">
              <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                <Crown className="w-6 h-6 text-primary" />
              </div>
              <h4 className="text-lg font-semibold text-foreground mb-2">Premium Özellikler</h4>
              <p className="text-muted-foreground">
                Yüksek kullanım limitleri, öncelikli destek, gelişmiş araçlar.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="container mx-auto px-6 py-20 border-t border-border">
        <div className="max-w-3xl mx-auto text-center">
          <h3 className="text-3xl font-bold text-foreground mb-4">Hazır mısınız?</h3>
          <p className="text-lg text-muted-foreground mb-8">
            Dakikalar içinde başlayın. Kredi kartı gerektirmez.
          </p>
          <Link to="/register">
            <Button size="lg">Hemen Başla</Button>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border bg-card/50">
        <div className="container mx-auto px-6 py-8">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <p className="text-sm text-muted-foreground">
              © 2025 Lera. Tüm hakları saklıdır.
            </p>
            <div className="flex gap-6">
              <Link to="/pricing" className="text-sm text-muted-foreground hover:text-foreground">
                Fiyatlandırma
              </Link>
              <a href="#" className="text-sm text-muted-foreground hover:text-foreground">
                Destek
              </a>
              <a href="#" className="text-sm text-muted-foreground hover:text-foreground">
                Gizlilik
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}
