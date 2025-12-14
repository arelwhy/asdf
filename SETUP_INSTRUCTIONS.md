# Lera - Complete Setup Instructions

Bu dokümanda Lera projesinin sıfırdan kurulumu ve yapılandırılması adım adım anlatılmaktadır.

## 📋 Gereksinimler

- Node.js 18+ ve Yarn
- Supabase hesabı (https://supabase.com)
- (Opsiyonel) Google OAuth credentials

## 🚀 Adım 1: Environment Variables Kurulumu

### 1.1 .env Dosyası Oluştur

```bash
cp .env.example .env
```

### 1.2 .env Dosyasını Doldur

`.env` dosyasını açın ve aşağıdaki değerleri doldurun:

```env
# Application
VITE_APP_NAME=Lera

# Supabase Configuration (ZORUNLU)
VITE_SUPABASE_URL=your_supabase_project_url_here
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key_here

# Google OAuth (OPSİYONEL)
VITE_GOOGLE_CLIENT_ID=your_google_oauth_client_id_here
```

**Nerede Bulunur:**
- Supabase Dashboard → Settings → API
- Project URL: `VITE_SUPABASE_URL`
- anon/public key: `VITE_SUPABASE_ANON_KEY`

## 🗄️ Adım 2: Supabase Database Kurulumu

### 2.1 SQL Migration'ı Çalıştır

Supabase Dashboard'a gidin:
1. SQL Editor'ü açın
2. `supabase/migrations/001_initial_schema.sql` dosyasının içeriğini kopyalayın
3. SQL Editor'e yapıştırın ve "Run" düğmesine basın

Bu işlem şunları oluşturur:
- ✅ Tüm tablolar (profiles, chats, messages, friends, servers, premium_keys, subscriptions, admins)
- ✅ Row Level Security (RLS) policies
- ✅ Admin function `is_admin()`
- ✅ Indexes
- ✅ Admin email seed (arelxde@gmail.com)

### 2.2 Migration Başarısını Kontrol Et

SQL Editor'de şunu çalıştırın:

```sql
SELECT table_name FROM information_schema.tables 
WHERE table_schema = 'public' 
ORDER BY table_name;
```

Şu tabloları görmelisiniz:
- admins
- chats
- friend_requests
- friends
- messages
- premium_keys
- profiles
- server_members
- servers
- subscriptions

## 🪣 Adım 3: Supabase Storage Kurulumu

### 3.1 Avatars Bucket Oluştur

1. Supabase Dashboard → Storage
2. "New bucket" düğmesine tıklayın
3. Ayarlar:
   - **Bucket name:** `avatars`
   - **Public bucket:** ✅ YES
   - **File size limit:** 2MB
   - **Allowed MIME types:** `image/*`

### 3.2 Avatars Bucket Policies

Storage → avatars bucket → Policies bölümüne gidin ve şu policy'leri oluşturun:

**Policy 1: Users can upload own avatar**
```sql
(bucket_id = 'avatars'::text) AND 
((auth.uid())::text = (storage.foldername(name))[1])
```
- Operations: INSERT

**Policy 2: Users can update own avatar**
```sql
(bucket_id = 'avatars'::text) AND 
((auth.uid())::text = (storage.foldername(name))[1])
```
- Operations: UPDATE

**Policy 3: Users can delete own avatar**
```sql
(bucket_id = 'avatars'::text) AND 
((auth.uid())::text = (storage.foldername(name))[1])
```
- Operations: DELETE

**Policy 4: Anyone can view avatars**
```sql
bucket_id = 'avatars'::text
```
- Operations: SELECT

### 3.3 Attachments Bucket Oluştur

1. Storage → "New bucket"
2. Ayarlar:
   - **Bucket name:** `attachments`
   - **Public bucket:** ❌ NO (signed URLs kullanılacak)
   - **File size limit:** 10MB
   - **Allowed MIME types:** `*/*` (tüm dosya tipleri)

### 3.4 Attachments Bucket Policies

**Policy 1: Users can upload own attachments**
```sql
(bucket_id = 'attachments'::text) AND 
((auth.uid())::text = (storage.foldername(name))[1])
```
- Operations: INSERT

**Policy 2: Users can view own attachments**
```sql
(bucket_id = 'attachments'::text) AND 
((auth.uid())::text = (storage.foldername(name))[1])
```
- Operations: SELECT

**Policy 3: Users can delete own attachments**
```sql
(bucket_id = 'attachments'::text) AND 
((auth.uid())::text = (storage.foldername(name))[1])
```
- Operations: DELETE

## ⚡ Adım 4: Supabase Edge Function Deployment

### 4.1 Supabase CLI Kurulumu

```bash
npm install -g supabase
```

### 4.2 Supabase'e Login

```bash
supabase login
```

### 4.3 Projeyi Bağla

```bash
supabase link --project-ref your_project_ref
```

**Project Ref Nerede:** 
- Supabase Dashboard → Settings → General → Reference ID

### 4.4 Gemini API Key Secret'ı Ayarla

Edge function, Emergent LLM Key kullanır. Bu key'i Supabase secret olarak ayarlayın:

```bash
supabase secrets set GEMINI_API_KEY=sk-emergent-773E84549CeD9F1Ed5
```

**Kendi key'iniz varsa:**
```bash
supabase secrets set GEMINI_API_KEY=your_actual_gemini_or_emergent_key
```

### 4.5 Edge Function'ı Deploy Et

```bash
cd supabase/functions
supabase functions deploy chat_stream
```

### 4.6 Deploy Başarısını Kontrol Et

```bash
supabase functions list
```

`chat_stream` function'ını görmelisiniz.

**Test için:**
```bash
curl -i --location --request POST \
  'https://your-project.supabase.co/functions/v1/chat_stream' \
  --header 'Authorization: Bearer YOUR_ANON_KEY' \
  --header 'Content-Type: application/json' \
  --data '{"message":"Merhaba"}'
```

## 🔐 Adım 5: Google OAuth Kurulumu (Opsiyonel)

### 5.1 Google Cloud Console

1. https://console.cloud.google.com adresine gidin
2. Yeni proje oluşturun veya mevcut projeyi seçin
3. "APIs & Services" → "Credentials"
4. "Create Credentials" → "OAuth 2.0 Client ID"
5. Application type: "Web application"
6. Authorized redirect URIs ekleyin:
   ```
   http://localhost:3000/auth/callback
   https://your-domain.com/auth/callback
   ```

### 5.2 Client ID'yi Kopyala

- Client ID'yi kopyalayın ve `.env` dosyasına ekleyin:
```env
VITE_GOOGLE_CLIENT_ID=your_google_client_id_here
```

### 5.3 Supabase'de Google Provider'ı Aktif Et

1. Supabase Dashboard → Authentication → Providers
2. Google'ı aktif edin
3. Google Client ID ve Client Secret'ı girin
4. Redirect URL'i kontrol edin

## 📦 Adım 6: Dependencies Kurulumu ve Build

### 6.1 Dependencies'i Yükle

```bash
yarn install
```

### 6.2 Development Server'ı Başlat

```bash
yarn dev
```

Uygulama şurada çalışacak: `http://localhost:3000`

### 6.3 Production Build Test

```bash
yarn build
```

Build başarılı olursa `dist/` klasörü oluşacak.

## ✅ Adım 7: İlk Test

### 7.1 Kayıt Ol

1. `http://localhost:3000` adresine gidin
2. "Register" sayfasına gidin
3. Email/password ile kayıt olun
4. Profil otomatik oluşturulacak

### 7.2 Admin Hesabı Test

1. `arelxde@gmail.com` email'i ile kayıt olun (veya giriş yapın)
2. Admin panel'e erişiminiz olmalı: `/app/admin`
3. Premium key oluşturabilmelisiniz

### 7.3 Chat Test

1. `/app/chat` sayfasına gidin
2. Bir mesaj gönderin
3. AI yanıt almalısınız
4. Daily usage counter artmalı

### 7.4 Premium Test

1. Admin hesabıyla 30 günlük premium key oluşturun
2. Normal hesapla giriş yapın
3. `/app/premium` sayfasından key'i aktif edin
4. Premium badge ve artan limitler görünmeli
5. Chat'te dosya ekleme düğmesi aktif olmalı

## 🔍 Troubleshooting

### Problem: "Missing Supabase environment variables"

**Çözüm:** `.env` dosyasının varlığını kontrol edin. `VITE_SUPABASE_URL` ve `VITE_SUPABASE_ANON_KEY` değerlerinin dolu olduğundan emin olun.

### Problem: "Google OAuth not configured"

**Çözüm:** Bu opsiyoneldir. Google OAuth kullanmak istemiyorsanız, sadece email/password auth kullanın. Kullanmak istiyorsanız `VITE_GOOGLE_CLIENT_ID` ekleyin.

### Problem: Edge Function 401 Unauthorized

**Çözüm:** 
1. Token'ın doğru gönderildiğinden emin olun
2. Supabase'de authentication'ın aktif olduğunu kontrol edin
3. Edge function loglarını kontrol edin: `supabase functions logs chat_stream`

### Problem: RLS policy errors

**Çözüm:**
1. Migration'ın tamamen çalıştığını kontrol edin
2. `is_admin()` function'ının oluştuğunu kontrol edin:
   ```sql
   SELECT routine_name FROM information_schema.routines 
   WHERE routine_schema = 'public' AND routine_name = 'is_admin';
   ```

### Problem: Storage upload fails

**Çözüm:**
1. Bucket'ların oluşturulduğunu kontrol edin
2. Storage policies'in doğru olduğunu kontrol edin
3. Dosya boyutunun limitleri aşmadığından emin olun (avatars: 2MB, attachments: 10MB)

## 📊 Sistem Limitleri

| Özellik | Free | Premium | Admin |
|---------|------|---------|-------|
| Günlük Mesaj | 25 | 300 | ∞ (sınırsız) |
| Dosya Ekleme | ❌ | ✅ (5 file, 10MB) | ✅ |
| Chat Export | ❌ | ✅ JSON | ✅ |
| PRO Badge | ❌ | ✅ | ✅ |
| Admin Panel | ❌ | ❌ | ✅ |

## 🎯 Sonraki Adımlar

1. ✅ Tüm features'ı manuel test edin
2. ✅ Production environment variables'ları ayarlayın
3. ✅ Custom domain ayarlayın (Vercel/Netlify)
4. ✅ Monitoring ve analytics ekleyin
5. ✅ Email verification (Supabase Auth)

## 📞 Destek

Admin: arelxde@gmail.com

---

**Başarıyla kurulum tamamlandı! 🎉**
