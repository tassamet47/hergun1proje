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
    day: 10,
    name: "Görev Kulesi",
    type: "site",
    cat: "gelisim",
    url: "https://tassamet47.github.io/gorev-kulesi/",
    icon: "https://tassamet47.github.io/gorev-kulesi/icon-192.png",
    color: "#2980B9",
    hook: "Pomodoro sıkıcı. Göreve 'renk' ver, bitir. Gün sonunda ne inşa ettiğini gör — kod=mavi, mail=turuncu, spor=yeşil tuğlalarla kendi kuleni çiz.",
    desc: "Zamanlayıcı değil, 'Görsel İlerleme Kulesi' inşa edicisi. Görev yazılır, renk seçilir (Kod=Mavi, Mail=Turuncu, Spor=Yeşil). Süre kullanıcı biter (Stopwatch mantığı). Bittiğinde o renkte bir 'tuğla' kuleye eklenir. Gün sonu: Renkli bir kule skyline'ı.",
    time: "Çeşitli",
    tags: ["odaklanma","görselleştirme","verimlilik"],
    keywords: "odaklanma görselleştirme verimlilik"
  },
  {
    day: 9,
    name: "Tek Çizgi Kelime",
    type: "site",
    cat: "dijital",
    url: "https://tassamet47.github.io/tek-cizgi-kelime/",
    icon: "https://tassamet47.github.io/tek-cizgi-kelime/icon-192.png",
    color: "#1ABC9C",
    hook: "30 saniye, 1 kelime, kalemin kağıdan kalkmaması. Çiz, kaydet, kartını paylaş.",
    desc: "Kullanıcıya rastgele bir kelime verilir; sadece 30 saniye içinde tek bir çizgi (tek parça) ile o kelimeyi tasvir etmeye çalışır. Çizim otomatik olarak kaydedilir.",
    time: "30 sn",
    tags: ["çizim","challenge","yaratıcılık"],
    keywords: "çizim challenge yaratıcılık"
  },
  {
    day: 8,
    name: "Kofein Optimizatör",
    type: "site",
    cat: "saglik",
    url: "https://tassamet47.github.io/kofein-optimizator/",
    icon: "https://tassamet47.github.io/kofein-optimizator/icon-192.png",
    color: "#795548",
    hook: "Kahveni ne zaman içersen gerçekten işe yarar?",
    desc: "Uyku ve çalışma saatlerini gir, sana özel kahve saatlerini gör. Vücudundaki kafeinin gün boyu nasıl azaldığını grafikte izle; enerjini artırırken uykundan olma.",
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
    hook: "Her hamlede tek harf değiştir, hedef kelimeye en kısa yoldan ulaş.",
    desc: "Her gün yeni bir kelime bulmacası. Başlangıç kelimesinden hedefe tek harf değiştirerek ulaş, en az hamleyi yakala. Serini koru, sonucunu arkadaşlarına meydan okuyarak paylaş.",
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
    hook: "Kronometreye bakmadan zamanı ne kadar iyi hissediyorsun?",
    desc: "BAŞLA'ya bas, istediğin an DUR de ve kaç saniye geçtiğini tahmin et. Tek başına puanını gör ya da 2-6 arkadaşınla yarış; sonucunu paylaş.",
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
