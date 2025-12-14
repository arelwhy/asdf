// Supabase Edge Function for Gemini Chat Streaming
// Deploy: supabase functions deploy chat_stream
// Set secret: supabase secrets set GEMINI_API_KEY=your_emergent_llm_key

import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const GEMINI_API_KEY = Deno.env.get('GEMINI_API_KEY') || 'sk-emergent-773E84549CeD9F1Ed5'
const GEMINI_API_URL = 'https://api.emergentmethods.ai/v1/chat/completions'

// Daily usage limits
const FREE_DAILY_LIMIT = 25
const PREMIUM_DAILY_LIMIT = 300

interface ChatRequest {
  chatId?: string
  message: string
  attachments?: any[]
}

serve(async (req) => {
  // CORS headers
  if (req.method === 'OPTIONS') {
    return new Response(null, {
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'POST, OPTIONS',
        'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
      },
    })
  }

  try {
    // Get auth token
    const authHeader = req.headers.get('Authorization')
    if (!authHeader) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401 })
    }

    // Create Supabase client
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    const supabase = createClient(supabaseUrl, supabaseServiceKey)

    // Get user from token
    const token = authHeader.replace('Bearer ', '')
    const { data: { user }, error: userError } = await supabase.auth.getUser(token)

    if (userError || !user) {
      return new Response(JSON.stringify({ error: 'Invalid token' }), { status: 401 })
    }

    // Parse request
    const body: ChatRequest = await req.json()
    const { chatId, message, attachments = [] } = body

    if (!message) {
      return new Response(JSON.stringify({ error: 'Message is required' }), { status: 400 })
    }

    // Get user profile
    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .single()

    if (profileError || !profile) {
      return new Response(JSON.stringify({ error: 'Profile not found' }), { status: 404 })
    }

    // Check daily usage limits
    const today = new Date().toISOString().split('T')[0]
    const limit = profile.is_premium ? PREMIUM_DAILY_LIMIT : FREE_DAILY_LIMIT

    if (profile.daily_usage_date !== today) {
      // Reset daily usage
      await supabase
        .from('profiles')
        .update({ daily_usage: 0, daily_usage_date: today })
        .eq('id', user.id)
      profile.daily_usage = 0
    }

    if (profile.daily_usage >= limit) {
      return new Response(
        JSON.stringify({ 
          error: profile.is_premium 
            ? 'Günlük premium limitinize ulaştınız' 
            : 'Günlük limitinize ulaştınız. Premium\'a geçin!' 
        }), 
        { status: 429 }
      )
    }

    // Get or create chat
    let currentChatId = chatId
    if (!currentChatId) {
      const { data: newChat, error: chatError } = await supabase
        .from('chats')
        .insert({
          user_id: user.id,
          title: message.slice(0, 50) + (message.length > 50 ? '...' : ''),
        })
        .select()
        .single()

      if (chatError || !newChat) {
        return new Response(JSON.stringify({ error: 'Failed to create chat' }), { status: 500 })
      }
      currentChatId = newChat.id
    }

    // Save user message
    await supabase.from('messages').insert({
      chat_id: currentChatId,
      user_id: user.id,
      role: 'user',
      content: message,
      attachments: attachments,
    })

    // Get chat history for context
    const { data: messages } = await supabase
      .from('messages')
      .select('role, content')
      .eq('chat_id', currentChatId)
      .order('created_at', { ascending: true })
      .limit(10)

    // Prepare messages for Gemini
    const geminiMessages = messages?.map(m => ({
      role: m.role === 'assistant' ? 'assistant' : 'user',
      content: m.content,
    })) || []

    // Call Gemini API
    const geminiResponse = await fetch(GEMINI_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${GEMINI_API_KEY}`,
      },
      body: JSON.stringify({
        model: 'gemini-2.0-flash-exp',
        messages: geminiMessages,
        stream: false, // For simplicity, not streaming
        max_tokens: 2000,
      }),
    })

    if (!geminiResponse.ok) {
      const errorText = await geminiResponse.text()
      console.error('Gemini API error:', errorText)
      return new Response(
        JSON.stringify({ error: 'AI service error', details: errorText }), 
        { status: 500 }
      )
    }

    const geminiData = await geminiResponse.json()
    const assistantMessage = geminiData.choices?.[0]?.message?.content || 'Üzgünüm, yanıt oluşturamadım.'

    // Save assistant message
    await supabase.from('messages').insert({
      chat_id: currentChatId,
      user_id: user.id,
      role: 'assistant',
      content: assistantMessage,
    })

    // Increment daily usage
    await supabase
      .from('profiles')
      .update({ daily_usage: profile.daily_usage + 1 })
      .eq('id', user.id)

    // Return response
    return new Response(
      JSON.stringify({
        chatId: currentChatId,
        message: assistantMessage,
        usage: profile.daily_usage + 1,
        limit: limit,
      }),
      {
        headers: {
          'Content-Type': 'application/json',
          'Access-Control-Allow-Origin': '*',
        },
      }
    )

  } catch (error) {
    console.error('Edge function error:', error)
    return new Response(
      JSON.stringify({ error: 'Internal server error', details: error.message }),
      { status: 500 }
    )
  }
})
