/* DESTEKÇİLER — yeni destekçi = bir satır ekle.
   { name: "Ad Soyad" }  veya  { ig: "instagramadi" }  veya ikisi birden.
   Liste boşsa "ne yazık ki destek çıkan olmadı" yazısı kayar. */
window.SUPPORTERS = [
];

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
    day: 18,
    name: "Kutsal Diyar",
    type: "oyun",
    cat: "oyun",
    url: "https://tassamet47.github.io/kutsal-diyar/",
    icon: "https://tassamet47.github.io/kutsal-diyar/icon-192.png?v=1",
    color: "#5CC47A",
    hook: "Tek bir tohumla koca bir diyarı canlandırabilir misin?",
    desc: "Diyar soldu, geriye bir tohum kaldı. İşçilerin kereste taşısın, binalar gözünün önünde parça parça yükselsin. Köyünü kur, yollarla bağla, Kutsal Ağaç'ı büyüt; ağaç büyüdükçe toprak yeşersin. Sen yokken de üretim sürer.",
    time: "Günde 5-10 dk",
    tags: ["3D oyun", "Köy kurma", "Idle"],
    keywords: "kutsal diyar idle oyun köy kurma şehir kurma 3d low poly tycoon ağaç büyütme inşaat işçi kereste rahatlatıcı oyun clash of clans benzeri idle ants benzeri mobil oyun internetsiz oyun strateji"
  },
  {
    day: 17,
    name: "Köşe Dönmece",
    type: "oyun",
    cat: "oyun",
    url: "https://tassamet47.github.io/kose-donmece/",
    icon: "https://tassamet47.github.io/kose-donmece/icon-192.png?v=1",
    color: "#FFCF24",
    hook: "Pizza kuryeliğinden patronluğa kaç günde çıkarsın?",
    desc: "Cebinde sıfır lirayla başla. Pizza dağıt, taksi sür, balık tut; kazandığınla işletme, araç ve ekip topla. Araç kaçır, soygun planla, 144 kariyer kademesini tek tek tamamla. Günün hedeflerini 10 dakikada bitir, istersen oynamaya devam et.",
    time: "Günde 10 dk",
    tags: ["3D oyun", "Şehir", "İnternetsiz"],
    keywords: "köşe dönmece 3d oyun şehir oyunu gta tarzı kariyer taksi pizza kurye araba yarış kaçış soygun işletme kurma tycoon idle mobil oyun internetsiz oyun günlük görev koleksiyon balık tutma"
  },
  {
    day: 16,
    name: "Kafa Hizası",
    type: "oyun",
    cat: "oyun",
    url: "https://tassamet47.github.io/kafa-hizasi/",
    icon: "https://tassamet47.github.io/kafa-hizasi/icon-192.png?v=1",
    color: "#8CCB1A",
    hook: "Valorant aimini videoda değil, elinde geliştir.",
    desc: "Valorant sensinle birebir çalışan aim okulu. Gerilim bırakma flick, kafa takibi, switching, açı tutarken ses ve boşluk, kapı temizleme, panik sprey, dur-vur ve sıra tabanlı düello için 19 ayrı senaryo. Her birinin ne işe yaradığını ve nasıl yapılacağını adım adım anlatan rehberi var. Her gün 8-10 dakikalık antrenman, DPI/eDPI ve cm/360 ayarları, sens karşılaştırma testi.",
    time: "8-10 dk",
    tags: ["Valorant", "Aim antrenmanı", "Günlük rutin"],
    keywords: "valorant aim antrenmanı aim trainer aim lab kovaaks alternatifi flick tracking takip switching crosshair placement nişangah yerleşimi kafa hizası açı tutma pre aim counter strafe dur vur strafe panik sprey ilk mermi reaksiyon süresi dpi edpi hassasiyet sens hesaplama cm 360 sens çevirici cs2 sens valorant sens polygon ısınma rutini dashvlrr"
  },
  {
    day: 15,
    name: "Açık Algı",
    type: "site",
    cat: "gelisim",
    url: "https://tassamet47.github.io/acik-algi/",
    icon: "https://tassamet47.github.io/acik-algi/icon-192.png?v=1",
    color: "#2FD3C3",
    hook: "9 dakikada algını ne kadar açabilirsin?",
    desc: "Önce algı eşiğini ölç: kenarda bir an yanıp sönen noktayı yakala. Sonra nefes, kısa hareket, geniş görüş, çoklu takip, açık farkındalık ve senden evrenin ucuna uzanan bir ölçek yolculuğundan geç. Testi tekrar yap, farkı milisaniye olarak gör.",
    time: "5-9 dk",
    tags: ["Bilimsel seans", "Odak", "Ön-son test"],
    keywords: "açık algı algı açma algıyı aç dikkat odak konsantrasyon farkındalık mindfulness meditasyon nefes egzersizi döngüsel iç çekiş cyclic sighing beyin egzersizi zihin açma uyanıklık reaksiyon testi algı testi çevresel görüş çoklu nesne takibi neurotracker hayranlık evren ölçek bilimsel seans"
  },
  {
    day: 14,
    name: "Küp Küp",
    type: "arac",
    cat: "oyun",
    url: "https://tassamet47.github.io/kup-kup/",
    icon: "https://tassamet47.github.io/kup-kup/icon-192.png?v=1",
    color: "#3D8BFF",
    hook: "1 milyon küpten ne inşa ederdin?",
    desc: "Renk renk küpleri istediğin gibi yerleştir ya da bir görsel yükle, kaç küpten oluşacağını seç; görselin küp küp inşa edilsin. Tasarımını görsel olarak al ya da küplerin uçarak yerine oturduğu, sayacı akan bir video indir ve paylaş.",
    time: "2-10 dk",
    tags: ["3D editör", "Video", "Yaratıcılık"],
    keywords: "küp küp voxel minecraft küp editör piksel sanat pixel art bayrak türk bayrağı 1 milyon küp görseli küpe çevir video reels tiktok içerik üret sayaç hedef inşa et tasarım 3d"
  },
  {
    day: 13,
    name: "Tersten Söyle",
    type: "oyun",
    cat: "oyun",
    url: "https://tassamet47.github.io/tersten-soyle/",
    icon: "https://tassamet47.github.io/tersten-soyle/icon-192.png?v=1",
    color: "#FF5A4E",
    hook: "Sesinin tersini taklit edebilir misin?",
    desc: "Bir şey söyle, kaydın tersine dönsün. Tersini dinle, o garip sesi aynen taklit et; taklidin de ters çevrilince ilk söylediğin ortaya çıkıyor mu, dinle ve gör. Arkadaşınla oyna, komik anı video olarak paylaş.",
    time: "1-3 dk",
    tags: ["Ses", "Parti oyunu", "Komik"],
    keywords: "tersten söyle ters ses reverse audio challenge ters konuşma ses kaydı mikrofon taklit oyun arkadaş parti eğlence komik tiktok akım tersine çevir kaset"
  },
  {
    day: 12,
    name: "Anda Kal",
    type: "site",
    cat: "gelisim",
    url: "https://tassamet47.github.io/anda-kal/",
    icon: "https://tassamet47.github.io/anda-kal/icon-192.png?v=1",
    color: "#E2903B",
    hook: "Aklın hep dünde ya da yarında mı?",
    desc: "Geçmişten taşıdığın yükü yaz ve harf harf uçup gidişini izle. Kaygını ya bugünün tek adımına çevir ya da kaygı saatine park et. Nefes al, beş duyunla odaya dön, anlarını biriktir. Çünkü hayat yalnızca şu anda yaşanır.",
    time: "1-5 dk",
    tags: ["Farkındalık", "Kaygı", "Nefes"],
    keywords: "şimdi an anda kalmak farkındalık mindfulness kaygı anksiyete geçmiş pişmanlık keşke gelecek endişe overthinking fazla düşünmek nefes egzersizi meditasyon topraklanma 5-4-3-2-1 huzur stres"
  },
  {
    day: 11,
    name: "Tıkır Tıkır",
    type: "oyun",
    cat: "oyun",
    url: "https://tassamet47.github.io/tikir-tikir/",
    icon: "https://tassamet47.github.io/tikir-tikir/icon-192.png?v=1",
    color: "#F08A24",
    hook: "Kendi bilye parkurunu kursan, hangi renk bitişe ilk varırdı?",
    desc: "Dalga rampası, huni, sarmal, cam boru, metalofon ve çivi tahtasını uç uca ekle, parkurunu kur. Renkleri seç, arkadaşlarının adını ver, kapıyı aç ve kimin kazanacağını izle. İstediğin parkuru yapay zekaya kurdur, yarışın videosunu indir, parkurunu bağlantıyla gönder.",
    time: "Sınırsız",
    tags: ["Yarış", "3D", "Video"],
    keywords: "yapay zeka tıkır tıkır bilye parkuru marble run yarış race huni rampa sarmal metalofon renk yarışı fizik oyun 3d video asmr parkur kur"
  },
  {
    day: 10,
    name: "Seken Nota",
    type: "oyun",
    cat: "oyun",
    url: "https://tassamet47.github.io/seken-nota/",
    icon: "https://tassamet47.github.io/seken-nota/icon-192.png?v=1",
    color: "#8B5CFF",
    hook: "Bir bilye düşse ve çarptığı her platform bir nota çalsa, hangi şarkı çıkardı?",
    desc: "Neon platformları grid'e diz, bilyeyi bırak, her çarpmada bir nota çalsın. Şarkı seç, platformlar kendiliğinden dizilsin. Bilyeyi ve arka planı kendi fotoğrafınla değiştir, notaların şeklini seç. Videosunu indir ya da arkadaşına 'şarkıyı tahmin et' diye gönder.",
    time: "Sınırsız",
    tags: ["Müzik", "3D", "Video"],
    keywords: "seken nota bilye müzik nota şarkı melodi marble music neon platform ritim beste tahmin oyun eğlence 3d video piyano"
  },
  {
    day: 9,
    name: "Slime Atölyesi",
    type: "oyun",
    cat: "oyun",
    url: "https://tassamet47.github.io/slime-atolyesi/",
    icon: "https://tassamet47.github.io/slime-atolyesi/icon-192.png?v=1",
    color: "#FF5FA2",
    hook: "Elin kirlenmeden slime yoğurmaya ne dersin?",
    desc: "Boşlukta süzülen slime'ını çevir, bir hareket seç: parmağını sok, yoğur, iki elle sık, çekip bırak, tokatla, bıçakla kes. Gerçek ASMR seslerini dinle; boya damlat, sim ve göz yerleştir, kartını paylaş.",
    time: "Sınırsız",
    tags: ["ASMR", "3D", "Holografik"],
    keywords: "slime slaym jöle asmr rahatlama stres oyun eğlence 3d simülatör renk boya sim yoğur oyuncak"
  },
  {
    day: 8,
    name: "Tek Çizgi Kelime",
    type: "site",
    cat: "oyun",
    url: "https://tassamet47.github.io/tek-cizgi-kelime/",
    icon: "https://tassamet47.github.io/tek-cizgi-kelime/icon-192.png?v=2",
    color: "#1ABC9C",
    hook: "Muzu, evi, kuşu kalemini hiç kaldırmadan çizebilir misin?",
    desc: "Sana ne çizeceğin söylenir: muz, ev, kuş, araba… Yazma, 30 saniyede tek bir çizgiyle çiz. Kalemi kaldırdığın an çizim biter. Çizgilerin galerine kaydolur, en iyilerini kart olarak paylaş.",
    time: "30 sn",
    tags: ["Çizim", "Yaratıcılık", "Challenge"],
    keywords: "çizim çiz resim sanat yaratıcılık challenge oyun eğlence şekil nesne muz ev kuş araba tek çizgi karalama"
  },
  {
    day: 7,
    name: "Kelime Zinciri",
    type: "site",
    cat: "egitim",
    url: "https://tassamet47.github.io/kelime-zinciri/",
    icon: "https://tassamet47.github.io/kelime-zinciri/icon-192.png?v=2",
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
    icon: "https://tassamet47.github.io/zaman-algisi-oyunu/icon-192.png?v=2",
    color: "#FF3366",
    hook: "Kronometreye bakmadan zamanı ne kadar iyi hissediyorsun?",
    desc: "BAŞLA'ya bas, istediğin an DUR de ve kaç saniye geçtiğini tahmin et. Tek başına puanını gör ya da 2-6 arkadaşınla yarış; sonucunu paylaş.",
    time: "2 dk",
    tags: ["zaman","algı","oyun","odak"],
    keywords: "zaman algı oyun odak"
  },
  {
    day: 5,
    id: "hergun1proje",
    self: true,
    name: "Her Gün 1 Proje",
    type: "site",
    cat: "hepsi",
    url: "https://tassamet47.github.io/hergun1proje/",
    icon: "logo.webp",
    color: "#FFC53D",
    hook: "Şu an bu projenin tam içindesin. Evet, bu sayfa.",
    desc: "Gün 5'te bütün projeleri tek yerde toplayan bu sayfayı yaptım. Arama, kategoriler, en çok ziyaret edilenler… Her şeyi açabilirsin, bu kartı hariç: zaten açık.",
    time: "Şu an",
    tags: ["Link hub", "Inception", "Sen buradasın"],
    keywords: "her gün 1 proje ana sayfa link hub inception burası"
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
