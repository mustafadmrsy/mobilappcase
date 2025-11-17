// very lightweight Turkish keyword extractor to steer the model
const trStop = new Set([
  've','veya','ile','ama','fakat','lakin','de','da','ki','mi','mı','mu','mü','bir','çok','az','en',
  'bugün','yarın','dün','gibi','şey','olan','olanlar','için','olarak','ben','bana','beni','kendimi','kendim',
  'çok','daha','henüz','artık','hala','şu','bu','o','şey',
]);
const extractKeywords = (s: string, max = 5): string[] => {
  try {
    const tokens = s
      .toLowerCase()
      .replace(/[^a-zçğıöşü0-9\s]/gi, ' ')
      .split(/\s+/)
      .filter(t => t && t.length > 2 && !trStop.has(t));
    // simple frequency count
    const freq = new Map<string, number>();
    for (const t of tokens) freq.set(t, (freq.get(t) || 0) + 1);
    return [...freq.entries()]
      .sort((a,b) => b[1]-a[1])
      .slice(0, max)
      .map(([w]) => w);
  } catch { return []; }
};

// Contextual, deterministic advice using user keywords when model output is generic
const bannedGenericPhrases = [
  '10 dakikalık mola',
  'enerjini koru',
  'enerjini koruy',
  'kendine kısa bir mola',
  'küçük bir mola',
];

const keywordActions: Array<{ keys: string[]; advice: (s: SentimentLabel) => string }> = [
  { keys: ['kitap', 'okuma', 'roman', 'yazar'], advice: () => 'Bugün 10–15 dakika sevdiğin türde bir kitap bölümüne odaklan; telefonu sessize alıp sakin bir köşe seç.' },
  { keys: ['stres', 'kaygı', 'anksiyete'], advice: () => '2–3 dakika 4-7-8 nefes egzersizi yap (4 sn al, 7 sn tut, 8 sn ver) ve ardından bir bardak su iç.' },
  { keys: ['yürüyüş', 'yürümek', 'hava'], advice: () => 'Kısa bir yürüyüş için dışarı çık; mümkünse ağaçlı bir rota seç ve 10 dakika tempolu yürü.' },
  { keys: ['spor', 'egzersiz', 'fitness'], advice: () => '5–10 dakikalık düşük yoğunluklu bir egzersiz serisi yap (esneme, plank, duvar şınavı) ve nabzını yavaşça yükselt.' },
  { keys: ['meditasyon', 'mindfulness'], advice: () => 'Sessiz bir yerde 5 dakika nefese odaklanan bir meditasyon dene; dikkatin dağıldığında nazikçe nefese dön.' },
  { keys: ['müzik', 'şarkı', 'playlist'], advice: () => 'Ruh hâline uygun bir çalma listesi aç ve 1–2 parça boyunca sadece dinlemeye odaklan.' },
  { keys: ['arkadaş', 'dost', 'konuş', 'mesaj'], advice: () => 'Güvendiğin bir arkadaşına kısa bir mesaj at ya da 5 dakikalık bir arama planla.' },
  { keys: ['kahve', 'çay'], advice: () => 'Kendine bir fincan çay/kahve demle ve içtiğin süre boyunca ekrana bakmadan tadına odaklan.' },
  { keys: ['sınav', 'ders', 'ödev', 'okul'], advice: (s) => s === 'negative' ? 'Konuyu küçük adımlara böl: 15 dakikalık bir bölüm seç ve sadece onu bitir; sonra kısa bir es ver.' : 'Planındaki en kısa ders bölümünü seçip 15 dakika derin odakla tamamla; ardından kısa bir ödül ver.' },
  { keys: ['odak', 'odaklan', 'dikkat'], advice: () => 'Telefon bildirimlerini 20 dakika kapat, tek bir işi seç ve bitirince küçük bir kutucuk işaretle.' },
  { keys: ['uyku', 'uykum', 'uykusuz'], advice: () => 'Yatmadan 30 dakika önce ekranı bırak, hafif bir esneme yap ve uyku rutini oluştur (diş, su, esneme).' },
  { keys: ['yorgun', 'yorgunum', 'bitkin'], advice: () => '3 dakikalık beden taraması yap: baştan ayaklara kadar kasları 5 saniye sık, 5 saniye bırak; iki tur yeterli.' },
];

