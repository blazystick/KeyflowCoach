/* KEYFLOW COACH — researched video-first VALORANT Lineup Library */
const LINEUP_DATA = [
 {id:"sova-ascent-b-lobby-stairs",map:"Ascent",agent:"Sova",ability:"Recon Bolt",side:"Attack",difficulty:"Easy",titleTr:"B girişinden B merdivenlerine keşif oku",titleEn:"B Lobby → B Site stairs scan",fromTr:"B Lobby — B tarafındaki saldırı başlangıç alanı",fromEn:"B Lobby — attacker entrance before B Main",toTr:"B Site merdivenleri — B alanının arka/yan merdiven bölümü",toEn:"B Site stairs — the stair-side of the B site",purposeTr:"Takımın B Main'den girmeden önce B alanındaki savunmacıları ortaya çıkarmak için.",purposeEn:"Reveal defenders around B Site before your team enters through B Main.",video:"1VobXnJ2_Lg",source:"https://tricks.gg/lineups/ascent/sova/cma77qiog00e5jeeltncejga9"},
 {id:"sova-ascent-b-lobby-lane",map:"Ascent",agent:"Sova",ability:"Recon Bolt",side:"Attack",difficulty:"Easy",titleTr:"B girişinden B Lane taraması",titleEn:"B Lobby → B Lane scan",fromTr:"B Lobby — B tarafındaki saldırı başlangıç alanı",fromEn:"B Lobby — attacker entrance before B Main",toTr:"B Lane — B alanının ana giriş yanındaki dar geçişi",toEn:"B Lane — the narrow lane beside the B site entrance",purposeTr:"B giriş koridorunu ve Lane tarafında bekleyen rakipleri kontrol etmek için.",purposeEn:"Check the B entrance and opponents holding the Lane side.",video:"PllVZPIDC2I",source:"https://tricks.gg/lineups/ascent/sova/cma77pa5c00e3jeelny9xn1yy"},
 {id:"sova-ascent-a-lobby-site",map:"Ascent",agent:"Sova",ability:"Recon Bolt",side:"Attack",difficulty:"Easy",titleTr:"A girişinden A Site keşif oku",titleEn:"A Lobby → A Site recon",fromTr:"A Lobby — A tarafındaki saldırı başlangıç alanı",fromEn:"A Lobby — attacker entrance before A Main",toTr:"A Site — A bölgesinin tamamına yakın görüş alanı",toEn:"A Site — the main A bombsite area",purposeTr:"A Main'den giriş yapmadan önce A bölgesindeki rakiplerin yerini öğrenmek için.",purposeEn:"Reveal defenders on A before entering through A Main.",video:"QA5ukystxmE",source:"https://tricks.gg/lineups/ascent/sova/cma77u0bx00e9jeelmnkdl9ts"},
 {id:"sova-bind-b-short-site",map:"Bind",agent:"Sova",ability:"Recon Bolt",side:"Attack",difficulty:"Easy",titleTr:"B Short koridorundan B Site taraması",titleEn:"B Short → B Site scan",fromTr:"B Short — B bölgesine giden kısa saldırı koridoru",fromEn:"B Short — the short attacker corridor toward B",toTr:"B Site — B bölgesindeki savunma pozisyonları",toEn:"B Site — defender positions around the B bombsite",purposeTr:"B Short'tan ilerlerken B alanında saklanan rakipleri ortaya çıkarmak için.",purposeEn:"Reveal defenders hiding around B while pushing from B Short.",video:"hoq0gTQbn3o",source:"https://tricks.gg/lineups/bind/sova/cmabouu0500tpjeelzmtseku8"},
 {id:"sova-bind-a-short-double-shock",map:"Bind",agent:"Sova",ability:"Shock Bolt",side:"Attack",difficulty:"Medium",titleTr:"A Short'tan spike kurma noktasına çift şok oku",titleEn:"A Short → A Default double shock",fromTr:"A Short — A bölgesine çıkan kısa koridor",fromEn:"A Short — the short corridor leading to A",toTr:"A Default — A alanında spike'ın sık kurulduğu varsayılan nokta",toEn:"A Default — the common spike planting spot on A",purposeTr:"Spike kurulduktan sonra varsayılan noktadaki rakibi iki Şok Oku ile hasara zorlamak için.",purposeEn:"Use two Shock Bolts to damage an opponent holding the common plant spot.",video:"ShlAt748A3M",source:"https://tricks.gg/lineups/bind/sova/cmabpm0w000uljeellq8cdt3s"},
 {id:"brim-ascent-bmain-corner",map:"Ascent",agent:"Brimstone",ability:"Incendiary",side:"Attack",difficulty:"Easy",titleTr:"B Main'den B Site köşe kurulumuna ateş mermisi",titleEn:"B Main → B Site corner plant molly",fromTr:"B Main — B alanına açılan ana saldırı koridoru",fromEn:"B Main — the main attacker corridor into B",toTr:"B Site köşe kurma noktası — kutuların yanındaki güvenli spike alanı",toEn:"B Site corner plant — the safer plant spot beside the boxes",purposeTr:"Spike köşeye kurulduğunda rakibin çözmesini geciktirmek için Brimstone'un ateş mermisini gönder.",purposeEn:"Send Brimstone's Incendiary to delay an enemy defuse after a corner plant.",video:"oysAet70d2s",source:"https://tricks.gg/lineups/ascent/brimstone/cm6qg8lr6000vjet1ds2tgxdf"},
 {id:"brim-ascent-a-lobby-default",map:"Ascent",agent:"Brimstone",ability:"Incendiary",side:"Attack",difficulty:"Easy",titleTr:"A girişinden A Default spike noktasına ateş mermisi",titleEn:"A Lobby → A Default plant molly",fromTr:"A Lobby — A Main'e bağlanan saldırı başlangıç alanı",fromEn:"A Lobby — attacker area leading into A Main",toTr:"A Default — A Site'taki jeneratör çevresindeki yaygın spike kurma noktası",toEn:"A Default — the common plant spot near the generator on A",purposeTr:"Spike A Default'a kurulduktan sonra Brimstone'un ateş mermisiyle çözmeyi engelle.",purposeEn:"After planting at A Default, use Incendiary to stop the defuse.",video:"taOPLFKZbA8",source:"https://tricks.gg/lineups/ascent/brimstone/cm6qf9ck50003jet19whfxtbo"},
 {id:"brim-ascent-b-lobby-default",map:"Ascent",agent:"Brimstone",ability:"Incendiary",side:"Attack",difficulty:"Easy",titleTr:"B girişinden B Default spike noktasına ateş mermisi",titleEn:"B Lobby → B Default plant molly",fromTr:"B Lobby — B Main öncesindeki B saldırı alanı",fromEn:"B Lobby — the B attacker area before B Main",toTr:"B Default — B Site'taki kutuların önündeki yaygın spike kurma noktası",toEn:"B Default — the common plant spot in front of the boxes on B",purposeTr:"B Default'a kurulan spike'ı çözmeye çalışan rakibi Brimstone'un ateş mermisiyle durdur.",purposeEn:"Stop an enemy defusing at B Default with Brimstone's Incendiary.",video:"pPmBEfqKAbo",source:"https://tricks.gg/lineups/ascent/brimstone/cm6qg49sn000rjet13ez4wilh"},
 {id:"brim-ascent-wine-a-default",map:"Ascent",agent:"Brimstone",ability:"Incendiary",side:"Attack",difficulty:"Easy",titleTr:"A Wine'dan A Default spike noktasına ateş mermisi",titleEn:"A Wine → A Default plant molly",fromTr:"A Wine — A Site'a bağlanan şarap mahzeni geçidi",fromEn:"A Wine — the wine-cellar passage connected to A Site",toTr:"A Default — A Site jeneratörünün yanındaki yaygın spike noktası",toEn:"A Default — the common plant spot beside the A Site generator",purposeTr:"A Wine tarafında güvenli kalıp spike kurulduktan sonra A Default'a ateş mermisi gönder.",purposeEn:"Stay safe near A Wine and send Incendiary to A Default after the plant.",video:"t9kw9RPD93Q",source:"https://tricks.gg/lineups/ascent/brimstone/cm6qgmu73001bjet1xybtqx8n"},
 {id:"brim-ascent-bmain-default-far",map:"Ascent",agent:"Brimstone",ability:"Incendiary",side:"Attack",difficulty:"Easy",titleTr:"B Main'den uzak B Default atışı",titleEn:"B Main → B Default long-range molly",fromTr:"B Main — B Site girişinden önceki uzun koridor",fromEn:"B Main — the long corridor before entering B Site",toTr:"B Default — B Site kutularının önündeki standart spike kurma noktası",toEn:"B Default — the standard plant spot in front of the B Site boxes",purposeTr:"B Main'den daha geride kalarak B Default'a ateş mermisi gönder; spike çözülmesini geciktir.",purposeEn:"Throw from farther back in B Main to delay a defuse at B Default.",video:"OQQjll7mywI",source:"https://tricks.gg/lineups/ascent/brimstone/cm6qgcpi2000zjet1lghw8jvs"}
,
 {id:"sova-ascent-extra-1",map:"Ascent",agent:"Sova",ability:"Recon Bolt",side:"Attack",difficulty:"Easy",titleTr:"A Main keşif oku",titleEn:"A Main recon",fromTr:"Atış başlangıç noktası videoda gösterilir",fromEn:"Starting position shown in the video",toTr:"A Site",toEn:"A Site",purposeTr:"Tseeky'nin Ascent 2026 Sova rehberindeki A Main to A Site atışı.",purposeEn:"A Main to A Site throw from Tseeky's Ascent 2026 Sova guide.",video:"MMni5F7Pfl0",videoStart:328,source:"https://www.youtube.com/watch?v=MMni5F7Pfl0&t=328s"},
 {id:"sova-ascent-extra-2",map:"Ascent",agent:"Sova",ability:"Recon Bolt",side:"Attack",difficulty:"Easy",titleTr:"A Wine keşif oku",titleEn:"A Wine recon",fromTr:"Atış başlangıç noktası videoda gösterilir",fromEn:"Starting position shown in the video",toTr:"A Site",toEn:"A Site",purposeTr:"Tseeky'nin Ascent 2026 Sova rehberindeki A Wine to A Site atışı.",purposeEn:"A Wine to A Site throw from Tseeky's Ascent 2026 Sova guide.",video:"MMni5F7Pfl0",videoStart:345,source:"https://www.youtube.com/watch?v=MMni5F7Pfl0&t=345s"},
 {id:"sova-ascent-extra-3",map:"Ascent",agent:"Sova",ability:"Recon Bolt",side:"Attack",difficulty:"Easy",titleTr:"A Site yakın alan taraması",titleEn:"A Site Close scan",fromTr:"Atış başlangıç noktası videoda gösterilir",fromEn:"Starting position shown in the video",toTr:"A Site Close",toEn:"A Site Close",purposeTr:"Tseeky'nin Ascent 2026 Sova rehberindeki A Site Close reveal atışı.",purposeEn:"A Site Close reveal throw from Tseeky's Ascent 2026 Sova guide.",video:"MMni5F7Pfl0",videoStart:362,source:"https://www.youtube.com/watch?v=MMni5F7Pfl0&t=362s"},
 {id:"sova-ascent-extra-4",map:"Ascent",agent:"Sova",ability:"Recon Bolt",side:"Attack",difficulty:"Medium",titleTr:"A Site 2 güçlü keşif oku",titleEn:"A Site 2 God Arrow",fromTr:"Atış başlangıç noktası videoda gösterilir",fromEn:"Starting position shown in the video",toTr:"A Site",toEn:"A Site",purposeTr:"Tseeky'nin Ascent 2026 Sova rehberindeki A Site high reveal atışı.",purposeEn:"A Site high reveal throw from Tseeky's Ascent 2026 Sova guide.",video:"MMni5F7Pfl0",videoStart:379,source:"https://www.youtube.com/watch?v=MMni5F7Pfl0&t=379s"},
 {id:"sova-ascent-extra-5",map:"Ascent",agent:"Sova",ability:"Recon Bolt",side:"Attack",difficulty:"Hard",titleTr:"A Site 3 gizli keşif oku",titleEn:"A Site 3 Hidden Arrow",fromTr:"Atış başlangıç noktası videoda gösterilir",fromEn:"Starting position shown in the video",toTr:"A Site",toEn:"A Site",purposeTr:"Tseeky'nin Ascent 2026 Sova rehberindeki A Site hidden reveal atışı.",purposeEn:"A Site hidden reveal throw from Tseeky's Ascent 2026 Sova guide.",video:"MMni5F7Pfl0",videoStart:399,source:"https://www.youtube.com/watch?v=MMni5F7Pfl0&t=399s"},
 {id:"sova-ascent-extra-6",map:"Ascent",agent:"Sova",ability:"Recon Bolt",side:"Attack",difficulty:"Medium",titleTr:"A Site 4 basit keşif oku",titleEn:"A Site 4 Simple Arrow",fromTr:"Atış başlangıç noktası videoda gösterilir",fromEn:"Starting position shown in the video",toTr:"A Site",toEn:"A Site",purposeTr:"Tseeky'nin Ascent 2026 Sova rehberindeki A Site wide reveal atışı.",purposeEn:"A Site wide reveal throw from Tseeky's Ascent 2026 Sova guide.",video:"MMni5F7Pfl0",videoStart:418,source:"https://www.youtube.com/watch?v=MMni5F7Pfl0&t=418s"},
 {id:"sova-ascent-extra-7",map:"Ascent",agent:"Sova",ability:"Recon Bolt",side:"Attack",difficulty:"Hard",titleTr:"A Site 6 spike sonrası ani keşif",titleEn:"A Site 6 Post-Plant Pop Recon",fromTr:"Atış başlangıç noktası videoda gösterilir",fromEn:"Starting position shown in the video",toTr:"A Site post-plant",toEn:"A Site post-plant",purposeTr:"Tseeky'nin Ascent 2026 Sova rehberindeki A Site post-plant pop reveal atışı.",purposeEn:"A Site post-plant pop reveal throw from Tseeky's Ascent 2026 Sova guide.",video:"MMni5F7Pfl0",videoStart:455,source:"https://www.youtube.com/watch?v=MMni5F7Pfl0&t=455s"},
 {id:"sova-ascent-extra-8",map:"Ascent",agent:"Sova",ability:"Recon Bolt",side:"Attack",difficulty:"Medium",titleTr:"A Tree keşif oku",titleEn:"A Tree Recon",fromTr:"Atış başlangıç noktası videoda gösterilir",fromEn:"Starting position shown in the video",toTr:"A Tree",toEn:"A Tree",purposeTr:"Tseeky'nin Ascent 2026 Sova rehberindeki A Tree split reveal atışı.",purposeEn:"A Tree split reveal throw from Tseeky's Ascent 2026 Sova guide.",video:"MMni5F7Pfl0",videoStart:473,source:"https://www.youtube.com/watch?v=MMni5F7Pfl0&t=473s"},
 {id:"sova-ascent-extra-9",map:"Ascent",agent:"Sova",ability:"Shock Bolt",side:"Attack",difficulty:"Hard",titleTr:"A Heaven duvar arkası şok oku",titleEn:"A Heaven Wallbang Shock",fromTr:"Atış başlangıç noktası videoda gösterilir",fromEn:"Starting position shown in the video",toTr:"A Heaven",toEn:"A Heaven",purposeTr:"Tseeky'nin Ascent 2026 Sova rehberindeki A Heaven wallbang atışı.",purposeEn:"A Heaven wallbang throw from Tseeky's Ascent 2026 Sova guide.",video:"MMni5F7Pfl0",videoStart:495,source:"https://www.youtube.com/watch?v=MMni5F7Pfl0&t=495s"},
 {id:"sova-ascent-extra-13",map:"Ascent",agent:"Sova",ability:"Recon Bolt",side:"Defense",difficulty:"Easy",titleTr:"Savunma A Main hızlı bilgi oku",titleEn:"DEF A Main Fast Info",fromTr:"Atış başlangıç noktası videoda gösterilir",fromEn:"Starting position shown in the video",toTr:"A Main",toEn:"A Main",purposeTr:"Tseeky'nin Ascent 2026 Sova rehberindeki A Main early info atışı.",purposeEn:"A Main early info throw from Tseeky's Ascent 2026 Sova guide.",video:"MMni5F7Pfl0",videoStart:6,source:"https://www.youtube.com/watch?v=MMni5F7Pfl0&t=6s"},
 {id:"sova-ascent-extra-14",map:"Ascent",agent:"Sova",ability:"Recon Bolt",side:"Defense",difficulty:"Hard",titleTr:"Savunma A Main ulti kombosu",titleEn:"DEF A Main Ultimate Combo",fromTr:"Atış başlangıç noktası videoda gösterilir",fromEn:"Starting position shown in the video",toTr:"A Main",toEn:"A Main",purposeTr:"Tseeky'nin Ascent 2026 Sova rehberindeki A Main ultimate combo atışı.",purposeEn:"A Main ultimate combo throw from Tseeky's Ascent 2026 Sova guide.",video:"MMni5F7Pfl0",videoStart:22,source:"https://www.youtube.com/watch?v=MMni5F7Pfl0&t=22s"},
 {id:"sova-ascent-extra-15",map:"Ascent",agent:"Sova",ability:"Recon Bolt",side:"Defense",difficulty:"Hard",titleTr:"Savunma A Lobby / Mid üstü güçlü keşif oku",titleEn:"DEF A Lobby / Top Mid God Arrow",fromTr:"Atış başlangıç noktası videoda gösterilir",fromEn:"Starting position shown in the video",toTr:"A Lobby + Top Mid",toEn:"A Lobby + Top Mid",purposeTr:"Tseeky'nin Ascent 2026 Sova rehberindeki A Lobby / Top Mid info atışı.",purposeEn:"A Lobby / Top Mid info throw from Tseeky's Ascent 2026 Sova guide.",video:"MMni5F7Pfl0",videoStart:67,source:"https://www.youtube.com/watch?v=MMni5F7Pfl0&t=67s"},
 {id:"fade-ascent-video-1",map:"Ascent",agent:"Fade",ability:"Haunt",side:"Attack",difficulty:"Easy",titleTr:"A Site 1 yakın açı",titleEn:"A Site 1 Close",fromTr:"Atış başlangıç noktası videoda gösterilir",fromEn:"Starting position shown in the video",toTr:"A Site Close",toEn:"A Site Close",purposeTr:"Tseeky Ascent 2026 Fade rehberindeki Haunt atışı.",purposeEn:"Haunt lineup from the Tseeky Ascent 2026 Fade guide.",video:"dgijTLxlLC4",videoStart:6,source:"https://www.youtube.com/watch?v=dgijTLxlLC4&t=6s"},
 {id:"fade-ascent-video-2",map:"Ascent",agent:"Fade",ability:"Haunt",side:"Attack",difficulty:"Easy",titleTr:"A Site 2 yüksek açı",titleEn:"A Site 2 High",fromTr:"Atış başlangıç noktası videoda gösterilir",fromEn:"Starting position shown in the video",toTr:"A Site",toEn:"A Site",purposeTr:"Tseeky'nin Ascent 2026 Fade rehberindeki Haunt atışı.",purposeEn:"Haunt lineup from Tseeky's Ascent 2026 Fade guide.",video:"dgijTLxlLC4",videoStart:25,source:"https://www.youtube.com/watch?v=dgijTLxlLC4&t=25s"},
 {id:"fade-ascent-video-3",map:"Ascent",agent:"Fade",ability:"Haunt",side:"Attack",difficulty:"Easy",titleTr:"A Site 3",titleEn:"A Site 3",fromTr:"Atış başlangıç noktası videoda gösterilir",fromEn:"Starting position shown in the video",toTr:"A Site",toEn:"A Site",purposeTr:"Tseeky'nin Ascent 2026 Fade rehberindeki Haunt atışı.",purposeEn:"Haunt lineup from Tseeky's Ascent 2026 Fade guide.",video:"dgijTLxlLC4",videoStart:45,source:"https://www.youtube.com/watch?v=dgijTLxlLC4&t=45s"},
 {id:"fade-ascent-video-4",map:"Ascent",agent:"Fade",ability:"Haunt",side:"Attack",difficulty:"Easy",titleTr:"A Site 4 basit",titleEn:"A Site 4 Simple",fromTr:"Atış başlangıç noktası videoda gösterilir",fromEn:"Starting position shown in the video",toTr:"A Site",toEn:"A Site",purposeTr:"Tseeky'nin Ascent 2026 Fade rehberindeki Haunt atışı.",purposeEn:"Haunt lineup from Tseeky's Ascent 2026 Fade guide.",video:"dgijTLxlLC4",videoStart:72,source:"https://www.youtube.com/watch?v=dgijTLxlLC4&t=72s"},
 {id:"fade-ascent-video-5",map:"Ascent",agent:"Fade",ability:"Haunt",side:"Attack",difficulty:"Medium",titleTr:"A Site 5 Wine tarafı",titleEn:"A Site 5 Wine",fromTr:"Atış başlangıç noktası videoda gösterilir",fromEn:"Starting position shown in the video",toTr:"A Site Wine",toEn:"A Site Wine",purposeTr:"Tseeky'nin Ascent 2026 Fade rehberindeki Haunt atışı.",purposeEn:"Haunt lineup from Tseeky's Ascent 2026 Fade guide.",video:"dgijTLxlLC4",videoStart:88,source:"https://www.youtube.com/watch?v=dgijTLxlLC4&t=88s"},
 {id:"fade-ascent-video-6",map:"Ascent",agent:"Fade",ability:"Haunt",side:"Attack",difficulty:"Hard",titleTr:"A Site 6 Tree / Site",titleEn:"A Site 6 Tree / Site",fromTr:"Atış başlangıç noktası videoda gösterilir",fromEn:"Starting position shown in the video",toTr:"A Tree / A Site",toEn:"A Tree / A Site",purposeTr:"Tseeky'nin Ascent 2026 Fade rehberindeki Haunt atışı.",purposeEn:"Haunt lineup from Tseeky's Ascent 2026 Fade guide.",video:"dgijTLxlLC4",videoStart:105,source:"https://www.youtube.com/watch?v=dgijTLxlLC4&t=105s"},
 {id:"fade-ascent-video-7",map:"Ascent",agent:"Fade",ability:"Haunt",side:"Attack",difficulty:"Medium",titleTr:"A Main",titleEn:"A Main",fromTr:"Atış başlangıç noktası videoda gösterilir",fromEn:"Starting position shown in the video",toTr:"A Main",toEn:"A Main",purposeTr:"Tseeky'nin Ascent 2026 Fade rehberindeki Haunt atışı.",purposeEn:"Haunt lineup from Tseeky's Ascent 2026 Fade guide.",video:"dgijTLxlLC4",videoStart:125,source:"https://www.youtube.com/watch?v=dgijTLxlLC4&t=125s"},
 {id:"fade-ascent-video-8",map:"Ascent",agent:"Fade",ability:"Haunt",side:"Attack",difficulty:"Easy",titleTr:"A Heaven 1 basit spike sonrası",titleEn:"A Heaven 1 Simple Post-Plant",fromTr:"Atış başlangıç noktası videoda gösterilir",fromEn:"Starting position shown in the video",toTr:"A Heaven",toEn:"A Heaven",purposeTr:"Tseeky'nin Ascent 2026 Fade rehberindeki Haunt atışı.",purposeEn:"Haunt lineup from Tseeky's Ascent 2026 Fade guide.",video:"dgijTLxlLC4",videoStart:142,source:"https://www.youtube.com/watch?v=dgijTLxlLC4&t=142s"},
 {id:"fade-ascent-video-9",map:"Ascent",agent:"Fade",ability:"Haunt",side:"Defense",difficulty:"Easy",titleTr:"Savunma A Main hızlı",titleEn:"DEF A Main Fast",fromTr:"Atış başlangıç noktası videoda gösterilir",fromEn:"Starting position shown in the video",toTr:"A Main",toEn:"A Main",purposeTr:"Tseeky'nin Ascent 2026 Fade rehberindeki Haunt atışı.",purposeEn:"Haunt lineup from Tseeky's Ascent 2026 Fade guide.",video:"dgijTLxlLC4",videoStart:317,source:"https://www.youtube.com/watch?v=dgijTLxlLC4&t=317s"},
 {id:"fade-ascent-video-10",map:"Ascent",agent:"Fade",ability:"Haunt",side:"Defense",difficulty:"Easy",titleTr:"Savunma A Main 2 Garden",titleEn:"DEF A Main 2 Garden",fromTr:"Atış başlangıç noktası videoda gösterilir",fromEn:"Starting position shown in the video",toTr:"A Main / Garden",toEn:"A Main / Garden",purposeTr:"Tseeky'nin Ascent 2026 Fade rehberindeki Haunt atışı.",purposeEn:"Haunt lineup from Tseeky's Ascent 2026 Fade guide.",video:"dgijTLxlLC4",videoStart:336,source:"https://www.youtube.com/watch?v=dgijTLxlLC4&t=336s"},
 {id:"fade-ascent-video-11",map:"Ascent",agent:"Fade",ability:"Haunt",side:"Defense",difficulty:"Easy",titleTr:"Savunma A Main 3 Tree",titleEn:"DEF A Main 3 Tree",fromTr:"Atış başlangıç noktası videoda gösterilir",fromEn:"Starting position shown in the video",toTr:"A Main / Tree",toEn:"A Main / Tree",purposeTr:"Tseeky'nin Ascent 2026 Fade rehberindeki Haunt atışı.",purposeEn:"Haunt lineup from Tseeky's Ascent 2026 Fade guide.",video:"dgijTLxlLC4",videoStart:354,source:"https://www.youtube.com/watch?v=dgijTLxlLC4&t=354s"},
 {id:"fade-ascent-video-12",map:"Ascent",agent:"Fade",ability:"Haunt",side:"Defense",difficulty:"Easy",titleTr:"Savunma A retake 1 yüksek",titleEn:"DEF A Retake 1 High",fromTr:"Atış başlangıç noktası videoda gösterilir",fromEn:"Starting position shown in the video",toTr:"A Site retake",toEn:"A Site retake",purposeTr:"Tseeky'nin Ascent 2026 Fade rehberindeki Haunt atışı.",purposeEn:"Haunt lineup from Tseeky's Ascent 2026 Fade guide.",video:"dgijTLxlLC4",videoStart:372,source:"https://www.youtube.com/watch?v=dgijTLxlLC4&t=372s"}
].filter(item=>item.map==="Ascent");
const LINEUP_ASSETS={
 Sova:{portrait:"https://media.valorant-api.com/agents/320b2a48-4d9b-a075-30f1-1f93a9b638fa/fullportrait.png",icon:"https://media.valorant-api.com/agents/320b2a48-4d9b-a075-30f1-1f93a9b638fa/displayicon.png"},
 Fade:{portrait:"https://media.valorant-api.com/agents/dade69b4-4f5a-8528-247b-219e5a1facd6/fullportrait.png",icon:"https://media.valorant-api.com/agents/dade69b4-4f5a-8528-247b-219e5a1facd6/displayicon.png"},
 Brimstone:{portrait:"https://media.valorant-api.com/agents/9f0d8ba9-4140-b941-57d3-a7ad57c6b417/fullportrait.png",icon:"https://media.valorant-api.com/agents/9f0d8ba9-4140-b941-57d3-a7ad57c6b417/displayicon.png"}
};
const LINEUP_ABILITY_ASSETS={
 "Haunt":"https://media.valorant-api.com/agents/dade69b4-4f5a-8528-247b-219e5a1facd6/abilities/ability2/displayicon.png",
 "Recon Bolt":"https://media.valorant-api.com/agents/320b2a48-4d9b-a075-30f1-1f93a9b638fa/abilities/ability2/displayicon.png",
 "Shock Bolt":"https://media.valorant-api.com/agents/320b2a48-4d9b-a075-30f1-1f93a9b638fa/abilities/ability1/displayicon.png",
 "Incendiary":"https://media.valorant-api.com/agents/9f0d8ba9-4140-b941-57d3-a7ad57c6b417/abilities/ability1/displayicon.png"
};
const LINEUP_MAP_ASSETS={
 Ascent:"https://media.valorant-api.com/maps/7eaecc1b-4337-bbf6-6ab9-04b8f06b3319/displayicon.png",
 Bind:"https://media.valorant-api.com/maps/2c9d57ec-4431-9c5e-2939-8f9ef6dd5cba/displayicon.png",
 Haven:"https://media.valorant-api.com/maps/2bee0dc9-4ffe-519b-1cbd-7fbe763a6047/displayicon.png",
 Split:"https://media.valorant-api.com/maps/d960549e-485c-e861-8d71-aa9d1aed12a2/displayicon.png",
 Icebox:"https://media.valorant-api.com/maps/e2ad5c54-4114-a870-9641-8ea21279579a/displayicon.png",
 Breeze:"https://media.valorant-api.com/maps/6add3f4f-4eb4-4f36-9a16-7a1ab1f4b1e2/displayicon.png",
 Fracture:"https://media.valorant-api.com/maps/b529448b-4d60-346e-e89e-00a4c527a405/displayicon.png",
 Pearl:"https://media.valorant-api.com/maps/fd267378-4d1d-484f-ff52-77821ed10dc2/displayicon.png",
 Lotus:"https://media.valorant-api.com/maps/2fe4ed3a-450a-948b-6d6b-e89c9e0d4dba/displayicon.png",
 Sunset:"https://media.valorant-api.com/maps/92584fbe-486a-b1b2-9faa-39b0f486b498/displayicon.png",
 Abyss:"https://media.valorant-api.com/maps/224b0a95-48b9-f703-1bd8-67aca101a61f/displayicon.png",
 Corrode:"",
 Summit:""
};

