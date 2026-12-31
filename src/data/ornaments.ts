export type OrnamentType = "konu" | "proje" | "yazi" | "kaynak";
export type Tier = 1 | 2 | 3 | 4 | 5 | 6;
export type Level = "Başlangıç" | "Orta" | "İleri";

export interface Ornament {
  id: number;
  tier: Tier;
  type: OrnamentType;
  /** Konularda durak kodu (LL-01), diğerlerinde hattın kodu (LL). */
  code: string;
  title: string;
  summary: string;
  steps?: string[];
  /** Projelerde: neyle yapılır ve sonunda elde ne kalır. */
  needs?: string;
  outcome?: string;
  /** Projelerde: url'nin ne olduğu ve projeye nasıl yardım edeceği. */
  source?: { title: string; note: string };
  /** Durağın yazısı hazır olana kadar önerilen kaynak. status "acik" olunca kartta görünmez. */
  meanwhile?: { title: string; note: string; url: string };
  level?: Level;
  /** null ise kartta buton görünmez. */
  url: string | null;
  status: "acik" | "yakinda";
}

export interface Line {
  tier: Tier;
  code: string;
  name: string;
  short: string;
  color: string;
  /** Hattın renginin üstünde okunan yazı rengi. */
  ink: string;
  url: string;
}

export const MAP_URL = "https://tell-me-about-ai.vercel.app/llm-hatti/";
export const SUBSTACK_URL = "https://givingyouvision.substack.com";
export const LINKEDIN_URL = "https://www.linkedin.com/in/guldenizbektas/";
const S = `${SUBSTACK_URL}/p/`;

export const LINES: Line[] = [
  { tier: 1, code: "LL", name: "Model Hattı", short: "Model", color: "#D9731F", ink: "#1B1522", url: `${MAP_URL}ll/` },
  { tier: 2, code: "PR", name: "Prompt & Context Hattı", short: "Prompt & Context", color: "#2C7A51", ink: "#FFFFFF", url: `${MAP_URL}pr/` },
  { tier: 3, code: "RG", name: "RAG Hattı", short: "RAG", color: "#2A5BA8", ink: "#FFFFFF", url: `${MAP_URL}rg/` },
  { tier: 4, code: "AG", name: "Agent Hattı", short: "Agent", color: "#6A3FA3", ink: "#FFFFFF", url: `${MAP_URL}ag/` },
  { tier: 5, code: "MC", name: "MCP Hattı", short: "MCP", color: "#B8323F", ink: "#FFFFFF", url: `${MAP_URL}mc/` },
  { tier: 6, code: "PD", name: "Production Hattı", short: "Production", color: "#C9A227", ink: "#1B1522", url: `${MAP_URL}pd/` },
];