const buildAdviceFromKeywords = (keywords: string[], sentiment: SentimentLabel): string | undefined => {
  for (const rule of keywordActions) {
    if (rule.keys.some(k => keywords.includes(k))) {
      return rule.advice(sentiment);
    }
  }
  return undefined;
};
import { DiaryEntry, SentimentLabel } from '../storage/diaryStorage';

type HFSentimentResult = {
  label: string;
  score: number;
};

// Multilingual 3-class sentiment (negative/neutral/positive)
const HF_SENTIMENT_ENDPOINT =
  'https://api-inference.huggingface.co/models/cardiffnlp/twitter-xlm-roberta-base-sentiment';
// Turkish summarization model
const HF_SUMMARY_TR_ENDPOINT =
  'https://api-inference.huggingface.co/models/ml6team/mt5-small-finetuned-news-sum-tr';
// Stronger free text2text model for advice generation (still free on HF Inference, but a bit slower)
const HF_GEN_ENDPOINT = 'https://api-inference.huggingface.co/models/google/flan-t5-base';
// Optional: Hugging Face API Token. Leave empty to use public/free rate limits.
const HF_API_TOKEN = '';

const authHeaders = HF_API_TOKEN
  ? { Authorization: `Bearer ${HF_API_TOKEN}` }
  : {} as Record<string, string>;

const mapLabel = (label: string): SentimentLabel => {
  const normalized = label.toLowerCase();
  if (normalized.includes('pos')) {
    return 'positive';
  }
  if (normalized.includes('neg')) {
    return 'negative';
  }
  return 'neutral';
};

const buildSummary = (sentiment: SentimentLabel): string => {
  switch (sentiment) {
    case 'positive':
      return 'Bugün genel olarak olumlu bir gün geçirmişsin.';
    case 'negative':
      return 'Bugün biraz zorlayıcı geçmiş gibi görünüyor.';
    case 'neutral':
    default:
      return 'Bugünün duyguları dengeli ve nötr görünüyor.';
  }
};

const buildAdvice = (sentiment: SentimentLabel): string => {
  switch (sentiment) {
    case 'positive':
      return 'Bu olumlu enerjiyi korumak için kısa bir yürüyüş yapabilir veya sevdiğin bir aktiviteye vakit ayırabilirsin.';
    case 'negative':
      return 'Kendine 10 dakikalık bir mola ver, derin nefes egzersizleri yap veya güvendiğin biriyle hislerini paylaşmayı deneyebilirsin.';
    case 'neutral':
    default:
      return 'Kendine küçük ama keyifli bir aktivite planlayabilir ve gününün geri kalanını daha bilinçli yaşamaya odaklanabilirsin.';
  }
};

