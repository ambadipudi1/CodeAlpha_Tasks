import { FAQDataset } from '../types';

export const STATIC_FAQ_DATASETS: FAQDataset[] = [
  {
    id: 'setup-battery',
    name: 'Device Setup & Battery',
    emoji: '🔋',
    description: 'Master data migrations, eSIM configurations, physical nano-SIM setups, and find instructions to optimize and maximize lithium-ion battery health.',
    items: [
      {
        id: 'mb-01',
        category: 'Getting Started',
        question: 'How do I transfer data from iOS to Android?',
        answer: 'Use a high-speed data cable or cloud backup during your initial device boot. Install the transfer app, scan the on-screen QR code, and select photos, contacts, and messages.'
      },
      {
        id: 'mb-02',
        category: 'Getting Started',
        question: 'What is an eSIM and how do I activate it?',
        answer: 'An eSIM is a digital SIM embedded directly inside your phone. Scan a carrier QR code under Settings > Network or enter manual activation details to connect.'
      },
      {
        id: 'mb-03',
        category: 'Getting Started',
        question: 'Can I use both a physical SIM and an eSIM together?',
        answer: 'Yes, modern dual-SIM standby options allow you to run one physical nano-SIM card and one eSIM concurrently for dual phone number coverage.'
      },
      {
        id: 'mb-04',
        category: 'Getting Started',
        question: 'How do I insert a physical nano-SIM card?',
        answer: 'Locate the SIM tray pin hole on the phone edge, push in the SIM tool until the tray pops open, seat the nano-SIM card flat, and slide the tray back in.'
      },
      {
        id: 'mb-05',
        category: 'Battery',
        question: 'Why is my phone battery draining so fast?',
        answer: 'High screen brightness, background app sync, dynamic high refresh rates, poor wireless coverage, and live GPS tracking are primary causes of battery drain.'
      },
      {
        id: 'mb-06',
        category: 'Battery',
        question: 'What is battery health percentage?',
        answer: 'It indicates the battery\'s current maximum charges compared to when it was brand new. Normal wear reduces this percentage over 300 to 500 charge cycles.'
      },
      {
        id: 'mb-07',
        category: 'Battery',
        question: 'How do I maximize lithium-ion battery lifespan?',
        answer: 'Avoid letting your battery drop below 20% or sit at 100% for long periods. Keep it between 20% and 80%, and avoid exposing your mobile to extreme heat.'
      },
      {
        id: 'mb-08',
        category: 'Battery',
        question: 'Does fast charging damage the phone battery?',
        answer: 'No, modern fast-charging controllers throttle energy speed once the battery reaches 80% to manage temperatures and prevent grid degradation.'
      },
      {
        id: 'mb-09',
        category: 'Battery',
        question: 'Is wireless charging less efficient than wired?',
        answer: 'Yes, wireless Qi coils generate more ambient heat and lose about 20% to 30% of energy during induction compared to direct USB cables.'
      },
      {
        id: 'mb-10',
        category: 'Battery',
        question: 'What is reverse wireless charging?',
        answer: 'It converts your mobile device into a Qi transmitter, letting you juice up accessories like wireless earbuds or compatible smartwatches on its back.'
      },
      {
        id: 'mb-11',
        category: 'Battery',
        question: 'How does battery saver mode prolong battery time?',
        answer: 'It dims screen brightness, caps performance cores, blocks background synchronization, turns off high refresh rates, and halts background location tracking.'
      },
      {
        id: 'mb-12',
        category: 'Battery',
        question: 'Should I drain my phone completely before charging?',
        answer: 'No, older nickel-based batteries had "memory" states, but modern lithium batteries last much longer when kept partially charged with frequent top-ups.'
      },
      {
        id: 'mb-13',
        category: 'Battery',
        question: 'Why does my mobile get hot while charging?',
        answer: 'Electrical resistance converts some current into thermal energy during quick high-voltage charging, which is normal as long as the phone isn\'t scorching hot.'
      },
      {
        id: 'mb-14',
        category: 'Getting Started',
        question: 'How do I configure backup cloud syncing?',
        answer: 'Navigate to Settings > Accounts, select your Google Account or Apple ID, check "Backup and Sync", and choose specific apps or folders to upload over Wi-Fi.'
      },
      {
        id: 'mb-15',
        category: 'Battery',
        question: 'What does adaptive battery or smart optimization do?',
        answer: 'It learns your app daily usage habits and restricts low-priority apps from running or parsing background updates, saving critical standby power.'
      },
      {
        id: 'mb-16',
        category: 'Battery',
        question: 'Can I replace a built-in smartphone battery myself?',
        answer: 'Most modern phones have sealed, adhesive-locked designs. Replacing it yourself requires specialized heating plates, suction cups, and carries technical risk.'
      },
      {
        id: 'mb-17',
        category: 'Battery',
        question: 'What charging brick wattage do I need for fast power delivery?',
        answer: 'Look up your phone\'s peak charge rate. Most quick-charge devices need 18W to 45W chargers supporting USB Power Delivery (USB-PD) standards.'
      },
      {
        id: 'mb-18',
        category: 'Battery',
        question: 'Does black dark mode really save battery on OLED screens?',
        answer: 'Yes, because OLED screens illuminate pixels individually. Pure dark or black backgrounds mean those pixels are off, consuming zero power.'
      },
      {
        id: 'mb-19',
        category: 'Battery',
        question: 'How can I check which apps are consuming my battery?',
        answer: 'Go to Settings > Battery > Battery Usage to view a detailed percentage breakdown of system hardware and active background applications.'
      },
      {
        id: 'mb-20',
        category: 'Battery',
        question: 'Does leaving Bluetooth on constantly drain a lot of battery?',
        answer: 'Modern smartphone systems utilize Bluetooth Low Energy (BLE), which consumes almost negligible standby power when not streaming audio content.'
      }
    ]
  },
  {
    id: 'camera-display',
    name: 'Camera & Display Specs',
    emoji: '📸',
    description: 'Demystify phone megapixels, optical zoom systems, OLED/AMOLED brightness peaks (nits), LTPO screen refresh rates, and haptic motors.',
    items: [
      {
        id: 'mb-21',
        category: 'Camera',
        question: 'Do more megapixels mean a better phone camera?',
        answer: 'Not necessarily. Sensor size, pixel aperture, image signal processors, and computational photography algorithms matter more than resolutions.'
      },
      {
        id: 'mb-22',
        category: 'Camera',
        question: 'What is the difference between optical and digital zoom?',
        answer: 'Optical zoom uses moving physical glass lenses to magnify without losing details, while digital crop zoom simply stretches and crops image pixels.'
      },
      {
        id: 'mb-23',
        category: 'Camera',
        question: 'What is pixel binning on high resolution sensors?',
        answer: 'It groups adjacent pixels together (e.g., 4-in-1 or 9-in-1) onto a ultra-pixel grid to capture maximum light and reduce night image noise.'
      },
      {
        id: 'mb-24',
        category: 'Camera',
        question: 'How does Night Mode or low light assist capture work?',
        answer: 'The camera takes multiple exposures over several seconds, handles sensor movement, and stacks frames together to compile bright images.'
      },
      {
        id: 'mb-25',
        category: 'Camera',
        question: 'What is optical image stabilization (OIS)?',
        answer: 'OIS uses built-in gyroscopes and motors to physically shift the camera lens to counteract tiny hand shakes and reduce video jitter.'
      },
      {
        id: 'mb-26',
        category: 'Camera',
        question: 'What is a macro phone camera lens used for?',
        answer: 'It lets you focus on subjects positioned extremely close to the lens (typically 2cm to 10cm away) to capture intricate fine details.'
      },
      {
        id: 'mb-27',
        category: 'Camera',
        question: 'What does HDR do in phone photography?',
        answer: 'High Dynamic Range captures multiple bracketed photos at different exposure levels, blending shadow details and highlight exposures perfectly.'
      },
      {
        id: 'mb-28',
        category: 'Camera',
        question: 'What is the ultra-wide lens suited for?',
        answer: 'It has a short focal length with a wide field of view (often 120 degrees), making it ideal for large group photos and landscape panoramas.'
      },
      {
        id: 'mb-29',
        category: 'Camera',
        question: 'Why do camera hums or click sounds happen when I shake my phone?',
        answer: 'This is normal; it is the physical suspension system of the Optical Image Stabilization (OIS) or zoom modules resting.'
      },
      {
        id: 'mb-30',
        category: 'Camera',
        question: 'Can my phone camera record 4K or 8K video?',
        answer: 'Yes, high-end chipsets support 4K or 8K recording, but file sizes are enormous (about 300MB to 600MB per minute of footage).'
      },
      {
        id: 'mb-31',
        category: 'Display',
        question: 'What is an AMOLED screen display?',
        answer: 'Active-Matrix Organic Light-Emitting Diode features individual self-lighting pixels, providing infinitely deep blacks and high contrast.'
      },
      {
        id: 'mb-32',
        category: 'Display',
        question: 'What is screen refresh rate?',
        answer: 'The number of times the screen redraws its picture per second. 60Hz is standard, while 90Hz or 120Hz provides smoother scrolling.'
      },
      {
        id: 'mb-33',
        category: 'Display',
        question: 'What is adaptive or dynamic refresh rate (LTPO)?',
        answer: 'It dynamically drops refresh rates (from 120Hz down to 1Hz) depending on screen content to save battery power during static reading.'
      },
      {
        id: 'mb-34',
        category: 'Display',
        question: 'Does an OLED or LCD screen look better in direct sunlight?',
        answer: 'High-brightness OLED screens with premium anti-reflective coatings and high nit peaks are overall much easier to read outdoors.'
      },
      {
        id: 'mb-35',
        category: 'Display',
        question: 'What are nits in display specifications?',
        answer: 'A unit of measurement indicating display brightness. Higher nits (e.g. 1500+ nits) mean better readability in direct sunny environments.'
      },
      {
        id: 'mb-36',
        category: 'Display',
        question: 'What is the blue light filter or eye comfort shield?',
        answer: 'It warmer-tints the phone screen to filter out irritating blue light spectrum wavelengths, minimizing evening eye strain.'
      },
      {
        id: 'mb-37',
        category: 'Display',
        question: 'What are haptic feedback motors in premium phones?',
        answer: 'They use specialized linear resonant actuators to produce precise, crisp vibration clicks during key presses and menu selections.'
      },
      {
        id: 'mb-38',
        category: 'Display',
        question: 'What does Widevine L1 license mean for screen playback?',
        answer: 'L1 is a security standard required to stream content (like Netflix or Prime Video) in full HD or 4K instead of low 480p resolution.'
      },
      {
        id: 'mb-39',
        category: 'Display',
        question: 'How do I calibrate screen colors and balance?',
        answer: 'Go to Settings > Display > Screen Mode to switch between Vivid (warm wide-gamut) or Natural (accurate sRGB colors) profiles.'
      },
      {
        id: 'mb-40',
        category: 'Display',
        question: 'What is peak brightness versus typical brightness?',
        answer: 'Typical is the maximum screen brightness when set manually, while peak is achieved temporarily under bright outdoor light or during HDR.'
      }
    ]
  },
  {
    id: 'performance-os',
    name: 'Performance & OS Settings',
    emoji: '🤖',
    description: 'Diagnose device lags, optimize RAM allocation, clear cached storage, test custom developer options, and configure background filters.',
    items: [
      {
        id: 'mb-41',
        category: 'Performance',
        question: 'Why is my mobile phone lagging or freezing?',
        answer: 'Out of storage, heavily cached apps, background processes, old software, or physical device thermal throttling are primary issues.'
      },
      {
        id: 'mb-42',
        category: 'Performance',
        question: 'What is RAM and how much does a phone need?',
        answer: 'Random Access Memory holds currently active apps. 4GB is entry level, 8GB is standard, while 12GB to 16GB is best for heavy gaming and multitasking.'
      },
      {
        id: 'mb-43',
        category: 'Performance',
        question: 'Does virtual RAM or RAM expansion help performance?',
        answer: 'It uses slow flash storage (ROM) as fake paging RAM. It keeps more background apps suspended but does not speed up raw processing power.'
      },
      {
        id: 'mb-44',
        category: 'Performance',
        question: 'How can I clear cache to free up slow mobile storage?',
        answer: 'Go to Settings > Storage / Apps, select specific heavy applications, and click "Clear Cache" (avoid clicking Clear Data unless you want to log out).'
      },
      {
        id: 'mb-45',
        category: 'Performance',
        question: 'What does a mobile CPU or System on a Chip (SoC) mean?',
        answer: 'It is a single silicon microchip containing the central processor, graphics acceleration GPU, AI neural engines, and communication modems.'
      },
      {
        id: 'mb-46',
        category: 'Performance',
        question: 'What causes a phone to thermally throttle or slow down?',
        answer: 'High ambient room temperature, 3D gaming, or parsing heavy files generate heat. To prevent hardware damage, the system lowers CPU clocks.'
      },
      {
        id: 'mb-47',
        category: 'Performance',
        question: 'Is it safe to sideload apps on Android?',
        answer: 'Only if downloaded from highly reputable, secure portals. Sideloading APK packages bypasses app store security scanning, which carries malware risks.'
      },
      {
        id: 'mb-48',
        category: 'Performance',
        question: 'What is bloatware on new carrier smartphones?',
        answer: 'Pre-installed software, partner apps, or utility clutter added by manufacturing partners or mobile carriers, which can often be disabled or removed.'
      },
      {
        id: 'mb-49',
        category: 'OS Settings',
        question: 'How long do Android phones receive system security updates?',
        answer: 'It varies; premium flagships receive updates for 4 to 7 years, while budget or mid-range phones receive updates for 2 to 3 years.'
      },
      {
        id: 'mb-50',
        category: 'OS Settings',
        question: 'What is the difference between Android and iOS?',
        answer: 'Android is highly open, customizable, and run by various hardware builders, while iOS is a locked, secure, polished ecosystem designed by Apple.'
      },
      {
        id: 'mb-51',
        category: 'Performance',
        question: 'Why do heavy gaming sessions drain battery and lag?',
        answer: 'Complex 3D graphics rendering maxes out the GPU and CPU cores, demanding extreme amounts of energy and generating persistent thermal heat.'
      },
      {
        id: 'mb-52',
        category: 'Performance',
        question: 'How do I force restart a frozen or stuck smartphone?',
        answer: 'Press and hold both the Power key and Volume Down button simultaneously for 10-15 seconds until the device screen blanks and restarts.'
      },
      {
        id: 'mb-53',
        category: 'OS Settings',
        question: 'What is a custom launcher on mobile screens?',
        answer: 'An app that replaces your default desktop home screen layout, icon sizes, screen transitions, swipe gestures, and theme widgets.'
      },
      {
        id: 'mb-54',
        category: 'OS Settings',
        question: 'How do developer options help customize my phone?',
        answer: 'It unlocks granular system tweaks like animation speeds, USB debugging controls, GPU rendering stats, and network configurations.'
      },
      {
        id: 'mb-55',
        category: 'Performance',
        question: 'Why do app sizes double over months of usage?',
        answer: 'Active databases, user profiles, thumbnail images, cached media chunks, and configuration databases build up local folders.'
      },
      {
        id: 'mb-56',
        category: 'OS Settings',
        question: 'What are background data limits?',
        answer: 'Restricting apps from downloading system files, notifications, or refresh payloads when they are not in active foreground focus.'
      },
      {
        id: 'mb-57',
        category: 'Performance',
        question: 'What does rooting or jailbreaking a mobile phone mean?',
        answer: 'Bypassing standard manufacturer user restrictions to gain root administrator commands, which voids warranty and exposes security loopholes.'
      },
      {
        id: 'mb-58',
        category: 'Performance',
        question: 'Does a phone with a higher octa core process faster?',
        answer: 'Clock speed, architectural generations (Cortex designs), and fabrication node size (like 3nm vs 7nm) matter more than core counts.'
      },
      {
        id: 'mb-59',
        category: 'OS Settings',
        question: 'How do I manage background process limits?',
        answer: 'Enable developer settings, go to Background Process Limit, and cap simultaneous working threads to streamline performance.'
      },
      {
        id: 'mb-60',
        category: 'OS Settings',
        question: 'What are safe mode options on startup?',
        answer: 'Safe mode boots the system OS strictly with native default files, disabling all third-party apps to help diagnose crash issues.'
      }
    ]
  },
  {
    id: 'connections-wifi',
    name: 'Connections & Wireless Support',
    emoji: '📶',
    description: 'Diagnose Wi-Fi speed drops, configure personal mobile hotspots, check 5G coverage differences, use NFC chips, and solve Bluetooth codec lag.',
    items: [
      {
        id: 'mb-61',
        category: 'Connections',
        question: 'Why check 5G signal vs 4G LTE availability?',
        answer: '5G frequencies provide faster peak speeds but shorter range, while 4G has longer ranges and penetrates solid brick walls much better.'
      },
      {
        id: 'mb-62',
        category: 'Connections',
        question: 'What is Wi-Fi Calling and how do I use it?',
        answer: 'It routes standard voice call streams over secure local Wi-Fi connections in coverage areas with weak cellular tower signals.'
      },
      {
        id: 'mb-63',
        category: 'Connections',
        question: 'Is a personal hotspot safe to share on public cellular?',
        answer: 'Yes, if you use strong password standards (WPA3/WPA2) and hide the station SSID name to prevent unsolicited attempts to connect.'
      },
      {
        id: 'mb-64',
        category: 'Connections',
        question: 'What is NFC and how can I pay with it?',
        answer: 'Near Field Communication allows short-range actions. Store encryption tokens in digital wallets (Google Wallet, Apple Pay) and tap near terminals.'
      },
      {
        id: 'mb-65',
        category: 'Connections',
        question: 'How do I pair my Bluetooth wireless earbuds?',
        answer: 'Turn on earbud pairing modes, navigate to Settings > Bluetooth, look for the earbud name, and tap connect.'
      },
      {
        id: 'mb-66',
        category: 'Connections',
        question: 'What is Dual-Band Wi-Fi?',
        answer: 'Modern systems connect to either 2.4 GHz (longer distance, slower rates) or 5 GHz (shorter distance, extra speed capacity) bands.'
      },
      {
        id: 'mb-67',
        category: 'Connections',
        question: 'Why does GPS navigation fail inside tall concrete high-rises?',
        answer: 'GPS receivers require clear, direct line-of-sight exposure to satellites orbit signals, which are blocked by heavy concrete structures.'
      },
      {
        id: 'mb-68',
        category: 'Connections',
        question: 'What is a USB OTG connector?',
        answer: 'USB On-The-Go allows your mobile device to act as a computer host, meaning you can wire keyboards, mice, or thumb drives directly to the port.'
      },
      {
        id: 'mb-69',
        category: 'Connections',
        question: 'Why is my internet speed slow over public Wi-Fi?',
        answer: 'The local network bandwidth may be heavily shared with other users, or signal interference is causing heavy packet loss.'
      },
      {
        id: 'mb-70',
        category: 'Connections',
        question: 'What are Bluetooth codecs like LDAC and aptX?',
        answer: 'High-resolution digital audio compression codecs that stream higher data bitrates to compatible Bluetooth headphones.'
      },
      {
        id: 'mb-71',
        category: 'Connections',
        question: 'What are the advantages of Wi-Fi 6E or Wi-Fi 7?',
        answer: 'They open access to the clean 6 GHz frequency spectrum, which reduces signal interference, decreases latency, and boosts transfer speeds.'
      },
      {
        id: 'mb-72',
        category: 'Connections',
        question: 'How does Airplane Mode affect cellular radios?',
        answer: 'It immediately disables all wireless transmitters, including cellular networks, Wi-Fi antennas, GPS, NFC, and Bluetooth radios.'
      },
      {
        id: 'mb-73',
        category: 'Connections',
        question: 'What is UWB (Ultra-Wideband) tracking?',
        answer: 'A low-power radio communication tool that locates compatible trackers or digital keys within inches of absolute spatial accuracy.'
      },
      {
        id: 'mb-74',
        category: 'Connections',
        question: 'Why does casting or screen mirroring lag occasionally?',
        answer: 'Local network traffic congestion or low router bandwidth limits cause frames to drop over Wi-Fi displays.'
      },
      {
        id: 'mb-75',
        category: 'Connections',
        question: 'How do I fix Bluetooth pairing failure?',
        answer: 'Turn Bluetooth off and on, restart both devices, clear saved pairing histories, or reset network settings entirely.'
      },
      {
        id: 'mb-76',
        category: 'Connections',
        question: 'What does DNS do on a mobile device?',
        answer: 'Domain Name System translates website names (like example.com) to target IP numbers. Custom DNS can bypass trackers or increase speeds.'
      },
      {
        id: 'mb-77',
        category: 'Connections',
        question: 'How can I track my monthly mobile data usage?',
        answer: 'Go to Settings > Network > Data Saver / Usage to view diagnostic stats and configure warning notifications caps.'
      },
      {
        id: 'mb-78',
        category: 'Connections',
        question: 'What does VoLTE mean for phone call quality?',
        answer: 'Voice over LTE routes phone call audio over the 4G LTE data network, providing high-definition voice clarity.'
      },
      {
        id: 'mb-79',
        category: 'Connections',
        question: 'Why does my personal hotspot turn off automatically?',
        answer: 'Hotspots have timeout settings that disable the station if no devices are actively connected to conserve battery power.'
      },
      {
        id: 'mb-80',
        category: 'Connections',
        question: 'What is the difference between active and passive GPS?',
        answer: 'Active GPS uses a cellular connection (A-GPS) to quickly download orbit data, while passive relies solely on satellite broadcast.'
      }
    ]
  },
  {
    id: 'repairs-shopping',
    name: 'Repairs & Purchase FAQs',
    emoji: '🛠️',
    description: 'Protect screens, retrieve wet devices safely, understand IP waterproof ratings, evaluate refurbished deals, and understand storage specs.',
    items: [
      {
        id: 'mb-81',
        category: 'Repairs',
        question: 'What is an IP68 smartphone rating?',
        answer: 'It indicates dustproof protection and water resistance, allowing submersion up to 1.5 meters deep for up to 30 minutes in fresh water.'
      },
      {
        id: 'mb-82',
        category: 'Repairs',
        question: 'What should I do if my mobile falls in water?',
        answer: 'Turn it off immediately, dry the exterior, do NOT plug it in, and do NOT use rice. Use desiccant packets or professional technical drying.'
      },
      {
        id: 'mb-83',
        category: 'Repairs',
        question: 'Can a cracked mobile display glass be repaired without swapping the screen?',
        answer: 'Usually no; most modern AMOLED screens have the front cover glass fused to the panel, requiring complete screen replacements.'
      },
      {
        id: 'mb-84',
        category: 'Repairs',
        question: 'How does a physical fingerprint sensor compare to under-display?',
        answer: 'Physical scanners use ultrasonic or capacitive plates, while under-screen setups use optical scanning or ultrasonic models behind the display.'
      },
      {
        id: 'mb-85',
        category: 'Repairs',
        question: 'How do I secure a compromised or lost device?',
        answer: 'Log into your Apple ID or Google Find My Portal to lock, ping, track, or remotely wipe the lost device\'s storage.'
      },
      {
        id: 'mb-86',
        category: 'Repairs',
        question: 'What are the advantages of plastic vs glass back designs?',
        answer: 'Plastic resists drop shattering and is light, while glass has a premium texture and supports wireless induction charging coils.'
      },
      {
        id: 'mb-87',
        category: 'Repairs',
        question: 'How do I safely clean a phone screen?',
        answer: 'Use a dry microfiber cloth with occasional light mists of specialized screen cleaners. Avoid harsh household glass cleaners.'
      },
      {
        id: 'mb-88',
        category: 'Repairs',
        question: 'Why do lithium smartphone batteries bloat or puff?',
        answer: 'Physical impact, poor charging bricks, or generic degradation release internal gasses. Discontinue use immediately.'
      },
      {
        id: 'mb-89',
        category: 'Repairs',
        question: 'Does adding a glass screen protector reduce touch response?',
        answer: 'Quality glass has thin specifications, but you should adjust sensitivity options in display settings if touch registers slowly.'
      },
      {
        id: 'mb-90',
        category: 'Repairs',
        question: 'What is a factory reset and what does it wipe?',
        answer: 'It formats your internal drive, destroying personal files, accounts, media files, and system updates to restore a pristine state.'
      },
      {
        id: 'mb-91',
        category: 'Shopping',
        question: 'Should I purchase a refurbished or used smartphone?',
        answer: 'It is a budget-friendly option. Buy from verified, reputable vendors that offer battery certifications and return window policies.'
      },
      {
        id: 'mb-92',
        category: 'Shopping',
        question: 'What does certified refurbished mean?',
        answer: 'Pre-owned devices inspected, repaired, and battery-packaged with fresh accessories and limited warranties.'
      },
      {
        id: 'mb-93',
        category: 'Shopping',
        question: 'What specs should I look for in a mid-range phone?',
        answer: 'Look for an AMOLED display, an octa-core processor (6nm or lower), at least 6GB to 8GB of RAM, and a 5000mAh battery.'
      },
      {
        id: 'mb-94',
        category: 'Shopping',
        question: 'How much storage is suitable for general mobile users?',
        answer: '128GB is standard, while 256GB is best if you download large games, film 4K video, or save media files offline.'
      },
      {
        id: 'mb-95',
        category: 'Shopping',
        question: 'What is Gorilla Glass and are there different tiers?',
        answer: 'Yes, developed by Corning, newer versions (like Gorilla Glass Victus) provide superior drop and scratch resistance.'
      },
      {
        id: 'mb-96',
        category: 'Shopping',
        question: 'Does my warranty cover physical screen damage?',
        answer: 'Standard warranties cover electrical anomalies or production mistakes. Drops require separate accidental damage protection policies (like AppleCare+).'
      },
      {
        id: 'mb-97',
        category: 'Shopping',
        question: 'What does carrier-locked mean?',
        answer: 'The device has firmware locks restricting it to one carrier contract until request conditions are met to unlock.'
      },
      {
        id: 'mb-98',
        category: 'Shopping',
        question: 'How does 5G support affect smartphone purchase price?',
        answer: 'Modern budget chips now integrate 5G modems standard, making cellular speed upgrades affordable for mid-tier devices.'
      },
      {
        id: 'mb-99',
        category: 'Shopping',
        question: 'Is it worth upgrading to a new phone every single year?',
        answer: 'Standard mobile cycles have matured; upgrading every 3 to 4 years yields significant camera, processor, and battery changes.'
      },
      {
        id: 'mb-100',
        category: 'Shopping',
        question: 'Does a phone storage card expand total app space?',
        answer: 'Standard MicroSD cards hold files, music, and images. Modern OS environments limit installing core apps to internal flash modules.'
      }
    ]
  }
];
