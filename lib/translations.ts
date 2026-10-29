export type Language = "en" | "tk" | "ru";

export interface Translations {
  nav: string[];
  hire: string;
  heroTag: string;
  heroDesc: string;
  heroBtnWork: string;
  heroBtnCV: string;
  statYears: string;
  statProjects: string;
  statTech: string;
  scroll: string;
  aboutLabel: string;
  aboutTitle: string;
  aboutBio1: string;
  aboutBio2: string;
  factLabels: string[];
  factValues: string[];
  skillsLabel: string;
  skillsTitle: string;
  expLabel: string;
  expTitle: string;
  expJobs: {
    date: string;
    role: string;
    company: string;
    desc: string;
    tags: string[];
  }[];
  contactLabel: string;
  contactTitle: string;
  contactSubtitle: string;
  contactBody: string;
  formName: string;
  formEmail: string;
  formMsg: string;
  formSend: string;
  formSending: string;
  formThanks: string;
  formThanksBody: string;
  formAnother: string;
  formError: string;
  footerBuilt: string;
  footerDesigned: string;
  aiName: string;
  aiStatus: string;
  aiGreeting: string;
  aiPlaceholder: string;
  aiClear: string;
  aiSuggestions: string[];
  aiError: string;
  notFound: {
    title: string;
    description: string;
    returnHome: string;
  };
}

