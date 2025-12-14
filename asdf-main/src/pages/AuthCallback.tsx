import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'

export default function AuthCallback() {
  const navigate = useNavigate()
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const handleCallback = async () => {
      try {
        // Get the auth code from the URL
        const { data, error } = await supabase.auth.getSession()
        
        if (error) throw error

        if (data.session) {
          // Check if profile exists, create if not
          const { data: profile, error: profileError } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', data.session.user.id)
            .single()

          if (profileError && profileError.code === 'PGRST116') {
            // Profile doesn't exist, create it
            const username = data.session.user.user_metadata.full_name?.toLowerCase().replace(/\s+/g, '') || 
                           data.session.user.email?.split('@')[0] || 
                           'user'
            
            await supabase.from('profiles').insert({
              id: data.session.user.id,
              email: data.session.user.email!,
              username,
              avatar_url: data.session.user.user_metadata.avatar_url,
            })
          }

          // Redirect to app
          navigate('/app', { replace: true })
        } else {
          navigate('/login', { replace: true })
        }
      } catch (err: any) {
        console.error('Auth callback error:', err)
        setError(err.message)
        setTimeout(() => navigate('/login', { replace: true }), 3000)
      }
    }

    handleCallback()
  }, [navigate])

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <p className="text-destructive mb-4">{error}</p>
          <p className="text-muted-foreground">Giriş sayfasına yönlendiriliyorsunuz...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <div className="text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
        <p className="text-muted-foreground">Giriş yapılıyor...</p>
      </div>
    </div>
  )
}
