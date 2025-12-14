# Lera - Complete Testing Checklist

Bu dokümanda tüm features'ların manuel test senaryoları bulunmaktadır.

## ✅ Test Ortamı Hazırlığı

- [ ] `.env` dosyası dolduruldu
- [ ] `yarn install` çalıştırıldı
- [ ] Supabase migrations çalıştırıldı
- [ ] Storage buckets oluşturuldu (avatars, attachments)
- [ ] Edge function deploy edildi
- [ ] `yarn dev` başarıyla çalışıyor
- [ ] `http://localhost:3000` erişilebilir

## 🔐 1. Authentication Tests

### 1.1 Email/Password Kayıt
- [ ] `/register` sayfasına gidin
- [ ] Username, email, password girin
- [ ] "Kayıt Ol" butonuna tıklayın
- [ ] Başarılı kayıt sonrası yönlendirme
- [ ] `profiles` tablosunda yeni kullanıcı oluştu
- [ ] `daily_usage: 0` olarak başladı

### 1.2 Email/Password Giriş
- [ ] `/login` sayfasına gidin
- [ ] Email ve password girin
- [ ] "Giriş Yap" butonuna tıklayın
- [ ] Dashboard'a yönlendirildi (`/app`)
- [ ] Session persist ediyor (sayfa yenileme sonrası giriş kalıyor)

### 1.3 Google OAuth (Opsiyonel)
- [ ] Login sayfasında "Google ile Giriş" butonu görünüyor
- [ ] Butona tıklayınca Google consent screen açılıyor
- [ ] Hesap seçimi sonrası callback'e yönlendiriliyor
- [ ] `/auth/callback` başarıyla handle ediliyor
- [ ] Dashboard'a yönlendiriliyor

### 1.4 Çıkış
- [ ] Settings'ten "Çıkış Yap" butonu çalışıyor
- [ ] Session temizleniyor
- [ ] Landing page'e yönlendiriliyor

## 👤 2. Profile Tests

### 2.1 Username Güncelleme
- [ ] `/app/profile` sayfasına gidin
- [ ] Yeni username girin
- [ ] "Kaydet" butonuna tıklayın
- [ ] Başarı mesajı göründü
- [ ] Profil güncellendi
- [ ] Navbar/header'da yeni username görünüyor

### 2.2 Avatar Upload
- [ ] Avatar kamerasına tıklayın
- [ ] Bir resim seçin (JPG/PNG, < 2MB)
- [ ] Upload başarılı
- [ ] Yeni avatar görüntüleniyor
- [ ] Supabase Storage `avatars/{user_id}/` klasöründe dosya var

### 2.3 Public Profile
- [ ] Profil linkini kopyalayın (Copy button)
- [ ] Yeni incognito/private window açın
- [ ] Kopyalanan linki açın: `/u/{username}`
- [ ] Public profil görünüyor (username, avatar)
- [ ] Sensitive bilgiler görünmüyor (email, id)
- [ ] Premium user ise PRO badge görünüyor

## 💬 3. Chat Tests

### 3.1 Yeni Chat Oluşturma
- [ ] `/app/chat` sayfasına gidin
- [ ] Bir mesaj yazın ve gönderin
- [ ] Yeni chat oluştu (ilk 50 karakter title oldu)
- [ ] Gemini'den AI yanıt geldi
- [ ] Mesajlar görüntüleniyor (user + assistant)
- [ ] `chats` ve `messages` tablolarında kayıt var

### 3.2 Chat Geçmişi ile Devam
- [ ] Geçmişten bir chat seçin
- [ ] `/app/chat/{chatId}` sayfasına yönlendirildi
- [ ] Önceki mesajlar yüklendi
- [ ] Yeni mesaj gönder
- [ ] Kontext ile AI yanıt geldi (önceki mesajları hatırlıyor)