export const analyzeText = async (text: string): Promise<Omit<DiaryEntry, 'id' | 'dateISO'>> => {
  let sentiment: SentimentLabel = 'neutral';
  let summaryFromModel: string | undefined;

  try {
    const response = await fetch(HF_SENTIMENT_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...authHeaders,
      },
      body: JSON.stringify({
        inputs: text,
        options: { wait_for_model: true },
      }),
    });

    if (response.ok) {
      const data = (await response.json()) as HFSentimentResult[][];
      const first = data[0]?.[0];
      if (first) {
        sentiment = mapLabel(first.label);
      }
    }
  } catch {
    sentiment = 'neutral';
  }

  // Lightweight Turkish heuristic to reduce constant 'neutral' cases
  try {
    const lower = text.toLowerCase();
    const positiveWords = ['iyi', 'mutlu', 'harika', 'müthiş', 'motive', 'umutlu', 'şahane', 'enerjik'];
    const negativeWords = ['kötü', 'üzgün', 'moralim bozuk', 'yorgun', 'kaygı', 'stres', 'bunalmış', 'kızgın'];
    const posHit = positiveWords.some(w => lower.includes(w));
    const negHit = negativeWords.some(w => lower.includes(w));
    if (posHit && !negHit) sentiment = 'positive';
    else if (negHit && !posHit) sentiment = 'negative';
  } catch {
    // ignore
  }

  // Try to get a Turkish summary with a small TR model
  try {
    const sumRes = await fetch(HF_SUMMARY_TR_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...authHeaders,
      },
      body: JSON.stringify({
        inputs: text,
        parameters: { max_new_tokens: 80, temperature: 0.3 },
        options: { wait_for_model: true },
      }),
    });

    if (sumRes.ok) {
      const sumData = (await sumRes.json()) as Array<{ summary_text?: string; generated_text?: string }>;
      const sumOut = sumData?.[0]?.summary_text || sumData?.[0]?.generated_text;
      if (sumOut && sumOut.trim().length > 0) {
        // proceed to advice and return combined at the end
        // we'll compute advice right after
        summaryFromModel = sumOut.trim();
      }
    }
  } catch {
    // ignore
  }

  // Try to get summary and advice from a small, free text2text model
  try {
    const kws = extractKeywords(text, 5);
    const prompt = `Aşağıdaki örnekleri incele ve HER ZAMAN SADECE Türkçe JSON döndür.
Anahtarlar: summary (kısa özet), advice (tek cümle nazik öneri).

ÖRNEKLER:
Girdi: "Bugün çok mutluyum, işlerim iyi gitti."
Duygu: positive
Çıktı: {"summary":"Bugün mutlu ve verimli hissediyorsun.","advice":"Bu enerjiyi korumak için kısa bir yürüyüş yapabilir veya sevdiğin bir aktiviteye zaman ayırabilirsin."}

Girdi: "Yorgunum ve biraz moralsizim, yetişmeyen işler canımı sıktı."
Duygu: negative
Çıktı: {"summary":"Yorgun ve moralsiz hissediyorsun.","advice":"Kendine kısa bir mola verip nefes egzersizi yapabilir, ardından küçük ve yapılabilir bir adımla yeniden başlayabilirsin."}

Girdi: "Toplantılar vardı, günü sakin tamamladım."
Duygu: neutral
Çıktı: {"summary":"Günün sakin ve dengeli geçti.","advice":"Kısa bir esneme ya da su molası vererek zihnini tazeleyebilirsin."}

ŞİMDİKİ GİRDİ:
Girdi: "${text}"
Duygu: ${sentiment}
Anahtar kelimeler: ${kws.join(', ')}

Kurallar:
- Öneride kullanıcının metnindeki anahtar kelimelerden en az birini doğal şekilde kullan.
- Genel geçer kalıp kullanma; özellikle "kendine 10 dakikalık mola ver" ifadesini KULLANMA.
- Çıktı SADECE geçerli Türkçe JSON olsun.
Çıktı:`;

    const genRes = await fetch(HF_GEN_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...authHeaders,
      },
      body: JSON.stringify({
        inputs: prompt,
        parameters: {
          max_new_tokens: 128,
          temperature: 0.2,
          num_beams: 3,
          do_sample: false,
        },
        options: { wait_for_model: true },
      }),
    });

    if (genRes.ok) {
      const genData = (await genRes.json()) as Array<{ generated_text: string }> | { generated_text: string }[];
      const textOut = Array.isArray(genData) ? genData[0]?.generated_text : undefined;
      if (textOut) {
        // Try to find JSON in the generated text
        const match = textOut.match(/\{[\s\S]*\}/);
        const jsonStr = match ? match[0] : textOut;
        const parsed = JSON.parse(jsonStr) as { summary?: string; advice?: string };
        const summary = (typeof summaryFromModel === 'string' && summaryFromModel.length > 0)
          ? summaryFromModel
          : (parsed.summary?.trim() || buildSummary(sentiment));
        let adviceCandidate = (parsed.advice?.trim() || '').toLowerCase();
        const containsBanned = bannedGenericPhrases.some(p => adviceCandidate.includes(p));
        const kwsOk = kws.length === 0 ? true : kws.some(k => adviceCandidate.includes(k));
        let adviceFinal = parsed.advice?.trim();
        if (!adviceFinal || containsBanned || !kwsOk) {
          adviceFinal = buildAdviceFromKeywords(kws, sentiment) || buildAdvice(sentiment);
        }
        const advice = adviceFinal;
        return { text, sentiment, summary, advice };
      }
    }
  } catch {
    // fall through to local rules
  }

  // Fallback local rules if generation fails
  const summary = buildSummary(sentiment);
  const advice = buildAdvice(sentiment);
  return { text, sentiment, summary, advice };
};

