import { Link } from 'react-router-dom'
import { Button } from '../components/ui/Button'
import { Check } from 'lucide-react'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '../components/ui/Card'

export default function Pricing() {
  const plans = [
    {
      name: 'Free',
      price: '₺0',
      period: '/ay',
      description: 'Başlangıç için ideal',
      features: [
        'Günde 10 AI mesajı',
        'Temel sohbet özellikleri',
        'Arkadaş ekleme',
        'Ekip oluşturma',
        'Geçmiş görüntüleme',
      ],
      cta: 'Hemen Başla',
      href: '/register',
      popular: false,
    },
    {
      name: 'Premium',
      price: '₺49',
      period: '/ay',
      description: 'Profesyoneller için',
      features: [
        'Günde 100 AI mesajı',
        'Gelişmiş sohbet özellikleri',
        'Dosya ekleri (10MB)',
        'Öncelikli destek',
        'Geçmiş export (JSON)',
        'PRO rozeti',
        'Erken erişim',
      ],
      cta: 'Premium\'a Geç',
      href: '/app/premium',
      popular: true,
    },
    {
      name: 'Yıllık',
      price: '₺490',
      period: '/yıl',
      description: '2 ay ücretsiz',
      features: [
        'Premium\'un tüm özellikleri',
        '%17 indirim',
        'Yıllık faturalandırma',
        'Esneklik',
        'Öncelikli destek',
      ],
      cta: 'Yıllık\'a Geç',
      href: '/app/premium',
      popular: false,
    },
  ]

  return (
    <div className=\"min-h-screen bg-background\">
      {/* Header */}
      <header className=\"border-b border-border bg-card/50 backdrop-blur\">
        <div className=\"container mx-auto px-6 py-4 flex items-center justify-between\">
          <Link to=\"/\">
            <h1 className=\"text-2xl font-bold text-primary\">Lera</h1>
          </Link>
          <div className=\"flex items-center gap-4\">
            <Link to=\"/login\">
              <Button variant=\"ghost\">Giriş Yap</Button>
            </Link>
            <Link to=\"/register\">
              <Button>Başla</Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Pricing section */}
      <section className=\"container mx-auto px-6 py-20\">
        <div className=\"max-w-5xl mx-auto\">
          <div className=\"text-center mb-16\">
            <h2 className=\"text-4xl font-bold text-foreground mb-4\">
              Size Uygun Planı Seçin
            </h2>
            <p className=\"text-lg text-muted-foreground\">
              İhtiyaçlarınıza göre ölçeklendirilebilir fiyatlandırma
            </p>
          </div>

          <div className=\"grid md:grid-cols-3 gap-8\">
            {plans.map((plan) => (
              <Card 
                key={plan.name}
                className={plan.popular ? 'border-primary shadow-lg relative' : ''}
              >
                {plan.popular && (
                  <div className=\"absolute -top-4 left-1/2 transform -translate-x-1/2\">
                    <span className=\"bg-primary text-primary-foreground text-xs font-semibold px-3 py-1 rounded-full\">
                      En Popüler
                    </span>
                  </div>
                )}
                <CardHeader>
                  <CardTitle>{plan.name}</CardTitle>
                  <CardDescription>{plan.description}</CardDescription>
                  <div className=\"mt-4\">
                    <span className=\"text-4xl font-bold text-foreground\">{plan.price}</span>
                    <span className=\"text-muted-foreground\">{plan.period}</span>
                  </div>
                </CardHeader>
                <CardContent>
                  <ul className=\"space-y-3\">
                    {plan.features.map((feature, i) => (
                      <li key={i} className=\"flex items-start gap-3\">
                        <Check className=\"w-5 h-5 text-primary flex-shrink-0 mt-0.5\" />
                        <span className=\"text-sm text-muted-foreground\">{feature}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
                <CardFooter>
                  <Link to={plan.href} className=\"w-full\">
                    <Button 
                      className=\"w-full\"
                      variant={plan.popular ? 'default' : 'outline'}
                    >
                      {plan.cta}
                    </Button>
                  </Link>
                </CardFooter>
              </Card>
            ))}
          </div>

          {/* Turkey payment note */}
          <div className=\"mt-12 p-6 bg-card border border-border rounded-lg\">
            <h3 className=\"text-lg font-semibold text-foreground mb-2\">Ödeme Bilgisi</h3>
            <p className=\"text-sm text-muted-foreground\">
              Türkiye için özel ödeme entegrasyonu yakında eklenecektir. 
              Şu anda Premium Key sistemiyle premium özelliklere erişebilirsiniz.
            </p>
          </div>
        </div>
      </section>
    </div>
  )
}
