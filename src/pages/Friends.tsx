import { useState, useEffect } from 'react'
import { useAuth } from '../contexts/AuthContext'
import { supabase } from '../lib/supabase'
import { Button } from '../components/ui/Button'
import { Input } from '../components/ui/Input'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/Card'
import { Badge } from '../components/ui/Badge'
import { UserPlus, Check, X, Users } from 'lucide-react'

interface FriendRequest {
  id: string
  from_user: string
  to_user: string
  status: string
  created_at: string
  from_profile?: { username: string; avatar_url: string | null }
}

interface Friend {
  id: string
  friend_id: string
  friend_profile?: { username: string; avatar_url: string | null; is_premium: boolean }
}

export default function Friends() {
  const { user } = useAuth()
  const [friends, setFriends] = useState<Friend[]>([])
  const [requests, setRequests] = useState<FriendRequest[]>([])
  const [username, setUsername] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    loadFriends()
    loadRequests()
  }, [])

  const loadFriends = async () => {
    try {
      const { data, error } = await supabase
        .from('friends')
        .select(`
          id,
          friend_id,
          friend_profile:profiles!friends_friend_id_fkey(
            username,
            avatar_url,
            is_premium
          )
        `)

      if (!error && data) {
        setFriends(data as any)
      }
    } catch (err) {
      console.error('Error loading friends:', err)
    }
  }

  const loadRequests = async () => {
    try {
      const { data, error } = await supabase
        .from('friend_requests')
        .select(`
          id,
          from_user,
          to_user,
          status,
          created_at,
          from_profile:profiles!friend_requests_from_user_fkey(
            username,
            avatar_url
          )
        `)
        .eq('to_user', user?.id)
        .eq('status', 'pending')

      if (!error && data) {
        setRequests(data as any)
      }
    } catch (err) {
      console.error('Error loading requests:', err)
    }
  }

  const sendFriendRequest = async () => {
    if (!username.trim()) return

    try {
      setLoading(true)

      // Find user by username
      const { data: targetUser, error: userError } = await supabase
        .from('profiles')
        .select('id')
        .eq('username', username.trim())
        .single()

      if (userError || !targetUser) {
        alert('Kullanıcı bulunamadı')
        return
      }

      if (targetUser.id === user?.id) {
        alert('Kendinizi ekleyemezsiniz')
        return
      }

      // Send request
      const { error } = await supabase.from('friend_requests').insert({
        from_user: user!.id,
        to_user: targetUser.id,
      })

      if (error) {
        if (error.code === '23505') {
          alert('Bu kullanıcıya zaten istek gönderilmiş')
        } else {
          throw error
        }
      } else {
        alert('Arkadaşlık isteği gönderildi!')
        setUsername('')
      }
    } catch (err: any) {
      alert(err.message || 'Hata oluştu')
    } finally {
      setLoading(false)
    }
  }

  const acceptRequest = async (requestId: string, fromUserId: string) => {
    try {
      // Update request status
      await supabase
        .from('friend_requests')
        .update({ status: 'accepted' })
        .eq('id', requestId)

      // Create friendship (both ways)
      await supabase.from('friends').insert([
        { user_id: user!.id, friend_id: fromUserId },
        { user_id: fromUserId, friend_id: user!.id },
      ])

      loadFriends()
      loadRequests()
    } catch (err: any) {
      alert(err.message || 'Hata oluştu')
    }
  }

  const rejectRequest = async (requestId: string) => {
    try {
      await supabase
        .from('friend_requests')
        .update({ status: 'rejected' })
        .eq('id', requestId)

      loadRequests()
    } catch (err: any) {
      alert(err.message || 'Hata oluştu')
    }
  }

  const removeFriend = async (friendshipId: string) => {
    if (!confirm('Bu arkadaşlığı kaldırmak istediğinizden emin misiniz?')) return

    try {
      await supabase.from('friends').delete().eq('id', friendshipId)
      loadFriends()
    } catch (err: any) {
      alert(err.message || 'Hata oluştu')
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground mb-2">Arkadaşlar</h1>
        <p className="text-muted-foreground">{friends.length} arkadaş</p>
      </div>

      {/* Add friend */}
      <Card>
        <CardHeader>
          <CardTitle>Arkadaş Ekle</CardTitle>
          <CardDescription>Kullanıcı adıyla arkadaş ekleyin</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex gap-2">
            <Input
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="@kullaniciadi"
              disabled={loading}
            />
            <Button onClick={sendFriendRequest} disabled={loading || !username.trim()}>
              <UserPlus className="w-4 h-4 mr-2" />
              {loading ? 'Gönderiliyor...' : 'Gönder'}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Friend requests */}
      {requests.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Arkadaşlık İstekleri</CardTitle>
            <CardDescription>{requests.length} bekleyen istek</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {requests.map((request) => (
              <div
                key={request.id}
                className="flex items-center justify-between p-3 bg-muted/50 rounded-lg"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                    {request.from_profile?.avatar_url ? (
                      <img
                        src={request.from_profile.avatar_url}
                        alt="Avatar"
                        className="w-full h-full rounded-full object-cover"
                      />
                    ) : (
                      <Users className="w-5 h-5 text-primary" />
                    )}
                  </div>
                  <span className="font-medium">{request.from_profile?.username}</span>
                </div>
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    onClick={() => acceptRequest(request.id, request.from_user)}
                  >
                    <Check className="w-4 h-4" />
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => rejectRequest(request.id)}
                  >
                    <X className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* Friends list */}
      <Card>
        <CardHeader>
          <CardTitle>Arkadaşlarınız</CardTitle>
          <CardDescription>{friends.length} arkadaş</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {friends.length === 0 ? (
            <div className="text-center py-8">
              <Users className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
              <p className="text-muted-foreground">Henüz arkadaşınız yok</p>
            </div>
          ) : (
            friends.map((friend) => (
              <div
                key={friend.id}
                className="flex items-center justify-between p-3 bg-muted/50 rounded-lg"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                    {friend.friend_profile?.avatar_url ? (
                      <img
                        src={friend.friend_profile.avatar_url}
                        alt="Avatar"
                        className="w-full h-full rounded-full object-cover"
                      />
                    ) : (
                      <Users className="w-5 h-5 text-primary" />
                    )}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-medium">{friend.friend_profile?.username}</span>
                      {friend.friend_profile?.is_premium && (
                        <Badge variant="success" className="text-xs">PRO</Badge>
                      )}
                    </div>
                  </div>
                </div>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => removeFriend(friend.id)}
                >
                  <X className="w-4 h-4" />
                </Button>
              </div>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  )
}
