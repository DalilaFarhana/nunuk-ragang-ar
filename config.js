// ============================================================
// Nunuk Ragang AR Storybook
// Configuration File
// ============================================================

const CONFIG = {

  bookTitle: "Nunuk Ragang",
  subtitle: "An Augmented Reality Storybook",
  subtitleBM: "Buku Cerita Realiti Terimbuh",
  subtitleDSN: "Tupus Sorita AR",

  // Languages
  languages: [
    {
      code: "en",
      label: "EN",
      name: "English",
      native: "English",
      desc: "Narration in English.",
      folder: "en",
      suffix: "BI"
    },
    {
      code: "bm",
      label: "BM",
      name: "Bahasa Melayu",
      native: "Bahasa Melayu",
      desc: "Narration in Malay.",
      folder: "bm",
      suffix: "BM"
    },
    {
      code: "dsn",
      label: "DSN",
      name: "Kadazandusun",
      native: "Kadazandusun",
      desc: "Narration in Kadazandusun.",
      folder: "ds",
      suffix: "BD"
    }
  ],

  // Image tracking targets
  targetMap: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12],

  // Animation settings
  animClip: 0,
  animSpeed: 0.6,

  // Certificate signature
  certSign: {
    name: "Nur Dalilah Farhana Binti Md Fazli",
    sig: "dalila",
    title: "Group Leader",
    role: "Universiti Malaysia Sabah"
  },

  // ==========================================================
  // STORY PAGES AND 3D MODELS
  // ==========================================================

  pages: [

    // PAGE 1
    {
      page: 1,
      model: "assets/models/P1.glb",
      scale: 0.5,
      position: [0, 0, 0.1],

      content: {
        en: {
          title: "The Giant Tree of Nunuk Ragang",
          text: "Thousands of years ago, there stood a giant fig tree called Nunuk Ragang."
        },
        ms: {
          title: "Pokok Gergasi Nunuk Ragang",
          text: "Beribu-ribu tahun dahulu, terdapat sebuah pokok ara gergasi bernama Nunuk Ragang."
        },
        ds: {
          title: "E Nunuk Ragang om E Manuk Tandaa Osonduh",
          text: "Pipiro neribo taun di nakatalib waro et iso o poon do kayu."
        }
      }
    },

    // PAGE 2
    {
      page: 2,
      model: "assets/models/P2.glb",
      arModel: "assets/models/P2-v2.glb",
      scale: 0.5,
      position: [0, 0, 0.1],

      content: {
        en: {
          title: "The First Humans",
          text: "One day, the Magical Rooster scratched the ground and the first humans appeared."
        },
        ms: {
          title: "Manusia Pertama",
          text: "Pada suatu hari, Ayam Jantan Sakti mengkais tanah dan muncul manusia pertama."
        },
        ds: {
          title: "Tulun Pertama",
          text: "Insan tadau et tandaa tagayo om esunduh mangakai ngakai dit tanah."
        }
      }
    },

    // PAGE 3
    {
      page: 3,
      model: "assets/models/P3.glb",
      arModel: "assets/models/P3-v2.glb",
      arBaked: true,
      scale: 0.5,
      position: [0, 0, 0.1],

      content: {
        en: {
          title: "Life at Nunuk Ragang",
          text: "The early settlers lived peacefully under the big fig tree and shared food together."
        },
        ms: {
          title: "Kehidupan di Nunuk Ragang",
          text: "Para penduduk awal hidup dengan aman di bawah pokok ara besar dan berkongsi makanan bersama."
        },
        ds: {
          title: "Kinoyon di Nunuk Ragang",
          text: "Iko tulun nababayo noh gompion do pomorohon di poon om mongorion do kanon."
        }
      }
    },

    // PAGE 4
    {
      page: 4,
      model: "assets/models/P4.glb",
      scale: 0.5,
      position: [0, 0, 0.1],

      content: {
        en: {
          title: "The Village Leaders",
          text: "Wise elders became leaders to guide the community and keep peace."
        },
        ms: {
          title: "Ketua Kampung",
          text: "Orang tua yang bijak menjadi pemimpin untuk membimbing masyarakat dan menjaga keamanan."
        },
        ds: {
          title: "Tuguvou do Kg",
          text: "E tinaa' noh om pomonduk do tulun, mongorion do kapaiasan."
        }
      }
    },

    // PAGE 5
    {
      page: 5,
      model: "assets/models/P5.glb",
      arModel: "assets/models/P5-v2.glb",
      arBaked: true,
      scale: 0.5,
      position: [0, 0, 0.1],

      content: {
        en: {
          title: "Farming and Hunting",
          text: "The people grew crops and hunted animals to feed their families."
        },
        ms: {
          title: "Bertani dan Memburu",
          text: "Masyarakat menanam tanaman dan memburu haiwan untuk memberi makan keluarga."
        },
        ds: {
          title: "Momopog om Manangay",
          text: "Iko tulun momopog do tanom om manangay do binatang pinakanon."
        }
      }
    },

    // PAGE 6
    {
      page: 6,
      model: "assets/models/P6.glb",
      arModel: "assets/models/P6-v2.glb",
      arBaked: true,
      scale: 0.5,
      position: [0, 0, 0.1],

      content: {
        en: {
          title: "Traditional Rituals",
          text: "They held special rituals to thank the spirits and the land for blessings."
        },
        ms: {
          title: "Upacara Tradisional",
          text: "Mereka mengadakan upacara khas untuk berterima kasih kepada roh dan tanah atas rezeki."
        },
        ds: {
          title: "Bobohizan",
          text: "Iko bobohizan mamantai upacara, momianan do kaanu di pomorohon."
        }
      }
    },

    // PAGE 7
    {
      page: 7,
      model: "assets/models/P7.glb",
      scale: 0.5,
      position: [0, 0, 0.1],

      content: {
        en: {
          title: "Making Handicrafts",
          text: "Men and women made beautiful baskets, cloths and tools from natural materials."
        },
        ms: {
          title: "Membuat Kraftangan",
          text: "Lelaki dan wanita membuat bakul, kain dan alatan yang cantik daripada bahan semula jadi."
        },
        ds: {
          title: "Monggawai Kraf",
          text: "Iko tulun monggawai sorompon, kain om alatan mantad kayu om bambu."
        }
      }
    },

    // PAGE 8
    {
      page: 8,
      model: "assets/models/P8-v2.glb",
      scale: 0.5,
      position: [0, 0, 0.1],

      content: {
        en: {
          title: "Stories and Songs",
          text: "Elders told stories and sang folk songs to pass knowledge to children."
        },
        ms: {
          title: "Cerita dan Lagu",
          text: "Orang tua bercerita dan menyanyi lagu rakyat untuk menyampaikan ilmu kepada kanak-kanak."
        },
        ds: {
          title: "Rinait om Lagu",
          text: "E tinaa' momorinait om mongorol lagu, mokoinsan do anak-anak."
        }
      }
    },

    // PAGE 9
    {
      page: 9,
      model: "assets/models/P9.glb",
      scale: 0.5,
      position: [0, 0, 0.1],

      content: {
        en: {
          title: "Time to Separate",
          text: "As the community grew bigger, they decided to split and find new homes."
        },
        ms: {
          title: "Masa Berpisah",
          text: "Apabila masyarakat semakin besar, mereka memutuskan untuk berpisah dan mencari rumah baru."
        },
        ds: {
          title: "Momisok",
          text: "Pogosu do tulun, nokomisiok om mangalai do pogianon baru."
        }
      }
    },

    // PAGE 10
    {
      page: 10,
      model: "assets/models/P10.glb",
      scale: 0.5,
      position: [0, 0, 0.1],

      content: {
        en: {
          title: "The Journey Begins",
          text: "Groups left Nunuk Ragang and travelled to different parts of Sabah."
        },
        ms: {
          title: "Perjalanan Bermula",
          text: "Kumpulan-kumpulan meninggalkan Nunuk Ragang dan mengembara ke seluruh Sabah."
        },
        ds: {
          title: "Ponongou",
          text: "Iko pomogunan nokopuang mantad Nunuk Ragang, ponongou ko Sabah."
        }
      }
    },

    // PAGE 11
    {
      page: 11,
      model: "assets/models/P11-v2.glb",
      scale: 0.5,
      position: [0, 0, 0.1],

      content: {
        en: {
          title: "New Settlements",
          text: "Each group built new villages and kept their Kadazan-Dusun culture alive."
        },
        ms: {
          title: "Penempatan Baru",
          text: "Setiap kumpulan membina kampung baru dan mengekalkan budaya Kadazan-Dusun."
        },
        ds: {
          title: "Pogianon Baru",
          text: "Iko pomogunan mumban kampung baru, mongorion do budaya Kadazan Dusun."
        }
      }
    },

    // PAGE 12
    {
      page: 12,
      model: "assets/models/P12.glb",
      arModel: "assets/models/P12-v2.glb",
      scale: 0.5,
      position: [0, 0, 0.1],

      content: {
        en: {
          title: "Our Heritage",
          text: "Nunuk Ragang remains the important birthplace of the Kadazan-Dusun people of Sabah."
        },
        ms: {
          title: "Warisan Kita",
          text: "Nunuk Ragang kekal sebagai tempat kelahiran penting masyarakat Kadazan-Dusun di Sabah."
        },
        ds: {
          title: "Warisan Tadao",
          text: "Nunuk Ragang noh kaanu do pinoyouan tulun Kadazan Dusun id Sabah."
        }
      }
    }

  ]

};

