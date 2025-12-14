export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string
          email: string
          username: string | null
          avatar_url: string | null
          is_premium: boolean
          daily_usage: number
          daily_usage_date: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          email: string
          username?: string | null
          avatar_url?: string | null
          is_premium?: boolean
          daily_usage?: number
          daily_usage_date?: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          email?: string
          username?: string | null
          avatar_url?: string | null
          is_premium?: boolean
          daily_usage?: number
          daily_usage_date?: string
          updated_at?: string
        }
      }
      admins: {
        Row: {
          email: string
          created_at: string
        }
        Insert: {
          email: string
          created_at?: string
        }
        Update: {
          email?: string
        }
      }
      chats: {
        Row: {
          id: string
          user_id: string
          server_id: string | null
          title: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          server_id?: string | null
          title: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          title?: string
          updated_at?: string
        }
      }
      messages: {
        Row: {
          id: string
          chat_id: string
          user_id: string
          role: 'user' | 'assistant' | 'system'
          content: string
          attachments: Json
          created_at: string
        }
        Insert: {
          id?: string
          chat_id: string
          user_id: string
          role: 'user' | 'assistant' | 'system'
          content: string
          attachments?: Json
          created_at?: string
        }
        Update: {
          content?: string
          attachments?: Json
        }
      }
      friend_requests: {
        Row: {
          id: string
          from_user: string
          to_user: string
          status: 'pending' | 'accepted' | 'rejected'
          created_at: string
        }
        Insert: {
          id?: string
          from_user: string
          to_user: string
          status?: 'pending' | 'accepted' | 'rejected'
          created_at?: string
        }
        Update: {
          status?: 'pending' | 'accepted' | 'rejected'
        }
      }
      friends: {
        Row: {
          id: string
          user_id: string
          friend_id: string
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          friend_id: string
          created_at?: string
        }
        Update: {}
      }
      servers: {
        Row: {
          id: string
          name: string
          owner_id: string
          invite_code: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          name: string
          owner_id: string
          invite_code: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          name?: string
          invite_code?: string
          updated_at?: string
        }
      }
      server_members: {
        Row: {
          id: string
          server_id: string
          user_id: string
          role: 'owner' | 'member'
          created_at: string
        }
        Insert: {
          id?: string
          server_id: string
          user_id: string
          role?: 'owner' | 'member'
          created_at?: string
        }
        Update: {
          role?: 'owner' | 'member'
        }
      }
      premium_keys: {
        Row: {
          id: string
          key: string
          duration_days: number
          created_by: string
          used_by: string | null
          used_at: string | null
          expires_at: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          key: string
          duration_days: number
          created_by: string
          used_by?: string | null
          used_at?: string | null
          expires_at?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          used_by?: string | null
          used_at?: string | null
          expires_at?: string | null
          updated_at?: string
        }
      }
      subscriptions: {
        Row: {
          id: string
          user_id: string
          status: 'trialing' | 'active' | 'past_due' | 'canceled' | 'expired'
          plan: 'monthly' | 'yearly' | null
          current_period_end: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          status?: 'trialing' | 'active' | 'past_due' | 'canceled' | 'expired'
          plan?: 'monthly' | 'yearly' | null
          current_period_end?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          status?: 'trialing' | 'active' | 'past_due' | 'canceled' | 'expired'
          plan?: 'monthly' | 'yearly' | null
          current_period_end?: string | null
          updated_at?: string
        }
      }
    }
    Functions: {
      is_admin: {
        Args: Record<string, never>
        Returns: boolean
      }
    }
  }
}
