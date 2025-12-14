import { AlertCircle } from 'lucide-react'

export default function ConfigError() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-4">
      <div className="max-w-md w-full text-center">
        <div className="flex justify-center mb-6">
          <div className="w-16 h-16 rounded-full bg-destructive/10 flex items-center justify-center">
            <AlertCircle className="w-8 h-8 text-destructive" />
          </div>
        </div>
        <h1 className="text-3xl font-bold text-foreground mb-4">Yapılandırma Gerekli</h1>
        <p className="text-muted-foreground mb-6">
          Lera'yı kullanmak için Supabase yapılandırması gereklidir.
        </p>
        <div className="bg-card border border-border rounded-lg p-6 text-left space-y-4">
          <div>
            <h3 className="font-semibold text-foreground mb-2">Gerekli Ortam Değişkenleri:</h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li className="font-mono bg-muted px-2 py-1 rounded">VITE_SUPABASE_URL</li>
              <li className="font-mono bg-muted px-2 py-1 rounded">VITE_SUPABASE_ANON_KEY</li>
            </ul>
          </div>
          <div className="pt-4 border-t border-border">
            <p className="text-sm text-muted-foreground">
              Lütfen <code className="bg-muted px-1 rounded">.env.example</code> dosyasını <code className="bg-muted px-1 rounded">.env</code> olarak kopyalayın ve değerleri doldurun.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