### 3.3 Daily Usage Limiti (Free User)
- [ ] Free hesapla 25 mesaj gönderin
- [ ] 26. mesajda limit hatası alın
- [ ] "Günlük limitinize ulaştınız" mesajı göründü
- [ ] Ertesi gün limit sıfırlandı (otomatik test edilemez, manuel takip)

### 3.4 Daily Usage Limiti (Premium User)
- [ ] Premium hesapla 25+ mesaj gönderin (limit yok, 300'e kadar)
- [ ] Limit mesajı gelmedi
- [ ] 300 mesaj sonrası limit uygulandı

### 3.5 Admin Bypass Limiti
- [ ] Admin hesabıyla (`arelxde@gmail.com`) giriş yapın
- [ ] Sınırsız mesaj gönderin
- [ ] Hiç limit uygulanmadı

### 3.6 File Attachments (Free User - Paywall)
- [ ] Free hesapla chat sayfasına gidin
- [ ] Paperclip (attachment) butonuna tıklayın
- [ ] **Paywall modal açıldı**
- [ ] "Premium Özelliği" başlığı görünüyor
- [ ] "Premium'a Geç" butonu var
- [ ] "Kapat" butonu var
- [ ] "Premium'a Geç" butonuna tıklayınca `/app/premium` sayfasına yönlendiriliyor

### 3.7 File Attachments (Premium User)
- [ ] Premium hesapla chat sayfasına gidin
- [ ] Paperclip butonuna tıklayın
- [ ] Dosya seçme dialogu açıldı
- [ ] 1-5 dosya seçin (her biri < 10MB)
- [ ] Dosyalar listelendi (X butonu ile silinebilir)
- [ ] Mesaj gönder (dosyalar ile birlikte)
- [ ] Dosyalar `attachments` storage bucket'ına yüklendi
- [ ] Mesaj metadata'sında dosya bilgileri var

### 3.8 Attachment Limitleri
- [ ] 6. dosyayı eklemeye çalışın → "Maksimum 5 dosya" hatası
- [ ] 11MB dosya seçin → "Çok büyük. Maksimum 10MB" hatası

## 📚 4. History Tests

### 4.1 Chat Listesi
- [ ] `/app/history` sayfasına gidin
- [ ] Tüm chatler listelendi
- [ ] Her chat için title, tarih görünüyor
- [ ] En son güncellenen üstte

### 4.2 Arama
- [ ] Search box'a bir kelime yazın
- [ ] Sadece o kelimeyi içeren chatler filtrelendi
- [ ] Search temizlenince tüm liste geri geldi

### 4.3 Tek Chat Silme
- [ ] Bir chat'in Delete butonuna tıklayın
- [ ] Onay dialogu açıldı
- [ ] "Evet"e tıklayın
- [ ] Chat silindi
- [ ] Liste güncellendi
- [ ] `chats` ve `messages` tablosundan kayıt silindi (cascade)

### 4.4 Bulk Delete
- [ ] Birden fazla chat seçin (checkbox)
- [ ] "X Sohbeti Sil" butonu göründü
- [ ] Butona tıklayın
- [ ] Onay dialogu
- [ ] Tüm seçili chatler silindi

### 4.5 Chat Export (JSON)
- [ ] Bir chat'in Download butonuna tıklayın
- [ ] `chat-{id}.json` dosyası indirildi
- [ ] JSON içeriği: chat metadata + messages array
- [ ] `exportedAt` timestamp var

## 👥 5. Friends Tests

### 5.1 Arkadaş İsteği Gönderme
- [ ] `/app/friends` sayfasına gidin
- [ ] Bir kullanıcı adı girin (varolan)
- [ ] "Gönder" butonuna tıklayın
- [ ] "Arkadaşlık isteği gönderildi!" mesajı
- [ ] `friend_requests` tablosunda `status: pending` kaydı oluştu

### 5.2 Arkadaş İsteği Alma ve Kabul Etme
- [ ] Alıcı hesapla giriş yapın
- [ ] Friends sayfasında "Arkadaşlık İstekleri" kartı görünüyor
- [ ] Gönderici kullanıcı adı listelendi
- [ ] ✓ (Check) butonuna tıklayın
- [ ] İstek kabul edildi
- [ ] `friends` tablosuna 2 satır eklendi (her iki yönde)
- [ ] Arkadaşlar listesinde görünüyor

### 5.3 Arkadaş İsteği Reddetme
- [ ] Bir isteği X butonu ile reddedin
- [ ] `friend_requests` status: `rejected` oldu
- [ ] Liste güncellendi

### 5.4 Arkadaşları Görüntüleme
- [ ] Arkadaşlar listesi göründü
- [ ] Avatar, username, PRO badge (varsa) görünüyor

### 5.5 Arkadaş Silme
- [ ] Bir arkadaşın X butonuna tıklayın
- [ ] Onay dialogu
- [ ] Arkadaşlık silindi
- [ ] Her iki taraftan da `friends` kaydı silindi

## 🏢 6. Servers (Teams) Tests

### 6.1 Server Oluşturma
- [ ] `/app/servers` sayfasına gidin
- [ ] "Ekip Oluştur" kartında isim girin
- [ ] "Oluştur" butonuna tıklayın
- [ ] Yeni server oluştu
- [ ] Unique invite code oluşturuldu
- [ ] `servers` ve `server_members` (role: owner) kaydı eklendi

### 6.2 Invite Code Kopyalama
- [ ] Server kartında "Davet Kodu" butonuna tıklayın
- [ ] Clipboard'a kopyalandı (✓ ikonu göründü)

### 6.3 Server'a Katılma
- [ ] Farklı hesapla giriş yapın
- [ ] "Ekibe Katıl" kartına invite code girin
- [ ] "Katıl" butonuna tıklayın
- [ ] "Ekibe katıldınız!" mesajı
- [ ] Server listesinde görünüyor (role: member)

### 6.4 Server Üyelerini Görüntüleme
- [ ] Server kartında üye sayısı doğru görünüyor
- [ ] Owner için "Sahip" badge var

### 6.5 Server'dan Ayrılma
- [ ] Bir server'ın Trash butonuna tıklayın
- [ ] Onay dialogu
- [ ] Üyelikten ayrıldı
- [ ] `server_members` kaydı silindi
- [ ] Liste güncellendi

### 6.6 Owner - Member Ayrımı
- [ ] Owner hesabıyla server'ı silmeyi dene → Başarılı
- [ ] Member hesabıyla server'ı silmeyi dene → Sadece ayrılabilir (sahip silemez)

## 💎 7. Premium Tests

### 7.1 Premium Key Aktivasyonu
- [ ] Normal (free) hesapla `/app/premium` sayfasına gidin
- [ ] Premium key girin (admin'den oluşturulan)
- [ ] "Aktif Et" butonuna tıklayın
- [ ] "Premium aktif edildi!" mesajı
- [ ] `profiles.is_premium: true` oldu
- [ ] `subscriptions` kaydı oluştu (expires_at hesaplandı)
- [ ] `premium_keys.used_by` set edildi

### 7.2 Premium Badge Görünümü
- [ ] Navbar/header'da PRO badge görünüyor
- [ ] Friends listesinde premium arkadaşlarda badge görünüyor
- [ ] Public profile'da PRO badge görünüyor

### 7.3 Premium Özellikleri Aktif
- [ ] Chat'te attachment butonu aktif
- [ ] Daily limit 300'e çıktı
- [ ] History export çalışıyor (JSON)

### 7.4 Premium Page (Zaten Premium Olan)
- [ ] Premium hesapla `/app/premium` sayfasına gidin
- [ ] "Premium Üyesiniz!" mesajı görünüyor
- [ ] Aktif özelliklerin listesi gösteriliyor

### 7.5 Key Tekrar Kullanımı Engelleme
- [ ] Kullanılmış bir key'i başka hesapla aktif etmeyi deneyin
- [ ] "Geçersiz veya kullanılmış key" hatası alın

## 🛡️ 8. Admin Panel Tests

### 8.1 Admin Erişim Kontrolü
- [ ] Normal hesapla `/app/admin` sayfasına gitmeyi deneyin
- [ ] "Erişim Engellendi" mesajı göründü
- [ ] Dashboard'a yönlendirildi

### 8.2 Admin Giriş
- [ ] `arelxde@gmail.com` ile giriş yapın
- [ ] `/app/admin` sayfasına erişebildiniz
- [ ] Admin panel göründü

### 8.3 İstatistikler
- [ ] Toplam kullanıcı sayısı doğru
- [ ] Toplam key sayısı doğru
- [ ] Aktif key sayısı doğru (used_by: null)
- [ ] Kullanılan key sayısı doğru
- [ ] Premium kullanıcı sayısı doğru

### 8.4 Premium Key Oluşturma
- [ ] Süre (gün) girin (örn: 30, 90, 365)
- [ ] "Oluştur" butonuna tıklayın
- [ ] Yeni key oluştu (format: `LERA-XXXXXXXX-XXXXXXXXXX`)
- [ ] Alert ile key gösterildi
- [ ] Key listesine eklendi
- [ ] Status: "Aktif" badge

### 8.5 Key Kopyalama
- [ ] Bir key'in Copy butonuna tıklayın
- [ ] Clipboard'a kopyalandı
- [ ] ✓ ikonu göründü (2 saniye)

### 8.6 Key Listesi
- [ ] Tüm keys listelendi
- [ ] Her key için: key string, duration_days, created_at
- [ ] Kullanılmış keyler için "Kullanıldı" badge
- [ ] Aktif keyler için "Aktif" badge

## ⚙️ 9. Settings Tests

### 9.1 Kullanıcı Bilgileri
- [ ] `/app/settings` sayfasına gidin
- [ ] Email görünüyor
- [ ] User ID görünüyor
- [ ] Premium status gösteriliyor

### 9.2 Çıkış Yap
- [ ] "Çıkış Yap" butonuna tıklayın
- [ ] Session temizlendi
- [ ] Landing page'e yönlendirildi

### 9.3 Premium Sayfasına Hızlı Erişim
- [ ] Settings'te "Premium'a Yükselt" linki var
- [ ] Tıklayınca `/app/premium` sayfasına gidiyor

## 🎨 10. Theme Tests

### 10.1 Light/Dark Theme Toggle
- [ ] Header/navbar'da theme toggle butonu var
- [ ] Butona tıklayınca tema değişiyor
- [ ] Light → Dark: arka plan koyu, text açık
- [ ] Dark → Light: arka plan açık, text koyu
- [ ] Deep Emerald accent color her iki temada da korunuyor

### 10.2 Theme Persistence
- [ ] Temayı değiştirin
- [ ] Sayfayı yenileyin (refresh)
- [ ] Seçili tema korunuyor (localStorage)

### 10.3 System Preference
- [ ] İlk yüklemede sistem tercihi (light/dark) algılanıyor

## 🚦 11. Navigation & Route Guards

### 11.1 Public Routes (Giriş yapmadan erişilebilir)
- [ ] `/` - Landing page
- [ ] `/login` - Login page
- [ ] `/register` - Register page
- [ ] `/pricing` - Pricing page
- [ ] `/u/:username` - Public profile

### 11.2 Protected Routes (Auth gerekli)
- [ ] `/app` - Dashboard
- [ ] `/app/chat` - Chat
- [ ] `/app/history` - History
- [ ] `/app/profile` - Profile
- [ ] `/app/settings` - Settings
- [ ] `/app/premium` - Premium
- [ ] `/app/friends` - Friends
- [ ] `/app/servers` - Servers
- [ ] Giriş yapmadan erişmeye çalışınca `/login` yönlendirmesi

### 11.3 Admin Route
- [ ] `/app/admin` - Admin Panel
- [ ] Sadece admin email ile erişilebilir
- [ ] Normal user erişmeye çalışınca `/app` yönlendirmesi

## 📱 12. Responsive Design Tests

### 12.1 Mobile (360px - 768px)
- [ ] Landing page düzgün görünüyor
- [ ] Sidebar collapse/hamburger menu çalışıyor
- [ ] Chat mesajları düzgün wrap oluyor
- [ ] Form inputları mobile'da kullanılabilir
- [ ] Buttonlar tıklanabilir (touch friendly)

### 12.2 Tablet (768px - 1024px)
- [ ] Grid layout'lar 2 column
- [ ] Sidebar görünür
- [ ] Cards düzgün yerleşiyor

### 12.3 Desktop (1024px+)
- [ ] Full layout görünüyor
- [ ] Sidebar fixed
- [ ] 3 column grid'ler çalışıyor
- [ ] Max width container (1400px)

## 🔒 13. Security Tests

### 13.1 RLS Policies
- [ ] User A, User B'nin chat'lerini göremiyor
- [ ] User A, User B'nin profile'ını güncelleyemiyor
- [ ] User A, User B'nin arkadaşlarını göremiyor
- [ ] Public profile: sadece safe alanlar görünüyor

### 13.2 Admin Override
- [ ] Admin tüm tabloları görebiliyor (RLS bypass)
- [ ] Admin tüm chatleri silebiliyor
- [ ] Admin tüm profilleri güncelleyebiliyor

### 13.3 Storage Policies
- [ ] User A, User B'nin avatar'ını silemez
- [ ] User A, User B'nin attachments'ını göremez
- [ ] Public avatars herkes tarafından görülebilir

## 🐛 14. Error Handling Tests

### 14.1 Network Errors
- [ ] İnternet bağlantısını kapatın
- [ ] Mesaj göndermeyi deneyin → Error mesajı göründü
- [ ] Graceful handling, app çökmedi

### 14.2 Invalid Inputs
- [ ] Boş username ile kayıt → Hata mesajı
- [ ] Zayıf password → Supabase validation hatası
- [ ] Geçersiz email format → Hata mesajı
- [ ] Mevcut username ile kayıt → Unique constraint hatası

### 14.3 Missing Env Variables
- [ ] `.env` dosyasını silin
- [ ] Uygulamayı başlatın
- [ ] ConfigError sayfası göründü
- [ ] Setup talimatları linki var

## ✅ 15. Build & Production Tests

### 15.1 TypeScript Compilation
```bash
yarn build
```
- [ ] TypeScript hataları yok
- [ ] Build başarılı
- [ ] `dist/` klasörü oluştu

### 15.2 Linting
```bash
yarn lint
```
- [ ] ESLint hataları yok veya minor warnings

### 15.3 Preview Build
```bash
yarn preview
```
- [ ] Production build çalışıyor
- [ ] Tüm routes erişilebilir
- [ ] Assets yükleniyor

---

## 📊 Test Özeti

| Kategori | Test Sayısı | Tamamlandı |
|----------|-------------|------------|
| Authentication | 8 | ☐ |
| Profile | 10 | ☐ |
| Chat | 24 | ☐ |
| History | 12 | ☐ |
| Friends | 12 | ☐ |
| Servers | 15 | ☐ |
| Premium | 12 | ☐ |
| Admin | 12 | ☐ |
| Settings | 6 | ☐ |
| Theme | 6 | ☐ |
| Navigation | 8 | ☐ |
| Responsive | 10 | ☐ |
| Security | 8 | ☐ |
| Error Handling | 6 | ☐ |
| Build | 6 | ☐ |
| **TOPLAM** | **155** | ☐ |

---

**Test Notları:**
- [ ] Tüm critical path testler başarılı
- [ ] Edge case'ler test edildi
- [ ] Error handling doğrulandı
- [ ] RLS policies çalışıyor
- [ ] Production build çalışıyor

**Test Tarihi:** _____________

**Tester:** _____________

**Bulgular/Notlar:**
_____________________________________________
_____________________________________________
_____________________________________________