export const ORNAMENTS: Ornament[] = [
  // KAT 1: LL, Model Hattı
  { id: 1, tier: 1, type: "konu", code: "LL-01", title: "LLM nedir", summary: "Koca bir model, tek bir iş: önündeki metne bakıp sıradaki token'ı tahmin etmek.", url: `${MAP_URL}ll/ll-01/`, status: "acik" },
  { id: 2, tier: 1, type: "konu", code: "LL-02", title: "Token ve tokenization", summary: "Model kelime görmez, token görür. Prompt'un faturası da token'la kesilir.", url: `${MAP_URL}ll/ll-02/`, status: "acik" },
  { id: 3, tier: 1, type: "konu", code: "LL-12", title: "Halüsinasyonlar", summary: "Model yanlış bir şeyi neden doğru bir şey kadar akıcı ve emin söylüyor?", url: `${MAP_URL}ll/ll-12/`, status: "acik" },
  { id: 4, tier: 1, type: "yazi", code: "LL", title: `What Are Those "AI's"?`, summary: "LLM, Generative AI ve Agentic AI birbirinden nasıl ayrılıyor? Karışan kavramlar için sade bir başlangıç. (İngilizce)", url: `${S}what-are-those-ais`, status: "acik" },
  { id: 5, tier: 1, type: "yazi", code: "LL", title: "Why LLM's Hallucinate", summary: "Modeller neden kendinden emin şekilde yanlış cevap veriyor ve bunu ne azaltıyor? (İngilizce)", url: `${S}why-llms-hallucinate`, status: "acik" },
  { id: 6, tier: 1, type: "kaynak", code: "LL", title: "The Illustrated Transformer", summary: "Jay Alammar, Transformer mimarisini çizimlerle anlatıyor. (İngilizce)", url: "https://jalammar.github.io/illustrated-transformer/", status: "acik" },
  {
    id: 7, tier: 1, type: "proje", code: "LL", level: "Orta", title: "Ömer Seyfettin gibi yazan mini bir GPT eğit",
    summary: "Ömer Seyfettin'in hikâyeleriyle minik bir model eğit. Önce harf çorbası çıkacak, sonra kelimeler, en son da cümleye benzeyen bir şeyler.",
    steps: [
      "nanoGPT'yi indir ve önce hazır Shakespeare örneğini çalıştır. Kurulumun sağlam mı, burada görürsün.",
      "Telif süresi dolmuş hikâyeleri tek bir metin dosyasında topla, Shakespeare'in yerine koy ve modeli baştan eğit.",
      "Eğitimin başında, ortasında ve sonunda aynı ilk cümleyle örnek ürettir, üçünü yan yana koy.",
    ],
    needs: "Python, nanoGPT ve bir ekran kartı (sende yoksa Google Colab).",
    outcome: "Aynı cümlenin eğitimin 3 farklı anındaki devamı. Bir modelin nasıl öğrendiğini anlatmak için çok iyi bir örnek.",
    source: { title: "nanoGPT", note: "Andrej Karpathy'nin eğitim kodu. Shakespeare örneğini README'deki 3 komutla çalıştırıyorsun. (İngilizce)" },
    url: "https://github.com/karpathy/nanoGPT", status: "acik",
  },

  // KAT 2: PR, Prompt & Context Hattı
  { id: 8, tier: 2, type: "konu", code: "PR-01", title: "Prompt anatomisi", summary: "Bir prompt hangi parçalardan oluşuyor ve model o parçaları nasıl görüyor?", url: `${MAP_URL}pr/pr-01/`, status: "acik" },
  { id: 9, tier: 2, type: "konu", code: "PR-17", title: "Prompt injection", summary: "Bir e-postanın içindeki tek bir cümle, senin prompt'unun önüne nasıl geçebiliyor?", url: `${MAP_URL}pr/pr-17/`, status: "acik" },
  { id: 10, tier: 2, type: "konu", code: "PR-20", title: "Context engineering", summary: "Tek bir prompt'u iyi yazmak yetmediğinde, modelin masasına her adımda ne koyacağına nasıl karar veriyorsun?", url: `${MAP_URL}pr/pr-20/`, status: "acik" },
  { id: 11, tier: 2, type: "yazi", code: "PR", title: "Claude Code Ekibinden Claude ile Çalışmanın Püf Noktaları", summary: "Claude Code'u geliştiren ekip Claude ile nasıl çalışıyor?", url: `${S}claude-code-ekibinden-claude-ile`, status: "acik" },
  { id: 12, tier: 2, type: "kaynak", code: "PR", title: "Effective context engineering for AI agents", summary: "Anthropic: modele ne yazdığın kadar, önüne hangi bilgiyi koyduğun da önemli. (İngilizce)", url: "https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents", status: "acik" },
  {
    id: 13, tier: 2, type: "proje", code: "PR", level: "Başlangıç", title: "Müşteri mesajlarını ayıran prompt'u bul",
    summary: "Kargo mu, iade mi, şikâyet mi? Gelen mesajı doğru kutuya atacak prompt'u göz kararı seçme, 3 adayı aynı sınava sok.",
    steps: [
      "30 örnek mesaj yaz, yanlarına doğru etiketi koy. İçine zor olanlardan da kat: \"Kargom gelmedi, paramı geri istiyorum\" gibi.",
      "3 prompt hazırla: biri sadece talimat versin, biri örnek göstersin, biri her etiketi tanımlasın.",
      "Hepsini promptfoo ile aynı mesajlarda çalıştır. Hangisi nerede yanılıyor bak, kazananı öyle seç.",
    ],
    needs: "promptfoo ve bir model API anahtarı.",
    outcome: "Hangi prompt'un kaç mesajı doğru ayırdığını gösteren bir tablo.",
    source: { title: "Classification with Claude", note: "Destek mesajlarını kategorilere ayıran bir örnek. Sonunda prompt'ları promptfoo ile karşılaştırıyor. (İngilizce)" },
    url: "https://platform.claude.com/cookbook/capabilities-classification-guide", status: "acik",
  },
  { id: 14, tier: 2, type: "yazi", code: "PR", title: "Bring Back Thinking", summary: "Yapay zekaya yaslandıkça düşünme becerimize ne oluyor? (İngilizce)", url: `${S}bring-back-thinking`, status: "acik" },

  // KAT 3: RG, RAG Hattı
  { id: 15, tier: 3, type: "konu", code: "RG-01", title: "Neden RAG", summary: "Model senin verini bilmiyor. Cevap vermeden önce doğru bilgiyi önüne koyman gerekiyor.", url: `${MAP_URL}rg/rg-01/`, status: "yakinda",
    meanwhile: { title: "RAG nedir?", note: "AWS'nin Türkçe anlatımı. RAG'e neden ihtiyaç duyulduğunu ve adımlarını sırayla açıklıyor.", url: "https://aws.amazon.com/tr/what-is/retrieval-augmented-generation/" } },
  { id: 16, tier: 3, type: "konu", code: "RG-11", title: "Chunking", summary: "Dokümanı nereden böldüğün, aramanın neyi bulabileceğini belirliyor.", url: `${MAP_URL}rg/rg-11/`, status: "yakinda",
    meanwhile: { title: "Chunking Strategies to Improve LLM RAG Pipeline Performance", note: "Weaviate, basit bölmeden anlamsal bölmeye kadar yöntemleri karşılaştırıyor. (İngilizce)", url: "https://weaviate.io/blog/chunking-strategies-for-rag" } },
  { id: 17, tier: 3, type: "konu", code: "RG-15", title: "Hibrit arama", summary: "Kelime araması ile anlam aramasının birbirinin kaçırdığını yakalaması.", url: `${MAP_URL}rg/rg-15/`, status: "yakinda",
    meanwhile: { title: "Hybrid Search Explained", note: "Weaviate, BM25 ile vektör aramasının nasıl birleştiğini anlatıyor. (İngilizce)", url: "https://weaviate.io/blog/hybrid-search-explained" } },
  { id: 18, tier: 3, type: "yazi", code: "RG", title: "Inside the RAG Kitchen", summary: "Chunking'den değerlendirmeye kadar RAG'in mutfağı. (İngilizce)", url: `${S}inside-the-rag-kitchen`, status: "acik" },
  {
    id: 19, tier: 3, type: "proje", code: "RG", level: "Başlangıç", title: "Türkçe aramada kim daha iyi: Bilge mi, e5 mi?",
    summary: "Kendi belgeni yükle, aynı soruyu iki embedding modeline ve klasik kelime aramasına sor. Hangisi nerede tökezliyor, gör.",
    steps: [
      "Playground'da \"Belgende ara\" sekmesini aç ve iyi bildiğin bir PDF yükle. Ders notu ya da kullanım kılavuzu olur.",
      "Cevabının nerede olduğunu bildiğin 10 soru sor. Yarısında belgedeki kelimeleri hiç kullanma.",
      "Doğru parçayı ilk sırada getireni işaretle, yanlışların ortak noktasını yaz.",
    ],
    needs: "Tarayıcı ve bir PDF. Kod yazmıyorsun.",
    outcome: "10 soruluk küçük bir karşılaştırma ve kendi belgelerinde hangisini kullanacağına dair bir karar.",
    source: { title: "Türkçe Embedding Karşılaştırması", note: "Karşılaştırmayı yapacağın Playground. Tarayıcıda açılıyor, kurulum yok. (Türkçe)" },
    url: "https://huggingface.co/spaces/Guldeniz/turkish-embedding-model-playground", status: "acik",
  },
  {
    id: 20, tier: 3, type: "proje", code: "RG", level: "Orta", title: "Evrak çekmecene soru sor",
    summary: "Buzdolabının garantisi ne zaman bitiyor? Kira sözleşmesinde depozito için ne yazıyor? Cevabı kendi belgelerinden bulan ve sayfasını gösteren bir asistan yap.",
    steps: [
      "Garanti belgelerini, sözleşmeleri ve kılavuzları bir klasöre koy. Metinleri başlıklarına göre böl, her parçanın yanına dosya adını ve sayfasını yaz.",
      "Kelime aramasıyla vektör aramasını birleştir. Model numarasını kelime araması, \"evden erken çıkarsam ne olur\" sorusunu anlam araması yakalar.",
      "Her cevabın altına dosyayı ve sayfayı koydur. Belgede yoksa \"bilmiyorum\" desin, bunu cevabı olmayan 5 soruyla dene.",
    ],
    needs: "Python ve bir embedding modeli. Belgelerin kişisel olduğu için kendi bilgisayarında çalışan bir model seç.",
    outcome: "Servisle telefondayken açıp bakabileceğin, kaynağını gösteren bir arama.",
    source: { title: "Hybrid Retrieval: BM25, Chroma, Ollama", note: "Kendi bilgisayarında çalışan, kaynak gösteren bir RAG'in tüm kodu. Örnek .txt dosyalarıyla, PDF okumayı sen ekleyeceksin. (İngilizce)" },
    url: "https://notes.kodekloud.com/docs/Fundamentals-of-RAG/Building-the-RAG-Pipeline/Demo-Hybrid-Retrieval-BM25-Chroma-Ollama/page", status: "acik",
  },
  { id: 21, tier: 3, type: "yazi", code: "RG", title: "Is it the right time to fine tune an LLM?", summary: "Şirket verisi için fine-tuning mi, RAG mi? Maliyetler ve ödünler. (İngilizce)", url: `${S}is-it-the-right-time-to-fine-tune`, status: "acik" },

  // KAT 4: AG, Agent Hattı
  { id: 22, tier: 4, type: "konu", code: "AG-01", title: "Agent nedir", summary: "Bir LLM ne zaman sadece cevap verir, ne zaman kendi adımlarını seçer?", url: `${MAP_URL}ag/ag-01/`, status: "yakinda",
    meanwhile: { title: "What is an Agent?", note: "Hugging Face'in ücretsiz agent kursundan ilk ders. (İngilizce)", url: "https://huggingface.co/learn/agents-course/unit1/what-are-agents" } },
  { id: 23, tier: 4, type: "konu", code: "AG-04", title: "Tool calling", summary: "Modelin arama yapması, dosya okuması ya da bir API çağırması nasıl oluyor?", url: `${MAP_URL}ag/ag-04/`, status: "yakinda",
    meanwhile: { title: "What are Tools?", note: "Aynı kurstan: bir araç modele nasıl tanıtılır, model onu nasıl çağırır? (İngilizce)", url: "https://huggingface.co/learn/agents-course/unit1/tools" } },
  { id: 24, tier: 4, type: "konu", code: "AG-07", title: "Uzun hafıza", summary: "Agent dünkü konuşmayı bugün nasıl hatırlar?", url: `${MAP_URL}ag/ag-07/`, status: "yakinda",
    meanwhile: { title: "Memory for agents", note: "LangChain, agent hafızasının türlerini ve nasıl güncellendiğini anlatıyor. (İngilizce)", url: "https://www.langchain.com/blog/memory-for-agents" } },
  { id: 25, tier: 4, type: "kaynak", code: "AG", title: "Building effective agents", summary: "Anthropic: workflow ile agent arasındaki fark ve basit başlamanın nedeni. (İngilizce)", url: "https://www.anthropic.com/engineering/building-effective-agents", status: "acik" },
  { id: 26, tier: 4, type: "yazi", code: "AG", title: "LLM Wiki Kurulum Rehberi: Obsidian + Claude Code", summary: "Claude Code'un yazdığı, güncellediği ve sayfalarını birbirine bağladığı bir wiki kur.", url: `${S}llm-wiki-kurulum-rehberi-obsidian`, status: "acik" },
  {
    id: 27, tier: 4, type: "proje", code: "AG", level: "Orta", title: "Her sabah 8'de bültenini yazan agent",
    summary: "Takip ettiğin kaynakları gezsin, sadece senin konularını seçsin, sen kahveni koyarken tek sayfalık özet hazır olsun.",
    steps: [
      "5 kaynak ve 3 konu belirle. Agent'a sadece iki araç ver: sayfa oku, dosyaya yaz.",
      "Her haberde link ve \"bunu neden seçtim\" cümlesi zorunlu olsun. Linki olmayan haber bültene girmesin.",
      "GitHub Actions ile zamanla. Saat UTC çalışıyor, yani Türkiye'de 8 için 5 yaz. Bir hafta oku, kaçırdıklarına göre talimatını düzelt.",
    ],
    needs: "Python ya da Node, bir model API anahtarı ve GitHub hesabı.",
    outcome: "Her sabah gerçekten okuduğun, linkli tek sayfalık bir bülten.",
    source: { title: "I Built a Personal AI News Agent", note: "Her sabah haberleri puanlayıp e-posta atan gerçek bir proje. GitHub Actions ile çalışıyor, kodu da açık. (İngilizce)" },
    url: "https://cz-builds.github.io/blog/post/daily-digest/", status: "acik",
  },
  { id: 28, tier: 4, type: "kaynak", code: "AG", title: "The components of agent memory", summary: "Anthropic: agent hafızasının parçaları üzerine bir mühendislik yazısı. (İngilizce)", url: "https://www.anthropic.com/research/components-of-agent-memory", status: "acik" },

  // KAT 5: MC, MCP Hattı
  { id: 29, tier: 5, type: "konu", code: "MC-01", title: "MCP nedir", summary: "Modelleri araçlara ve verilere bağlamanın ortak dili.", url: `${MAP_URL}mc/mc-01/`, status: "yakinda",
    meanwhile: { title: "What is the Model Context Protocol?", note: "MCP'nin kendi dokümanından kısa giriş. (İngilizce)", url: "https://modelcontextprotocol.io/docs/getting-started/intro" } },
  { id: 30, tier: 5, type: "konu", code: "MC-15", title: "Server yazmak", summary: "Kendi aracını bir MCP server olarak yazıp modele açmak.", url: `${MAP_URL}mc/mc-15/`, status: "yakinda",
    meanwhile: { title: "FastMCP Quickstart", note: "Python'la ilk server'ını kurup bir araç eklemek için kısa rehber. (İngilizce)", url: "https://gofastmcp.com/docs/getting-started/quickstart" } },
  { id: 31, tier: 5, type: "konu", code: "MC-18", title: "Injection, poisoning", summary: "Bağladığın bir aracın açıklaması bile modele talimat verebilir.", url: `${MAP_URL}mc/mc-18/`, status: "yakinda",
    meanwhile: { title: "Tool Poisoning Attacks", note: "Invariant Labs, araç açıklamasına saklanan talimatın nasıl çalıştığını örnekle gösteriyor. (İngilizce)", url: "https://invariantlabs.ai/blog/mcp-security-notification-tool-poisoning-attacks" } },
  { id: 32, tier: 5, type: "yazi", code: "MC", title: "MCP, two years in", summary: "MCP aslında ne, 2026'da ne değişti, context'i neden dolduruyor ve nasıl güvenli kullanılır? (İngilizce)", url: `${S}mcp-two-years-in`, status: "acik" },
  {
    id: 33, tier: 5, type: "proje", code: "MC", level: "Orta", title: "Harcama defterini Claude'a bağla",
    summary: "İlk MCP server'ını kendi işine yarayacak bir şey için yaz. Claude'a \"bu ay markete ne kadar gitti?\" diye sor, cevap senin tablondan gelsin.",
    steps: [
      "Resmi rehberdeki hava durumu server'ını kur ve Claude'a bağla. Bağlantının çalıştığını önce burada gör.",
      "Hava durumunu çıkar, yerine iki araç yaz: harcama_ekle ve ay_ozeti. Veriyi basit bir CSV dosyasında tut.",
      "10 farklı cümleyle dene. Claude yanlış aracı seçiyorsa önce aracın açıklamasını düzelt.",
    ],
    needs: "Python ya da TypeScript ve Claude Desktop.",
    outcome: "\"Dün kahveye 180 lira verdim\" deyince tablona yazan, ay sonunda toplayan bir Claude.",
    source: { title: "Build an MCP server", note: "MCP'nin resmi rehberi. Hava durumu server'ını kurup Claude Desktop'a bağlıyorsun. (İngilizce)" },
    url: "https://modelcontextprotocol.io/docs/develop/build-server", status: "acik",
  },
  { id: 34, tier: 5, type: "kaynak", code: "MC", title: "Code execution with MCP", summary: "Anthropic: araçları tek tek çağırmak yerine kod yazdırarak context'ten tasarruf etmek. (İngilizce)", url: "https://www.anthropic.com/research/code-execution-with-mcp", status: "acik" },
  { id: 35, tier: 5, type: "kaynak", code: "MC", title: "Writing effective tools for agents", summary: "Anthropic: agent'ın gerçekten doğru kullanacağı araçlar nasıl tasarlanır? (İngilizce)", url: "https://www.anthropic.com/engineering/writing-tools-for-agents", status: "acik" },

  // KAT 6: PD, Production Hattı
  { id: 36, tier: 6, type: "konu", code: "PD-05", title: "Eval", summary: `"İyi çalışıyor gibi" demek yerine, iyi çalıştığını ölçmek.`, url: `${MAP_URL}pd/pd-05/`, status: "yakinda",
    meanwhile: { title: "Demystifying evals for AI agents", note: "Anthropic: agent'lar için değerlendirme nasıl kurulur, puanı kim verir? (İngilizce)", url: "https://www.anthropic.com/engineering/demystifying-evals-for-ai-agents" } },
  { id: 37, tier: 6, type: "konu", code: "PD-06", title: "Observability", summary: "Agent'ın hangi adımda, neden yanlış yaptığını sonradan görebilmek.", url: `${MAP_URL}pd/pd-06/`, status: "yakinda",
    meanwhile: { title: "AI Agent Observability with Langfuse", note: "Langfuse, bir agent'ın adımlarının nasıl izlendiğini anlatıyor. (İngilizce)", url: "https://langfuse.com/blog/2024-07-ai-agent-observability-with-langfuse" } },
  { id: 38, tier: 6, type: "konu", code: "PD-11", title: "Güvenlik, PII", summary: "Kişisel veriyi modele, loglara ve cevaplara sızdırmamak.", url: `${MAP_URL}pd/pd-11/`, status: "yakinda",
    meanwhile: { title: "Sensitive Information Disclosure", note: "OWASP: hassas veri nerelerden sızar, nasıl önlenir? (İngilizce)", url: "https://genai.owasp.org/llmrisk/llm022025-sensitive-information-disclosure/" } },
  { id: 39, tier: 6, type: "yazi", code: "PD", title: "Do you really think agent evaluation matters the most?", summary: "Müşteri destek agent'larını değerlendirirken neye bakmalı? (İngilizce)", url: `${S}do-you-really-think-agent-evaluation`, status: "acik" },
  { id: 40, tier: 6, type: "kaynak", code: "PD", title: "Your AI Product Needs Evals", summary: "Hamel Husain: kendi ürününe özel bir değerlendirme sistemi kurma rehberi. (İngilizce)", url: "https://hamel.dev/blog/posts/evals/", status: "acik" },
  {
    id: 41, tier: 6, type: "proje", code: "PD", level: "İleri", title: "Destek agent'ını canlıya çıkmadan sınava sok",
    summary: "İade ve kargo sorularına bakan bir agent düşün. Prompt'ta bir cümle değiştirdin, bir şey bozuldu mu? Bunu dakikalar içinde söyleyen 30 soruluk bir sınav kur.",
    steps: [
      "30 soru yaz: 20'si sıradan, 5'inde bilgi eksik, 5'i de agent'ın yapmaması gereken bir istek olsun. Her birine beklediğin davranışı ekle.",
      "Cevabın yanında iki şeye daha bak: doğru aracı çağırdı mı, olmayan bir iade kuralı uydurdu mu?",
      "Her soruyu 3 kez çalıştır, çünkü agent aynı soruya hep aynı cevabı vermez. Her değişiklikten sonra tekrarla ve skoru kaydet.",
    ],
    needs: "Çalışan bir agent, Python ve sonuçları tutacağın bir tablo.",
    outcome: "Her değişiklikten sonra bakacağın tek bir skor ve hangi soruların bozulduğunu gösteren bir liste.",
    source: { title: "Evaluate a complex agent", note: "İade işlemi yapan bir destek agent'ı kuruyor, sonra hem cevabını hem çağırdığı araçları puanlıyor. (İngilizce)" },
    url: "https://docs.langchain.com/langsmith/evaluate-complex-agent", status: "acik",
  },
  { id: 42, tier: 6, type: "yazi", code: "PD", title: "Merkeze Koyduğumuz Modellerin Kontrolü Bizde Değil", summary: "Hızımızı borçlu olduğumuz araçların sınırlarını başkaları çizerse ne olur?", url: `${S}merkeze-koydugumuz-modellerin-kontrolu`, status: "acik" },
];

