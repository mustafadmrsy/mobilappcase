# AI Günlük Asistanım (3 Günlük Mini Proje)

Bu repo, React Native ile geliştirdiğim basit bir “AI günlük asistanı” uygulamasını içerir. Kullanıcı her gün bir cümle/duygu girer; ben de metni ücretsiz Hugging Face endpoint’leriyle analiz edip duygu (pozitif/nötr/negatif), kısa özet ve bağlamsal öneri döndürüyorum. Tüm geçmiş girdiler cihazda (AsyncStorage) saklanıyor; haftalık özet ekranı da var.

## Özellikler (MVP)
- Günlük Girdi Ekranı: Metin yaz → Analiz Et → Duygu, Özet, Öneri.
- Geçmiş Ekranı: AsyncStorage’daki tüm kayıtlar listelenir. Her kayıt duygu emojisiyle ve renkle gösterilir. Silme ve onay diyaloğu vardır.
- Haftalık Özet: Son 7 güne ait pozitif/nötr/negatif sayıları.
- Offline: İnternet yokken geçmiş girişleri görüntülenebilir.

Renk şeması (mevcut):
- Pozitif = sarı (`#FDE68A`)
- Nötr = gri (`#E5E7EB`)
- Negatif = kırmızı (`#FEE2E2`)

## Teknolojiler
- Mobil Platform: React Native CLI (0.82, JavaScript/TypeScript)
- State Yönetimi: Context API (`src/contexts/DiaryContext.tsx`)
- AI Entegrasyonu: Hugging Face Inference API (ücretsiz endpoint’ler)
- Veri Saklama: AsyncStorage (lokal)
- UI Kütüphanesi: React Native Paper

## Kullanılan AI Modelleri
- Duygu Analizi (3 sınıf, çok dilli):
  - `cardiffnlp/twitter-xlm-roberta-base-sentiment`
- Türkçe Özetleme:
  - `ml6team/mt5-small-finetuned-news-sum-tr`
- Öneri (metinden metne üretim, few-shot, JSON talimatıyla):
  - `google/flan-t5-base`

Not: Üretim kalitesi için anahtar kelime çıkarımı ve kalıp cümle kaçınma mantığı eklendi; öneri mümkün olduğunca bağlama duyarlı hale getirildi.

### API Açıklaması
- Tüm istekler Hugging Face Inference API üzerinden yapılır (ücretsiz/public, rate-limit uygulanabilir).
- Modellerin sayfaları ve endpoint’leri:
  - Sentiment: https://huggingface.co/cardiffnlp/twitter-xlm-roberta-base-sentiment
  - TR Summarization: https://huggingface.co/ml6team/mt5-small-finetuned-news-sum-tr
  - Advice (T5): https://huggingface.co/google/flan-t5-base

## Kurulum
1) Depoyu klonla.
2) Bağımlılıkları yükle:
```sh
npm install
```
3) (İsteğe bağlı) Hugging Face Token:
   - Ücretsiz public limitler kullanılabilir. Kendi token’ını eklemek istersen Hugging Face → Settings → Access Tokens → New token (Read) oluştur.
   - `src/services/aiClient.ts` içindeki `HF_API_TOKEN` alanını doldur.
   - API açıklaması: Hugging Face Inference API, AI modellerini çalıştırmak için kullanılan bir API'dir. Ücretsiz public limitler kullanılabilir, ancak kendi token'unuzu eklemek için Hugging Face hesabınıza giriş yapın ve yeni bir token oluşturun.

## Çalıştırma (Android)
Geliştirme ortamı: https://reactnative.dev/docs/set-up-your-environment

Metro’yu başlat:
```sh
npx react-native start
```

Cihaz/Emulator’a kur:
```sh
npx react-native run-android
```

Fiziksel cihaz Metro bağlantısı için:
```sh
adb reverse tcp:8081 tcp:8081
```

## Ekran Görüntüleri / Demo
- Aşağıdaki görseller `screenshots/` klasöründedir.

![Analysis Screen](./screenshots/analyze-screen.png)
![History Panel](./screenshots/history-panel.jpg)
![Dashboard](./screenshots/dashboard.jpg)

## Security and Transparency
- I added the HF token because you asked me to; normally, I wouldn't add the token to the repository. If you want, you can set up your own HF token locally.
- AI tool usage: I used ChatGPT to support this project, and then I manually edited it.

## Folder Structure
- `src/screens/` → `DailyEntryScreen.tsx`, `HistoryScreen.tsx`
- `src/contexts/` → `DiaryContext.tsx`
- `src/services/` → `aiClient.ts`
- `src/storage/` → `diaryStorage.ts`

## Sorun Giderme
- Metro bağlanmıyor → `adb reverse tcp:8081 tcp:8081`, ardından uygulamayı yeniden yükle.
- İkonlar görünmüyor → Android’de `react-native-vector-icons` fontları projeye eklenmiştir; yine de görünmüyorsa uygulamayı temizleyip yeniden kur.

## Kullanılan AI 
- Chatgpt den yardım alarak kodlanmıştır manuel olarak kod düzeltilmiş gözden geçirilmiştir.