// ============================================================
// IMAGE AND AUDIO PATHS
// ============================================================

CONFIG.pages.forEach(p => {

  p.thumb = `assets/pages/page${p.page}.jpg`;

  p.audio = {
    en: `assets/audio/en/MS${p.page}-BI.mp3`,
    bm: `assets/audio/bm/MS${p.page}-BM.mp3`,
    dsn: `assets/audio/ds/MS${p.page}-BD.mp3`
  };

});

// ============================================================
// USER INTERFACE - THREE LANGUAGES
// ============================================================

CONFIG.ui = {

  // ==========================================================
  // ENGLISH
  // ==========================================================

  en: {

    badge: "Augmented Reality Storybook",
    coverTag: "3 Languages · 12 Pages",

    sub: "Point your phone at the book and watch each page come alive in 3D.",

    start: "Start scanning",
    view: "No book? View in 3D",

    statPages: "Story Pages",
    statLive: "AR Pages Live",
    statLangs: "Narration Languages",

    pickLang: "Pick a language",

    pickLangSub: "Choose the narration language. Your choice is remembered for scanning.",

    listenTitle: "Listen in your language.",

    listenSub: "Tap play to hear a sample. Every sample uses page 1.",

    hearSample: "Hear a sample",

    howTitle: "How it works",

    s1t: "Allow camera",

    s1b: "Tap “Start scanning” and allow camera access. Everything runs in your browser.",

    s2t: "Point at a page",

    s2b: "Lay the book flat under bright light and hold the phone 25–40 cm away.",

    s3t: "Watch it come alive",

    s3b: "A 3D scene appears on the page and the story is read aloud.",

    gridTitle: "Every page, a small world",

    gridSub: "Tap any scene to explore it in 3D, even without the book.",

    galleryHint: "Tap to view the 3D scene",

    modalClose: "Close",
    modalLoading: "Loading the 3D scene…",

    cultureNote: "A Kadazan-Dusun origin story from Nunuk Ragang, Sabah.",

    timeline: [
      {
        t: "The great tree",
        d: "A giant fig tree, Nunuk Ragang, rises over the land."
      },
      {
        t: "First humans",
        d: "The magical rooster scratches the earth and people appear."
      },
      {
        t: "The homeland",
        d: "The Kadazan-Dusun people spread across Sabah."
      }
    ],

    aboutNav: "Story",
    aboutKicker: "About the story",

    aboutHeadline: "From one tree, a whole people began.",

    aboutP1: "Long before villages and roads, a giant fig tree stood in the hills of Sabah. The Kadazan-Dusun people call it Nunuk Ragang — the reddish tree. Its trunk was so wide that shade covered the ground beneath it, and a magical rooster, the Manuk Tandaa, as large as a buffalo, guarded the place.",

    aboutP2: "When the rooster scratched the earth, the first people were born from the soil. They lived under the great tree, farmed, hunted, sang, and honoured the spirits. As the community grew, families left to find new land — and Nunuk Ragang became the remembered birthplace of the Kadazan-Dusun people of Sabah.",

    aboutChars: [
      {
        name: "Nunuk Ragang",
        role: "The giant fig tree that gave the people their home.",
        img: "assets/pages/page1.jpg",
        page: 1
      },
      {
        name: "Manuk Tandaa",
        role: "The magical rooster, as big as a buffalo, keeper of the tree.",
        img: "assets/pages/page2.jpg",
        page: 2
      }
    ],

    navPages: "Page",
    navLangs: "Language",
    navHelp: "How it works",
    navFaq: "Q&A",

    faqTitle: "Test what you learned",

    quizNext: "Next ›",
    quizRestart: "Restart",
    quizScore: "You got {n} / 10",
    quizCorrect: "Correct!",
    quizWrong: "Try again! You can do it.",
    quizProgress: "Question {n} / 10",

    quizCert: "Certificate of Completion",
    quizNameLabel: "Your name",
    quizNamePh: "Type your name",
    quizDownload: "Download Certificate",
    quizPrep: "Preparing certificate…",
    quizMedal: "Brave AR Reader",
    quizCertLine: "has completed the Nunuk Ragang AR story quiz",

    quiz: [

      {
        q: "Where does this story come from?",
        opts: [
          "Nunuk Ragang, Sabah",
          "Kota Kinabalu",
          "Penang"
        ],
        a: 0
      },

      {
        q: "What kind of tree was Nunuk Ragang?",
        opts: [
          "A giant fig tree",
          "A coconut tree",
          "A mangrove tree"
        ],
        a: 0
      },

      {
        q: "How wide was the tree’s shade?",
        opts: [
          "It covered the ground beneath the tree",
          "It covered only one small stone",
          "It covered nothing at all"
        ],
        a: 0
      },

      {
        q: "Who guarded the great tree?",
        opts: [
          "A magical rooster as big as a buffalo",
          "A wild boar",
          "A village chief"
        ],
        a: 0
      },

      {
        q: "What did the magical rooster do to create the first people?",
        opts: [
          "Scratched the earth",
          "Sang a song",
          "Built a house"
        ],
        a: 0
      },

      {
        q: "How many story pages does this book have?",
        opts: [
          "12 pages",
          "8 pages",
          "20 pages"
        ],
        a: 0
      },

      {
        q: "Why did families leave Nunuk Ragang?",
        opts: [
          "The community grew and they looked for new land",
          "The tree caught fire",
          "The rooster chased them away"
        ],
        a: 0
      },

      {
        q: "Which people remember Nunuk Ragang as their birthplace?",
        opts: [
          "The Kadazan-Dusun of Sabah",
          "The Bajau of Semporna",
          "The Iban of Sarawak"
        ],
        a: 0
      },

      {
        q: "In which languages can you hear the narration?",
        opts: [
          "English, Bahasa Melayu and Kadazandusun",
          "English only",
          "Bahasa Melayu only"
        ],
        a: 0
      },

      {
        q: "How can you see a 3D scene without the book?",
        opts: [
          "Tap a page in the gallery to open the 3D viewer",
          "You cannot see it at all",
          "Print a new book"
        ],
        a: 0
      }

    ],

    footer: "Works on Chrome (Android) and Safari (iPhone). Camera images are processed on your device only.",

    home: "Home",

    tipIdle: "Point your camera at a book page",
    tipLoading: "Loading the 3D model…",
    tipReady: "Page {n} recognised",
    tipMissing: "Page {n}: 3D model could not be loaded",

    retryTap: "tap to retry",

    errTitle: "Camera could not start",

    errBody: "Allow camera permission, and open the site with <b>https://</b> or <b>localhost</b>.",

    pageWord: "Page",
    viewerHint: "drag to orbit · pinch to zoom",

    prev: "‹ Prev",
    next: "Next ›",

    loading: "Loading 3D model…",

    loadingSlow: "This model is large, it may take a while on mobile data.",

    loadFail: "Could not load the 3D model",

    retry: "retry",

    bootCamera: "Starting camera…",
    bootTarget: "Loading page targets…",

    replay: "Replay",
    play: "Play",
    pause: "Pause",
    reset: "Reset",

    errView3d: "View in 3D",

    tips: [
      "Allow camera access when prompted",
      "Use bright light and lay the book flat",
      "Keep the whole page in view"
    ]

  },

  // ==========================================================
  // BAHASA MELAYU
  // ==========================================================

  bm: {

    badge: "Buku Cerita Realiti Terimbuh",
    coverTag: "3 Bahasa · 12 Halaman",

    sub: "Halakan telefon anda pada buku dan lihat setiap halaman hidup dalam 3D.",

    start: "Mula mengimbas",
    view: "Tiada buku? Lihat dalam 3D",

    statPages: "Halaman Cerita",
    statLive: "Halaman AR Aktif",
    statLangs: "Bahasa Naratif",

    pickLang: "Pilih bahasa",

    pickLangSub: "Pilih bahasa naratif. Pilihan anda akan diingati semasa mengimbas.",

    listenTitle: "Dengar dalam bahasa anda.",

    listenSub: "Ketik main untuk dengar contoh. Semua contoh guna halaman 1.",

    hearSample: "Dengar contoh",

    howTitle: "Cara ia berfungsi",

    s1t: "Benarkan kamera",

    s1b: "Tekan “Mula mengimbas” dan benarkan akses kamera. Semuanya berjalan dalam pelayar anda.",

    s2t: "Halakan pada halaman",

    s2b: "Letakkan buku rata di bawah cahaya terang dan pegang telefon 25–40 cm dari buku.",

    s3t: "Lihat ia hidup",

    s3b: "Babak 3D muncul di atas halaman dan cerita dibacakan.",

    gridTitle: "Setiap halaman, dunia kecil",

    gridSub: "Tekan mana-mana babak untuk meneroka dalam 3D, walaupun tanpa buku.",

    galleryHint: "Tekan untuk lihat babak 3D",

    modalClose: "Tutup",
    modalLoading: "Memuatkan babak 3D…",

    cultureNote: "Cerita asal Kadazandusun dari Nunuk Ragang, Sabah.",

    timeline: [
      {
        t: "Pokok gergasi",
        d: "Pokok ara gergasi, Nunuk Ragang, menjulang di atas tanah."
      },
      {
        t: "Manusia pertama",
        d: "Ayam Jantan Sakti mengkais tanah dan manusia muncul."
      },
      {
        t: "Tanah asal",
        d: "Masyarakat Kadazandusun tersebar ke seluruh Sabah."
      }
    ],

    aboutNav: "Cerita",
    aboutKicker: "Tentang cerita",

    aboutHeadline: "Dari satu pokok, lahir satu bangsa.",

    aboutP1: "Jauh sebelum ada kampung dan jalan, sebuah pokok ara gergasi berdiri di bukit Sabah. Masyarakat Kadazandusun menamakannya Nunuk Ragang — pokok yang kemerahan. Batangnya begitu lebar sehingga teduhnya menutupi tanah di bawahnya, dan seekor ayam jantan sakti, Manuk Tandaa, sebesar kerbau, menjaga tempat itu.",

    aboutP2: "Apabila ayam itu mengkais tanah, manusia pertama lahir dari bumi. Mereka tinggal di bawah pokok besar itu, bertani, memburu, bernyanyi dan menghormati roh. Apabila masyarakat bertambah besar, keluarga-keluarga pergi mencari tanah baru — dan Nunuk Ragang menjadi tempat kelahiran yang dikenang oleh masyarakat Kadazandusun di Sabah.",

    aboutChars: [
      {
        name: "Nunuk Ragang",
        role: "Pokok ara gergasi yang menjadi tempat tinggal masyarakat.",
        img: "assets/pages/page1.jpg",
        page: 1
      },
      {
        name: "Manuk Tandaa",
        role: "Ayam jantan sakti sebesar kerbau, penjaga pokok.",
        img: "assets/pages/page2.jpg",
        page: 2
      }
    ],

    navPages: "Halaman",
    navLangs: "Bahasa",
    navHelp: "Cara guna",
    navFaq: "Q&A",

    faqTitle: "Uji apa yang anda pelajari",

    quizNext: "Seterusnya ›",
    quizRestart: "Mula semula",
    quizScore: "Anda {n} / 10",
    quizCorrect: "Betul!",
    quizWrong: "Cuba lagi! Kamu boleh.",
    quizProgress: "Soalan {n} / 10",

    quizCert: "Sijil Penyertaan",
    quizNameLabel: "Nama anda",
    quizNamePh: "Masukkan nama anda",
    quizDownload: "Muat Turun Sijil",
    quizPrep: "Menyiapkan sijil…",
    quizMedal: "Pembaca AR Berani",
    quizCertLine: "telah menyiapkan kuiz cerita Nunuk Ragang AR",

    quiz: [

      {
        q: "Dari mana cerita ini berasal?",
        opts: [
          "Nunuk Ragang, Sabah",
          "Kota Kinabalu",
          "Pulau Pinang"
        ],
        a: 0
      },

      {
        q: "Apakah jenis pokok Nunuk Ragang?",
        opts: [
          "Pokok ara gergasi",
          "Pokok kelapa",
          "Pokok bakau"
        ],
        a: 0
      },

      {
        q: "Sejauh mana teduh pokok itu?",
        opts: [
          "Menutupi tanah di bawah pokok",
          "Hanya menutupi sebiji batu",
          "Tidak menutupi apa-apa"
        ],
        a: 0
      },

      {
        q: "Siapa yang menjaga pokok besar itu?",
        opts: [
          "Ayam jantan sakti sebesar kerbau",
          "Seekor babi hutan",
          "Ketua kampung"
        ],
        a: 0
      },

      {
        q: "Apa yang ayam sakti lakukan untuk mencipta manusia pertama?",
        opts: [
          "Mengkais tanah",
          "Menyanyikan lagu",
          "Membina rumah"
        ],
        a: 0
      },

      {
        q: "Berapa halaman cerita dalam buku ini?",
        opts: [
          "12 halaman",
          "8 halaman",
          "20 halaman"
        ],
        a: 0
      },

      {
        q: "Mengapa keluarga meninggalkan Nunuk Ragang?",
        opts: [
          "Masyarakat bertambah besar dan mencari tanah baru",
          "Pokok terbakar",
          "Ayam menghalau mereka"
        ],
        a: 0
      },

      {
        q: "Siapa yang mengingati Nunuk Ragang sebagai tempat kelahiran mereka?",
        opts: [
          "Masyarakat Kadazandusun Sabah",
          "Masyarakat Bajau Semporna",
          "Masyarakat Iban Sarawak"
        ],
        a: 0
      },

      {
        q: "Dalam bahasa apa naratif boleh didengar?",
        opts: [
          "Inggeris, Bahasa Melayu dan Kadazandusun",
          "Inggeris sahaja",
          "Bahasa Melayu sahaja"
        ],
        a: 0
      },

      {
        q: "Bagaimana melihat babak 3D tanpa buku?",
        opts: [
          "Tekan halaman dalam galeri untuk buka paparan 3D",
          "Tidak boleh dilihat langsung",
          "Cetak buku baru"
        ],
        a: 0
      }

    ],

    footer: "Berfungsi di Chrome (Android) dan Safari (iPhone). Imej kamera diproses pada peranti anda sahaja.",

    home: "Utama",

    tipIdle: "Halakan kamera pada halaman buku",
    tipLoading: "Sedang memuatkan model 3D…",
    tipReady: "Halaman {n} dikesan",
    tipMissing: "Halaman {n}: model 3D tidak dapat dimuatkan",

    retryTap: "ketuk untuk cuba lagi",

    errTitle: "Kamera tidak dapat dimulakan",

    errBody: "Benarkan kebenaran kamera, dan buka laman dengan <b>https://</b> atau <b>localhost</b>.",

    pageWord: "Halaman",

    viewerHint: "tarik untuk putar · cubit untuk zum",

    prev: "‹ Sebelum",
    next: "Seterusnya ›",

    loading: "Sedang memuatkan model 3D…",

    loadingSlow: "Model ini besar, mungkin ambil masa pada data mudah alih.",

    loadFail: "Model 3D gagal dimuatkan",

    retry: "cuba lagi",

    bootCamera: "Memulakan kamera…",
    bootTarget: "Memuatkan sasaran halaman…",

    replay: "Main semula",
    play: "Main",
    pause: "Jeda",
    reset: "Set semula",

    errView3d: "Lihat dalam 3D",

    tips: [
      "Benarkan akses kamera apabila diminta",
      "Gunakan cahaya terang dan letak buku rata",
      "Pastikan seluruh halaman kelihatan"
    ]

  },

  // ==========================================================
  // KADAZANDUSUN
  // ==========================================================

  dsn: {

    badge: "Tupus Sorita AR",
    coverTag: "3 Boros · 12 Kayatan",

    sub: "Tuduk kamera nu id tupus om intong sanjompi kayatan mokouhab id 3D.",

    start: "Momulai Minsimbau",
    view: "Aiso tupus? Intong id 3D",

    statPages: "Kayatan Sorita",
    statLive: "Kayatan AR Mouhab",
    statLangs: "Boros Susuyan",

    pickLang: "Pilio o boros",

    pickLangSub: "Pilio o boros susuyan. Otokis o pinilio nu id minsimbau.",

    listenTitle: "Tuduko id boros nu.",

    listenSub: "Pikit play om tuduko conto. Ngai' o conto id kayatan 1.",

    hearSample: "Tuduko conto",

    howTitle: "Poingkuro o momoguna",

    s1t: "Izin no kamera",

    s1b: "Pikit “Momulai Minsimbau” om izin no kamera. Ngai' o pointoton id browser nu.",

    s2t: "Tuduko id kayatan",

    s2b: "Pataho o tupus id haro totuvong om pidongo o kamera 25–40 cm.",

    s3t: "Intong o mouhab",

    s3b: "Mokouhab o gambal 3D id kayatan om orong o sorita.",

    gridTitle: "Sanjompi kayatan, iso' o donia",

    gridSub: "Pikit kayatan do mongintong id 3D, mulau aiso o tupus.",

    galleryHint: "Pikit do mongintong gambal 3D",

    modalClose: "Tutup",
    modalLoading: "Momuaj gambal 3D…",

    cultureNote: "Tupus sorita Kadazandusun id Nunuk Ragang, Sabah.",

    timeline: [
      {
        t: "Poon osonduh",
        d: "Poon do kayu osonduh, Nunuk Ragang, mokouhab id tana."
      },
      {
        t: "Tulun pertama",
        d: "Manuk Tandaa mangakai tanah om mokouhab o tulun."
      },
      {
        t: "Tana pinoyouan",
        d: "Tulun Kadazandusun mumbung ko Sabah."
      }
    ],

    aboutNav: "Sorita",
    aboutKicker: "Tentang sorita",

    aboutHeadline: "Mantad iso' poon, mokouhab iso' tulun.",

    aboutP1: "Nakatalib do waro kampung om ralan, waro et iso' poon do kayu ara osonduh id doros do Sabah. Tulun Kadazandusun momunggar noh Nunuk Ragang — poon do kayu om moyog. Ogonduon o batang dau om kouhab o lilis dau mombudak o tana id gompion dau, om iso' manuk tandaa osonduh, Manuk Tandaa, songkuro baos, monjaga dino.",

    aboutP2: "Nokosunduh o manuk mangakai tanah, mokouhab o tulun pertama mantad tana. Nokian noh ih id gompion do poon osonduh, momopog, manangay, mongorol om momoguno do roh. Okoroh minumbung o tulun, nokopuang o kampung mangalai tana baru — om Nunuk Ragang noh tana pinoyouan tulun Kadazandusun id Sabah.",

    aboutChars: [
      {
        name: "Nunuk Ragang",
        role: "Poon do kayu osonduh, pogionon do tulun.",
        img: "assets/pages/page1.jpg",
        page: 1
      },
      {
        name: "Manuk Tandaa",
        role: "Manuk tandaa songkuro baos, monjaga do poon.",
        img: "assets/pages/page2.jpg",
        page: 2
      }
    ],

    navPages: "Kayatan",
    navLangs: "Boros",
    navHelp: "Poingkuro",
    navFaq: "Q&A",

    faqTitle: "Uji nu pinokouhab",

    quizNext: "Sumuhut ›",
    quizRestart: "Molimpis tongod",
    quizScore: "Nu {n} / 10",
    quizCorrect: "Ono!",
    quizWrong: "Pikir koong! Semangat!",
    quizProgress: "Pasoalan {n} / 10",

    quizCert: "Sijil Pinokouhab",
    quizNameLabel: "Ngaran koong",
    quizNamePh: "Tulis ngaran koong",
    quizDownload: "Undoh Sijil",
    quizPrep: "Siapopo sijil…",
    quizMedal: "Pembaca AR Koong",
    quizCertLine: "mantapopo kuiz sorita Nunuk Ragang AR",

    quiz: [

      {
        q: "Mantad oi' o sorita dino?",
        opts: [
          "Nunuk Ragang, Sabah",
          "Kota Kinabalu",
          "Pulau Pinang"
        ],
        a: 0
      },

      {
        q: "Nokuro poon do kayu do Nunuk Ragang?",
        opts: [
          "Poon do kayu ara osonduh",
          "Poon do niyog",
          "Poon do bakau"
        ],
        a: 0
      },

      {
        q: "Poingkuro kouhab o lilis do poon?",
        opts: [
          "Mombudak o tana id gompion do poon",
          "Mombudak iso' batu",
          "Aiso o kouhab"
        ],
        a: 0
      },

      {
        q: "Siapa monjaga do poon osonduh?",
        opts: [
          "Manuk tandaa songkuro baos",
          "Iso' bakas",
          "Tuguvou do kg"
        ],
        a: 0
      },

      {
        q: "Nokuro o manuk tandaa do momunggar tulun pertama?",
        opts: [
          "Mangakai tanah",
          "Mongorol lagu",
          "Mumban walai"
        ],
        a: 0
      },

      {
        q: "Piro kayatan sorita id tupus dino?",
        opts: [
          "12 kayatan",
          "8 kayatan",
          "20 kayatan"
        ],
        a: 0
      },

      {
        q: "Nokuro nokopuang o tulun mantad Nunuk Ragang?",
        opts: [
          "Minumbung o tulun om mangalai tana baru",
          "Nokotutung o poon",
          "Nopogihang o manuk"
        ],
        a: 0
      },

      {
        q: "Siapa momunggar Nunuk Ragang dot tana pinoyouan dau?",
        opts: [
          "Kadazandusun do Sabah",
          "Bajau do Semporna",
          "Iban do Sarawak"
        ],
        a: 0
      },

      {
        q: "Id piro boros o susuyan?",
        opts: [
          "Inggeris, Bahasa Melayu om Kadazandusun",
          "Inggeris doho",
          "Bahasa Melayu doho"
        ],
        a: 0
      },

      {
        q: "Poingkuro mongintong gambal 3D mulau aiso o tupus?",
        opts: [
          "Pikit kayatan id galeri do momuaj 3D",
          "Aiso kaasam",
          "Momuaj tupus baru"
        ],
        a: 0
      }

    ],

    footer: "Momogun id Chrome (Android) om Safari (iPhone). O gambar kamera id gadget nu.",

    home: "Walai",

    tipIdle: "Tuduko kamera nu id kayatan tupus",
    tipLoading: "Momuaj o model 3D…",
    tipReady: "Kayatan {n} nokito",
    tipMissing: "Kayatan {n}: aiso o model 3D",

    retryTap: "tap no koumbal",

    errTitle: "Aiso kaasam kamera",

    errBody: "Izin no kamera, om buka laman do <b>https://</b> o <b>localhost</b>.",

    pageWord: "Kayatan",

    viewerHint: "gogol do mongilak · pinit do momolimpis",

    prev: "‹ Nakatalib",
    next: "Sumuhut ›",

    loading: "Momuaj o model 3D…",

    loadingSlow: "Aan o model dino, nohton kopio id data.",

    loadFail: "Aiso kaasam o model 3D",

    retry: "tingkod maai",

    bootCamera: "Momulai kamera…",
    bootTarget: "Momuaj sasaran kayatan…",

    replay: "Main tongod",
    play: "Main",
    pause: "Pinda",
    reset: "Pokos semula",

    errView3d: "Intong id 3D",

    tips: [
      "Izin no kamera paukah diminta",
      "Pogoyo totuvong om pataho tupus rata",
      "Pastikan kayatan kumbaga kito"
    ]

  }

};

// ============================================================
// MAKE CONFIG AVAILABLE TO MAIN.JS
// ============================================================

window.NUNUK_CONFIG = CONFIG;

// ============================================================
// END OF CONFIGURATION
// ============================================================