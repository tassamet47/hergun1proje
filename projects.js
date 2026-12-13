/* =========================================================
   PROJELER — yeni proje eklemek için listeye bir nesne ekle.
   type: "site" | "oyun" | "arac"
   cat : aşağıdaki CATEGORIES içindeki id'lerden biri
   ========================================================= */

window.CATEGORIES = [
  { id: "hepsi",    name: "Tümü",            icon: "✨" },
  { id: "saglik",   name: "Sağlık & Spor",   icon: "💪" },
  { id: "gelisim",  name: "Kişisel Gelişim", icon: "🌱" },
  { id: "egitim",   name: "Eğitim",          icon: "📚" },
  { id: "dijital",  name: "Dijital Denge",   icon: "📵" },
  { id: "oyun",     name: "Oyunlar",         icon: "🎮" }
];

window.PROJECTS = [
  {
    day: 8,
    name: "Kofein Optimizatör",
    type: "site",
    cat: "saglik",
    url: "https://tassamet47.github.io/kofein-optimizator/",
    icon: "https://tassamet47.github.io/kofein-optimizator/icon-192.png",
    color: "#795548",
    hook: "Uyku borcunu kahveyle ödemeyi bırak: Biyolojik saatinin tam vuruş anını bul.",
    desc: "Kullanıcı uyku süresi, çalışma saatleri ve toleransını girer; site optimal kahve tüketimini hesaplar ve önerir.",
    time: "1 dk",
    tags: ["kahve","verimlilik","hesap","sağlık"],
    keywords: "kahve verimlilik hesap sağlık"
  },
  {
    day: 7,
    name: "Kelime Zinciri",
    type: "site",
    cat: "egitim",
    url: "https://tassamet47.github.io/kelime-zinciri/",
    icon: "https://tassamet47.github.io/kelime-zinciri/icon-192.png",
    color: "#2E86AB",
    hook: "KAPI → KULP: 3 hamle optimum. Sen kaç hamlede çözersin? Günlük zincire başla.",
    desc: "Kullanıcıya başlangıç (örn. \"KAPI\") ve hedef (örn. \"KULP\") kelimesi verilir. Her hamlede sadece 1 harf değiştirerek geçerli Türkçe kelimeler üretmesi gerekir. BFS algoritması ile minimum hamle sayısı arka planda hesaplanır, kullanıcı skorunu optimumla karşılaştırır.",
    time: "3-5 dk",
    tags: ["kelime oyunu","zincir","günlük puzzle"],
    keywords: "kelime oyunu zincir günlük puzzle"
  },
  {
    day: 6,
    name: "Zaman Algısı Oyunu",
    type: "site",
    cat: "oyun",
    url: "https://tassamet47.github.io/zaman-algisi-oyunu/",
    icon: "https://tassamet47.github.io/zaman-algisi-oyunu/icon-192.png",
    color: "#FF3366",
    hook: "Kronometreye bakmadan tam 30 saniye say. Çoğu 24'te patlıyor.",
    desc: "Ekranda sadece 'BAŞLA' butonu var. Kullanıcı zihinsel sayım yapıp 'ŞİMDİ' der. Hata marjı milisaniyeye kadar hesaplanır. Seviye atladıkça görsel gürültü (renkli parçacıklar, titreşim) eklenir.",
    time: "2 dk",
    tags: ["zaman","algı","oyun","odak"],
    keywords: "zaman algı oyun odak"
  },
  {
    day: 4,
    name: "Formda",
    type: "site",
    cat: "saglik",
    url: "https://tassamet47.github.io/formda/",
    icon: "https://tassamet47.github.io/formda/icon-192.png",
    color: "#1F5BFF",
    hook: "Spora bir türlü başlayamıyor musun?",
    desc: "Her gün 10 dakikalık mini antrenman: ısınma, güç hareketi, kardiyo ve bir sağlıklı alışkanlık. Ekipman gerekmez.",
    time: "Günde 10 dk",
    tags: ["Fitness", "Ekipmansız", "Alışkanlık"],
    keywords: "spor egzersiz kilo zayıflama kas antrenman evde fit sağlık kardiyo şınav form"
  },
  {
    day: 3,
    name: "Lokma İngilizce",
    type: "site",
    cat: "egitim",
    url: "https://tassamet47.github.io/lokma/",
    icon: "https://tassamet47.github.io/lokma/icon-192.png",
    color: "#5B3DF5",
    hook: "İngilizceye ayıracak vaktin mi yok?",
    desc: "Her gün 5 yeni kelime, mini test, günün kalıbı ve gerçek hayatta küçük bir görev. Lokma lokma öğren.",
    time: "Günde 5 dk",
    tags: ["İngilizce", "Kelime", "Dil öğrenme"],
    keywords: "ingilizce english dil kelime yabancı dil sınav konuşma öğrenme gramer"
  },
  {
    day: 2,
    name: "Cesaret Adımı",
    type: "site",
    cat: "gelisim",
    url: "https://tassamet47.github.io/sosyal-cesaret/",
    icon: "https://tassamet47.github.io/sosyal-cesaret/icon-192.png",
    color: "#D9643A",
    hook: "İnsanlarla konuşmak seni geriyor mu?",
    desc: "Sosyal kaygını her gün küçük bir cesaret göreviyle yen. Adım adım özgüven kazan; verilerin yalnızca sende kalır.",
    time: "Günde 1 görev",
    tags: ["Sosyal kaygı", "Özgüven", "Utangaçlık"],
    keywords: "sosyal kaygı anksiyete utangaç utangaçlık özgüven konuşma çekingen cesaret topluluk heyecan"
  },
  {
    day: 1,
    name: "Dijital Detoks",
    type: "site",
    cat: "dijital",
    url: "https://tassamet47.github.io/dijital-detoks/",
    icon: "https://tassamet47.github.io/dijital-detoks/icon-192.png",
    color: "#16825A",
    hook: "Telefondan başını kaldıramıyor musun?",
    desc: "Günün detoks görevi, telefonsuz odak molası, ekran süresi kaydı ve akşam yansımasıyla ekran süreni azalt.",
    time: "Günde 4 adım",
    tags: ["Ekran süresi", "Odak", "Telefon bağımlılığı"],
    keywords: "telefon ekran bağımlılık instagram sosyal medya odak dikkat uyku detoks verimlilik"
  }
];