/** Sayaca dahil olmayan hediye kutuları. */
export const GIFTS = [
  { id: 1, title: "Kodu agent yazıyorsa programlama dili nasıl olmalı?", action: "Yazıyı oku", url: `${S}kodu-agent-yazyorsa-programlama-dili` },
  { id: 2, title: "Podcast'i dinle", action: "Spotify'da aç", url: "https://open.spotify.com/show/6Sc5K6nElR6BF4d1CapeAK" },
  { id: 3, title: "Yeni yazılar e-postana gelsin", action: "Substack'e git", url: SUBSTACK_URL },
];

export const STAR = { title: "2027 projen", summary: "Bu yıl tek bir şey yapacaksan bu olsun." };

export const TOTAL = ORNAMENTS.length;
export const PROJECTS = ORNAMENTS.filter((o) => o.type === "proje");
export const TYPE_LABEL: Record<OrnamentType, string> = { konu: "Konu", proje: "Proje", yazi: "Yazı", kaynak: "Kaynak" };

export const byId = (id: number) => ORNAMENTS.find((o) => o.id === id);
export const lineOf = (tier: number) => LINES[tier - 1];

/** Hattın renginin ışık hali: aynı ton, koyu zeminde parlayacak kadar açık. */
export function lightColor(hex: string) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  const max = Math.max(r, g, b);
  const d = max - Math.min(r, g, b);
  const h = (max === r ? ((g - b) / d + 6) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4) * 60;
  const f = (n: number) => {
    const k = (n + h / 30) % 12;
    return Math.round(255 * (0.68 - 0.31 * Math.max(-1, Math.min(k - 3, 9 - k, 1)))).toString(16).padStart(2, "0");
  };
  return `#${f(0)}${f(8)}${f(4)}`;
}