export const translations: Record<Language, Translations> = {
  en: {
    nav: ["About", "Skills", "Experience", "Contact"],
    hire: "Hire Me",
    heroTag: "Available for Work",
    heroDesc:
      "I build and ship full-stack web applications — from backend to user interface — on modern cloud infrastructure.",
    heroBtnWork: "View My Work",
    heroBtnCV: "Download Resume →",
    statYears: "Years Exp.",
    statProjects: "Projects",
    statTech: "Technologies",
    scroll: "Scroll",
    aboutLabel: "About",
    aboutTitle: "Crafting Digital\nExperiences",
    aboutBio1:
      "Full-stack developer from Turkmenistan, now in Tsukuba, Japan as an exchange student at the University of Tsukuba. I build web applications end-to-end — from backend services to the interfaces users see.",
    aboutBio2:
      "3+ years in production across logistics, education and e-commerce. Software developer at Great Silk Road Logistics, working remotely from Japan; before that, full-stack developer at Oguzhan STC.",
    factLabels: ["Location", "Status", "Focus", "Languages"],
    factValues: [
      "Tsukuba, Japan",
      "Open to Work",
      "Full Stack / Cloud",
      "Turkmen, English, Turkish, Russian, Japanese",
    ],
    skillsLabel: "Skills",
    skillsTitle: "Tech Stack",
    expLabel: "Experience",
    expTitle: "Work History",
    expJobs: [
      {
        date: "Sep 2026 — Present",
        role: "Software Developer (Remote)",
        company: "Great Silk Road Logistics",
        desc: "Built DHL-Daily, a tablet and phone app that DHL operators use to create, price and confirm shipment requests. Implemented live DHL pricing (fuel, per-piece and remote-area surcharges, tax) in the app and the web system, and set up automated Android builds for dev, staging and production.",
        tags: ["Android", "Tablet App", "DHL Pricing", "GitHub Actions"],
      },
      {
        date: "May 2025 — Sep 2026",
        role: "Full Stack Developer",
        company: "Great Silk Road Logistics",
        desc: "Built the company's logistics platform frontend with React, RTK Query and Ant Design. Configured NGINX load balancing with sticky sessions, and designed an SMB-based file management system with chunked uploads and automatic crash recovery.",
        tags: ["React", "Redux Toolkit", "Ant Design", "NGINX", "SMB"],
      },
      {
        date: "Oct 2024 — Sep 2026",
        role: "Full Stack Developer",
        company: "Oguzhan Scientific and Technological Center",
        desc: "Built an HR attendance system used daily by 300+ staff: integrated Dahua facial-recognition controllers and a custom Celery pipeline over the raw device data. Delivered a Library Management System and features for the university-wide E-university platform.",
        tags: ["Django", "Celery", "React", "Redis", "PostgreSQL"],
      },
    ],
    contactLabel: "Contact",
    contactTitle: "Let's Build\nTogether",
    contactSubtitle: "Open to new opportunities",
    contactBody:
      "Have a project in mind, need an engineer on your team, or just want to say hi? My inbox is always open.",
    formName: "Name",
    formEmail: "Email",
    formMsg: "Message",
    formSend: "Send Message →",
    formSending: "Sending...",
    formThanks: "Thank you!",
    formThanksBody: "I'll get back to you within 24 hours.",
    formAnother: "Send Another",
    formError: "Failed to send message. Please try again or email me directly.",
    footerBuilt: "made in Turkmenistan",
    footerDesigned: "Designed with ♥",
    aiName: "Bagtiyar's Assistant",
    aiStatus: "Online · Replies instantly",
    aiGreeting:
      "Hi! I'm Bagtiyar's AI assistant. Ask me anything about his skills, experience, or availability. 👋",
    aiPlaceholder: "Ask me anything...",
    aiClear: "Clear",
    aiSuggestions: [
      "What's your tech stack?",
      "Are you available to hire?",
      "Tell me about your experience",
      "How can I contact you?",
    ],
    aiError:
      "Sorry, I ran into a hiccup. Please try again or reach out via email directly!",
    notFound: {
      title: "Page Not Found",
      description:
        "Sorry, the page you're looking for doesn't exist. It might have been moved, deleted, or you entered the wrong URL.",
      returnHome: "Return Home",
    },
  },
  tk: {
    nav: ["Barada", "Başarnyklar", "Tejribe", "Habarlaşmak"],
    hire: "Işe Al",
    heroTag: "Iş Üçin Açyk",
    heroDesc:
      "Backenddan ulanyjy interfeýsine çenli full-stack web programmalary döredýärin we döwrebap bulut infrastrukturasynda işe goýberýärin.",
    heroBtnWork: "Işlerimi Gör",
    heroBtnCV: "Rezýume Ýükle →",
    statYears: "Ýyl Tejr.",
    statProjects: "Taslamalar",
    statTech: "Tehnologiýalar",
    scroll: "Aşak",
    aboutLabel: "Barada",
    aboutTitle: "Sanly Tejribeler\nDöretmek",
    aboutBio1:
      "Türkmenistanly full-stack developer, häzir Ýaponiýanyň Tsukuba şäherinde, Tsukuba uniwersitetinde çalşyk talyby. Web programmalary başyndan ahyryna çenli — backend hyzmatlardan ulanyjynyň görýän interfeýsine çenli — döredýärin.",
    aboutBio2:
      "Logistika, bilim we e-söwda ugurlarynda 3 ýyldan gowrak önümçilik tejribesi. Häzir Ýaponiýadan uzakdan Great Silk Road Logistics-de programma üpjünçiligini işläp düzüji; öň Oguzhan YTM-de full-stack developer.",
    factLabels: ["Ýerleşýän Ýeri", "Ýagdaý", "Ugur", "Diller"],
    factValues: ["Tsukuba, Ýaponiýa", "Açyk", "Doly Ulgam / Bulut", "Türkmen, Iňlis, Türk, Rus, Ýapon"],
    skillsLabel: "Başarnyklar",
    skillsTitle: "Tehnologiýa Toplumy",
    expLabel: "Tejribe",
    expTitle: "Iş Taryhy",
    expJobs: [
      {
        date: "Sent 2026 — Häzir",
        role: "Programma Üpjünçiligini Işläp Düzüji (uzakdan)",
        company: "Great Silk Road Logistics",
        desc: "DHL işgärleriniň ugradyş haýyşlaryny döretmek, bahalandyrmak we tassyklamak üçin ulanýan planşet we telefon programmasy DHL-Daily-ni gurdum. Programmada we web ulgamynda DHL-iň göni bahalandyrmasyny (ýangyç, her bölek we uzak sebit üçin goşmaça tölegler, salgyt) amala aşyrdym we dev, staging we production üçin awtomatik Android gurluşlaryny sazladym.",
        tags: ["Android", "Tablet App", "DHL Pricing", "GitHub Actions"],
      },
      {
        date: "Maý 2025 — Sent 2026",
        role: "Doly-ulgamlaýyn Işläp Düzüji",
        company: "Great Silk Road Logistics",
        desc: "Kompaniýanyň logistika platformasynyň frontendini React, RTK Query we Ant Design bilen gurdum. Sticky sessiýaly NGINX ýük deňleýjisini sazladym we bölekleýin ýüklemeli, näsazlykdan soň awtomatik dikeldilýän SMB esasly faýl dolandyryş ulgamyny taslamaladym.",
        tags: ["React", "Redux Toolkit", "Ant Design", "NGINX", "SMB"],
      },
      {
        date: "Okt 2024 — Sent 2026",
        role: "Doly-ulgamlaýyn Işläp Düzüji",
        company: "Oguzhan Ylmy we Tehnologiki Merkezi",
        desc: "Her gün 300-den gowrak işgäriň ulanýan HR gatnaşyk ulgamyny gurdum: Dahua ýüz tanaýjy kontrollerlerini birikdirdim we enjamlaryň çig maglumatlarynyň üstünde Celery bilen öz hyzmatymy döretdim. Kitaphana dolandyryş ulgamyny we uniwersitetiň E-university platformasy üçin funksiýalary işläp düzdüm.",
        tags: ["Django", "Celery", "React", "Redis", "PostgreSQL"],
      },
    ],
    contactLabel: "Habarlaşmak",
    contactTitle: "Bile\nGuruň",
    contactSubtitle: "Täze mümkinçiliklere açyk",
    contactBody:
      "Proýektiňiz barmy, toparyňyza inžener gerekmi, ýa-da diňe salam aýtmak isleýärsiňizmi? Poçtam hemişe açyk.",
    formName: "Adyňyz",
    formEmail: "E-poçta",
    formMsg: "Habar",
    formSend: "Habar Iberiň →",
    formSending: "Iberilýär...",
    formThanks: "Sag boluň!",
    formThanksBody: "24 sagadyň içinde jogap bererin.",
    formAnother: "Ýene Iberiň",
    formError: "Habar iberip bolmady. Ýene synanyşyň ýa-da göni e-poçta ýazyň.",
    footerBuilt: "Türkmenistanda ýasaldy",
    footerDesigned: "♥ bilen döredildi",
    aiName: "Bagtiyaryň Kömekçisi",
    aiStatus: "Onlaýn · Derhal jogap berýär",
    aiGreeting:
      "Salam! Men Bagtiyaryň AI kömekçisimen. Başarnyklary, tejribesi ýa-da elýeterliligi barada soraň. 👋",
    aiPlaceholder: "Islendik zat soraň...",
    aiClear: "Arassala",
    aiSuggestions: [
      "Tehnologiýa toplumyňyz?",
      "Işe almak üçin açykmy?",
      "Tejribäňiz barada aýdyň",
      "Nädip habarlaşmaly?",
    ],
    aiError:
      "Bagyşlaň, kynçylyk ýüze çykdy. Ýene synanyşyň ýa-da e-poçta arkaly habarlaşyň!",
    notFound: {
      title: "Sahypa tapylmady",
      description:
        "Bagyşlaň, gözleýän sahypaňyz ýok. Ol göçürilen, öçürilen ýa-da ýalňyş URL girizilen bolmagy mümkin.",
      returnHome: "Baş sahypa",
    },
  },
  ru: {
    nav: ["О себе", "Навыки", "Опыт", "Контакт"],
    hire: "Нанять",
    heroTag: "Открыт к Работе",
    heroDesc:
      "Создаю и развёртываю full-stack веб-приложения — от бэкенда до пользовательского интерфейса — в современной облачной инфраструктуре.",
    heroBtnWork: "Мои Работы",
    heroBtnCV: "Скачать резюме →",
    statYears: "Лет Опыта",
    statProjects: "Проектов",
    statTech: "Технологий",
    scroll: "Вниз",
    aboutLabel: "О себе",
    aboutTitle: "Создание Цифровых\nОпытов",
    aboutBio1:
      "Full-stack разработчик из Туркменистана, сейчас в Цукубе (Япония) — студент по обмену в Университете Цукубы. Создаю веб-приложения целиком — от серверной части до интерфейсов, которые видит пользователь.",
    aboutBio2:
      "Более 3 лет production-опыта в логистике, образовании и электронной коммерции. Сейчас разработчик ПО в Great Silk Road Logistics, удалённо из Японии; до этого full-stack разработчик в Огузханском НТЦ.",
    factLabels: ["Местонахождение", "Статус", "Направление", "Языки"],
    factValues: [
      "Цукуба, Япония",
      "Открыт к предложениям",
      "Full Stack / Облако",
      "Туркменский, Английский, Турецкий, Русский, Японский",
    ],
    skillsLabel: "Навыки",
    skillsTitle: "Стек Технологий",
    expLabel: "Опыт",
    expTitle: "История Работы",
    expJobs: [
      {
        date: "сент. 2026 — настоящее время",
        role: "Разработчик ПО (удалённо)",
        company: "Great Silk Road Logistics",
        desc: "Разработал DHL-Daily, приложение для планшетов и телефонов, в котором операторы DHL создают, рассчитывают и подтверждают заявки на отправку. Реализовал расчёт стоимости DHL в реальном времени (топливные и поштучные надбавки, надбавки за удалённые зоны, налог) в приложении и веб-системе, настроил автоматические сборки Android для dev, staging и production.",
        tags: ["Android", "Tablet App", "DHL Pricing", "GitHub Actions"],
      },
      {
        date: "май 2025 — сент. 2026",
        role: "Full Stack разработчик",
        company: "Great Silk Road Logistics",
        desc: "Разработал фронтенд логистической платформы компании на React, RTK Query и Ant Design. Настроил балансировку нагрузки NGINX со sticky-сессиями и спроектировал файловую систему на базе SMB с загрузкой по частям и автоматическим восстановлением после сбоев.",
        tags: ["React", "Redux Toolkit", "Ant Design", "NGINX", "SMB"],
      },
      {
        date: "окт. 2024 — сент. 2026",
        role: "Full Stack разработчик",
        company: "Огузханский научно-технологический центр",
        desc: "Создал систему учёта посещаемости, которой ежедневно пользуются 300+ сотрудников: интегрировал контроллеры распознавания лиц Dahua и собственный сервис на Celery поверх сырых данных устройств. Разработал систему управления библиотекой и функции для университетской платформы E-university.",
        tags: ["Django", "Celery", "React", "Redis", "PostgreSQL"],
      },
    ],
    contactLabel: "Контакт",
    contactTitle: "Давайте\nСотрудничать",
    contactSubtitle: "Открыт к новым возможностям",
    contactBody:
      "Есть идея проекта, нужен инженер в команду или просто хотите поздороваться? Мой почтовый ящик всегда открыт.",
    formName: "Имя",
    formEmail: "Email",
    formMsg: "Сообщение",
    formSend: "Отправить →",
    formSending: "Отправка...",
    formThanks: "Спасибо!",
    formThanksBody: "Я отвечу в течение 24 часов.",
    formAnother: "Отправить Ещё",
    formError:
      "Не удалось отправить сообщение. Попробуйте ещё раз или напишите мне напрямую.",
    footerBuilt: "Сделано в Туркменистане",
    footerDesigned: "Разработано с ♥",
    aiName: "Ассистент Bagtiyar",
    aiStatus: "Онлайн · Отвечает мгновенно",
    aiGreeting:
      "Привет! Я AI-ассистент Bagtiyar. Спрашивайте о его навыках, опыте или доступности. 👋",
    aiPlaceholder: "Задайте любой вопрос...",
    aiClear: "Очистить",
    aiSuggestions: [
      "Ваш стек технологий?",
      "Вы доступны для найма?",
      "Расскажите об опыте",
      "Как с вами связаться?",
    ],
    aiError:
      "Извините, произошла ошибка. Попробуйте ещё раз или напишите на email!",
    notFound: {
      title: "Страница не найдена",
      description:
        "Извините, страница, которую вы ищете, не существует. Возможно, она была перемещена, удалена или вы ввели неправильный URL.",
      returnHome: "Вернуться на главную",
    },
  },
};