const LINEUP_MAP_BACKGROUNDS={
 Ascent:"https://media.valorant-api.com/maps/7eaecc1b-4337-bbf6-6ab9-04b8f06b3319/splash.png",
 Bind:"https://media.valorant-api.com/maps/2c9d57ec-4431-9c5e-2939-8f9ef6dd5cba/splash.png",
 Haven:"https://media.valorant-api.com/maps/2bee0dc9-4ffe-519b-1cbd-7fbe763a6047/splash.png",
 Split:"https://media.valorant-api.com/maps/d960549e-485c-e861-8d71-aa9d1aed12a2/splash.png",
 Icebox:"https://media.valorant-api.com/maps/e2ad5c54-4114-a870-9641-8ea21279579a/splash.png",
 Breeze:"https://media.valorant-api.com/maps/6add3f4f-4eb4-4f36-9a16-7a1ab1f4b1e2/splash.png",
 Fracture:"https://media.valorant-api.com/maps/b529448b-4d60-346e-e89e-00a4c527a405/splash.png",
 Pearl:"https://media.valorant-api.com/maps/fd267378-4d1d-484f-ff52-77821ed10dc2/splash.png",
 Lotus:"https://media.valorant-api.com/maps/2fe4ed3a-450a-948b-6d6b-e89c9e0d4dba/splash.png",
 Sunset:"https://media.valorant-api.com/maps/92584fbe-486a-b1b2-9faa-39b0f486b498/splash.png",
 Abyss:"https://media.valorant-api.com/maps/224b0a95-48b9-f703-1bd8-67aca101a61f/splash.png",
 Corrode:"",
 Summit:""
};
function lineupIsTR(){return typeof lang!=="undefined"&&lang==="tr"}
function lineupText(tr,en){return lineupIsTR()?tr:en}
function lineupEscape(value){return String(value??"").replace(/[&<>"']/g,ch=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]))}
const LINEUP_MAP_ORDER=["Ascent","Abyss","Bind","Breeze","Corrode","Fracture","Haven","Icebox","Lotus","Pearl","Split","Summit","Sunset"];
function lineupMaps(){return LINEUP_MAP_ORDER}
async function loadLineupMapArtwork(){try{const response=await fetch("https://valorant-api.com/v1/maps");if(!response.ok)throw new Error("Map artwork unavailable");const payload=await response.json();for(const map of payload.data||[]){if(LINEUP_MAP_ORDER.includes(map.displayName)){if(map.displayIcon)LINEUP_MAP_ASSETS[map.displayName]=map.displayIcon;if(map.splash)LINEUP_MAP_BACKGROUNDS[map.displayName]=map.splash;}}renderLineupMapPicker();}catch(error){console.warn("Lineup map artwork fallback:",error.message)}}

function lineupAgents(map){return [...new Set(LINEUP_DATA.filter(x=>!map||x.map===map).map(x=>x.agent))].sort((a,b)=>a.localeCompare(b))}
function lineupRouteLabel(x){return {from:lineupIsTR()?x.fromTr:x.fromEn,to:lineupIsTR()?x.toTr:x.toEn}}
function lineupDifficultyLabel(level){return ({Easy:lineupText("Kolay","Easy"),Medium:lineupText("Orta","Medium"),Hard:lineupText("Zor","Hard"),Pro:"Pro"})[level]||level}
function lineupAbilityName(ability){return ability==="Incendiary"?lineupText("Yakıcı ateş mermisi","Incendiary fire molly"):ability==="Recon Bolt"?lineupText("Keşif Oku","Recon Bolt"):ability==="Haunt"?lineupText("Pusu Küresi","Haunt"):lineupText("Şok Oku","Shock Bolt")}
function lineupSelectedMap(){return document.getElementById("lineupMapPicker")?.dataset.selectedMap||""}
function lineupSelectedAgent(){return document.getElementById("lineupAgentPicker")?.dataset.selectedAgent||""}
function lineupSide(){return document.getElementById("lineupSideToggle")?.getAttribute("aria-checked")==="true"?"Defense":"Attack"}
function renderLineupMapPicker(){
 const host=document.getElementById("lineupMapPicker");if(!host)return;
 const selected=lineupSelectedMap(),maps=lineupMaps(),visibleMaps=selected?[selected]:maps;
 host.innerHTML=visibleMaps.map((map,index)=>{
  const active=map===selected,available=map==="Ascent",bg=LINEUP_MAP_BACKGROUNDS[map]||LINEUP_MAP_ASSETS[map]||"";
  return '<button type="button" class="lineup-map-tile'+(active?' is-selected':'')+(available?'':' is-locked')+'" data-map="'+lineupEscape(map)+'" data-available="'+available+'" style="--map-art:url(&quot;'+bg+'&quot;)" aria-pressed="'+active+'" aria-disabled="'+(!available)+'"><span class="lineup-map-bracket bracket-tl"></span><span class="lineup-map-bracket bracket-tr"></span><span class="lineup-map-bracket bracket-bl"></span><span class="lineup-map-bracket bracket-br"></span><img src="'+(LINEUP_MAP_ASSETS[map]||"")+'" alt="" loading="lazy"><span class="lineup-map-title">'+lineupEscape(map)+'</span><span class="lineup-map-underline"></span>'+(available?'':'<span class="lineup-map-lock">×</span>')+'</button>';
 }).join("");
}
function renderLineupAgentPicker(){
 const host=document.getElementById("lineupAgentPicker"),panel=document.getElementById("lineupAgentPanel");if(!host||!panel)return;
 const map=lineupSelectedMap(),selected=lineupSelectedAgent();
 panel.classList.toggle("is-open",!!map);panel.setAttribute("aria-hidden",String(!map));
 if(!map){host.innerHTML="";return}
 host.innerHTML=lineupAgents(map).map(agent=>{
  const asset=LINEUP_ASSETS[agent],active=agent===selected;
  if(!asset)return "";
  return '<button type="button" class="lineup-agent-choice'+(active?' is-selected':'')+'" data-agent="'+lineupEscape(agent)+'" aria-pressed="'+active+'"><img src="'+asset.portrait+'" alt="" loading="lazy"><span>'+lineupEscape(agent)+'</span><i></i></button>';
 }).join("");
}
function lineupSortDescription(sort){
 const labels={
  recommended:lineupText("Önerilen: kaynakta listelenen sırayı korur.","Recommended: keeps the source listing order."),
  az:lineupText("Ajan adlarına göre alfabetik sıralar.","Sorts alphabetically by agent name."),
  name:lineupText("Lineup başlıklarını A'dan Z'ye sıralar.","Sorts lineup titles from A to Z."),
  target:lineupText("Yeteneklerin hedef bölgelerine göre sıralar.","Sorts by the ability landing / target location.")
 };
 const el=document.getElementById("lineupSortHelp");if(el)el.textContent=labels[sort]||labels.recommended;
}
function renderLineups(){
 const grid=document.getElementById("lineupGrid");if(!grid)return;
 const map=lineupSelectedMap(),agent=lineupSelectedAgent(),side=lineupSide(),sort=document.getElementById("lineupSort")?.value||"recommended";
 const search=(document.getElementById("lineupSearch")?.value||"").trim().toLocaleLowerCase(lineupIsTR()?"tr-TR":"en-US");
 let list=LINEUP_DATA.filter(x=>(!map||x.map===map)&&(!agent||x.agent===agent)&&x.side===side&&(!search||[x.titleTr,x.titleEn,x.map,x.agent,x.ability,x.fromTr,x.fromEn,x.toTr,x.toEn,x.purposeTr,x.purposeEn].join(" ").toLocaleLowerCase(lineupIsTR()?"tr-TR":"en-US").includes(search)));
 if(sort==="az")list.sort((a,b)=>a.agent.localeCompare(b.agent));
 else if(sort==="name")list.sort((a,b)=>(lineupIsTR()?a.titleTr:a.titleEn).localeCompare(lineupIsTR()?b.titleTr:b.titleEn));
 else if(sort==="target")list.sort((a,b)=>(lineupIsTR()?a.toTr:a.toEn).localeCompare(lineupIsTR()?b.toTr:b.toEn));
 const total=document.getElementById("lineupTotal"),maps=document.getElementById("lineupMapCount"),agents=document.getElementById("lineupAgentCount"),count=document.getElementById("lineupResultCount");
 if(total)total.textContent=LINEUP_DATA.length;
 if(maps)maps.textContent=lineupMaps().length;
 if(agents)agents.textContent=new Set(LINEUP_DATA.map(x=>x.agent)).size;
 if(count)count.textContent=lineupText(list.length+" sonuç",list.length+" results");
 if(!list.length){grid.innerHTML='<div class="lineup-empty"><strong>'+lineupText("Bu seçimlerle lineup bulunamadı.","No lineups match these selections.")+'</strong><span>'+lineupText("Harita, ajan, taraf veya arama ifadesini değiştir.","Try another map, agent, side or search term.")+'</span></div>';return}
 grid.innerHTML=list.map(x=>{
  const tr=lineupIsTR(),asset=LINEUP_ASSETS[x.agent],route=lineupRouteLabel(x);
  const title=tr?x.titleTr:x.titleEn,purpose=tr?x.purposeTr:x.purposeEn;
  const sideLabel=x.side==="Attack"?lineupText("Saldırı","Attacker"):lineupText("Savunma","Defender");
  const abilityDesc=x.ability==="Incendiary"?lineupText("Yere düştüğünde ateş alanı oluşturarak hasar verir.","Creates a damaging fire zone on impact."):x.ability==="Recon Bolt"?lineupText("Yere tutunur ve görüş alanındaki rakipleri tarar.","Sticks to a surface and scans enemies in line of sight."):x.ability==="Haunt"?lineupText("Yüzeye tutunur ve görüş alanındaki rakiplerin izini ortaya çıkarır.","Lands on a surface and reveals trails of enemies in its line of sight."):lineupText("Çarptığı yerde patlayarak hasar verir.","Explodes on impact and deals damage.");
  const thumb="https://img.youtube.com/vi/"+x.video+"/hqdefault.jpg";
  return '<article class="lineup-card"><div class="lineup-card-topline"><span class="lineup-map-name">'+lineupEscape(x.map)+'</span><span class="lineup-side-tag">'+lineupEscape(sideLabel)+'</span><span class="lineup-difficulty difficulty-'+x.difficulty.toLowerCase()+'">'+lineupEscape(lineupDifficultyLabel(x.difficulty))+'</span></div><div class="lineup-identity"><div class="lineup-agent-portrait"><img src="'+asset.portrait+'" alt="'+lineupEscape(x.agent)+' '+lineupText("ajan görseli","agent portrait")+'" loading="lazy"></div><div class="lineup-agent-copy"><span>'+lineupText("AJAN / AGENT","AGENT")+'</span><h3>'+lineupEscape(x.agent)+'</h3><div class="lineup-ability-row"><img src="'+LINEUP_ABILITY_ASSETS[x.ability]+'" alt="'+lineupEscape(x.ability)+' '+lineupText("yetenek ikonu","ability icon")+'" loading="lazy"><div><b>'+lineupEscape(lineupAbilityName(x.ability))+'</b><small>'+lineupEscape(x.ability)+'</small></div></div></div><div class="lineup-map-preview"><img src="'+LINEUP_MAP_ASSETS[x.map]+'" alt="'+lineupEscape(x.map)+' '+lineupText("harita planı","map layout")+'" loading="lazy"><strong>'+lineupEscape(x.map)+'</strong><small>'+lineupText("KUŞBAKIŞI HARİTA","TACTICAL MAP")+'</small></div></div><h4 class="lineup-title">'+lineupEscape(title)+'</h4><p class="lineup-purpose">'+lineupEscape(purpose)+'</p><div class="lineup-route-visual"><div class="lineup-route-point"><span>'+lineupText("NEREDEN ATILIR?","THROW FROM")+'</span><b>'+lineupEscape(route.from)+'</b></div><div class="lineup-route-arrow">➜</div><div class="lineup-route-point target"><span>'+lineupText("NEREYE GİDER?","LANDS AT")+'</span><b>'+lineupEscape(route.to)+'</b></div></div><div class="lineup-ability-explain"><img src="'+LINEUP_ABILITY_ASSETS[x.ability]+'" alt="" loading="lazy"><span>'+lineupEscape(abilityDesc)+'</span></div><div class="lineup-video-wrap" data-video-id="'+x.video+'" data-video-start="'+(x.videoStart||0)+'"><button class="lineup-video-poster" type="button" aria-label="'+lineupText("Lineup videosunu oynat","Play lineup video")+'"><img src="'+thumb+'" alt="'+lineupEscape(title)+' '+lineupText("video kapağı","video thumbnail")+'" loading="lazy"><span class="lineup-play-button">▶</span><span class="lineup-watch-label">'+lineupText("Lineup videosunu izle","Watch lineup video")+'</span></button></div><div class="lineup-card-footer"><span>'+lineupText("Video kaynağı: "+(x.source.includes("youtube.com")?"YouTube / Tseeky":"Tricks.gg"),"Video source: "+(x.source.includes("youtube.com")?"YouTube / Tseeky":"Tricks.gg"))+'</span><a href="'+x.source+'" target="_blank" rel="noopener noreferrer">'+lineupText("Kaynak rehber","Source guide")+' ↗</a></div></article>';
 }).join("");
}
function refreshLineupsLanguage(){
 const page=document.getElementById("lineups");if(!page)return;
 const search=document.getElementById("lineupSearch");
 if(search)search.placeholder=lineupText(search.dataset.trPlaceholder||"Bölge, ajan veya yetenek ara",search.dataset.enPlaceholder||"Search location, agent or ability");
 const sideButton=document.getElementById("lineupSideToggle");if(sideButton){const spans=sideButton.querySelectorAll(".lineup-switch-state");if(spans.length===2){spans[0].textContent=lineupText("SALDIRAN","ATTACKER");spans[1].textContent=lineupText("SAVUNAN","DEFENDER");}}
 renderLineupMapPicker();renderLineupAgentPicker();lineupSortDescription(document.getElementById("lineupSort")?.value||"recommended");renderLineups();
}
document.addEventListener("DOMContentLoaded",()=>{
 const mapPicker=document.getElementById("lineupMapPicker"),agentPicker=document.getElementById("lineupAgentPicker");
 renderLineupMapPicker();renderLineupAgentPicker();loadLineupMapArtwork();
 mapPicker?.addEventListener("click",event=>{
  const tile=event.target.closest("[data-map]");if(!tile)return;if(tile.dataset.available!=="true"){const n=document.getElementById("lineupMapNotice");if(n)n.hidden=false;return;}
  const host=document.getElementById("lineupMapPicker"),agentHost=document.getElementById("lineupAgentPicker");
  const next=tile.dataset.map,current=host.dataset.selectedMap||"";
  host.dataset.selectedMap=current===next?"":next;
  agentHost.dataset.selectedAgent="";
  renderLineupMapPicker();renderLineupAgentPicker();renderLineups();
  if(host.dataset.selectedMap)document.getElementById("lineupAgentPanel")?.scrollIntoView({behavior:"smooth",block:"nearest"});
 });
 agentPicker?.addEventListener("click",event=>{
  const tile=event.target.closest("[data-agent]");if(!tile)return;
  const host=document.getElementById("lineupAgentPicker"),next=tile.dataset.agent;
  host.dataset.selectedAgent=(host.dataset.selectedAgent||"")===next?"":next;
  renderLineupAgentPicker();renderLineups();
 });
 document.getElementById("lineupClearAgent")?.addEventListener("click",()=>{
  const host=document.getElementById("lineupAgentPicker");if(host)host.dataset.selectedAgent="";
  renderLineupAgentPicker();renderLineups();
 });
 document.getElementById("lineupSideToggle")?.addEventListener("click",event=>{
  const button=event.currentTarget,on=button.getAttribute("aria-checked")!=="true";
  button.setAttribute("aria-checked",String(on));
  const label=document.getElementById("lineupSideValue");
  if(label)label.textContent=on?lineupText("SAVUNMA","DEFENDER"):lineupText("SALDIRI","ATTACKER");
  renderLineups();
 });
 document.getElementById("lineupSort")?.addEventListener("change",event=>{lineupSortDescription(event.target.value);renderLineups()});
 document.getElementById("lineupSearch")?.addEventListener("input",renderLineups);
 document.getElementById("lineupReset")?.addEventListener("click",()=>{
  const maps=document.getElementById("lineupMapPicker"),agents=document.getElementById("lineupAgentPicker");
  if(maps)maps.dataset.selectedMap="";if(agents)agents.dataset.selectedAgent="";
  renderLineupMapPicker();renderLineupAgentPicker();
  const side=document.getElementById("lineupSideToggle");if(side)side.setAttribute("aria-checked","false");
  const label=document.getElementById("lineupSideValue");if(label)label.textContent=lineupText("SALDIRI","ATTACKER");
  const sort=document.getElementById("lineupSort");if(sort)sort.value="recommended";
  const search=document.getElementById("lineupSearch");if(search)search.value="";
  lineupSortDescription("recommended");renderLineups();
 });
 document.getElementById("lineupNoticeClose")?.addEventListener("click",()=>{const n=document.getElementById("lineupMapNotice");if(n)n.hidden=true;});
 document.getElementById("lineupMapNotice")?.addEventListener("click",event=>{if(event.target.id==="lineupMapNotice")event.currentTarget.hidden=true;});
 document.getElementById("lineupGrid")?.addEventListener("click",event=>{
  const button=event.target.closest(".lineup-video-poster");if(!button)return;
  const wrap=button.closest(".lineup-video-wrap"),id=wrap?.dataset.videoId;if(!id)return;
  const frame=document.createElement("iframe");
  frame.src="https://www.youtube-nocookie.com/embed/"+encodeURIComponent(id)+"?autoplay=1&rel=0&modestbranding=1"+(wrap.dataset.videoStart?"&start="+wrap.dataset.videoStart:"");
  frame.title=lineupText("VALORANT lineup videosu","VALORANT lineup video");
  frame.loading="lazy";frame.allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";
  frame.referrerPolicy="strict-origin-when-cross-origin";frame.allowFullscreen=true;
  wrap.replaceChildren(frame);wrap.classList.add("is-playing");
 });
 refreshLineupsLanguage();
});
