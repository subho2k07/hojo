// 0. LANDING SCREEN TO PORTAL TRANSITION + START SOUND
const landingOverlay = document.getElementById("landingOverlay");
const mainPortal = document.getElementById("mainPortal");
const startPortalBtn = document.getElementById("startPortalBtn");
const startPortalSound = new Audio("sounds/start.mp3");

function playStartChimeFallback() {
    try {
        const ctx = ensureAudioContext();
        if (!ctx) return;
        const now = ctx.currentTime;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(440, now);
        osc.frequency.exponentialRampToValueAtTime(880, now + 0.18);
        gain.gain.setValueAtTime(0.18, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.35);
    } catch (_) {}
}

if (startPortalBtn && landingOverlay && mainPortal) {
    startPortalBtn.addEventListener("click", () => {
        if (soundEnabled) {
            startPortalSound.currentTime = 0;
            startPortalSound.volume = 0.85;
            startPortalSound.play().catch(() => {
                playStartChimeFallback();
            });
        }

        landingOverlay.classList.add("fade-out");
        mainPortal.classList.remove("portal-hidden");
        mainPortal.classList.add("portal-reveal");

        setTimeout(() => {
            landingOverlay.style.display = "none";
        }, 450);
    });
}


// 1. EXCUSE DATABASE (Multi-Tone Excuses + 4 Dynamic Unique Tones = 9 Total Tones)

const defaultExcuses = [
    // TEACHER / ASSIGNMENT / ATTENDANCE
    {
        formal: "Respected Sir, my laptop encountered a sudden hardware failure last night and I am currently recovering my files.",
        casual: "Sir my laptop literally died last night, trying to recover the file rn 😭",
        friend: "Bro my laptop gave up on life at 2 AM, RIP assignment 💀",
        genz: "No cap my laptop literally cooked itself at 2 AM, I'm lowkey tweaking rn fr 💀",
        desi: "Arre sir, kasam se raat ko laptop hang hoke band ho gaya, poora scene kharab ho gaya hai 😭",
        category: "assignment",
        panic: 55,
        believability: 68
    },
    {
        formal: "Dear Sir, we are experiencing a severe internet outage in my area, which prevented me from uploading the work on time.",
        casual: "Sir WiFi is completely down at home, will upload the second it's back!",
        friend: "Bro WiFi is acting like 2G from 2010, nothing is loading 😭",
        genz: "My WiFi is straight up ghosting me rn, zero aura, literally cannot upload anything 💀",
        desi: "Sir area mein WiFi ka band baj gaya hai, jaise hi chalega turant bhej dunga!",
        category: "assignment",
        panic: 30,
        believability: 85
    },
    {
        formal: "Respected Ma'am, there was an unexpected power cut at my residence since morning, so I could not finish the final submission.",
        casual: "Ma'am huge power cut at my place since morning, laptop battery dead.",
        friend: "Zero electricity since morning bro, living in the Stone Age rn.",
        genz: "Power grid decided to rage quit since morning, my laptop is on 1% fighting for its life 😭",
        desi: "Ma'am subah se light nahi hai ghar pe, inverter bhi bol gaya aur laptop dead ho gaya.",
        category: "assignment",
        panic: 25,
        believability: 90
    },
    {
        formal: "Respected Sir, I had to attend to an urgent family matter this morning and will be unable to attend today's lecture.",
        casual: "Sir family emergency came up suddenly, won't be able to make it to class today.",
        friend: "Bro full family drama at home today, definitely skipping class.",
        genz: "Major family lore dropping at home today, gotta sit this lecture out fr.",
        desi: "Sir ghar pe thoda urgent family matter aa gaya hai, aaj class nahi aa paunga.",
        category: "attendance",
        panic: 20,
        believability: 92
    },
    {
        formal: "Dear Sir, I regret to inform you that I overslept due to a malfunction with my alarm and missed the morning session.",
        casual: "Sir my alarm didn't ring at all this morning, totally missed the class.",
        friend: "Bro I snoozed my alarm 6 times and woke up in another timeline 💀",
        genz: "My alarm did NOT pass the vibe check today, woke up in a whole different era 💀",
        desi: "Yaar alarm baja hi nahi subah, aankh khuli toh dekha class khatam ho chuki hai 😭",
        category: "attendance",
        panic: 65,
        believability: 55
    },
    {
        formal: "Respected Sir, I accidentally uploaded an earlier draft of the assignment. Kindly allow me to submit the corrected version.",
        casual: "Sir I uploaded the wrong file by mistake! Sending the actual one right now.",
        friend: "LMAO bro I literally uploaded a blank doc to buy myself 2 extra hours.",
        genz: "Chat, I fumbled and uploaded the wrong PDF 💀 lemme lock in and send the real one rn.",
        desi: "Sir galti se purana wala file upload ho gaya! Abhi asli wala bhej raha hoon, maaf kar dijiye.",
        category: "assignment",
        panic: 75,
        believability: 70
    },
    {
        formal: "Dear Ma'am, my system initiated a mandatory OS update right before the deadline, delaying my submission.",
        casual: "Ma'am Windows decided to update at the worst possible time, stuck at 40%.",
        friend: "Windows update chose violence today bro, screen is blue and I'm cooked.",
        genz: "Windows update really said 'not today' and soft-locked my laptop at 40%, I'm so cooked 😭",
        desi: "Ma'am deadline ke thik pehle Windows update shuru ho gaya, 40% pe atka hua hai yaar.",
        category: "assignment",
        panic: 40,
        believability: 80
    },
    {
        formal: "Respected Sir, I am currently delayed due to heavy traffic congestion on my commute to campus.",
        casual: "Sir stuck in terrible traffic right now, might miss the first half of class.",
        friend: "Bro I'm literally still in bed, tell everyone I'm stuck in traffic 😭",
        genz: "Traffic is moving at -100 aura speed rn, I'm literally stuck in NPC limbo.",
        desi: "Sir raaste mein bhayankar jaam laga hua hai, gaadi hil hi nahi rahi hai.",
        category: "attendance",
        panic: 32,
        believability: 85
    },
    {
        formal: "Respected Sir, I sincerely apologize—I misread the submission deadline on the portal and am completing it immediately.",
        casual: "Sir I completely misread the deadline, finishing it up right now!",
        friend: "Wait that was due TODAY?? Bro I haven't even made the cover page 💀",
        genz: "Wait that was due TODAY?! Nah I'm actually cooked, locking in at 200% speed rn 💀",
        desi: "Sir mujhe laga kal submit karna hai! Abhi baith ke jaldi se complete kar raha hoon.",
        category: "assignment",
        panic: 85,
        believability: 45
    },
    {
        formal: "Dear Sir, I am feeling unwell today and have been advised to rest. I will catch up on today's notes shortly.",
        casual: "Sir not feeling well at all today, taking rest. Will cover today's notes.",
        friend: "Bro my body refused to get out of bed today, proxy laga dena please.",
        genz: "My immune system is taking a massive L today, staying in bed to recover fr.",
        desi: "Sir tabiyat bilkul theek nahi lag rahi aaj, rest kar raha hoon. Notes cover kar lunga.",
        category: "attendance",
        panic: 20,
        believability: 90
    },

    // PARENTS
    {
        formal: "Mom, I am currently at a classmate's house finishing an urgent group project. I will be home shortly.",
        casual: "Mom still stuck doing this group project with friends, leaving in 20 mins!",
        friend: "Bro tell my mom we're doing a 'group project' if she calls you.",
        genz: "Mom I'm literally locked in on this group project rn, heading home in 20 mins no cap.",
        desi: "Mummy dost ke ghar pe urgent group project kar raha hoon, bas 20 minute mein nikal raha hoon!",
        category: "parents",
        panic: 40,
        believability: 82
    },
    {
        formal: "Dad, my phone was on silent inside my bag during an extra lecture, which is why I missed your calls.",
        casual: "Dad sorry! Phone was on silent in my bag during extra class, just saw your missed calls.",
        friend: "Bro I have 14 missed calls from Dad, it's officially over for me 💀",
        genz: "14 missed calls from Dad... yeah it's over for me, my phone was on silent in class I swear 💀",
        desi: "Papa sorry! Extra class thi toh phone bag mein silent pe tha, abhi dekha aapka call.",
        category: "parents",
        panic: 76,
        believability: 60
    },
    {
        formal: "Mom, the traffic is completely jammed near the main road, so I will be about 30 minutes late.",
        casual: "Mom crazy traffic right now, buses aren't even moving. Reaching in 30 mins.",
        friend: "Told Mom I'm stuck in traffic while I'm literally still at the tea stall.",
        genz: "Main road traffic is actually insane rn, gonna spawn at home in like 30 mins.",
        desi: "Mummy main road pe bahut bura traffic jaam hai, aadha ghanta late ho jayega pahunchne mein.",
        category: "parents",
        panic: 28,
        believability: 88
    },

    // FRIENDS
    {
        formal: "Hey, some unexpected relatives just arrived at my house, so I won't be able to make it today.",
        casual: "Random relatives just came over, I'm stuck at home today.",
        friend: "Bro random relatives just spawned in my living room, I'm trapped. Cancel my seat 💀",
        genz: "Random relatives just spawned in the lobby unannounced, I'm soft-locked at home today 💀",
        desi: "Bhai achanak ghar pe rishtedaar tapak pade hain, aaj nikalna impossible hai yaar 😭",
        category: "friends",
        panic: 20,
        believability: 92
    },
    {
        formal: "I am really sorry, I am feeling quite exhausted today and need to catch up on rest. Let's reschedule soon.",
        casual: "Really tired today, need to rest. Let's meet this weekend instead!",
        friend: "Bro my social battery is at -5% and my bank balance is ₹43, count me out 😭",
        genz: "Social battery is dead and my bank account is giving broke energy, let's reschedule fr 😭",
        desi: "Bhai aaj bilkul mood nahi hai aur jeb mein sirf 50 rupaye pade hain, agle hafte milte hain.",
        category: "friends",
        panic: 15,
        believability: 85
    },
    {
        formal: "My parents asked me to stay home and help with some urgent chores, so I have to cancel tonight.",
        casual: "Mom asked me to stay home tonight, sorry guys have to skip!",
        friend: "Bro Mom deployed the 'stay home' card last minute, I'm officially on house arrest.",
        genz: "Mom pulled the ultimate veto card last minute, I'm officially benched tonight 💀",
        desi: "Yaar Mummy ne mana kar diya aane se, ghar pe kuch kaam hai. Aaj ka plan cancel meri taraf se.",
        category: "friends",
        panic: 25,
        believability: 90
    },

    // PARTNER (BF / GF)
    {
        formal: "I am so sorry for the late reply—my phone battery completely died while I was outside and I just got to a charger.",
        casual: "Babe I'm so sorry!! My phone died completely and I just plugged it in 😭",
        friend: "Bro I forgot to reply for 4 hours, hitting her with the 'phone died' classic.",
        genz: "I'm so sorry bestie/babe my phone literally flatlined outside, just plugged it in no cap 😭",
        desi: "Sorry jaan! Bahar tha aur phone ki battery 0% hoke switch off ho gayi, abhi charge pe lagaya hai.",
        category: "partner",
        panic: 75,
        believability: 62
    },
    {
        formal: "I accidentally fell asleep early after a very exhausting day. I didn't mean to ignore your messages.",
        casual: "I literally passed out on my bed by mistake, I wasn't ignoring you I promise!",
        friend: "Bro I was gaming for 3 hours straight, gonna say I accidentally fell asleep 💀",
        genz: "I accidentally knocked out cold, zero cap wasn't ghosting you I promise 😭",
        desi: "Yaar bahut thak gaya tha toh bed pe lete-lete aankh lag gayi, kasam se ignore nahi kar raha tha!",
        category: "partner",
        panic: 55,
        believability: 70
    },
    {
        formal: "I was caught up helping my family with some urgent errands and couldn't check my phone.",
        casual: "Was stuck running errands with mom all evening, didn't even have my phone on me!",
        friend: "Told her I was busy with family stuff, pray for me bro.",
        genz: "Got drafted into side quests with my mom all evening, didn't even have my phone on me fr.",
        desi: "Mummy ke saath market aur ghar ke kaam mein phansa hua tha shaam se, phone haath mein hi nahi tha.",
        category: "partner",
        panic: 30,
        believability: 84
    },

    // WIFE / SPOUSE
    {
        formal: "Sorry honey, my manager scheduled an unexpected last-minute review meeting. I'll head straight home once it wraps up.",
        casual: "Babe boss just threw a last-minute meeting at us, stuck here for another 30 mins 😩",
        friend: "Bro I'm telling my wife the boss called a meeting, cover for me!",
        genz: "Boss really dropped a surprise meeting at 6 PM, negative aura, stuck here for 30 more mins 😩",
        desi: "Suno, boss ne last minute meeting bula li hai, bas 30 minute mein free hoke seedha ghar aa raha hoon.",
        category: "wife",
        panic: 74,
        believability: 74
    },
    {
        formal: "I didn't forget—I actually left my phone on silent in the car while picking up groceries for us.",
        casual: "Wait I wasn't ignoring you! Left my phone in the car while grabbing stuff from the store.",
        friend: "Bro I forgot to buy coriander and missed 5 calls, I'm sleeping on the couch tonight 💀",
        genz: "Wait don't be mad, phone was on silent in the car while I was grabbing groceries I swear 💀",
        desi: "Arre ignore nahi kar raha tha! Dukaan se samaan lete waqt phone gaadi mein hi chhoot gaya tha.",
        category: "wife",
        panic: 86,
        believability: 45
    },
    {
        formal: "Traffic is completely gridlocked on the way back. I am picking up your favorite snack on the way to make up for it.",
        casual: "Stuck in the worst traffic ever, grabbing your favorite food on the way home to make up for being late!",
        friend: "Pro tip bro: always buy snacks on the way home, instant 95% forgiveness rate.",
        genz: "Traffic is cooked rn so I'm grabbing your favorite snacks to restore my aura before I get home.",
        desi: "Raaste mein bhayankar traffic hai, late ho gaya hoon isliye tumhara favorite snack leke aa raha hoon!",
        category: "wife",
        panic: 28,
        believability: 95
    },

    // BOSS / WORK
    {
        formal: "Good morning, I am experiencing a sudden migraine and will need to take a half-day to recover.",
        casual: "Hey, woke up with a brutal headache today—gonna need to log in a bit late.",
        friend: "Bro I'm taking a 'migraine half-day' just to sleep till 1 PM.",
        genz: "Woke up with a brutal migraine, my brain is literally buffering—gonna need a half-day to reset.",
        desi: "Good morning sir, subah se bahut tez sar dard ho raha hai, aaj half-day lena padega.",
        category: "boss",
        panic: 30,
        believability: 88
    },
    {
        formal: "My vehicle broke down on the way to the office, so I will be working remotely until it is sorted.",
        casual: "Bike/car refused to start this morning, working from home till the mechanic checks it.",
        friend: "Bro my bike is totally fine, I just didn't feel like commuting today 😂",
        genz: "My vehicle literally gave up on me mid-commute, logging in remote until it's fixed.",
        desi: "Sir raaste mein gaadi start hi nahi ho rahi, mechanic ko dikha ke aaj work from home kar leta hoon.",
        category: "boss",
        panic: 45,
        believability: 80
    },

    // GENERAL EMERGENCY
    {
        formal: "Respected Sir, my social media account was compromised, and I have been preoccupied securing my personal data.",
        casual: "Sir my Instagram got hacked and I've been panicking trying to get it back.",
        friend: "Bro my Insta got hacked and I'm fighting for my life in the password reset screen 💀",
        genz: "My Insta got hacked and I'm fighting for my life in 2FA recovery rn, pure chaos 💀",
        desi: "Yaar mera Instagram hack ho gaya hai, subah se password recover karne mein dimaag kharab ho rakha hai.",
        category: "general",
        panic: 95,
        believability: 20
    },
    {
        formal: "Dear Ma'am, my parent requested my immediate presence at home due to an urgent domestic issue.",
        casual: "Ma'am mom called and told me to come home immediately, gotta leave!",
        friend: "Bro Mom used my full name on the phone, gotta teleport home immediately.",
        genz: "Mom used my full government name on the phone, I gotta teleport home immediately 💀",
        desi: "Ma'am ghar se Mummy ka urgent call aaya hai, abhi turant ghar pahunchna padega!",
        category: "general",
        panic: 32,
        believability: 82
    },

    // HIGH & EXTREME PANIC EXCUSES
    {
        formal: "Respected Sir, my cloud storage failed to sync properly and permanently deleted my final submission minutes before the deadline.",
        casual: "Sir Google Docs literally didn't save anything and wiped my entire assignment 5 mins ago 😭",
        friend: "Bro I accidentally pressed Ctrl+A and Backspace and closed the laptop, I am finished 💀",
        genz: "Google Docs straight up betrayed me and deleted my whole essay, I'm actually cooked beyond repair 💀",
        desi: "Sir kasam se poora file save nahi hua aur achanak ud gaya, abhi rona aa raha hai 😭",
        category: "assignment",
        panic: 94,
        believability: 30
    },
    {
        formal: "Dear Ma'am, I accidentally arrived at the wrong lecture hall and realized my mistake only after attendance was finalized.",
        casual: "Ma'am I sat in the wrong class for 40 minutes before realizing it wasn't your lecture 😭",
        friend: "Bro I walked into the wrong room and was too awkward to leave, now my attendance is cooked 💀",
        genz: "I literally spawned in the wrong lecture hall and stayed there for 40 mins out of pure anxiety 💀",
        desi: "Ma'am galti se dusre class mein baith gaya tha, abhi pata chala ki ye mera lecture nahi hai 😭",
        category: "attendance",
        panic: 84,
        believability: 35
    },
    {
        formal: "Mom, I accidentally took the wrong bus in the opposite direction and am currently trying to find my way back home.",
        casual: "Mom don't panic, I accidentally got on the wrong bus and ended up way past our stop 😩",
        friend: "Bro I'm 15 km away from home and my battery is at 3%, tell my mom I love her 💀",
        genz: "I accidentally boarded the wrong bus and unlocked a new map area, heading home asap no cap 💀",
        desi: "Mummy galti se ulte route ki bus pakad li thi, abhi wapas mud ke aa raha hoon, gussa mat hona!",
        category: "parents",
        panic: 86,
        believability: 40
    },
    {
        formal: "Hey everyone, I just realized I forgot my wallet at home and have already boarded the transport, so I have to head back.",
        casual: "Guys I literally left my wallet at home and have ₹0 on UPI right now, I have to bail 😭",
        friend: "Bro my UPI failed at the auto stand and I have ₹7 in my pocket, abort mission 💀",
        genz: "My UPI is literally declining at ₹20, zero aura, gotta despawn and go home rn 😭",
        desi: "Bhai wallet ghar pe bhool aaya aur UPI server down hai, aaj ka plan meri taraf se khatam 💀",
        category: "friends",
        panic: 78,
        believability: 50
    },
    {
        formal: "I am so sorry—I accidentally left my phone unlocked in my pocket, which caused the messages to be marked as read.",
        casual: "Babe I swear I didn't leave you on seen! My phone unlocked in my pocket by mistake 😭",
        friend: "Bro I left her on seen for 3 hours, hitting her with the 'pocket unlock' excuse, pray for me 💀",
        genz: "I did NOT leave you on read on purpose, my phone literally ghost-touched itself in my pocket I swear 💀",
        desi: "Jaan kasam se maine seen karke ignore nahi kiya, pocket mein phone apne aap khul gaya tha 😭",
        category: "partner",
        panic: 93,
        believability: 25
    },
    {
        formal: "Honey, I am terribly sorry—I accidentally locked the house keys inside the car and am waiting for help right now.",
        casual: "Babe don't kill me... I locked the keys inside the car and I'm stuck in the parking lot 😩",
        friend: "Bro I locked the keys in the car with the groceries inside, I am not surviving tonight 💀",
        genz: "Chat I fumbled hard, locked the keys inside the car, please don't ban me from the house 💀",
        desi: "Suno gussa mat hona, galti se chaabi gaadi ke andar hi lock ho gayi hai, abhi jugaad kar raha hoon 😭",
        category: "wife",
        panic: 95,
        believability: 45
    },
    {
        formal: "Good morning, I accidentally pushed an unfinished test build and am currently reverting the changes before joining the call.",
        casual: "Hey, I accidentally broke the staging file right before the meeting—fixing it right now, give me 10 mins!",
        friend: "Bro I accidentally deleted the main folder 5 minutes before the boss's review, RIP career 💀",
        genz: "I lowkey broke the project file 5 mins before standup, locking in at 500% speed to fix it rn 💀",
        desi: "Sir galti se galat file update ho gayi hai, bas 10 minute dijiye abhi theek karke call join karta hoon!",
        category: "boss",
        panic: 94,
        believability: 38
    },
    {
        formal: "I sincerely apologize for the delay—a stray dog chased me down the street, forcing me to take a much longer detour.",
        casual: "Not joking, a whole pack of street dogs chased me and I had to take a 20-minute detour 😭",
        friend: "Bro a street dog chose violence today and I had to sprint 2 kilometers in the wrong direction 💀",
        genz: "Got ambushed by a squad of stray dogs on the main road, literally fighting for my life out here 💀",
        desi: "Kasam se gali ke kutton ne peechha kar liya tha, bhaag ke dusre raaste se aana pada 😭",
        category: "general",
        panic: 85,
        believability: 22
    },

    // EXTRA USABLE & FUNNY EXCUSES
    {
        formal: "Respected Sir, my exported PDF became corrupted during conversion and the formatting collapsed. I am re-exporting a clean copy now.",
        casual: "Sir the PDF got corrupted when I exported it and all the diagrams vanished, fixing it right now!",
        friend: "Bro Word moved one image by 1 millimeter and sent my entire 12-page assignment into another dimension 😭",
        genz: "MS Word literally rage-baited me—I moved one table and my whole formatting evaporated 💀",
        desi: "Sir PDF convert karte waqt file corrupt ho gayi aur saare diagrams gayab ho gaye, abhi theek karke bhej raha hoon!",
        category: "assignment",
        panic: 32,
        believability: 86
    },
    {
        formal: "Dear Ma'am, I uploaded the file on time but just realized I did not click the final 'Turn In' confirmation button on the portal.",
        casual: "Ma'am I literally attached the file hours ago and forgot to press 'Turn In' 😭 just clicked it now!",
        friend: "Bro I did the whole thing and forgot to click submit, peak clown behavior 🤡",
        genz: "Chat I attached the doc at 11:58 PM and forgot to hit 'Turn In', negative 1000 IQ play 💀",
        desi: "Ma'am file time pe upload kar diya tha, bas 'Turn In' button dabana bhool gaya tha yaar 😭",
        category: "assignment",
        panic: 76,
        believability: 78
    },
    {
        formal: "Respected Sir, hot tea accidentally spilled onto my keyboard while I was finalizing the document, forcing an emergency shutdown.",
        casual: "Sir I accidentally spilled chai all over my laptop keyboard and it's currently drying in rice 😭",
        friend: "Bro my laptop just drank half a cup of adrak chai and entered a coma 💀",
        genz: "My laptop decided to sip my iced coffee and immediately flatlined, currently praying over a bag of rice 😭",
        desi: "Sir galti se keyboard pe poora cup chai gir gaya, abhi laptop chawal ke dabbe mein pada hai 😭",
        category: "assignment",
        panic: 93,
        believability: 28
    },
    {
        formal: "Respected Sir, public transport is severely disrupted along my route this morning, delaying my arrival to campus.",
        casual: "Sir there's an auto/bus jam near my stop today, been waiting 35 minutes for a ride.",
        friend: "Bro every auto driver rejected me today like I'm applying for a job 😭",
        genz: "Got rejected by 7 auto drivers in a row, my commute aura is in the trenches rn 💀",
        desi: "Sir aaj ek bhi auto ya bus nahi mil rahi, 30 minute se sadak pe khada hoon.",
        category: "attendance",
        panic: 28,
        believability: 88
    },
    {
        formal: "Dear Ma'am, the latch on my room door jammed unexpectedly this morning and I had to wait for maintenance to unlock it.",
        casual: "Ma'am my hostel room door lock literally jammed from the outside, I'm trapped inside waiting for the guard 😭",
        friend: "Bro my own room locked me in like a side character, send help 💀",
        genz: "My door handle broke off in my hand, I am literally soft-locked inside my own bedroom rn 💀",
        desi: "Ma'am kamre ka darwaza bahar se jam ho gaya tha, abhi carpenter bula ke khulwaya hai 😭",
        category: "attendance",
        panic: 86,
        believability: 42
    },
    {
        formal: "Respected Sir, I experienced severe dizziness upon waking and had to lie back down immediately for safety.",
        casual: "Sir I stood up too fast, saw stars, and took that as a medical sign to skip first period.",
        friend: "Bro I attended today's lecture spiritually from under my blanket, count my aura present 💀",
        genz: "Gravity felt 10x stronger on my bed today, physically could not spawn in the classroom fr 💀",
        desi: "Sir subah uthte hi chakkar aa gaya, doctor ne bola aaj sirf pankha dekho aur aaram karo 😭",
        category: "attendance",
        panic: 94,
        believability: 18
    },
    {
        formal: "Mom, there is zero mobile network inside the basement lab where we are working, so your calls didn't come through.",
        casual: "Mom zero signal inside the lab building! Just stepped outside and saw your calls.",
        friend: "Bro the college lab has better signal jammers than a high-security prison.",
        genz: "This building literally eats 5G bars for breakfast, just escaped the dead zone Mom.",
        desi: "Mummy lab ke andar network bilkul nahi aata, abhi bahar nikla toh aapke missed calls dikhe!",
        category: "parents",
        panic: 25,
        believability: 90
    },
    {
        formal: "Dad, my friend's two-wheeler ran out of fuel halfway home, so I stayed back to help them reach a petrol pump.",
        casual: "Dad my friend's bike ran out of petrol on the main road, helping him push it to the pump—home soon!",
        friend: "Bro tell my dad we pushed your bike 3 km so I don't get grounded for coming home late.",
        genz: "Side quest unlocked: friend's bike ran dry mid-road, pushing it to the pump rn Dad.",
        desi: "Papa dost ki bike ka petrol khatam ho gaya raaste mein, usko dhakka maar ke pump tak le ja raha hoon!",
        category: "parents",
        panic: 48,
        believability: 76
    },
    {
        formal: "Mom, I mistakenly walked into the wrong banquet hall for my friend's cousin's reception and only realized after eating.",
        casual: "Mom don't laugh—I went to the wrong wedding hall by mistake and got stuck in the buffet line 😩",
        friend: "Bro I accidentally crashed a stranger's wedding, ate paneer tikka, and now the uncle is asking whose son I am 💀",
        genz: "Accidentally spawned in a stranger's wedding reception, ate free biryani, now trying to despawn without eye contact 💀",
        desi: "Mummy galti se dusre ki shaadi mein ghus gaya tha, ab khana kha liya hai toh chupchaap nikal raha hoon 😭",
        category: "parents",
        panic: 96,
        believability: 12
    },
    {
        formal: "Hey, I think something I ate yesterday didn't agree with me, so I'm staying home to recover.",
        casual: "Guys yesterday's street food betrayed me badly, I am NOT leaving the house today 😭",
        friend: "Bro those ₹40 momos chose violence against my stomach, cancel my spot immediately 💀",
        genz: "Yesterday's street momos are currently running a boss fight in my stomach, count me out fr 💀",
        desi: "Bhai kal ke momos ne dhoka de diya, pet ka poora system hang ho gaya hai—aaj nahi aa paunga 😭",
        category: "friends",
        panic: 22,
        believability: 91
    },
    {
        formal: "I apologize for cancelling last minute, I already wound down for the evening and won't be able to head back out.",
        casual: "Sorry guys I already changed into my home pajamas—once the comfy pants are on, I legally cannot leave.",
        friend: "Bro I already took off my outside clothes and hit horizontal mode, see you next week 😂",
        genz: "Pajamas are officially equipped, leaving the house now violates my personal peace treaty fr.",
        desi: "Bhai ghar ke purane pajama pehen liye hain, ab bahar nikalne ka bilkul mann nahi hai yaar 😂",
        category: "friends",
        panic: 74,
        believability: 85
    },
    {
        formal: "I am taking a personal caution day today as everything seems to be going wrong since morning.",
        casual: "Guys my horoscope literally warned me not to leave the house today and I'm not testing my luck 😂",
        friend: "Bro a black cat crossed my path, my chai spilled, and my WiFi died—the universe banned me from going out 💀",
        genz: "Mercury is in microwave or whatever, my aura is too fragile to step outside today 💀",
        desi: "Bhai aaj subah se apshagun ho rahe hain, ghar se nikla toh kuch bada kaand ho jayega—cancel kar do 😂",
        category: "friends",
        panic: 92,
        believability: 10
    },
    {
        formal: "Sorry for disappearing—my relatives started a surprise family video call and passed the phone around to everyone.",
        casual: "So sorry!! My aunt started a 45-minute family video call and wouldn't let me hang up 😭",
        friend: "Bro hit them with the 'relatives video call' excuse, nobody can argue with Buaji.",
        genz: "Got trapped in a mandatory family FaceTime lobby with 6 aunts asking about my career, just escaped 😭",
        desi: "Sorry jaan! Bua aur Mausi ka group video call aa gaya tha, 1 ghante se phone chhod hi nahi rahe the 😭",
        category: "partner",
        panic: 30,
        believability: 88
    },
    {
        formal: "I actually typed out a full reply earlier, but my messaging app crashed and cleared the draft before it sent.",
        casual: "I literally typed a whole paragraph for you and WhatsApp froze and deleted it!! 😭",
        friend: "Bro I forgot to reply, gonna swear I typed a whole essay and hit send in my head 💀",
        genz: "I literally wrote a 500-word reply in my head and forgot to actually send it, my bad fr 😭",
        desi: "Kasam se poora lamba message type kiya tha, pata nahi send kyun nahi hua—network ka chakkar hai 😭",
        category: "partner",
        panic: 78,
        believability: 58
    },
    {
        formal: "I put my phone on Airplane Mode so it would charge faster and completely forgot to turn it back off.",
        casual: "Wait don't be mad!! I put my phone on Airplane Mode to charge it faster and forgot for 4 hours 😭",
        friend: "Bro I put my phone on Airplane Mode to play BGMI without notifications and forgot to turn it off 💀",
        genz: "Put my phone on Airplane Mode for a quick speed-charge and accidentally flew into another dimension for 4 hours 💀",
        desi: "Jaan jaldi charge karne ke liye Airplane Mode lagaya tha aur bhool gaya! Gussa mat hona please 😭",
        category: "partner",
        panic: 92,
        believability: 35
    },
    {
        formal: "Sorry for the delay—the billing counter at the grocery store had a huge queue and the card machine was slow.",
        casual: "Sorry babe! Stuck in the slowest grocery checkout line ever, the UPI scanner isn't working 😩",
        friend: "Bro blame the UPI server at the supermarket, works every single time.",
        genz: "Checkout line is moving at 0.5 FPS because the card machine decided to buffer, heading home asap.",
        desi: "Suno supermarket mein billing ki bahut lambi line hai aur UPI server bhi slow chal raha hai, bas nikal raha hoon!",
        category: "wife",
        panic: 26,
        believability: 90
    },
    {
        formal: "I realized halfway home that I accidentally bought mint instead of coriander, so I went back to the market to fix it.",
        casual: "Don't laugh—I bought pudina instead of dhaniya again and had to run back to the shop before you caught me 😅",
        friend: "Bro I bought mint instead of coriander and my wife has hawk vision, praying at the sabzi mandi rn 💀",
        genz: "Fumbled the grocery quest—grabbed mint instead of coriander, doing an emergency U-turn to save my life 💀",
        desi: "Arre galti se dhaniya ki jagah pudina le aaya tha, abhi wapas bhaag ke badal ke aa raha hoon—daantna mat 😅",
        category: "wife",
        panic: 88,
        believability: 48
    },
    {
        formal: "Good morning, my ISP technician is currently at my home replacing a damaged fiber cable, so I will be offline for an hour.",
        casual: "Hey, the WiFi technician finally showed up to fix our fiber wire—will be back online in an hour!",
        friend: "Bro nobody questions the broadband technician excuse, instant 1-hour peace.",
        genz: "Broadband guy finally spawned at my door to fix the router, AFK for an hour.",
        desi: "Good morning sir, WiFi wala technician ghar aaya hai fiber wire theek karne, 1 ghante mein online aata hoon.",
        category: "boss",
        panic: 25,
        believability: 91
    },
    {
        formal: "Apologies for staying muted—there is heavy renovation drilling directly next door, making audio impossible.",
        casual: "Staying on mute today, my neighbor decided to drill through the wall right during our standup 😩",
        friend: "Bro my neighbor's drill sounds like a helicopter landing in my room, zero chance I'm unmuting.",
        genz: "My neighbor is literally building the Eiffel Tower next door at 10 AM, staying muted to protect everyone's ears 💀",
        desi: "Sir padosi ke ghar subah se bhayankar drilling chal rahi hai, unmute karunga toh kuch sunai nahi dega!",
        category: "boss",
        panic: 52,
        believability: 84
    },
    {
        formal: "I sincerely apologize for disconnecting suddenly—I spilled coffee near my power strip and tripped the room breaker.",
        casual: "So sorry for dropping off the call! Spilled coffee on my extension board and blacked out my whole room 😭",
        friend: "Bro I knocked over my mug, sparked the extension cord, and reset my entire house's electricity 💀",
        genz: "My coffee just 1v1'd my extension board and tripped the entire circuit breaker, brb 💀",
        desi: "Sir coffee extension board pe gir gayi aur poore kamre ka MCB trip ho gaya, abhi power on karke join karta hoon 😭",
        category: "boss",
        panic: 95,
        believability: 24
    },
    {
        formal: "I am momentarily delayed as I am waiting to sign for an urgent parcel delivery that requires an OTP.",
        casual: "Running 15 mins late—trapped at home waiting for a delivery guy who refuses to leave without the OTP!",
        friend: "Bro the delivery guy said 'reaching in 5 mins' 40 minutes ago and won't leave it with the guard.",
        genz: "Held hostage at my own door by a delivery driver who needs an OTP, ETA 15 mins.",
        desi: "Yaar ek urgent parcel aa raha hai aur delivery wale ko OTP chahiye, bas 10 minute mein nikal raha hoon!",
        category: "general",
        panic: 30,
        believability: 87
    },
    {
        formal: "You may find this hard to believe, but a monkey snatched my belongings from the balcony and I am trying to retrieve them.",
        casual: "Not joking at all, a monkey just stole my earbuds from the balcony and I'm bribing it with a banana right now 😭",
        friend: "Bro a monkey took my glasses hostage on the terrace, currently in tense hostage negotiations 💀",
        genz: "A monkey just looted my AirPods off the balcony, currently trading him a Parle-G to get my gear back 💀",
        desi: "Kasam se bandar mera chashma leke chhat pe bhaag gaya hai, abhi kele dikha ke wapas maang raha hoon 😭",
        category: "general",
        panic: 97,
        believability: 15
    }
];

// Tone-matched Follow-Up Clinchers (7 Total × 9 Tones)
const followUpClinchers = [
    {
        formal: "I can share a timestamped screenshot right away if required.",
        casual: "Can literally send you a photo right now so you know I'm not making this up!",
        friend: "Bro I swear on my last ₹100 UPI balance this actually happened.",
        genz: "I have receipts ready in 4K if you don't believe me rn fr.",
        desi: "Kasam se screenshot bhej sakta hoon abhi ke abhi, bilkul jhooth nahi bol raha!",
        bollywood: "Saboot chahiye toh abhi screenshot bhej doon—meri sacchai ka imtihaan mat lo!",
        corporate: "Timestamped audit artifacts are available upon stakeholder request.",
        shakespeare: "Shouldst thou doubt mine honor, I shall dispatch a painted portrait of proof forthwith!",
        romantic: "I'll even send you a cute selfie as proof right now if you want! 📸❤️"
    },
    {
        formal: "Thank you very much for your patience and understanding.",
        casual: "Really appreciate you understanding, will update you the second it's sorted!",
        friend: "Owe you a treat after this mess is over, I promise.",
        genz: "Manifesting massive W energy from you for understanding this crisis 🙏",
        desi: "Bas aaj bacha lo yaar, agli baar pakka time pe sab kar dunga!",
        bollywood: "Aapka ye ehsaan main zindagi bhar nahi bhoolunga!",
        corporate: "We appreciate your cross-functional alignment and patience during this pivot.",
        shakespeare: "Eternal blessings upon thy noble house for granting this humble soul mercy!",
        romantic: "Thank you for being the sweetest and most understanding person in my life. 💕"
    },
    {
        formal: "I am actively resolving the issue and will follow up shortly.",
        casual: "Already trying to fix it right now, fingers crossed!",
        friend: "Pray for me bro, currently fighting for my life here 💀",
        genz: "Currently speedrunning a recovery arc at 1% battery, wish me luck 💀",
        desi: "Poora jugaad laga raha hoon abhi, bas thoda sa time aur de do!",
        bollywood: "Haar kar jeetne wale ko baazigar kehte hain—abhi sab theek karta hoon!",
        corporate: "Mitigation workflows are actively running with high-priority escalation.",
        shakespeare: "I battle these dark forces even now, sword in hand, to restore order!",
        romantic: "Fixing this as fast as I can just so I can get back to you! 🌹"
    },
    {
        formal: "I completely understand how improbable this sounds, and I appreciate your patience.",
        casual: "I know this sounds 100% fake, which is why you know it's actually true 😭",
        friend: "Bro you couldn't even write a script this bad, I'm literally cursed today.",
        genz: "The writers of my life are just making stuff up at this point fr 💀",
        desi: "Pata hai sunne mein filmi lag raha hai, par meri kismat hi aisi hai yaar 😭",
        bollywood: "Ye kisi film ki kahani nahi, meri asli zindagi ka dard hai!",
        corporate: "While this edge-case anomaly appears statistically improbable, it is verified.",
        shakespeare: "Tis a tale too absurd for mortal bards to invent, yet by the stars, tis true!",
        romantic: "I know it sounds crazy, but my love for you is 100% real and so is this mess! ❤️"
    },
    {
        formal: "I will make sure to compensate for this inconvenience at the earliest opportunity.",
        casual: "Next chai/coffee is officially on me for surviving this chaos!",
        friend: "Next samosa party is on me, just don't snitch 💀",
        genz: "I owe you a massive treat once I escape this side quest 🙏",
        desi: "Agli baar pakka meri taraf se chai-samosa, bas aaj sambhal lo!",
        bollywood: "Is galti ki saza main khud ko dunga—agli treat meri taraf se!",
        corporate: "Value-add compensation will be delivered in the upcoming sprint cycle.",
        shakespeare: "I vow to repay this debt in fine goblets of spiced tea at our next feast!",
        romantic: "Dinner and dessert are officially on me next time we meet, my love! 🍰🌹"
    },
    {
        formal: "My battery is also critically low, so I may become unreachable for a brief period.",
        casual: "Also my phone is at 2% so if I vanish mid-sentence, I didn't ghost you!",
        friend: "Phone is on 1% too, if I go offline tell everyone I lived a good life 💀",
        genz: "Phone is at 1% fighting demons too, see you on the other side 💀",
        desi: "Upar se phone ki battery bhi 2% bachi hai, kabhi bhi switch off ho sakta hai!",
        bollywood: "Mera phone bhi aakhiri saansein gin raha hai—1% battery pe ye mera aakhiri sandesh hai!",
        corporate: "Device power reserves have hit critical threshold; temporary comms blackout expected.",
        shakespeare: "Alas, mine pocket lantern dims to its final spark—farewell till dawn!",
        romantic: "My phone is at 1% too—if it dies, just know I'm thinking of you! 💕"
    },
    {
        formal: "Please let me know if there is anything urgent I should prioritize once I am back.",
        casual: "Drop a text if anything super urgent comes up, I'll check the second I'm free!",
        friend: "Send memes while I suffer through this, thanks.",
        genz: "Pray for my survival arc and drop updates in the chat 🙏",
        desi: "Koi urgent baat ho toh message chhod dena, free hote hi turant reply karunga!",
        bollywood: "Koi aur mushkil aaye toh aawaz de dena—wapas aate hi sab sambhal lunga!",
        corporate: "Please flag any P0 action items asynchronously so we can circle back swiftly.",
        shakespeare: "Dispatch a raven should any urgent quest arise before my return!",
        romantic: "Drop me a sweet message and I'll reply the very second I'm free! ❤️"
    }
];

// Category-Specific Cross-Examination Trap Pool (3-Round Streak)
const categoryInterrogations = {
    assignment: [
        {
            question: "Share your Google Docs version history right now so I can verify you actually started it.",
            choices: [
                { text: "I drafted it locally in MS Word offline because the WiFi was down—sending the file metadata shortly!", safe: true, reply: "Fine, send the document before 6 PM sharp." },
                { text: "I wrote the calculations on paper first and was just typing them up when the laptop froze.", safe: true, reply: "Alright, attach photos of your rough sheets too." },
                { text: "Google Docs deleted version history as part of a global update today.", safe: false, reply: "BUSTED! Professors know how Google Docs works!" }
            ]
        },
        {
            question: "Why did the PDF you just uploaded fail to open on my laptop?",
            choices: [
                { text: "The export froze at 98% right before the deadline—re-exporting cleanly from another device now!", safe: true, reply: "Okay, email the clean version within 30 minutes." },
                { text: "Might be a font-embedding glitch from LibreOffice, converting to standard PDF right away.", safe: true, reply: "Fair enough, resend it ASAP." },
                { text: "Maybe your laptop doesn't support 2026 PDFs yet, Sir.", safe: false, reply: "INSTANT ZERO! Never blame the professor's laptop!" }
            ]
        }
    ],
    attendance: [
        {
            question: "Your friend just told me you were spotted near the canteen 15 minutes ago.",
            choices: [
                { text: "I only stopped by to grab warm water and medicine before heading straight back to rest.", safe: true, reply: "Alright, take care and bring a medical slip if needed." },
                { text: "That must have been someone wearing the same hoodie—I'm literally stuck off-campus right now!", safe: true, reply: "Hmm, make sure you don't miss tomorrow's lab." },
                { text: "My friend is hallucinating, I don't even know where the canteen is.", safe: false, reply: "CAUGHT! Attendance shortage confirmed!" }
            ]
        }
    ],
    parents: [
        {
            question: "Put your friend on the phone right now so I can confirm you're actually doing a group project!",
            choices: [
                { text: "He just stepped into the washroom, I'll make him call you back in 2 minutes—promise!", safe: true, reply: "Fine, 2 minutes or come straight home!" },
                { text: "We're inside the quiet library zone, I'll send a quick selfie with our notebooks instead.", safe: true, reply: "Okay, send it right now and reach home before 8." },
                { text: "My friend doesn't speak to parents due to personal policy.", safe: false, reply: "GAME OVER! Flying chappal incoming!" }
            ]
        }
    ],
    partner: [
        {
            question: "Oh really? Then why did your Snap score just go up by 14 while your phone was 'dead'?!",
            choices: [
                { text: "Snapchat batches old streak counts when it reconnects to WiFi—I swear I just plugged it in!", safe: true, reply: "Hmph... fine, you better call me right now." },
                { text: "I opened one notification on my friend's phone to check if you texted me!", safe: true, reply: "Aww okay, don't disappear like that again." },
                { text: "Snapchat must be awarding me bonus points for good aura.", safe: false, reply: "BLOCKED! That excuse made it 10x worse!" }
            ]
        }
    ],
    wife: [
        {
            question: "If you're really stuck at the store, send me a photo of the billing queue right now!",
            choices: [
                { text: "Already grabbed your favorite snack too—sending a pic the second I pay at the counter!", safe: true, reply: "Snacks save lives. Drive safe!" },
                { text: "Hands are full holding all the grocery bags, video calling you from the parking lot in 3 mins!", safe: true, reply: "Okay fine, don't forget the coriander!" },
                { text: "Photography is strictly prohibited inside this grocery store.", safe: false, reply: "COUCH DUTY TONIGHT! Nobody buys that!" }
            ]
        }
    ],
    boss: [
        {
            question: "Your Slack/Teams status has been green for the last 20 minutes—can you hop on a quick huddle?",
            choices: [
                { text: "My laptop is still logged in at my desk while I sort this out on mobile—joining in 10 mins sharp!", safe: true, reply: "Sounds good, ping me once you're back at your desk." },
                { text: "Audio is breaking up heavily on mobile data, can we do a quick text sync for now?", safe: true, reply: "Sure, drop the status update in the thread." },
                { text: "A ghost must be moving my mouse while I'm away.", safe: false, reply: "HR HAS ENTERED THE CHAT!" }
            ]
        }
    ],
    general: [
        {
            question: "Really? Then why were you showing 'Active 3 minutes ago' on Instagram?!",
            choices: [
                { text: "My cousin was borrowing my phone to check reels while I was busy!", safe: true, reply: "Hmm... fine, I'll let it slide this one time." },
                { text: "Instagram glitches all the time when background data reconnects!", safe: true, reply: "Alright alright, update me once you're free." },
                { text: "Someone must have hacked my WiFi just to watch my reels.", safe: false, reply: "BUSTED! Nobody buys that in 2026!" }
            ]
        },
        {
            question: "Send your live location right now if you're actually telling the truth.",
            choices: [
                { text: "GPS isn't locking indoors, sending a photo as soon as I step outside!", safe: true, reply: "Okay, make sure you actually send it." },
                { text: "Battery is at 2%, turning on Location will shut off my phone instantly!", safe: true, reply: "Fine, keep your phone alive and call me soon." },
                { text: "My live location subscription expired this morning.", safe: false, reply: "CAUGHT RED-HANDED! Live location is free!" }
            ]
        },
        {
            question: "You gave a very similar excuse last week too. Why should I believe this?",
            choices: [
                { text: "I know it looks bad—I'm attaching proof right away so you can verify.", safe: true, reply: "Fair enough, appreciate you owning up to it." },
                { text: "Honestly my luck has been terrible lately, I'll make it up to you today.", safe: true, reply: "Alright, you better keep your word!" },
                { text: "No I didn't, you must be confusing me with someone else.", safe: false, reply: "SUSPICION 100%! Gaslighting backfired instantly!" }
            ]
        },
        {
            question: "Okay, prove it—pick up a quick 5-second video call right now.",
            choices: [
                { text: "Signal is barely 1 bar on mobile data, voice note is loading faster!", safe: true, reply: "Fine, send the voice note then." },
                { text: "Hands are completely full right now, calling you back in 5 mins sharp!", safe: true, reply: "Okay, 5 minutes max!" },
                { text: "My front camera literally fell out of the phone this morning.", safe: false, reply: "EXPOSED! Your alibi just disintegrated!" }
            ]
        }
    ]
};

// State & LocalStorage
let savedCustom = JSON.parse(localStorage.getItem("customExcuses")) || [];
let favorites = JSON.parse(localStorage.getItem("favoriteExcuses")) || [];
let historyList = JSON.parse(localStorage.getItem("excuseHistory")) || [];
let deploymentLog = JSON.parse(localStorage.getItem("deploymentLog")) || [];
let stats = JSON.parse(localStorage.getItem("excuseStats")) || {
    deployed: 0,
    totalBelievability: 0,
    believabilityCount: 0
};
let excuses = [...defaultExcuses, ...savedCustom];

let activeCategory = "all";
let activeCategoryLabel = "All Situations";
let activeTone = "formal";
let activeRisk = "all";
let currentExcuseObj = null;
let currentFollowUpIdx = null;
let currentExcuseText = "";
let currentPanic = 0;
let currentBelievability = 100;
let activeTab = "history";
let soundEnabled = localStorage.getItem("soundEnabled") !== "false";
let bgMode = localStorage.getItem("bgMode") || "galaxy"; // galaxy | warp | gyro
if (!["galaxy", "warp", "gyro"].includes(bgMode)) bgMode = "galaxy";
let typingTimer = null;
let galaxyShockwave = 0;


// 2. DOM ELEMENTS

const defconBanner = document.getElementById("defconBanner");
const situationTabs = document.querySelectorAll(".situation-tab");
const toneTabs = document.querySelectorAll(".tone-tab");
const riskTabs = document.querySelectorAll(".risk-tab");
const activeCategoryIcon = document.getElementById("activeCategoryIcon");
const activeCategoryTitle = document.getElementById("activeCategoryTitle");
const categoryCountBadge = document.getElementById("categoryCountBadge");

const togglePersonalizeBtn = document.getElementById("togglePersonalizeBtn");
const personalizePanel = document.getElementById("personalizePanel");
const recipientInput = document.getElementById("recipientInput");
const timeInput = document.getElementById("timeInput");
const topicInput = document.getElementById("topicInput");
const clearPersonalizeBtn = document.getElementById("clearPersonalizeBtn");

const excuseText = document.getElementById("excuseText");
const battleTestedBadge = document.getElementById("battleTestedBadge");
const cooldownWarning = document.getElementById("cooldownWarning");
const panicLevel = document.getElementById("panicLevel");
const believabilityLevel = document.getElementById("believabilityLevel");
const panicBar = document.getElementById("panicBar");
const panicMessage = document.getElementById("panicMessage");
const panicCard = document.getElementById("panicCard");

const reactionBox = document.getElementById("reactionBox");
const reactionSender = document.getElementById("reactionSender");
const reactionStatus = document.getElementById("reactionStatus");
const reactionText = document.getElementById("reactionText");

const audioStatusWidget = document.getElementById("audioStatusWidget");
const stopAudioBtn = document.getElementById("stopAudioBtn");

const deployedCount = document.getElementById("deployedCount");
const survivalRank = document.getElementById("survivalRank");
const avgBelievability = document.getElementById("avgBelievability");

const generateBtn = document.getElementById("generateBtn");
const mashupBtn = document.getElementById("mashupBtn");
const rouletteBtn = document.getElementById("rouletteBtn");
const followUpBtn = document.getElementById("followUpBtn");
const copyBtn = document.getElementById("copyBtn");
const whatsappBtn = document.getElementById("whatsappBtn");
const emailBtn = document.getElementById("emailBtn");
const proofBtn = document.getElementById("proofBtn");
const interrogateBtn = document.getElementById("interrogateBtn");
const corruptFormatSelect = document.getElementById("corruptFormatSelect");
const corruptFileBtn = document.getElementById("corruptFileBtn");
const cardBtn = document.getElementById("cardBtn");
const leaveLetterBtn = document.getElementById("leaveLetterBtn");
const resetBtn = document.getElementById("resetBtn");
const favBtn = document.getElementById("favBtn");

const customExcuseLabel = document.getElementById("customExcuseLabel");
const customExcuseInput = document.getElementById("customExcuseInput");
const customDesiInput = document.getElementById("customDesiInput");
const customRiskSelect = document.getElementById("customRiskSelect");
const addExcuseBtn = document.getElementById("addExcuseBtn");
const toggleManageCustomBtn = document.getElementById("toggleManageCustomBtn");
const manageCustomPanel = document.getElementById("manageCustomPanel");
const customListContainer = document.getElementById("customListContainer");
const customCountBadge = document.getElementById("customCountBadge");
const exportCustomBtn = document.getElementById("exportCustomBtn");
const importCustomBtn = document.getElementById("importCustomBtn");
const importCustomFile = document.getElementById("importCustomFile");

const bossKeyBtn = document.getElementById("bossKeyBtn");
const bossKeyOverlay = document.getElementById("bossKeyOverlay");
const exitBossKeyBtn = document.getElementById("exitBossKeyBtn");
const doctorOpenBtn = document.getElementById("doctorOpenBtn");
const noiseOpenBtn = document.getElementById("noiseOpenBtn");
const bgModeBtn = document.getElementById("bgModeBtn");
const soundToggleBtn = document.getElementById("soundToggleBtn");
const themeToggleBtn = document.getElementById("themeToggleBtn");

const historyTab = document.getElementById("historyTab");
const favoritesTab = document.getElementById("favoritesTab");
const favCount = document.getElementById("favCount");
const listContainer = document.getElementById("listContainer");
const toast = document.getElementById("toast");

const proofModal = document.getElementById("proofModal");
const proofHeaderBar = document.getElementById("proofHeaderBar");
const proofContent = document.getElementById("proofContent");
const screenshotModeBtn = document.getElementById("screenshotModeBtn");
const closeProofBtn = document.getElementById("closeProofBtn");
const proofTypeBtns = document.querySelectorAll(".proof-type-btn");

const interrogateModal = document.getElementById("interrogateModal");
const interrogateRoundLabel = document.getElementById("interrogateRoundLabel");
const interrogateTimerBadge = document.getElementById("interrogateTimerBadge");
const interrogatorName = document.getElementById("interrogatorName");
const interrogationQuestion = document.getElementById("interrogationQuestion");
const interrogationChoices = document.getElementById("interrogationChoices");
const interrogationResult = document.getElementById("interrogationResult");
const nextRoundBtn = document.getElementById("nextRoundBtn");
const closeInterrogateBtn = document.getElementById("closeInterrogateBtn");

const noiseModal = document.getElementById("noiseModal");
const closeNoiseBtn = document.getElementById("closeNoiseBtn");
const noisePads = document.querySelectorAll(".noise-pad");
const noiseVolumeSlider = document.getElementById("noiseVolumeSlider");
const stopAllNoiseBtn = document.getElementById("stopAllNoiseBtn");

const doctorModal = document.getElementById("doctorModal");
const closeDoctorBtn = document.getElementById("closeDoctorBtn");
const doctorInput = document.getElementById("doctorInput");
const analyzeExcuseBtn = document.getElementById("analyzeExcuseBtn");
const doctorOutput = document.getElementById("doctorOutput");
const doctorScorePill = document.getElementById("doctorScorePill");
const doctorClicheTag = document.getElementById("doctorClicheTag");
const doctorRoastText = document.getElementById("doctorRoastText");
const doctorFormal = document.getElementById("doctorFormal");
const doctorGenz = document.getElementById("doctorGenz");
const doctorDesi = document.getElementById("doctorDesi");
const loadDoctorExcuseBtn = document.getElementById("loadDoctorExcuseBtn");

const leaveLetterModal = document.getElementById("leaveLetterModal");
const closeLeaveLetterBtn = document.getElementById("closeLeaveLetterBtn");
const letterStudentName = document.getElementById("letterStudentName");
const letterRollNo = document.getElementById("letterRollNo");
const letterDept = document.getElementById("letterDept");
const letterPaper = document.getElementById("letterPaper");
const copyLeaveLetterBtn = document.getElementById("copyLeaveLetterBtn");
const printLeaveLetterBtn = document.getElementById("printLeaveLetterBtn");


// 3. LOAD SAVED PREFERENCES, RANK & COOLDOWN TRACKER

function updateBgModeButtonLabel() {
    const isLight = document.body.classList.contains("light-theme");
    const labels = {
        galaxy: isLight ? "☀️ Orbit Rings" : "🌌 Galaxy",
        warp: "🌀 Star Vortex",
        gyro: "🪐 Gyro Core"
    };
    bgModeBtn.textContent = labels[bgMode] || "🌌 Galaxy";
    const bgCanvasEl = document.getElementById("bgCanvas");
    if (bgCanvasEl) {
        bgCanvasEl.style.display = "block";
    }
}

function initPreferences() {
    if (localStorage.getItem("theme") === "light") {
        document.body.classList.add("light-theme");
        themeToggleBtn.textContent = "🌙 Dark";
    }
    soundToggleBtn.textContent = soundEnabled ? "🔊 Sound: ON" : "🔇 Sound: OFF";
    updateBgModeButtonLabel();
    updateStatsUI();
}

function getRankTitle(count) {
    if (count >= 25) return "👑 Mythic Houdini";
    if (count >= 15) return "🥷 Escape Artist";
    if (count >= 7) return "🎭 Master Alibi";
    if (count >= 3) return "🗣️ Smooth Talker";
    return "🪖 Rookie";
}

function updateStatsUI() {
    deployedCount.textContent = stats.deployed;
    survivalRank.textContent = getRankTitle(stats.deployed);
    avgBelievability.textContent = stats.believabilityCount > 0
        ? Math.round(stats.totalBelievability / stats.believabilityCount) + "%"
        : "--";
}

function checkAlibiCooldown(text) {
    const recipient = recipientInput.value.trim().toLowerCase();
    if (!recipient || !text) {
        cooldownWarning.classList.add("hidden");
        return;
    }
    const match = deploymentLog.find(
        entry => entry.recipient === recipient && entry.text === text
    );
    if (match) {
        const minsAgo = Math.max(1, Math.round((Date.now() - match.time) / 60000));
        const timeText = minsAgo < 60 ? `${minsAgo} min(s) ago` : `${Math.round(minsAgo / 60)} hr(s) ago`;
        cooldownWarning.textContent = `⚠️ Already deployed on "${recipientInput.value.trim()}" ${timeText} — High Suspicion!`;
        cooldownWarning.classList.remove("hidden");
    } else {
        cooldownWarning.classList.add("hidden");
    }
}

function recordDeployment(bonusPoints = 1) {
    stats.deployed += bonusPoints;
    stats.totalBelievability += currentBelievability;
    stats.believabilityCount += 1;
    localStorage.setItem("excuseStats", JSON.stringify(stats));
    updateStatsUI();

    const recipient = recipientInput.value.trim().toLowerCase();
    if (recipient && currentExcuseText) {
        deploymentLog.unshift({
            recipient,
            text: currentExcuseText,
            time: Date.now()
        });
        if (deploymentLog.length > 60) deploymentLog.pop();
        localStorage.setItem("deploymentLog", JSON.stringify(deploymentLog));
    }
}

initPreferences();


// 4. FILTERING, PERSONALIZATION & 9-TONE DYNAMIC ENGINE

function matchesRisk(panic) {
    if (activeRisk === "safe") return panic < 35;
    if (activeRisk === "medium") return panic >= 35 && panic <= 70;
    if (activeRisk === "chaos") return panic > 70;
    return true;
}

function getFilteredExcuses(category = activeCategory) {
    return excuses.filter(item => {
        const catOk = category === "all" || item.category === category;
        const riskOk = matchesRisk(item.panic);
        return catOk && riskOk;
    });
}

function appendBeforeTrailingPunctuation(text, suffix) {
    if (/([.!?])(\s*[^\w\s]*)$/.test(text)) {
        return text.replace(/([.!?])(\s*[^\w\s]*)$/, `${suffix}$1$2`);
    }
    return `${text}${suffix}`;
}

function applyPersonalization(rawText) {
    let text = rawText;
    const recipient = recipientInput.value.trim();
    const delayTime = timeInput.value.trim();
    const topic = topicInput.value.trim();

    if (recipient) {
        const salutationRegex = /^(Respected\s+(?:Sir|Ma'am)|Dear\s+(?:Sir|Ma'am)|Good\s+morning(?:\s+sir)?|Sir|Ma'am|Mom|Dad|Mummy|Papa|Babe|Honey|Suno|Bhai|Bro|Yaar|Guys|Hey\s+everyone|Hey)[,!]?\s*/i;
        if (salutationRegex.test(text)) {
            if (/^Respected/i.test(text)) {
                text = text.replace(salutationRegex, `Respected ${recipient}, `);
            } else if (/^Dear/i.test(text)) {
                text = text.replace(salutationRegex, `Dear ${recipient}, `);
            } else if (/^Good morning/i.test(text)) {
                text = text.replace(salutationRegex, `Good morning ${recipient}, `);
            } else {
                text = text.replace(salutationRegex, `${recipient}, `);
            }
        } else {
            text = `${recipient}, ${text.charAt(0).toLowerCase()}${text.slice(1)}`;
        }
    }

    if (topic) {
        const topicRegex = /\b(the assignment|the work|the final submission|the project|today's lecture|class|tonight|the plan|today's plan)\b/i;
        if (topicRegex.test(text)) {
            text = text.replace(topicRegex, topic);
        } else {
            text = appendBeforeTrailingPunctuation(text, ` (regarding ${topic})`);
        }
    }

    if (delayTime) {
        const timeRegex = /\b(20 mins|30 mins|30 minutes|aadha ghanta|10 mins|10 minute|15 mins|shortly|soon)\b/i;
        if (timeRegex.test(text)) {
            text = text.replace(timeRegex, delayTime);
        } else {
            text = appendBeforeTrailingPunctuation(text, ` — need about ${delayTime}`);
        }
    }

    return text;
}

function hashText(str) {
    let h = 0;
    for (let i = 0; i < str.length; i++) {
        h = (h * 31 + str.charCodeAt(i)) | 0;
    }
    return Math.abs(h);
}

function getExcuseTextForTone(obj, tone) {
    if (!obj) return "";
    if (obj[tone]) return obj[tone];

    const formalBase = obj.formal || "";
    const desiBase = obj.desi || formalBase;
    const idx = hashText(formalBase);

    if (tone === "bollywood") {
        const intros = [
            "Dhoom tanana—kismat ka khel dekhiye! ",
            "Uparwale ki kasam, ye koi bahana nahi meri majboori hai! ",
            "Aaj meri zindagi mein ek naya toofan aa gaya hai—",
            "Bade bade deshon mein aisi chhoti chhoti baatein hoti rehti hain, par "
        ];
        const outros = [
            " Picture abhi baaki hai mere dost! 🎬",
            " Bas itna samajh lijiye, waqt ne dhoka de diya! 🎭",
            " Mere paas waqt nahi hai, par sachai ka saath hai! 🎬"
        ];
        const cleanDesi = desiBase.replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\uFE0F]+$/gu, "").trim();
        return `${intros[idx % intros.length]}${cleanDesi}${outros[idx % outros.length]}`;
    }

    if (tone === "corporate") {
        const intros = [
            "Per an unexpected operational bottleneck, please be advised that ",
            "To maintain full stakeholder transparency, I must flag a P0 blocker: ",
            "Due to unforeseen real-time bandwidth constraints, ",
            "Following a rapid risk assessment of my current pipeline, "
        ];
        const outros = [
            " We are actively executing a recovery roadmap and will circle back shortly.",
            " Let's synergize offline once normal SLA uptime is restored.",
            " Appreciate your agile flexibility as we pivot timelines."
        ];
        let body = formalBase
            .replace(/^(Respected\s+[\w']+,\s*|Dear\s+[\w']+,\s*|Good\s+morning,\s*|Mom,\s*|Dad,\s*|Sorry\s+\w+,\s*|Honey,\s*|Hey(?:\s+everyone)?,\s*)/i, "")
            .replace(/\blaptop\b/gi, "primary workstation")
            .replace(/\bWiFi\b|\binternet\b/gi, "enterprise connectivity layer")
            .replace(/\btraffic\b/gi, "transit logistics throughput")
            .replace(/\bassignment\b/gi, "Q4 deliverable")
            .replace(/\bclass\b|\blecture\b/gi, "knowledge-transfer sync")
            .replace(/\bmom\b|\bdad\b|\bparents?\b/gi, "household executive board");
        body = body.charAt(0).toLowerCase() + body.slice(1);
        return `${intros[idx % intros.length]}${body}${outros[idx % outros.length]}`;
    }

    if (tone === "shakespeare") {
        const intros = [
            "Hark, noble soul! Thou shalt weep to hear that ",
            "Alas, cursed be mine fate! For lo, ",
            "Prithee, lend me thine ear and thy mercy: ",
            "By the heavens above, a grim tragedy hath struck—for "
        ];
        const outros = [
            " Pray forgive this wretched mortal! 📜",
            " Surely the stars conspire against mine humble quest! ⚔️",
            " I beseech thee, grant me one brief hour of grace! 📜"
        ];
        let body = formalBase
            .replace(/^(Respected\s+[\w']+,\s*|Dear\s+[\w']+,\s*|Good\s+morning,\s*|Mom,\s*|Dad,\s*|Sorry\s+\w+,\s*|Honey,\s*|Hey(?:\s+everyone)?,\s*)/i, "")
            .replace(/\bmy\b/gi, "mine")
            .replace(/\byour\b/gi, "thy")
            .replace(/\byou\b/gi, "thou")
            .replace(/\bhave\b/gi, "hath")
            .replace(/\bwas\b/gi, "wast")
            .replace(/\blaptop\b|\bsystem\b/gi, "glowing parchment")
            .replace(/\bphone\b/gi, "pocket telegraph")
            .replace(/\binternet\b|\bWiFi\b/gi, "invisible messenger pigeons")
            .replace(/\balarm\b/gi, "morning rooster")
            .replace(/\btraffic\b/gi, "carriage gridlock")
            .replace(/\bassignment\b|\bsubmission\b/gi, "sacred scroll")
            .replace(/\blecture\b|\bclass\b/gi, "grand assembly");
        body = body.charAt(0).toLowerCase() + body.slice(1);
        return `${intros[idx % intros.length]}${body}${outros[idx % outros.length]}`;
    }

    if (tone === "romantic") {
        const intros = [
            "My love, please don't be upset with me—",
            "Jaan, you know you mean the world to me, and I hate that ",
            "Sweetheart, I'm counting the minutes till I see you, but ",
            "Hey my favorite person, I'm so sorry—"
        ];
        const outros = [
            " I promise I'll make it up to you with extra hugs and your favorite treat! 🌹❤️",
            " Missing you already—sending a thousand apologies your way! 💕",
            " You're always my top priority, I'll be right there for you! ❤️✨"
        ];
        let body = formalBase
            .replace(/^(Respected\s+[\w']+,\s*|Dear\s+[\w']+,\s*|Good\s+morning,\s*|Mom,\s*|Dad,\s*|Sorry\s+\w+,\s*|Honey,\s*|Hey(?:\s+everyone)?,\s*)/i, "");
        body = body.charAt(0).toLowerCase() + body.slice(1);
        return `${intros[idx % intros.length]}${body}${outros[idx % outros.length]}`;
    }

    return formalBase;
}

function buildFinalExcuseText() {
    if (!currentExcuseObj) return "";
    let base = getExcuseTextForTone(currentExcuseObj, activeTone);
    base = applyPersonalization(base);

    if (currentFollowUpIdx !== null && followUpClinchers[currentFollowUpIdx]) {
        const clincher = followUpClinchers[currentFollowUpIdx][activeTone] || followUpClinchers[currentFollowUpIdx].formal;
        base = `${base} ${clincher}`;
    }
    return base;
}

function updateCategoryUI() {
    const count = getFilteredExcuses().length;
    categoryCountBadge.textContent = `${count} excuse${count === 1 ? "" : "s"} available`;

    const targetLabel = activeCategory === "all" ? "General" : activeCategoryLabel;
    customExcuseLabel.textContent = `ADD CUSTOM EXCUSE (${targetLabel.toUpperCase()})`;
    customExcuseInput.placeholder = `Main / Formal excuse for ${targetLabel}...`;
}

function selectToneByName(toneName) {
    const targetBtn = Array.from(toneTabs).find(b => b.dataset.tone === toneName);
    if (!targetBtn) return;

    toneTabs.forEach(btn => {
        btn.classList.remove("active");
        btn.setAttribute("aria-selected", "false");
    });
    targetBtn.classList.add("active");
    targetBtn.setAttribute("aria-selected", "true");
    activeTone = toneName;

    if (currentExcuseObj) {
        currentExcuseText = buildFinalExcuseText();
        typeWriter(currentExcuseText);
        updateStarIcon();
        checkAlibiCooldown(currentExcuseText);
        triggerRecipientReaction();
    }
}

function switchSituationTab(tabButton) {
    situationTabs.forEach(btn => {
        btn.classList.remove("active");
        btn.setAttribute("aria-selected", "false");
    });

    tabButton.classList.add("active");
    tabButton.setAttribute("aria-selected", "true");

    activeCategory = tabButton.dataset.category;
    activeCategoryLabel = tabButton.dataset.label;
    activeCategoryIcon.textContent = tabButton.dataset.icon;
    activeCategoryTitle.textContent = activeCategoryLabel;

    updateCategoryUI();
    generateExcuse();
}

situationTabs.forEach(tab => {
    tab.addEventListener("click", () => {
        tab.blur();
        switchSituationTab(tab);
    });
});

toneTabs.forEach(tab => {
    tab.addEventListener("click", () => {
        tab.blur();
        selectToneByName(tab.dataset.tone);
    });
});

riskTabs.forEach(tab => {
    tab.addEventListener("click", () => {
        tab.blur();
        riskTabs.forEach(btn => btn.classList.remove("active"));
        tab.classList.add("active");
        activeRisk = tab.dataset.risk;
        updateCategoryUI();
        generateExcuse();
    });
});

[recipientInput, timeInput, topicInput].forEach(input => {
    input.addEventListener("input", () => {
        if (currentExcuseObj) {
            clearInterval(typingTimer);
            currentExcuseText = buildFinalExcuseText();
            excuseText.textContent = currentExcuseText;
            updateStarIcon();
            checkAlibiCooldown(currentExcuseText);
            triggerRecipientReaction();
        }
    });
});

togglePersonalizeBtn.addEventListener("click", () => {
    togglePersonalizeBtn.blur();
    personalizePanel.classList.toggle("hidden");
});

clearPersonalizeBtn.addEventListener("click", () => {
    recipientInput.value = "";
    timeInput.value = "";
    topicInput.value = "";
    cooldownWarning.classList.add("hidden");
    if (currentExcuseObj) {
        currentExcuseText = buildFinalExcuseText();
        excuseText.textContent = currentExcuseText;
        triggerRecipientReaction();
    }
});


// 5. TIERED MEME SOUND EFFECTS, AUDIO VISUALIZER & WEB AUDIO ENGINE

const normalMemeSounds = [
    new Audio("sounds/normal.mp3"),
    new Audio("sounds/normal1.mp3")
];

const emergencySounds = {
    tier70: new Audio("sounds/emergency1.mp3"), // More than 70% (71% - 80%)
    tier80: new Audio("sounds/emergency.mp3"),  // More than 80% (81% - 90%)
    tier90: new Audio("sounds/emergency2.mp3")  // More than 90% (91% - 100%)
};

const allAudioClips = [...normalMemeSounds, ...Object.values(emergencySounds)];
let audioCtx = null;
let synthVisualizerTimer = null;

function ensureAudioContext() {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return null;
    if (!audioCtx) audioCtx = new AudioContextClass();
    if (audioCtx.state === "suspended") audioCtx.resume();
    return audioCtx;
}

function setAudioWidgetActive(active) {
    audioStatusWidget.classList.toggle("hidden", !active);
}

allAudioClips.forEach((clip) => {
    clip.addEventListener("play", () => setAudioWidgetActive(true));
    clip.addEventListener("ended", () => setAudioWidgetActive(false));
    clip.addEventListener("pause", () => {
        const anyPlaying = allAudioClips.some(a => !a.paused && !a.ended);
        if (!anyPlaying) setAudioWidgetActive(false);
    });
});

function playSynthFallback(isEmergency) {
    try {
        const ctx = ensureAudioContext();
        if (!ctx) return;

        const now = ctx.currentTime;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);

        setAudioWidgetActive(true);
        clearTimeout(synthVisualizerTimer);

        if (isEmergency) {
            osc.type = "sawtooth";
            osc.frequency.setValueAtTime(840, now);
            osc.frequency.setValueAtTime(620, now + 0.14);
            osc.frequency.setValueAtTime(840, now + 0.28);
            gain.gain.setValueAtTime(0.16, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
            osc.start(now);
            osc.stop(now + 0.45);
            synthVisualizerTimer = setTimeout(() => setAudioWidgetActive(false), 500);
        } else {
            osc.type = "triangle";
            osc.frequency.setValueAtTime(523.25, now);
            osc.frequency.setValueAtTime(659.25, now + 0.1);
            gain.gain.setValueAtTime(0.14, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.26);
            osc.start(now);
            osc.stop(now + 0.26);
            synthVisualizerTimer = setTimeout(() => setAudioWidgetActive(false), 320);
        }
    } catch (_) {
        setAudioWidgetActive(false);
    }
}

function stopAllSounds() {
    clearTimeout(synthVisualizerTimer);
    allAudioClips.forEach((sound) => {
        sound.pause();
        sound.currentTime = 0;
    });
    setAudioWidgetActive(false);
}

stopAudioBtn.addEventListener("click", () => {
    stopAudioBtn.blur();
    stopAllSounds();
    stopAllCoverNoise();
    showToast("🔇 Audio stopped.");
});

function playBeep(panicValue = 0) {
    if (!soundEnabled) return;
    stopAllSounds();

    let soundToPlay;
    if (panicValue > 90) {
        soundToPlay = emergencySounds.tier90; // emergency2.mp3
    } else if (panicValue > 80) {
        soundToPlay = emergencySounds.tier80; // emergency.mp3
    } else if (panicValue > 70) {
        soundToPlay = emergencySounds.tier70; // emergency1.mp3
    } else {
        soundToPlay = normalMemeSounds[Math.floor(Math.random() * normalMemeSounds.length)];
    }

    soundToPlay.volume = 0.8;
    soundToPlay.play().catch((err) => {
        console.warn("Audio playback fallback:", soundToPlay.src, err);
        playSynthFallback(panicValue > 70);
    });
}


// 6. ORIGINAL MP3 "CALL COVER" AMBIENT NOISE MIXER

const coverNoiseFiles = {
    static: "sounds/static.mp3",
    rain: "sounds/rain.mp3",
    drill: "sounds/drill.mp3",
    traffic: "sounds/traffic.mp3",
    train: "sounds/train.mp3",
    crowd: "sounds/crowd.mp3"
};

const activeNoiseAudios = {};

function startCoverNoise(type) {
    const filePath = coverNoiseFiles[type];
    if (!filePath || activeNoiseAudios[type]) return;

    const audio = new Audio(filePath);
    audio.loop = true;
    audio.volume = parseFloat(noiseVolumeSlider.value);

    audio.play()
        .then(() => {
            activeNoiseAudios[type] = audio;
            updateNoisePadUI();
        })
        .catch(() => {
            showToast(`⚠️ Missing file: ${filePath}`);
            updateNoisePadUI();
        });
}

function stopCoverNoise(type) {
    const audio = activeNoiseAudios[type];
    if (!audio) return;
    audio.pause();
    audio.currentTime = 0;
    delete activeNoiseAudios[type];
    updateNoisePadUI();
}

function toggleCoverNoise(type) {
    if (activeNoiseAudios[type]) {
        stopCoverNoise(type);
    } else {
        startCoverNoise(type);
    }
}

function stopAllCoverNoise() {
    Object.keys(activeNoiseAudios).forEach(stopCoverNoise);
}

function updateNoisePadUI() {
    noisePads.forEach(pad => {
        pad.classList.toggle("active", Boolean(activeNoiseAudios[pad.dataset.noise]));
    });

    const anyNoise = Object.keys(activeNoiseAudios).length > 0;
    if (anyNoise) {
        setAudioWidgetActive(true);
    } else {
        const anyClip = allAudioClips.some(a => !a.paused && !a.ended);
        if (!anyClip) setAudioWidgetActive(false);
    }
}

noiseOpenBtn.addEventListener("click", () => {
    noiseOpenBtn.blur();
    noiseModal.classList.remove("hidden");
});

closeNoiseBtn.addEventListener("click", () => noiseModal.classList.add("hidden"));

noisePads.forEach(pad => {
    pad.addEventListener("click", () => toggleCoverNoise(pad.dataset.noise));
});

noiseVolumeSlider.addEventListener("input", () => {
    const vol = parseFloat(noiseVolumeSlider.value);
    Object.values(activeNoiseAudios).forEach(audio => {
        audio.volume = vol;
    });
});

stopAllNoiseBtn.addEventListener("click", () => {
    stopAllCoverNoise();
    showToast("🔇 Cover noise stopped.");
});


// 7. TOAST NOTIFICATION & TYPEWRITER EFFECT

let toastTimer = null;
function showToast(message) {
    toast.textContent = message;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
        toast.classList.remove("show");
    }, 2200);
}

function typeWriter(text) {
    clearInterval(typingTimer);
    excuseText.textContent = "";
    let index = 0;
    typingTimer = setInterval(() => {
        excuseText.textContent += text.charAt(index);
        index++;
        if (index >= text.length) {
            clearInterval(typingTimer);
        }
    }, 14);
}


// 8. GENERATE EXCUSE, 9-TONE CHAOS MASHUP, ROULETTE, CONTEXT-AWARE REACTIONS & DEFCON 1

let reactionTimer = null;
let rouletteInterval = null;
let defconShakeTimer = null;
let defconBannerTimer = null;

function triggerDefconMeltdown() {
    clearTimeout(defconShakeTimer);
    clearTimeout(defconBannerTimer);

    document.body.classList.remove("defcon-shake");
    void document.body.offsetWidth;
    document.body.classList.add("defcon-shake");

    if (defconBanner) defconBanner.classList.remove("hidden");

    defconShakeTimer = setTimeout(() => {
        document.body.classList.remove("defcon-shake");
    }, 5000);

    defconBannerTimer = setTimeout(() => {
        if (defconBanner) defconBanner.classList.add("hidden");
    }, 5000);
}

function getProminentReplier(cat, text) {
    const custom = recipientInput.value.trim();
    if (custom) return custom;

    const lower = (text || "").toLowerCase();

    if (cat === "assignment") {
        return /\bma'am\b/.test(lower) ? "Subject Ma'am 👩‍🏫" : "Subject Professor 👨‍🏫";
    }
    if (cat === "attendance") {
        return /\bma'am\b/.test(lower) ? "HOD / Class Ma'am 🏫" : "HOD / Class Coordinator 🏫";
    }
    if (cat === "parents") {
        return /\b(dad|papa)\b/.test(lower) ? "Dad 🧔‍♂️" : "Maa ❤️";
    }
    if (cat === "friends") return "Best Friend (Squad Chat) 🤝";
    if (cat === "partner") return "Partner (BF / GF) ❤️";
    if (cat === "wife") return "Wife / Spouse 💍";
    if (cat === "boss") return "Reporting Manager / Boss 💼";
    return "The Person Waiting ⏳";
}

const situationalToneReplies = {
    wife: {
        keys_lockout: {
            formal: {
                safe: ["I understand. Please call a locksmith and let me know once you are safely inside."],
                suspicious: ["Again? Please check your spare key pouch and send a photo of the car."],
                busted: ["Unbelievable. Call roadside assistance now and keep a spare key in your wallet next time."]
            },
            casual: {
                safe: ["Ugh, call the locksmith and text me when you're inside!"],
                suspicious: ["Seriously, how do you lock the keys inside AGAIN? Send a pic."],
                busted: ["Are you kidding me?! Get the spare key sorted and don't forget dinner."]
            },
            friend: {
                safe: ["Bro call a locksmith asap, tell me when you're in!"],
                suspicious: ["Bro spare key kahan hai? Photo bhej jaldi!"],
                busted: ["Nah you're sleeping on the couch tonight for real 💀"]
            },
            genz: {
                safe: ["Not the car lockout 😭 call a locksmith and update me."],
                suspicious: ["Side quest unlocked: car lockout. Drop proof rn."],
                busted: ["Negative aura lockout, go find the spare key fr 💀"]
            },
            desi: {
                safe: ["Arre, locksmith ko bula lo aur andar jaake bata dena."],
                suspicious: ["Har baar chaabi andar kaise chhoot jaati hai? Photo bhejo!"],
                busted: ["Bahut ho gaya! Spare chaabi ka intezam karo aur der se mat aana!"]
            },
            bollywood: {
                safe: ["Taale ki kismat bhi kya cheez hai—mistri ko bulao aur surakshit ghar aao! 🎬"],
                suspicious: ["Kya ye chaabi ka raaz hai ya koi nayi kahani? Saboot dikhao! 🎭"],
                busted: ["Darwaza khulega ya nahi, par aaj ghar mein toofan pakka hai! 🔥"]
            },
            corporate: {
                safe: ["Acknowledged. Please initiate lockout recovery and share ETA."],
                suspicious: ["Flagging recurring access incident—please attach verification."],
                busted: ["Escalating to household SLA breach: spare-key SOP mandatory."]
            },
            shakespeare: {
                safe: ["Seek the smith of locks, good spouse, and return safe."],
                suspicious: ["Twice locked within? Show me proof of this iron folly!"],
                busted: ["Fie! No chamber for thee tonight till keys be found!"]
            },
            romantic: {
                safe: ["Aww my love, call the locksmith and stay safe—I'll keep dinner warm for you! ❤️"],
                suspicious: ["Sweetheart, how did you lock the keys inside again? Send me a quick pic! 🌹"],
                busted: ["You're lucky I love you so much—sort the spare key and bring ice cream! 💕"]
            }
        },
        missed_call: {
            formal: {
                safe: ["Thank you for clarifying. Please keep your ringer audible during transit."],
                suspicious: ["Please reply promptly next time; unanswered calls cause concern."],
                busted: ["Leaving calls unanswered for hours is not acceptable. Call me immediately."]
            },
            casual: {
                safe: ["Okay good, just plug it in and call me when you can."],
                suspicious: ["Funny how it dies right when I call. Call me now."],
                busted: ["No more silent-mode excuses—pick up when I call!"]
            },
            desi: {
                safe: ["Chalo charge kar lo, par agli baar ring on rakhna."],
                suspicious: ["Jab main call karti hoon tabhi battery kyun khatam hoti hai?"],
                busted: ["Abhi phone lagao, silent ka bahana nahi chalega!"]
            }
        },
        traffic_delay: {
            formal: {
                safe: ["Noted. Please drive carefully and share your revised arrival time."],
                suspicious: ["Traffic is heavy, though a live location pin would help confirm."],
                busted: ["You have used traffic three times this week. Drive straight home."]
            },
            casual: {
                safe: ["Drive safe! Grab those snacks if you're passing the store."],
                suspicious: ["Send live location so I know you aren't still at the chai stall."],
                busted: ["Sure, 'traffic'—just get home before it gets cold."]
            },
            desi: {
                safe: ["Dhyan se chalao, aate waqt snacks le aana."],
                suspicious: ["Live location bhejo toh maanu ki jaam mein ho."],
                busted: ["Roz ka jaam! Seedha ghar aao ab."]
            }
        },
        default: {
            formal: {
                safe: ["Understood. Please keep me updated and get home safely."],
                suspicious: ["That sounds convenient—send a quick photo so I know everything is fine."],
                busted: ["We will discuss this properly when you get home."]
            },
            casual: {
                safe: ["Okay babe, drive safe and text me when you're on the way ❤️"],
                suspicious: ["Hmm okay... send a pic right now 👀"],
                busted: ["Don't forget dhaniya and ice cream if you want to survive tonight."]
            },
            desi: {
                safe: ["Theek hai, dhyan se aana aur update dete rehna."],
                suspicious: ["Sach bol rahe ho na? Abhi photo bhejo!"],
                busted: ["Ghar aao aaj, saara hisab hoga!"]
            }
        }
    },

    parents: {
        missed_call: {
            formal: {
                safe: ["Understood. Keep your phone on normal mode after class and call back."],
                suspicious: ["Do not ignore calls like this. Call once you reach home."],
                busted: ["Missed calls are not a joke. Reach home immediately and explain."]
            },
            casual: {
                safe: ["Okay, just call me once you're out of class."],
                suspicious: ["14 missed calls and 'silent'? Call me right now."],
                busted: ["Phone silent? Come straight home, we're talking."]
            },
            desi: {
                safe: ["Theek hai, class ke baad turant phone mila lena."],
                suspicious: ["Bag mein silent tha toh message bhi nahi dekha? Abhi call karo!"],
                busted: ["Bahane band karo, seedha ghar aao—abhi baat hoti hai!"]
            },
            bollywood: {
                safe: ["Chalo bachche, padhai ke beech maaf kiya—par ghar aate hi awaaz dena! 🎬"],
                suspicious: ["Ghanti bajti rahi aur tum khamosh rahe—ye kaisa insaaf hai? 🎭"],
                busted: ["Aaj ghar mein jo entry hogi, woh interval ke baad ka scene hogi! 🔥"]
            }
        },
        traffic_delay: {
            formal: {
                safe: ["Take care on the road and message once you enter the gate."],
                suspicious: ["You always say 30 minutes. Share your live location."],
                busted: ["Too late for excuses. Come straight home without stopping."]
            },
            desi: {
                safe: ["Sambhal ke aana, gate pe pahunch ke bata dena."],
                suspicious: ["Har baar aadha ghanta bolte ho, location bhejo."],
                busted: ["Seedha ghar aao, koi bahana nahi sunna!"]
            }
        },
        default: {
            formal: {
                safe: ["Okay, stay safe and inform us once you start heading home."],
                suspicious: ["Put your friend on the phone for two seconds so we can confirm."],
                busted: ["Come straight home right now—no more stories."]
            },
            casual: {
                safe: ["Alright, reach home safely and text when you leave."],
                suspicious: ["Send a quick selfie with your group so I know you're actually studying."],
                busted: ["Get home now. We are having a serious talk."]
            },
            desi: {
                safe: ["Theek hai beta, sambhal ke ghar aa jana."],
                suspicious: ["Dost se baat karao abhi, tabhi vishwas hoga."],
                busted: ["Seedha ghar pahuncho abhi, flying chappal ready hai!"]
            }
        }
    },

    partner: {
        missed_call: {
            formal: {
                safe: ["Thank you for letting me know. Please charge your device and message later."],
                suspicious: ["It's hard to trust sudden silence. Call me when you're free."],
                busted: ["Disappearing for hours with a dead battery doesn't work anymore."]
            },
            casual: {
                safe: ["Aww okay, plug it in and call me in a bit ❤️"],
                suspicious: ["Sure, 'phone died' while you were active 👀 call me."],
                busted: ["K. Don't bother with the dead battery story."]
            },
            genz: {
                safe: ["Fair, charge up and text me when you're back 🙏"],
                suspicious: ["Dead battery allegations 👀 drop a quick call."],
                busted: ["We're not doing the 0% battery lore today 💀"]
            },
            desi: {
                safe: ["Chalo charge kar lo, free hoke baat karte hain."],
                suspicious: ["Online dikh rahe the aur battery dead? Abhi call karo!"],
                busted: ["Rehne do, aaj mood nahi hai baat karne ka."]
            }
        },
        default: {
            formal: {
                safe: ["No problem at all, take your time and call when you are free."],
                suspicious: ["Funny how you were showing online five minutes ago."],
                busted: ["K. Talk to me when you actually have time."]
            },
            casual: {
                safe: ["All good ❤️ take care and text me later!"],
                suspicious: ["Hmm okay... call me right now then 👀"],
                busted: ["Yeah sure. Don't text me for the rest of the day."]
            },
            desi: {
                safe: ["Koi baat nahi jaan, free hoke call karna ❤️"],
                suspicious: ["Achha ji? Abhi call karke batao kya scene hai!"],
                busted: ["Rehne do tum, aaj baat hi nahi karni."]
            }
        }
    },

    friends: {
        relatives_or_chore: {
            formal: {
                safe: ["No worries at all, we will catch up next time."],
                suspicious: ["Relatives always show up right before our plans."],
                busted: ["You cancel every single hangout—you owe us a treat next time."]
            },
            casual: {
                safe: ["All good bro, next hangout is on you!"],
                suspicious: ["Bro 'relatives' every single Friday? Sus."],
                busted: ["Cap of the century, we're still putting you in the group poll."]
            },
            desi: {
                safe: ["Koi nahi bhai, agle weekend pakka milte hain!"],
                suspicious: ["Har Friday tere ghar rishtedaar kaise aa jaate hain bhai?"],
                busted: ["Agli baar momos aur cold drink teri taraf se pakki!"]
            }
        },
        broke_or_tired: {
            formal: {
                safe: ["Rest well, we can reschedule whenever everyone is free."],
                suspicious: ["Convenient timing, let us know when you are actually free."],
                busted: ["Three cancellations in a row—you are treating the group next time."]
            },
            casual: {
                safe: ["Rest up bro, we'll reschedule next week."],
                suspicious: ["Bank balance ₹43 again? Sure 💀"],
                busted: ["You bailed 3 times in a row, you're paying next time."]
            },
            desi: {
                safe: ["Aaram kar bhai, agle hafte plan banate hain."],
                suspicious: ["Har mahine ke end mein tera balance ₹43 hi rehta hai kya?"],
                busted: ["Bahut bada dhokebaaz hai tu, group chat mein screenshot gaya!"]
            }
        },
        default: {
            formal: {
                safe: ["Understood, let's plan for another day soon."],
                suspicious: ["Send live location so we know you aren't just lazy."],
                busted: ["Officially the flakiest person in the group chat."]
            },
            casual: {
                safe: ["Chill bro, next time pakka!"],
                suspicious: ["Stop capping and send a snap rn 😭"],
                busted: ["Screenshot taken, sending straight to the squad chat 💀"]
            }
        }
    },

    boss: {
        tech_or_outage: {
            formal: {
                safe: ["Understood. Please post a brief status update once connectivity returns."],
                suspicious: ["Please share the outage ticket or ETA in the team channel."],
                busted: ["We need coverage for client hours—switch to mobile hotspot and join."]
            },
            casual: {
                safe: ["No worries, ping the channel once your net is back."],
                suspicious: ["Drop the ISP ticket screenshot in Slack when you can."],
                busted: ["Can you tether mobile data? We really need you on this call."]
            },
            corporate: {
                safe: ["Acknowledged. Please update the tracker asynchronously once back online."],
                suspicious: ["Flagging a connectivity SLA blocker—please attach ISP proof ASAP."],
                busted: ["Escalating to P0 business continuity—switch to mobile hotspot immediately."]
            }
        },
        health_or_delay: {
            formal: {
                safe: ["Thanks for flagging early. Take care and hand over urgent items."],
                suspicious: ["Please update the tracker and confirm when you'll be online."],
                busted: ["Please log formal leave in the HR portal so attendance is accurate."]
            },
            casual: {
                safe: ["Take care! Let us know if anything needs covering today."],
                suspicious: ["Okay, hop on a quick 2-minute sync once you feel up to it."],
                busted: ["Make sure you apply for leave on the portal before noon."]
            }
        },
        default: {
            formal: {
                safe: ["Noted, thank you for the heads-up."],
                suspicious: ["Please keep the team posted with a firm ETA."],
                busted: ["Let's have a formal 1-on-1 review tomorrow morning."]
            }
        }
    },

    assignment: {
        tech_or_outage: {
            formal: {
                safe: ["Understood. Upload as soon as service is restored before tonight."],
                suspicious: ["Attach a timestamped error screenshot with your late upload."],
                busted: ["Technical issues must be reported before the deadline; late penalty applies."]
            },
            casual: {
                safe: ["No problem, just upload it as soon as your system is back."],
                suspicious: ["Send a quick screenshot of the error right now."],
                busted: ["Submit the clean file within 15 minutes or it won't be graded."]
            },
            desi: {
                safe: ["Theek hai, jaise hi system theek ho portal pe upload kar dena."],
                suspicious: ["Error ka screenshot bhejo abhi, tabhi extension milega."],
                busted: ["Har baar deadline pe hi laptop kharab hota hai? Kal cabin mein milo."]
            }
        },
        default: {
            formal: {
                safe: ["Noted. Please submit the completed work at the earliest."],
                suspicious: ["Kindly share your draft progress so far for verification."],
                busted: ["Late submissions without prior approval will receive zero credit."]
            }
        }
    },

    attendance: {
        health_or_delay: {
            formal: {
                safe: ["Take care and review the shared slides before the next session."],
                suspicious: ["Keep track of your attendance percentage and inform early."],
                busted: ["Repeated absences affect eligibility; bring medical proof tomorrow."]
            },
            casual: {
                safe: ["Take rest and catch up on today's notes later!"],
                suspicious: ["Watch your attendance percentage, you're right near the limit."],
                busted: ["You were spotted near the canteen—bring a proper medical slip tomorrow."]
            },
            desi: {
                safe: ["Dhyan rakho aur kal class ke notes cover kar lena."],
                suspicious: ["Attendance 71% pe hai, kal signed application leke aana."],
                busted: ["Bahut chhuttiyan ho gayi hain, kal HOD ke saamne milo!"]
            }
        },
        traffic_delay: {
            formal: {
                safe: ["Noted. Join quietly once you reach campus."],
                suspicious: ["Leave earlier on lab days to avoid commute delays."],
                busted: ["Attendance is already closed for this session."]
            }
        },
        default: {
            formal: {
                safe: ["Noted. Make sure you attend the upcoming lab session."],
                suspicious: ["Please submit a valid reason in writing tomorrow."],
                busted: ["Your attendance shortage is critical; meet the coordinator tomorrow."]
            }
        }
    },

    general: {
        default: {
            formal: {
                safe: ["Understood, thank you for letting me know in advance."],
                suspicious: ["That sounds a bit convenient—please share a quick update soon."],
                busted: ["That explanation is very hard to believe."]
            },
            casual: {
                safe: ["Got it, no worries at all!"],
                suspicious: ["Sounds a little convenient ngl 👀"],
                busted: ["Nobody is buying that 💀"]
            },
            desi: {
                safe: ["Theek hai, bata dene ke liye shukriya."],
                suspicious: ["Thoda filmy lag raha hai, screenshot bhejo zara."],
                busted: ["Koi vishwas nahi karega is baat pe 💀"]
            }
        }
    }
};

function detectExcuseTopic(cat, text) {
    const lower = (text || "").toLowerCase();
    if (/\b(key|keys|lock|locked|locksmith|spare)\b/.test(lower)) return "keys_lockout";
    if (/\b(battery|0%|1%|silent|missed calls?|calls?|phone died|airplane mode|seen)\b/.test(lower)) return "missed_call";
    if (/\b(traffic|jam|jaam|bus|auto|commute|route|late)\b/.test(lower)) return "traffic_delay";
    if (/\b(wifi|internet|fiber|outage|upload|update|corrupt|cloud|pdf|laptop|staging|build)\b/.test(lower)) return "tech_or_outage";
    if (/\b(relative|relatives|rishtedaar|chore|chores|mom|mummy)\b/.test(lower)) return "relatives_or_chore";
    if (/\b(wallet|upi|₹|broke|tired|exhausted|pajama)\b/.test(lower)) return "broke_or_tired";
    if (/\b(migraine|headache|sick|unwell|dizziness|chakkar)\b/.test(lower)) return "health_or_delay";
    return "default";
}

function adaptReplyToTone(baseReply, tone, cat) {
    if (tone === "romantic") {
        if (cat === "partner" || cat === "wife") {
            return `Aww sweetheart, ${baseReply.charAt(0).toLowerCase()}${baseReply.slice(1)} ❤️`;
        }
        const wrongChatReplies = {
            boss: "Excuse me?! I think you sent this to the wrong chat. Please keep it professional—HR is watching.",
            assignment: "Did you just call your professor 'My love'? Please check who you're messaging and submit the file.",
            attendance: "Wrong chat, student! Please keep communication strictly academic.",
            parents: "Beta, who is 'My love'?! Come home right now, we need to talk.",
            friends: "Bro why are you talking to me like I'm your girlfriend?? Wrong chat 💀",
            general: "Uhh... I think you meant to send this to someone else 😅"
        };
        return wrongChatReplies[cat] || wrongChatReplies.general;
    }

    if (tone === "genz") {
        return `${baseReply.replace(/[.!]+$/, "")} ngl 💀`;
    }
    if (tone === "friend") {
        return `Bro ${baseReply.charAt(0).toLowerCase()}${baseReply.slice(1)}`;
    }
    if (tone === "bollywood") {
        return `${baseReply} Picture abhi baaki hai! 🎬`;
    }
    if (tone === "corporate") {
        return `Per our policy: ${baseReply}`;
    }
    if (tone === "shakespeare") {
        return `Hark! ${baseReply.replace(/\byour\b/gi, "thy").replace(/\byou\b/gi, "thou")} 📜`;
    }
    return baseReply;
}

function pickSituationalReply(cat, topic, tone, tier) {
    const catBank = situationalToneReplies[cat] || situationalToneReplies.general;
    const topicBank = catBank[topic] || catBank.default || situationalToneReplies.general.default;

    if (topicBank[tone] && topicBank[tone][tier]) {
        const list = topicBank[tone][tier];
        return list[Math.floor(Math.random() * list.length)];
    }

    const fallbackToneBank = topicBank.casual || topicBank.formal || situationalToneReplies.general.default.formal;
    const baseList = fallbackToneBank[tier] || fallbackToneBank.safe;
    const baseReply = baseList[Math.floor(Math.random() * baseList.length)];
    return adaptReplyToTone(baseReply, tone, cat);
}

function triggerRecipientReaction() {
    if (!reactionBox || !currentExcuseObj) return;
    clearTimeout(reactionTimer);

    const cat = (activeCategory !== "all" ? activeCategory : currentExcuseObj.category) || "general";
    const sender = getProminentReplier(cat, currentExcuseText);
    const tier = currentBelievability >= 70 ? "safe" : currentBelievability >= 40 ? "suspicious" : "busted";
    const topic = detectExcuseTopic(cat, currentExcuseText);

    reactionBox.classList.remove("hidden", "suspicious", "busted");
    if (tier !== "safe") reactionBox.classList.add(tier);

    reactionSender.textContent = sender;
    reactionStatus.textContent = "typing...";
    reactionText.textContent = "•••";

    reactionTimer = setTimeout(() => {
        const reply = pickSituationalReply(cat, topic, activeTone, tier);
        reactionStatus.textContent = "just now • ✓✓";
        reactionText.textContent = `"${reply}"`;
    }, 650);
}

function spinExcuseRoulette() {
    if (rouletteInterval) return;
    if (rouletteBtn) rouletteBtn.classList.add("spinning");

    const sitButtons = Array.from(situationTabs).filter(b => b.dataset.category !== "all");
    const toneButtons = Array.from(toneTabs);
    let ticks = 0;

    rouletteInterval = setInterval(() => {
        const randSit = sitButtons[Math.floor(Math.random() * sitButtons.length)];
        const randTone = toneButtons[Math.floor(Math.random() * toneButtons.length)];

        situationTabs.forEach(b => b.classList.remove("active"));
        randSit.classList.add("active");
        activeCategory = randSit.dataset.category;
        activeCategoryLabel = randSit.dataset.label;
        activeCategoryIcon.textContent = randSit.dataset.icon;
        activeCategoryTitle.textContent = activeCategoryLabel;

        toneTabs.forEach(b => b.classList.remove("active"));
        randTone.classList.add("active");
        activeTone = randTone.dataset.tone;

        ticks++;
        if (ticks >= 12) {
            clearInterval(rouletteInterval);
            rouletteInterval = null;
            if (rouletteBtn) rouletteBtn.classList.remove("spinning");
            updateCategoryUI();
            generateExcuse();
            showToast(`🎰 Roulette locked: ${activeCategoryLabel} (${activeTone.toUpperCase()})!`);
        }
    }, 110);
}

function setActionButtonsEnabled(enabled) {
    followUpBtn.disabled = !enabled;
    copyBtn.disabled = !enabled;
    whatsappBtn.disabled = !enabled;
    emailBtn.disabled = !enabled;
    proofBtn.disabled = !enabled;
    interrogateBtn.disabled = !enabled;
    cardBtn.disabled = !enabled;
    if (leaveLetterBtn) leaveLetterBtn.disabled = !enabled;
    favBtn.disabled = !enabled;
}

function triggerGalaxyShockwave(strength = 1) {
    galaxyShockwave = Math.min(2.2, strength);
}

function generateExcuse() {
    const filtered = getFilteredExcuses();
    battleTestedBadge.classList.add("hidden");

    if (filtered.length === 0) {
        clearInterval(typingTimer);
        currentExcuseObj = null;
        currentExcuseText = "";
        excuseText.textContent = `No excuses match "${activeCategoryLabel}" with this risk filter. Try "All Risk"!`;
        if (reactionBox) reactionBox.classList.add("hidden");
        setActionButtonsEnabled(false);
        return;
    }

    let selected;
    let candidateText;
    let safetyCounter = 0;
    do {
        selected = filtered[Math.floor(Math.random() * filtered.length)];
        currentExcuseObj = selected;
        currentFollowUpIdx = null;
        candidateText = buildFinalExcuseText();
        safetyCounter++;
    } while (filtered.length > 1 && candidateText === currentExcuseText && safetyCounter < 10);

    currentExcuseText = candidateText;
    typeWriter(currentExcuseText);

    setActionButtonsEnabled(true);
    updateStarIcon();
    checkAlibiCooldown(currentExcuseText);

    const variation = Math.floor(Math.random() * 9) - 4;
    currentPanic = Math.min(100, Math.max(5, selected.panic + variation));
    currentBelievability = selected.believability || Math.max(15, 100 - currentPanic);

    updateMetrics(currentPanic, currentBelievability);
    triggerGalaxyShockwave(currentPanic > 90 ? 1.8 : currentPanic > 70 ? 1.3 : 0.85);
    playBeep(currentPanic);
    triggerRecipientReaction();

    historyList.unshift(currentExcuseText);
    if (historyList.length > 8) historyList.pop();
    localStorage.setItem("excuseHistory", JSON.stringify(historyList));
    renderList();
}

function cleanTrailingEmojiAndPunct(str) {
    return str
        .replace(/[\s.!?,—–-]+$/g, "")
        .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\uFE0F\s]+$/gu, "")
        .replace(/[\s.!?,—–-]+$/g, "")
        .trim();
}

function generateChaosMashup() {
    battleTestedBadge.classList.add("hidden");
    const pool = excuses.length >= 2 ? excuses : defaultExcuses;
    const first = pool[Math.floor(Math.random() * pool.length)];
    let second = pool[Math.floor(Math.random() * pool.length)];
    while (second === first && pool.length > 1) {
        second = pool[Math.floor(Math.random() * pool.length)];
    }

    const connectors = {
        formal: " To make matters worse, ",
        casual: " AND on top of that, ",
        friend: " Bro AND right at the same second, ",
        genz: " AND THEN plot twist— ",
        desi: " Aur upar se sone pe suhaga— ",
        bollywood: " Kahaani mein ek aur twist— ",
        corporate: " Compounding this P0 blocker, ",
        shakespeare: " And as if that curse were not enough, ",
        romantic: " And my love, just when I thought it couldn't get worse, "
    };

    const mashupObj = { category: activeCategory, panic: 95, believability: 14 };
    Object.keys(connectors).forEach((tone) => {
        const partA = cleanTrailingEmojiAndPunct(getExcuseTextForTone(first, tone));
        const partB = getExcuseTextForTone(second, tone).replace(
            /^(Respected\s+\w+,?\s*|Dear\s+\w+,?\s*|Sir\s+|Ma'am\s+|Bro\s+|Bhai\s+|Mom,?\s+|Dad,?\s+|Mummy\s+|Papa\s+|Suno,?\s+|Babe\s+|Honey,?\s+)/i,
            ""
        );
        mashupObj[tone] = `${partA}.${connectors[tone]}${partB}`;
    });

    currentExcuseObj = mashupObj;
    currentFollowUpIdx = null;
    currentExcuseText = buildFinalExcuseText();
    typeWriter(currentExcuseText);

    setActionButtonsEnabled(true);
    updateStarIcon();
    checkAlibiCooldown(currentExcuseText);

    currentPanic = Math.floor(Math.random() * 8) + 92;
    currentBelievability = Math.floor(Math.random() * 14) + 8;

    updateMetrics(currentPanic, currentBelievability);
    triggerGalaxyShockwave(2.1);
    playBeep(currentPanic);
    triggerRecipientReaction();

    historyList.unshift(currentExcuseText);
    if (historyList.length > 8) historyList.pop();
    localStorage.setItem("excuseHistory", JSON.stringify(historyList));
    renderList();
    showToast("🎲 CHAOS MASHUP! Maximum panic unleashed!");
}

function addFollowUp() {
    if (!currentExcuseObj) return;
    let nextIdx;
    do {
        nextIdx = Math.floor(Math.random() * followUpClinchers.length);
    } while (followUpClinchers.length > 1 && nextIdx === currentFollowUpIdx);

    currentFollowUpIdx = nextIdx;
    currentExcuseText = buildFinalExcuseText();
    typeWriter(currentExcuseText);
    updateStarIcon();
    checkAlibiCooldown(currentExcuseText);
    showToast("➕ Tone-matched follow-up clincher added!");
}

function updateMetrics(panic, believability) {
    panicLevel.textContent = panic;
    believabilityLevel.textContent = believability;
    panicBar.style.width = panic + "%";

    panicCard.classList.remove("emergency-mode");
    document.body.classList.remove("emergency-bg");

    if (panic < 35) {
        panicMessage.textContent = "You are safe. Relax and enjoy your day!";
        panicBar.style.backgroundColor = "#39d98a";
    } else if (panic <= 70) {
        panicMessage.textContent = "Warning! Things are getting serious.";
        panicBar.style.backgroundColor = "#ffc857";
    } else if (panic <= 90) {
        panicMessage.textContent = "EMERGENCY! High-risk alibi deployed!";
        panicBar.style.backgroundColor = "#ff5555";
        void panicCard.offsetWidth;
        panicCard.classList.add("emergency-mode");
        document.body.classList.add("emergency-bg");
    } else {
        panicMessage.textContent = "CRITICAL MELTDOWN (90%+)! Pray this works!";
        panicBar.style.backgroundColor = "#ef4444";
        void panicCard.offsetWidth;
        panicCard.classList.add("emergency-mode");
        document.body.classList.add("emergency-bg");
        triggerDefconMeltdown();
    }
}


// 9. SHARE, COPY, MULTI-FORMAT BROKEN FILES, PNG CARD & FORMAL LEAVE LETTER

function fallbackCopyText(text) {
    const temp = document.createElement("textarea");
    temp.value = text;
    temp.style.position = "fixed";
    temp.style.opacity = "0";
    document.body.appendChild(temp);
    temp.select();
    try {
        document.execCommand("copy");
        showToast("📋 Copied to clipboard!");
    } catch (_) {
        showToast("❌ Could not copy automatically.");
    }
    document.body.removeChild(temp);
}

function copyText(text, countAsDeploy = true) {
    if (!text) return;
    if (countAsDeploy) recordDeployment();
    if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(text)
            .then(() => showToast("📋 Copied to clipboard!"))
            .catch(() => fallbackCopyText(text));
    } else {
        fallbackCopyText(text);
    }
}

function copyExcuse() {
    copyText(currentExcuseText, true);
}

function shareWhatsApp() {
    if (!currentExcuseText) return;
    recordDeployment();
    const url = `https://wa.me/?text=${encodeURIComponent(currentExcuseText)}`;
    window.open(url, "_blank");
}

function shareEmail() {
    if (!currentExcuseText) return;
    recordDeployment();
    const subject = encodeURIComponent(topicInput.value.trim() ? `Update: ${topicInput.value.trim()}` : "Urgent Update");
    const body = encodeURIComponent(currentExcuseText);
    window.location.href = `mailto:?subject=${subject}&body=${body}`;
}

function downloadCorruptedFile() {
    const ext = corruptFormatSelect.value || "pdf";
    const rawTopic = topicInput.value.trim() || "Assignment_Submission";
    const safeName = rawTopic.replace(/[^a-zA-Z0-9_-]/g, "_");
    const fileSize = 1024 * 1140;
    const bytes = new Uint8Array(fileSize);

    const metaMap = {
        pdf: {
            mime: "application/pdf",
            header: "%PDF-1.7\n%âãÏÓ\n1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\nstream\n"
        },
        docx: {
            mime: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
            header: "PK\x03\x04\x14\x00\x06\x00word/document.xml"
        },
        pptx: {
            mime: "application/vnd.openxmlformats-officedocument.presentationml.presentation",
            header: "PK\x03\x04\x14\x00\x06\x00ppt/presentation.xml"
        },
        zip: {
            mime: "application/zip",
            header: "PK\x03\x04\x14\x00\x00\x00project_src/main.cpp"
        }
    };

    const chosen = metaMap[ext] || metaMap.pdf;
    for (let i = 0; i < chosen.header.length; i++) {
        bytes[i] = chosen.header.charCodeAt(i);
    }
    for (let i = chosen.header.length; i < fileSize; i++) {
        bytes[i] = Math.floor(Math.random() * 256);
    }

    const blob = new Blob([bytes], { type: chosen.mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${safeName}_Final.${ext}`;
    a.click();
    URL.revokeObjectURL(url);
    showToast(`📄 Downloaded unreadable "${safeName}_Final.${ext}" (1.1 MB)!`);
}

function downloadExcuseCard() {
    if (!currentExcuseText) return;
    recordDeployment();

    const c = document.createElement("canvas");
    c.width = 900;
    c.height = 500;
    const g = c.getContext("2d");

    g.fillStyle = "#050a16";
    g.fillRect(0, 0, c.width, c.height);

    g.fillStyle = "#14243f";
    g.strokeStyle = currentPanic > 70 ? "#ff5555" : "#ffc857";
    g.lineWidth = 4;
    g.beginPath();
    if (typeof g.roundRect === "function") {
        g.roundRect(36, 36, 828, 428, 22);
    } else {
        g.rect(36, 36, 828, 428);
    }
    g.fill();
    g.stroke();

    g.fillStyle = "#ffc857";
    g.font = "800 22px Inter, Arial, sans-serif";
    g.fillText(`🚨 EXCUSE EMERGENCY ROOM  •  ${activeCategoryLabel.toUpperCase()}`, 70, 92);

    g.fillStyle = "#94a3b8";
    g.font = "600 16px Inter, Arial, sans-serif";
    g.fillText(`TONE: ${activeTone.toUpperCase()}`, 70, 124);

    g.fillStyle = "#ffffff";
    g.font = "600 26px Inter, Arial, sans-serif";
    const words = currentExcuseText.split(" ");
    let line = "";
    let y = 185;
    const maxWidth = 760;

    for (let n = 0; n < words.length; n++) {
        const testLine = line + words[n] + " ";
        if (g.measureText(testLine).width > maxWidth && n > 0) {
            g.fillText(line.trim(), 70, y);
            line = words[n] + " ";
            y += 38;
            if (y > 330) break;
        } else {
            line = testLine;
        }
    }
    g.fillText(line.trim(), 70, y);

    g.fillStyle = currentPanic > 70 ? "#ff5555" : "#ffc857";
    g.font = "800 22px Inter, Arial, sans-serif";
    g.fillText(`⚡ PANIC LEVEL: ${currentPanic}%`, 70, 415);

    g.fillStyle = "#39d98a";
    g.font = "800 22px Inter, Arial, sans-serif";
    g.fillText(`🛡️ BELIEVABILITY: ${currentBelievability}%`, 460, 415);

    const link = document.createElement("a");
    link.download = `excuse-alibi-${Date.now()}.png`;
    link.href = c.toDataURL("image/png");
    link.click();
    showToast("🖼️ Alibi card downloaded!");
}

function renderLeaveLetter() {
    if (!letterPaper || !currentExcuseObj) return;

    const today = new Date().toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "long",
        year: "numeric"
    });

    const recipient = recipientInput.value.trim() || "The Head of Department / Class Coordinator";
    const topic = topicInput.value.trim() || (
        activeCategory === "assignment"
            ? "Request for Brief Extension on Assignment Submission"
            : activeCategory === "boss"
                ? "Application for Leave / Remote Work"
                : "Application for Leave of Absence"
    );
    const studentName = letterStudentName.value.trim() || "[Your Name]";
    const rollNo = letterRollNo.value.trim() || "[Your Roll No. / ID]";
    const dept = letterDept.value.trim() || "[Department / Semester]";

    const formalBody = applyPersonalization(currentExcuseObj.formal || currentExcuseText);

    letterPaper.textContent =
`Date: ${today}

To,
${recipient}
${dept}

Subject: ${topic}

Respected Sir/Ma'am,

I am writing to formally inform you regarding my current situation. ${formalBody}

I sincerely apologize for any inconvenience caused and assure you that I will complete all pending coursework and responsibilities at the earliest opportunity. Kindly grant me your understanding and approval for the same.

Thank you for your time and consideration.

Yours obediently,
${studentName}
ID / Roll No.: ${rollNo}
${dept}`;
}

if (leaveLetterBtn) {
    leaveLetterBtn.addEventListener("click", () => {
        leaveLetterBtn.blur();
        renderLeaveLetter();
        leaveLetterModal.classList.remove("hidden");
    });
}

if (closeLeaveLetterBtn) {
    closeLeaveLetterBtn.addEventListener("click", () => {
        leaveLetterModal.classList.add("hidden");
    });
}

[letterStudentName, letterRollNo, letterDept].forEach(inp => {
    if (inp) inp.addEventListener("input", renderLeaveLetter);
});

if (copyLeaveLetterBtn) {
    copyLeaveLetterBtn.addEventListener("click", () => {
        copyText(letterPaper.textContent, true);
    });
}

if (printLeaveLetterBtn) {
    printLeaveLetterBtn.addEventListener("click", () => {
        window.print();
    });
}


// 10. FAKE ALIBI PROOF MODAL (7 SCREENS)

let bsodProgressTimer = null;

function stopBsodTimer() {
    clearInterval(bsodProgressTimer);
    bsodProgressTimer = null;
}

function getLiveClockTime() {
    return new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

function getLiveDateString() {
    return new Date().toLocaleDateString([], { day: "2-digit", month: "short", year: "numeric" });
}

function detectBestProofType() {
    const t = currentExcuseText.toLowerCase();
    if (t.includes("laptop") || t.includes("hardware") || t.includes("crash") || t.includes("corrupt") || t.includes("blue")) return "bsod";
    if (t.includes("fiber") || t.includes("isp") || t.includes("technician") || t.includes("outage")) return "isp";
    if (t.includes("wifi") || t.includes("internet") || t.includes("upload")) return "wifi";
    if (t.includes("battery") || t.includes("0%") || t.includes("1%") || t.includes("phone died")) return "battery";
    if (t.includes("traffic") || t.includes("bus") || t.includes("commute") || t.includes("jaam") || t.includes("auto")) return "traffic";
    if (t.includes("mom") || t.includes("mummy") || t.includes("relative") || t.includes("family")) return "chat";
    return "windows";
}

function getDefaultChatProofPreset() {
    const customRecip = recipientInput.value.trim();
    if (activeCategory === "assignment" || activeCategory === "boss") {
        return {
            sender: "Broadband Support",
            incoming: "Alert: Fiber outage detected in your sector. Estimated restoration time is 2 hours. Ticket #IND-4920.",
            outgoing: "Please prioritize this, I have an urgent submission!"
        };
    }
    if (activeCategory === "parents") {
        return {
            sender: customRecip || "Rohan (Project Lead)",
            incoming: "Bro professor asked us to finish the final circuit slides before leaving, 25 more mins max!",
            outgoing: "Okay staying till we wrap up, informing home."
        };
    }
    return {
        sender: "Maa ❤️",
        incoming: "Come home immediately, urgent work came up at home and relatives just arrived!",
        outgoing: "Leaving right now! On my way!"
    };
}

function escapeHTML(str) {
    const div = document.createElement("div");
    div.textContent = str;
    return div.innerHTML;
}

function renderProofScreen(type) {
    stopBsodTimer();
    const liveTime = getLiveClockTime();
    const liveDate = getLiveDateString();

    proofTypeBtns.forEach(btn => {
        btn.classList.toggle("active", btn.dataset.proof === type);
    });

    if (type === "windows") {
        proofContent.innerHTML = `
            <div class="sim-windows">
                <div class="win-spinner"></div>
                <p style="font-size: 24px; font-weight: 400; margin-bottom: 8px;">Working on updates</p>
                <p style="font-size: 22px; font-weight: 400; margin-bottom: 24px;">42% complete</p>
                <p style="font-size: 16px; opacity: 0.9;">Don't turn off your computer. This will take a while.</p>
                <p style="font-size: 13px; opacity: 0.75; margin-top: 36px;">Your PC will restart several times</p>
            </div>
        `;
    } else if (type === "bsod") {
        let pct = 14;
        proofContent.innerHTML = `
            <div class="sim-bsod">
                <div class="bsod-inner">
                    <div class="bsod-sad">:(</div>
                    <p class="bsod-headline">
                        Your device ran into a problem and needs to restart. We're just collecting some error info, and then we'll restart for you.
                    </p>
                    <p class="bsod-progress"><span id="bsodPct">14</span>% complete</p>
                    <div class="bsod-footer">
                        <div class="bsod-qr" aria-hidden="true">
                            <svg viewBox="0 0 21 21" width="100%" height="100%" fill="#0078d7">
                                <rect x="0" y="0" width="7" height="7"/><rect x="1" y="1" width="5" height="5" fill="#fff"/><rect x="2" y="2" width="3" height="3"/>
                                <rect x="14" y="0" width="7" height="7"/><rect x="15" y="1" width="5" height="5" fill="#fff"/><rect x="16" y="2" width="3" height="3"/>
                                <rect x="0" y="14" width="7" height="7"/><rect x="1" y="15" width="5" height="5" fill="#fff"/><rect x="2" y="16" width="3" height="3"/>
                                <rect x="9" y="1" width="2" height="2"/><rect x="9" y="5" width="3" height="2"/><rect x="8" y="9" width="2" height="3"/>
                                <rect x="12" y="8" width="2" height="4"/><rect x="15" y="9" width="4" height="2"/><rect x="10" y="13" width="3" height="2"/>
                                <rect x="15" y="13" width="2" height="4"/><rect x="18" y="15" width="3" height="2"/><rect x="9" y="17" width="4" height="3"/>
                                <rect x="15" y="19" width="5" height="2"/>
                            </svg>
                        </div>
                        <div class="bsod-meta">
                            For more information about this issue and possible fixes, visit https://www.windows.com/stopcode<br><br>
                            If you call a support person, give them this info:<br>
                            Stop code: <strong>CRITICAL_PROCESS_DIED</strong><br>
                            What failed: ntoskrnl.exe
                        </div>
                    </div>
                </div>
            </div>
        `;

        bsodProgressTimer = setInterval(() => {
            const el = document.getElementById("bsodPct");
            if (!el) {
                stopBsodTimer();
                return;
            }
            if (pct < 89) {
                pct = Math.min(89, pct + Math.floor(Math.random() * 9) + 3);
                el.textContent = pct;
            } else {
                stopBsodTimer();
            }
        }, 1600);
    } else if (type === "wifi") {
        proofContent.innerHTML = `
            <div class="sim-wifi">
                <div style="font-size: 40px;">🦖</div>
                <h3>No internet</h3>
                <p style="color: #9aa0a6; font-size: 14px;">Try:</p>
                <ul>
                    <li>Checking the network cables, modem, and router</li>
                    <li>Reconnecting to Wi-Fi</li>
                    <li>Running Network Diagnostics</li>
                </ul>
                <code>ERR_INTERNET_DISCONNECTED • ${liveTime}</code>
            </div>
        `;
    } else if (type === "isp") {
        const ticketId = `FBR-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 8999)}`;
        const eta = escapeHTML(timeInput.value.trim() || "2 hrs 15 mins");
        proofContent.innerHTML = `
            <div class="sim-isp">
                <div class="isp-top">
                    <span class="isp-badge"><span class="isp-dot"></span>OUTAGE CONFIRMED</span>
                    <span style="font-size:11px; color:#94a3b8;">${liveDate} • ${liveTime}</span>
                </div>
                <h3 contenteditable="true" style="font-size:19px; outline:none;" title="Click to edit provider name">JioFiber / Airtel Broadband Alert</h3>
                <p style="font-size:12px; color:#94a3b8; margin-top:3px;">Tap any field below to customize before screenshotting</p>
                <div class="isp-grid">
                    <div>
                        <span>Ticket Number</span>
                        <strong contenteditable="true" style="outline:none;">#${ticketId}</strong>
                    </div>
                    <div>
                        <span>Estimated Fix</span>
                        <strong contenteditable="true" style="outline:none;">${eta}</strong>
                    </div>
                    <div>
                        <span>Fault Type</span>
                        <strong contenteditable="true" style="outline:none;">Optical Fiber Cut</strong>
                    </div>
                    <div>
                        <span>Service Status</span>
                        <strong style="color:#f87171;">Down (0 Mbps)</strong>
                    </div>
                </div>
                <p class="isp-note" contenteditable="true" style="outline:none;">
                    Dear Customer, an unplanned fiber breakdown is affecting broadband connectivity in your area. Our field engineers are on-site and working to restore services as soon as possible.
                </p>
            </div>
        `;
    } else if (type === "battery") {
        proofContent.innerHTML = `
            <div class="sim-battery">
                <div style="font-size:12px; color:#94a3b8; margin-bottom:8px;">${liveTime}</div>
                <div class="battery-icon-box">🪫</div>
                <h3 style="font-size: 20px; margin-bottom: 8px;">Low Battery</h3>
                <p style="color: #a1a1aa; font-size: 14px; line-height: 1.5; margin-bottom: 18px;">
                    1% of battery remaining. Device will shut down automatically in 15 seconds.
                </p>
                <div style="border-top: 1px solid #38383a; padding-top: 12px; color: #0a84ff; font-weight: 700;">
                    Close
                </div>
            </div>
        `;
    } else if (type === "traffic") {
        const delayLabel = escapeHTML(timeInput.value.trim() || "45 min");
        proofContent.innerHTML = `
            <div class="sim-traffic">
                <div style="display:flex; justify-content:space-between; align-items:center;">
                    <span style="background:#ef4444; padding:4px 8px; border-radius:5px; font-size:11px; font-weight:800;">SEVERE DELAY</span>
                    <span style="color:#94a3b8; font-size:12px;">Live • ${liveTime}</span>
                </div>
                <h3 style="font-size: 22px; margin-top: 14px;">+${delayLabel} slower than usual</h3>
                <p style="color:#cbd5e1; font-size:13px; margin-top:4px;">Heavy gridlock reported along Main Route</p>
                <div class="traffic-route-bar"></div>
                <p style="color:#94a3b8; font-size:12px;">Stop-and-go congestion • Average speed 6 km/h</p>
            </div>
        `;
    } else if (type === "chat") {
        const preset = getDefaultChatProofPreset();
        const initial = escapeHTML(preset.sender.charAt(0).toUpperCase());
        proofContent.innerHTML = `
            <div class="sim-chat">
                <div class="sim-chat-header">
                    <div style="width:36px;height:36px;border-radius:50%;background:#25d366;color:#0b141a;display:flex;align-items:center;justify-content:center;font-weight:800;">${initial}</div>
                    <div>
                        <div contenteditable="true" style="font-weight:700;font-size:14px;outline:none;" title="Click to edit contact name">${escapeHTML(preset.sender)}</div>
                        <div style="font-size:11px;color:#8696a0;">online • tap messages to edit</div>
                    </div>
                </div>
                <div class="sim-chat-body">
                    <div class="sim-msg-in">
                        <span contenteditable="true" style="outline:none;">${escapeHTML(preset.incoming)}</span>
                        <span class="sim-msg-time">${liveTime}</span>
                    </div>
                    <div class="sim-msg-out">
                        <span contenteditable="true" style="outline:none;">${escapeHTML(preset.outgoing)}</span>
                        <span class="sim-msg-time">${liveTime} ✓✓</span>
                    </div>
                </div>
            </div>
        `;
    }
}

function closeProofModal() {
    stopBsodTimer();
    proofModal.classList.add("hidden");
}

proofBtn.addEventListener("click", () => {
    proofBtn.blur();
    proofHeaderBar.classList.remove("hidden");
    renderProofScreen(detectBestProofType());
    proofModal.classList.remove("hidden");
});

proofTypeBtns.forEach(btn => {
    btn.addEventListener("click", () => renderProofScreen(btn.dataset.proof));
});

screenshotModeBtn.addEventListener("click", () => {
    proofHeaderBar.classList.add("hidden");
    showToast("📸 Controls hidden! Take screenshot or tap outside text to restore.");
});

proofContent.addEventListener("click", (e) => {
    if (e.target.isContentEditable) return;
    if (proofHeaderBar.classList.contains("hidden")) {
        proofHeaderBar.classList.remove("hidden");
    }
});

closeProofBtn.addEventListener("click", closeProofModal);


// 11. 3-ROUND CATEGORY-SPECIFIC CROSS-EXAMINATION MINI-GAME

let interrogationCountdown = null;
let interrogationQueue = [];
let interrogationRound = 0;

function buildInterrogationQueue() {
    const specific = categoryInterrogations[activeCategory] || [];
    const generic = categoryInterrogations.general;
    const combined = [...specific, ...generic];
    const shuffled = [...combined].sort(() => Math.random() - 0.5);
    return shuffled.slice(0, 3);
}

function startInterrogationGame() {
    interrogationQueue = buildInterrogationQueue();
    interrogationRound = 0;
    loadInterrogationRound();
    interrogateModal.classList.remove("hidden");
}

function loadInterrogationRound() {
    clearInterval(interrogationCountdown);
    const scenario = interrogationQueue[interrogationRound];
    interrogateRoundLabel.textContent = `Round ${interrogationRound + 1} of ${interrogationQueue.length}`;
    interrogatorName.textContent = recipientInput.value.trim() || `Suspicious ${activeCategoryLabel}`;
    interrogationQuestion.textContent = `"${scenario.question}"`;
    interrogationResult.className = "interrogation-result hidden";
    nextRoundBtn.classList.add("hidden");
    interrogationChoices.innerHTML = "";

    const shuffled = [...scenario.choices].sort(() => Math.random() - 0.5);
    shuffled.forEach(choice => {
        const btn = document.createElement("button");
        btn.className = "choice-btn";
        btn.textContent = choice.text;
        btn.addEventListener("click", () => resolveInterrogationRound(choice.safe, choice.reply));
        interrogationChoices.appendChild(btn);
    });

    let timeLeft = 10;
    interrogateTimerBadge.textContent = `⏱️ ${timeLeft}s`;
    interrogationCountdown = setInterval(() => {
        timeLeft--;
        interrogateTimerBadge.textContent = `⏱️ ${timeLeft}s`;
        if (timeLeft <= 0) {
            resolveInterrogationRound(false, "TIME'S UP! You froze in silence — they know you're lying!");
        }
    }, 1000);
}

function resolveInterrogationRound(survived, replyText) {
    clearInterval(interrogationCountdown);
    interrogationChoices.querySelectorAll("button").forEach(b => (b.disabled = true));

    if (!survived) {
        interrogationResult.textContent = `🚨 BUSTED (Round ${interrogationRound + 1}): ${replyText}`;
        interrogationResult.className = "interrogation-result lose";
        playBeep(95);
        return;
    }

    const isFinalRound = interrogationRound >= interrogationQueue.length - 1;
    if (isFinalRound) {
        interrogationResult.textContent = `🏆 ALL 3 ROUNDS SURVIVED! ${replyText}`;
        interrogationResult.className = "interrogation-result win";
        battleTestedBadge.classList.remove("hidden");
        recordDeployment(2);
        playBeep(20);
        showToast("🏆 Unbreakable Alibi unlocked (+2 Rank Deployed)!");
    } else {
        interrogationResult.textContent = `✅ ROUND ${interrogationRound + 1} CLEARED: ${replyText}`;
        interrogationResult.className = "interrogation-result win";
        nextRoundBtn.classList.remove("hidden");
        playBeep(20);
    }
}

interrogateBtn.addEventListener("click", () => {
    interrogateBtn.blur();
    startInterrogationGame();
});

nextRoundBtn.addEventListener("click", () => {
    interrogationRound++;
    loadInterrogationRound();
});

closeInterrogateBtn.addEventListener("click", () => {
    clearInterval(interrogationCountdown);
    interrogateModal.classList.add("hidden");
});


// 12. EXCUSE DOCTOR (ROAST & UPGRADE ANALYZER)

let lastDoctorUpgrade = null;

function analyzeUserExcuse() {
    const raw = doctorInput.value.trim();
    if (!raw) {
        showToast("Type an excuse first for the Doctor to diagnose!");
        return;
    }

    const lower = raw.toLowerCase();
    const cliches = [
        { word: "traffic", penalty: 24 },
        { word: "wifi", penalty: 22 },
        { word: "internet", penalty: 20 },
        { word: "alarm", penalty: 28 },
        { word: "headache", penalty: 18 },
        { word: "sick", penalty: 18 },
        { word: "family", penalty: 16 },
        { word: "battery", penalty: 22 },
        { word: "forgot", penalty: 30 },
        { word: "sleep", penalty: 25 }
    ];

    const foundCliches = cliches.filter(c => lower.includes(c.word));
    let score = 84;
    foundCliches.forEach(c => (score -= c.penalty));
    if (raw.length < 28) score -= 18;
    if (raw.length > 90) score += 8;
    score = Math.min(95, Math.max(8, score));

    let roast = "";
    if (score < 35) {
        roast = "💀 Brutal Diagnosis: That excuse has been used 4 million times since 2012. Zero chance of survival without upgrades.";
    } else if (score < 65) {
        roast = "⚠️ Mid-Tier Alibi: Believable if delivered with a straight face, but it desperately needs specific details.";
    } else {
        roast = "✅ Surprisingly Solid: Original angle! Polishing the delivery below will push it to 90%+ believability.";
    }

    const cleaned = raw.replace(/[.!?]+$/, "");
    const lowerStart = cleaned.charAt(0).toLowerCase() + cleaned.slice(1);

    lastDoctorUpgrade = {
        formal: `Respected Sir/Ma'am, I sincerely apologize for the inconvenience—${lowerStart}. I am actively resolving this and will update you within 20 minutes with proof.`,
        casual: `Hey so sorry about this!! ${cleaned}, trying to sort it out right now—will update you asap!`,
        friend: `Bro you won't believe my luck today—${lowerStart}, literally fighting for my life rn 💀`,
        genz: `No cap today is straight up cooked—${lowerStart}, locking in at 200% speed to fix it fr 💀`,
        desi: `Arre kasam se aaj poora scene kharab ho gaya—${lowerStart}, bas thoda time do abhi sab sambhal raha hoon 😭`,
        category: activeCategory === "all" ? "general" : activeCategory,
        panic: Math.max(15, 100 - score),
        believability: Math.min(95, score + 15)
    };

    doctorScorePill.textContent = `Originality Score: ${score}/100`;
    doctorScorePill.className = `status-pill ${score >= 60 ? "verified" : ""}`;
    doctorClicheTag.textContent = foundCliches.length
        ? `Clichés detected: ${foundCliches.map(c => c.word).join(", ")}`
        : "No major clichés detected!";
    doctorRoastText.textContent = roast;
    doctorFormal.textContent = lastDoctorUpgrade.formal;
    doctorGenz.textContent = lastDoctorUpgrade.genz;
    doctorDesi.textContent = lastDoctorUpgrade.desi;
    doctorOutput.classList.remove("hidden");
}

doctorOpenBtn.addEventListener("click", () => {
    doctorOpenBtn.blur();
    doctorModal.classList.remove("hidden");
});

closeDoctorBtn.addEventListener("click", () => doctorModal.classList.add("hidden"));
analyzeExcuseBtn.addEventListener("click", analyzeUserExcuse);

loadDoctorExcuseBtn.addEventListener("click", () => {
    if (!lastDoctorUpgrade) return;
    doctorModal.classList.add("hidden");
    battleTestedBadge.classList.add("hidden");
    currentExcuseObj = lastDoctorUpgrade;
    currentFollowUpIdx = null;
    currentExcuseText = buildFinalExcuseText();
    typeWriter(currentExcuseText);
    setActionButtonsEnabled(true);
    updateStarIcon();
    currentPanic = lastDoctorUpgrade.panic;
    currentBelievability = lastDoctorUpgrade.believability;
    updateMetrics(currentPanic, currentBelievability);
    triggerGalaxyShockwave(1.2);
    playBeep(currentPanic);
    triggerRecipientReaction();
    showToast("🩺 Upgraded excuse loaded into portal!");
});


// 13. BOSS KEY INSTANT STUDY CAMOUFLAGE

function activateBossKey() {
    stopAllSounds();
    stopAllCoverNoise();
    closeProofModal();
    if (leaveLetterModal) leaveLetterModal.classList.add("hidden");
    bossKeyOverlay.classList.remove("hidden");
    document.title = "CS-301 Lecture 14: AVL Trees & Complexity";
}

function exitBossKey() {
    bossKeyOverlay.classList.add("hidden");
    document.title = "Excuse Emergency Room";
}

bossKeyBtn.addEventListener("click", () => {
    bossKeyBtn.blur();
    activateBossKey();
});

exitBossKeyBtn.addEventListener("click", exitBossKey);


// 14. FAVORITES, HISTORY & CUSTOM EXCUSE MANAGER

function updateStarIcon() {
    const isFav = favorites.includes(currentExcuseText);
    favBtn.textContent = isFav ? "★" : "☆";
}

function toggleFavorite() {
    if (!currentExcuseText) return;
    const index = favorites.indexOf(currentExcuseText);
    if (index === -1) {
        favorites.unshift(currentExcuseText);
        showToast("⭐ Saved to Favorites!");
    } else {
        favorites.splice(index, 1);
        showToast("Removed from Favorites.");
    }
    localStorage.setItem("favoriteExcuses", JSON.stringify(favorites));
    updateStarIcon();
    renderList();
}

function renderList() {
    favCount.textContent = favorites.length;
    const items = activeTab === "history" ? historyList : favorites;
    listContainer.innerHTML = "";

    if (items.length === 0) {
        listContainer.innerHTML = `<li class="empty-state">${
            activeTab === "history" ? "No excuses generated yet." : "No favorites saved yet."
        }</li>`;
        return;
    }

    items.forEach((text, idx) => {
        const li = document.createElement("li");
        li.title = "Click to copy";
        li.addEventListener("click", () => copyText(text, false));

        const span = document.createElement("span");
        span.textContent = text;
        li.appendChild(span);

        if (activeTab === "favorites") {
            const delBtn = document.createElement("button");
            delBtn.className = "delete-item-btn";
            delBtn.textContent = "✕";
            delBtn.title = "Remove";
            delBtn.setAttribute("aria-label", "Remove favorite");
            delBtn.onclick = (e) => {
                e.stopPropagation();
                favorites.splice(idx, 1);
                localStorage.setItem("favoriteExcuses", JSON.stringify(favorites));
                updateStarIcon();
                renderList();
            };
            li.appendChild(delBtn);
        }

        listContainer.appendChild(li);
    });
}

function renderCustomManager() {
    customCountBadge.textContent = savedCustom.length;
    customListContainer.innerHTML = "";

    if (savedCustom.length === 0) {
        customListContainer.innerHTML = `<li class="empty-state">No custom excuses saved yet.</li>`;
        return;
    }

    savedCustom.forEach((item, idx) => {
        const li = document.createElement("li");
        const span = document.createElement("span");
        span.textContent = `[${item.category.toUpperCase()} • ${item.panic}%] ${item.formal}`;
        li.appendChild(span);

        const delBtn = document.createElement("button");
        delBtn.className = "delete-item-btn";
        delBtn.textContent = "✕";
        delBtn.title = "Delete custom excuse";
        delBtn.setAttribute("aria-label", "Delete custom excuse");
        delBtn.onclick = (e) => {
            e.stopPropagation();
            savedCustom.splice(idx, 1);
            localStorage.setItem("customExcuses", JSON.stringify(savedCustom));
            excuses = [...defaultExcuses, ...savedCustom];
            updateCategoryUI();
            renderCustomManager();
            showToast("🗑️ Custom excuse deleted.");
        };
        li.appendChild(delBtn);
        customListContainer.appendChild(li);
    });
}

function addCustomExcuse() {
    const mainText = customExcuseInput.value.trim();
    const desiText = customDesiInput.value.trim() || mainText;
    if (!mainText) return;

    const targetCategory = activeCategory === "all" ? "general" : activeCategory;
    const chosenRisk = customRiskSelect.value;

    const panicMap = { safe: 22, medium: 55, chaos: 94 };
    const believMap = { safe: 88, medium: 65, chaos: 22 };

    const newExcuse = {
        formal: mainText,
        casual: mainText,
        friend: desiText,
        genz: desiText,
        desi: desiText,
        category: targetCategory,
        panic: panicMap[chosenRisk] || 55,
        believability: believMap[chosenRisk] || 65
    };

    savedCustom.push(newExcuse);
    excuses = [...defaultExcuses, ...savedCustom];
    localStorage.setItem("customExcuses", JSON.stringify(savedCustom));

    customExcuseInput.value = "";
    customDesiInput.value = "";
    battleTestedBadge.classList.add("hidden");
    currentExcuseObj = newExcuse;
    currentFollowUpIdx = null;
    currentExcuseText = buildFinalExcuseText();
    typeWriter(currentExcuseText);

    setActionButtonsEnabled(true);
    updateStarIcon();
    updateCategoryUI();
    renderCustomManager();

    currentPanic = newExcuse.panic;
    currentBelievability = newExcuse.believability;
    updateMetrics(currentPanic, currentBelievability);
    triggerGalaxyShockwave(currentPanic > 90 ? 1.8 : 1.0);
    playBeep(currentPanic);
    triggerRecipientReaction();

    historyList.unshift(currentExcuseText);
    if (historyList.length > 8) historyList.pop();
    localStorage.setItem("excuseHistory", JSON.stringify(historyList));
    renderList();
    showToast(`✅ Saved to ${activeCategoryLabel}!`);
}

toggleManageCustomBtn.addEventListener("click", () => {
    toggleManageCustomBtn.blur();
    manageCustomPanel.classList.toggle("hidden");
});

exportCustomBtn.addEventListener("click", () => {
    if (savedCustom.length === 0) {
        showToast("No custom excuses to export.");
        return;
    }
    const blob = new Blob([JSON.stringify(savedCustom, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "custom-excuses.json";
    a.click();
    URL.revokeObjectURL(url);
});

importCustomBtn.addEventListener("click", () => importCustomFile.click());

importCustomFile.addEventListener("change", (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
        try {
            const parsed = JSON.parse(event.target.result);
            if (!Array.isArray(parsed)) throw new Error("Invalid format");
            const validItems = parsed.filter(x => x && typeof x.formal === "string");
            savedCustom = [...savedCustom, ...validItems];
            excuses = [...defaultExcuses, ...savedCustom];
            localStorage.setItem("customExcuses", JSON.stringify(savedCustom));
            updateCategoryUI();
            renderCustomManager();
            showToast(`⬆️ Imported ${validItems.length} custom excuse(s)!`);
        } catch (_) {
            showToast("❌ Invalid JSON file.");
        }
    };
    reader.readAsText(file);
    importCustomFile.value = "";
});

function resetApp() {
    clearInterval(typingTimer);
    clearTimeout(reactionTimer);
    stopAllSounds();
    currentExcuseObj = null;
    currentFollowUpIdx = null;
    currentExcuseText = "";
    currentPanic = 0;
    currentBelievability = 100;
    battleTestedBadge.classList.add("hidden");
    cooldownWarning.classList.add("hidden");
    if (reactionBox) reactionBox.classList.add("hidden");
    if (defconBanner) defconBanner.classList.add("hidden");
    excuseText.textContent = `Click "Generate Excuse" to get an excuse for ${activeCategoryLabel}.`;

    setActionButtonsEnabled(false);
    favBtn.textContent = "☆";

    panicLevel.textContent = "0";
    believabilityLevel.textContent = "100";
    panicBar.style.width = "0%";
    panicBar.style.backgroundColor = "#ffc857";
    panicMessage.textContent = "You are safe. Relax!";
    panicCard.classList.remove("emergency-mode");
    document.body.classList.remove("emergency-bg", "defcon-shake");
}


// 15. EVENT LISTENERS & POWER-USER KEYBOARD SHORTCUTS (1-9 TONES)

generateBtn.addEventListener("click", () => { generateBtn.blur(); generateExcuse(); });
mashupBtn.addEventListener("click", () => { mashupBtn.blur(); generateChaosMashup(); });
if (rouletteBtn) rouletteBtn.addEventListener("click", () => { rouletteBtn.blur(); spinExcuseRoulette(); });
followUpBtn.addEventListener("click", () => { followUpBtn.blur(); addFollowUp(); });
copyBtn.addEventListener("click", () => { copyBtn.blur(); copyExcuse(); });
whatsappBtn.addEventListener("click", () => { whatsappBtn.blur(); shareWhatsApp(); });
emailBtn.addEventListener("click", () => { emailBtn.blur(); shareEmail(); });
corruptFileBtn.addEventListener("click", () => { corruptFileBtn.blur(); downloadCorruptedFile(); });
cardBtn.addEventListener("click", () => { cardBtn.blur(); downloadExcuseCard(); });
resetBtn.addEventListener("click", () => { resetBtn.blur(); resetApp(); });
favBtn.addEventListener("click", () => { favBtn.blur(); toggleFavorite(); });
addExcuseBtn.addEventListener("click", () => { addExcuseBtn.blur(); addCustomExcuse(); });

[customExcuseInput, customDesiInput].forEach(inp => {
    inp.addEventListener("keydown", (e) => {
        if (e.key === "Enter") addCustomExcuse();
    });
});

bgModeBtn.addEventListener("click", () => {
    bgModeBtn.blur();
    const order = ["galaxy", "warp", "gyro"];
    if (!order.includes(bgMode)) bgMode = "galaxy";
    bgMode = order[(order.indexOf(bgMode) + 1) % order.length];
    localStorage.setItem("bgMode", bgMode);
    updateBgModeButtonLabel();
    showToast(`3D Background switched to ${bgModeBtn.textContent}`);
});

soundToggleBtn.addEventListener("click", () => {
    soundToggleBtn.blur();
    soundEnabled = !soundEnabled;
    localStorage.setItem("soundEnabled", soundEnabled);
    soundToggleBtn.textContent = soundEnabled ? "🔊 Sound: ON" : "🔇 Sound: OFF";
    if (!soundEnabled) {
        stopAllSounds();
        stopAllCoverNoise();
    }
});

themeToggleBtn.addEventListener("click", () => {
    themeToggleBtn.blur();
    document.body.classList.toggle("light-theme");
    const isLight = document.body.classList.contains("light-theme");
    localStorage.setItem("theme", isLight ? "light" : "dark");
    themeToggleBtn.textContent = isLight ? "🌙 Dark" : "☀️ Light";
    updateBgModeButtonLabel();
});

historyTab.addEventListener("click", () => {
    historyTab.blur();
    activeTab = "history";
    historyTab.classList.add("active");
    favoritesTab.classList.remove("active");
    renderList();
});

favoritesTab.addEventListener("click", () => {
    favoritesTab.blur();
    activeTab = "favorites";
    favoritesTab.classList.add("active");
    historyTab.classList.remove("active");
    renderList();
});

let lastBKeyTime = 0;

document.addEventListener("keydown", (e) => {
    if (mainPortal && mainPortal.classList.contains("portal-hidden")) return;

    if (e.key === "Escape") {
        exitBossKey();
        closeProofModal();
        noiseModal.classList.add("hidden");
        doctorModal.classList.add("hidden");
        if (leaveLetterModal) leaveLetterModal.classList.add("hidden");
        clearInterval(interrogationCountdown);
        interrogateModal.classList.add("hidden");
        return;
    }

    const activeEl = document.activeElement;
    const activeTag = activeEl ? activeEl.tagName.toLowerCase() : "";
    if (["input", "select", "textarea", "button"].includes(activeTag) || (activeEl && activeEl.isContentEditable)) {
        return;
    }

    // Double-tap 'B' anywhere for instant Boss Key Camouflage
    if (e.key.toLowerCase() === "b" && !e.ctrlKey && !e.metaKey && !e.altKey) {
        const now = Date.now();
        if (now - lastBKeyTime < 550) {
            if (bossKeyOverlay.classList.contains("hidden")) activateBossKey();
            else exitBossKey();
            lastBKeyTime = 0;
        } else {
            lastBKeyTime = now;
        }
        return;
    }

    const anyModalOpen =
        !bossKeyOverlay.classList.contains("hidden") ||
        !proofModal.classList.contains("hidden") ||
        !interrogateModal.classList.contains("hidden") ||
        !noiseModal.classList.contains("hidden") ||
        !doctorModal.classList.contains("hidden") ||
        (leaveLetterModal && !leaveLetterModal.classList.contains("hidden"));
    if (anyModalOpen) return;

    const toneShortcutMap = {
        "1": "formal",
        "2": "casual",
        "3": "friend",
        "4": "genz",
        "5": "desi",
        "6": "bollywood",
        "7": "corporate",
        "8": "shakespeare",
        "9": "romantic"
    };
    if (toneShortcutMap[e.key]) {
        selectToneByName(toneShortcutMap[e.key]);
        return;
    }

    if (e.code === "Space") {
        e.preventDefault();
        generateExcuse();
    } else if (e.key.toLowerCase() === "m" && !e.ctrlKey && !e.metaKey) {
        generateChaosMashup();
    } else if (e.key.toLowerCase() === "r" && !e.ctrlKey && !e.metaKey) {
        spinExcuseRoulette();
    } else if (e.key.toLowerCase() === "f" && !e.ctrlKey && !e.metaKey && currentExcuseObj) {
        addFollowUp();
    } else if (e.key.toLowerCase() === "c" && !e.ctrlKey && !e.metaKey && !e.altKey && currentExcuseText) {
        copyExcuse();
    }
});

// Initial render
updateCategoryUI();
renderCustomManager();
renderList();

// =========================================================
// UPGRADE #3: 3-STAGE ALIBI TIMELINE (STORY BUILDER)
// =========================================================
const timelineBtn = document.getElementById("timelineBtn");
const timelineModal = document.getElementById("timelineModal");
const closeTimelineBtn = document.getElementById("closeTimelineBtn");
const timelineSteps = document.getElementById("timelineSteps");
const copyFullTimelineBtn = document.getElementById("copyFullTimelineBtn");

function buildTimelineStages() {
    const base = currentExcuseText || "Stuck in an unexpected delay right now.";
    const topic = detectExcuseTopic(activeCategory, base);

    const midUpdates = {
        traffic_delay: "Still barely moving—looks like a breakdown ahead. Battery is dropping to 6%, might lose signal.",
        tech_or_outage: "Restarted twice and still stuck at 78% recovery. Switching to mobile hotspot to send a quick update.",
        missed_call: "Just got 1 bar of signal for a second—still tied up here, will call back the moment I'm free.",
        keys_lockout: "Locksmith just reached the parking lot, should be sorted in another 15 minutes!",
        health_or_delay: "Took medicine and lying down for a bit—feeling slightly better, will catch up soon.",
        default: "Still sorting this mess out—taking longer than expected, will update you the second it's done."
    };

    const finalUpdates = {
        traffic_delay: "Finally cleared the jam and reached safely! Thanks a ton for bearing with me.",
        tech_or_outage: "System is finally back up! Uploading/sending everything right now—really appreciate your patience.",
        missed_call: "Phone is finally plugged in and charging! Calling you right now to catch up.",
        keys_lockout: "Car is unlocked and I have the keys! Heading straight home now.",
        health_or_delay: "Feeling much better now. Already going through everything I missed!",
        default: "Finally sorted everything out! Thank you so much for understanding today."
    };

    return [
        { tag: "STAGE 1 • NOW (INITIAL HEADS-UP)", text: base, cls: "" },
        { tag: "STAGE 2 • +15 MINS (MID-CRISIS UPDATE)", text: midUpdates[topic] || midUpdates.default, cls: "stage-2" },
        { tag: "STAGE 3 • +45 MINS (SAFE LANDING)", text: finalUpdates[topic] || finalUpdates.default, cls: "stage-3" }
    ];
}

function openAlibiTimeline() {
    if (!currentExcuseObj || !timelineSteps) return;
    const stages = buildTimelineStages();
    timelineSteps.innerHTML = "";

    stages.forEach((s) => {
        const div = document.createElement("div");
        div.className = `timeline-step ${s.cls}`;
        div.innerHTML = `
            <div class="timeline-step-head">
                <span class="timeline-stage-tag">${s.tag}</span>
                <button class="timeline-copy-mini">📋 Copy</button>
            </div>
            <p>${escapeHTML(s.text)}</p>
        `;
        div.querySelector(".timeline-copy-mini").addEventListener("click", () => copyText(s.text, false));
        timelineSteps.appendChild(div);
    });

    timelineModal.classList.remove("hidden");
}

if (timelineBtn) {
    timelineBtn.addEventListener("click", () => {
        timelineBtn.blur();
        openAlibiTimeline();
    });
}
if (closeTimelineBtn) {
    closeTimelineBtn.addEventListener("click", () => timelineModal.classList.add("hidden"));
}
if (copyFullTimelineBtn) {
    copyFullTimelineBtn.addEventListener("click", () => {
        const full = buildTimelineStages().map(s => `[${s.tag}]\n${s.text}`).join("\n\n");
        copyText(full, true);
    });
}

// =========================================================
// UPGRADE #4: UNLOCKABLE ACHIEVEMENT BADGES
// =========================================================
const badgesGrid = document.getElementById("badgesGrid");
const badgeProgress = document.getElementById("badgeProgress");

const badgeCatalog = [
    { id: "hr_nightmare", icon: "💼", title: "HR Nightmare", desc: "Romantic tone on Boss" },
    { id: "defcon_survivor", icon: "☢️", title: "DEFCON Survivor", desc: "3+ meltdowns (90%+)" },
    { id: "smooth_criminal", icon: "⚖️", title: "Smooth Criminal", desc: "Win 3-round interrogation" },
    { id: "file_saboteur", icon: "📄", title: "File Saboteur", desc: "Download a broken file" }
];

let unlockedBadges = JSON.parse(localStorage.getItem("unlockedBadges")) || [];
let defconCount = parseInt(localStorage.getItem("defconCount") || "0", 10);

function renderBadges() {
    if (!badgesGrid) return;
    badgesGrid.innerHTML = "";
    badgeCatalog.forEach(b => {
        const isUnlocked = unlockedBadges.includes(b.id);
        const el = document.createElement("div");
        el.className = `badge-chip ${isUnlocked ? "unlocked" : ""}`;
        el.innerHTML = `
            <span class="badge-icon">${b.icon}</span>
            <div class="badge-info">
                <span class="badge-title">${b.title}</span>
                <span class="badge-desc">${b.desc}</span>
            </div>
        `;
        badgesGrid.appendChild(el);
    });
    if (badgeProgress) {
        badgeProgress.textContent = `${unlockedBadges.length} / ${badgeCatalog.length} Unlocked`;
    }
}

function unlockBadge(id) {
    if (unlockedBadges.includes(id)) return;
    const badge = badgeCatalog.find(b => b.id === id);
    if (!badge) return;
    unlockedBadges.push(id);
    localStorage.setItem("unlockedBadges", JSON.stringify(unlockedBadges));
    renderBadges();
    triggerHaptic([30, 50, 80]);
    showToast(`🏆 Achievement Unlocked: ${badge.icon} ${badge.title}!`);
}

renderBadges();

// =========================================================
// UPGRADE #5: SOUND-REACTIVE 3D + MOBILE HAPTICS
// =========================================================
function triggerHaptic(pattern) {
    if (typeof navigator !== "undefined" && typeof navigator.vibrate === "function") {
        try { navigator.vibrate(pattern); } catch (_) {}
    }
}

let audioAnalyser = null;
let audioFreqData = null;

function setupAudioAnalyser(mediaEl) {
    if (window.location.protocol === "file:" || !mediaEl || mediaEl._analyserAttached) return;
    try {
        const ctx = ensureAudioContext();
        if (!ctx) return;
        if (!audioAnalyser) {
            audioAnalyser = ctx.createAnalyser();
            audioAnalyser.fftSize = 64;
            audioFreqData = new Uint8Array(audioAnalyser.frequencyBinCount);
            audioAnalyser.connect(ctx.destination);
        }
        const src = ctx.createMediaElementSource(mediaEl);
        src.connect(audioAnalyser);
        mediaEl._analyserAttached = true;
    } catch (_) {}
}

function getAudioEnergy() {
    if (audioAnalyser && audioFreqData) {
        audioAnalyser.getByteFrequencyData(audioFreqData);
        let sum = 0;
        for (let i = 0; i < 12; i++) sum += audioFreqData[i];
        return (sum / (12 * 255));
    }
    if (audioStatusWidget && !audioStatusWidget.classList.contains("hidden")) {
        return 0.28 + Math.abs(Math.sin(performance.now() * 0.012)) * 0.45;
    }
    return 0;
}



// 16. UNIFIED 3D BACKGROUND ENGINE (GALAXY / STAR VORTEX / GYRO CORE + LIGHT MODE SWITCHING)

const bgCanvas = document.getElementById("bgCanvas");

function createGlowTexture(softness = 0.25) {
    const c = document.createElement("canvas");
    c.width = 128;
    c.height = 128;
    const g = c.getContext("2d");
    const grad = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    grad.addColorStop(0, "rgba(255, 255, 255, 1)");
    grad.addColorStop(softness, "rgba(255, 255, 255, 0.72)");
    grad.addColorStop(0.6, "rgba(255, 255, 255, 0.16)");
    grad.addColorStop(1, "rgba(255, 255, 255, 0)");
    g.fillStyle = grad;
    g.fillRect(0, 0, 128, 128);
    return new THREE.CanvasTexture(c);
}

function initThreeBackground() {
    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(
        56,
        window.innerWidth / window.innerHeight,
        0.1,
        180
    );
    camera.position.set(0, 8.5, 22);

    const renderer = new THREE.WebGLRenderer({
        canvas: bgCanvas,
        alpha: true,
        antialias: true,
        powerPreference: "high-performance"
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(window.innerWidth, window.innerHeight);

    const starTexture = createGlowTexture(0.22);
    const nebulaTexture = createGlowTexture(0.35);

    // ===== DARK MODE A: SPIRAL GALAXY ROOT =====
    const galaxyRoot = new THREE.Group();
    scene.add(galaxyRoot);

    const galaxyGroup = new THREE.Group();
    galaxyGroup.rotation.x = 0.42;
    galaxyGroup.rotation.z = -0.18;
    galaxyGroup.position.set(0, -0.5, -4);
    galaxyRoot.add(galaxyGroup);

    const starCount = 5200;
    const arms = 5;
    const galaxyRadius = 24;
    const spinFactor = 0.22;

    const starPositions = new Float32Array(starCount * 3);
    const starColors = new Float32Array(starCount * 3);
    const starRatios = new Float32Array(starCount);

    for (let i = 0; i < starCount; i++) {
        const i3 = i * 3;
        const r = Math.pow(Math.random(), 1.45) * galaxyRadius;
        const ratio = r / galaxyRadius;
        starRatios[i] = ratio;

        const armAngle = ((i % arms) / arms) * Math.PI * 2;
        const spinAngle = r * spinFactor;

        const scatter = 0.35 + ratio * 2.1;
        const rx = Math.pow(Math.random(), 2.5) * (Math.random() < 0.5 ? 1 : -1) * scatter;
        const ry = Math.pow(Math.random(), 2.8) * (Math.random() < 0.5 ? 1 : -1) * (0.45 + ratio * 1.15);
        const rz = Math.pow(Math.random(), 2.5) * (Math.random() < 0.5 ? 1 : -1) * scatter;

        starPositions[i3] = Math.cos(armAngle + spinAngle) * r + rx;
        starPositions[i3 + 1] = ry;
        starPositions[i3 + 2] = Math.sin(armAngle + spinAngle) * r + rz;
    }

    const galaxyGeo = new THREE.BufferGeometry();
    galaxyGeo.setAttribute("position", new THREE.BufferAttribute(starPositions, 3));
    galaxyGeo.setAttribute("color", new THREE.BufferAttribute(starColors, 3));

    const galaxyMat = new THREE.PointsMaterial({
        size: 0.42,
        map: starTexture,
        vertexColors: true,
        transparent: true,
        opacity: 0.92,
        depthWrite: false,
        blending: THREE.AdditiveBlending
    });

    galaxyGroup.add(new THREE.Points(galaxyGeo, galaxyMat));

    const nebulaCount = 180;
    const nebulaPositions = new Float32Array(nebulaCount * 3);
    const nebulaColors = new Float32Array(nebulaCount * 3);
    const nebulaRatios = new Float32Array(nebulaCount);

    for (let i = 0; i < nebulaCount; i++) {
        const i3 = i * 3;
        const r = Math.pow(Math.random(), 1.2) * (galaxyRadius * 0.85);
        const ratio = r / galaxyRadius;
        nebulaRatios[i] = ratio;

        const armAngle = ((i % arms) / arms) * Math.PI * 2;
        const spinAngle = r * spinFactor;
        const jitter = 0.6 + ratio * 2.4;

        nebulaPositions[i3] = Math.cos(armAngle + spinAngle) * r + (Math.random() - 0.5) * jitter;
        nebulaPositions[i3 + 1] = (Math.random() - 0.5) * 1.1;
        nebulaPositions[i3 + 2] = Math.sin(armAngle + spinAngle) * r + (Math.random() - 0.5) * jitter;
    }

    const nebulaGeo = new THREE.BufferGeometry();
    nebulaGeo.setAttribute("position", new THREE.BufferAttribute(nebulaPositions, 3));
    nebulaGeo.setAttribute("color", new THREE.BufferAttribute(nebulaColors, 3));

    const nebulaMat = new THREE.PointsMaterial({
        size: 4.6,
        map: nebulaTexture,
        vertexColors: true,
        transparent: true,
        opacity: 0.14,
        depthWrite: false,
        blending: THREE.AdditiveBlending
    });
    galaxyGroup.add(new THREE.Points(nebulaGeo, nebulaMat));

    const coreMat = new THREE.SpriteMaterial({
        map: nebulaTexture,
        color: 0xffe4a0,
        transparent: true,
        opacity: 0.52,
        depthWrite: false,
        blending: THREE.AdditiveBlending
    });
    const coreSprite = new THREE.Sprite(coreMat);
    coreSprite.scale.set(11, 11, 1);
    galaxyGroup.add(coreSprite);

    const bgStarCount = 900;
    const bgPositions = new Float32Array(bgStarCount * 3);
    for (let i = 0; i < bgStarCount; i++) {
        const dist = 36 + Math.random() * 48;
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos(2 * Math.random() - 1);
        bgPositions[i * 3] = dist * Math.sin(phi) * Math.cos(theta);
        bgPositions[i * 3 + 1] = dist * Math.sin(phi) * Math.sin(theta);
        bgPositions[i * 3 + 2] = dist * Math.cos(phi);
    }

    const bgStarGeo = new THREE.BufferGeometry();
    bgStarGeo.setAttribute("position", new THREE.BufferAttribute(bgPositions, 3));

    const bgStarMat = new THREE.PointsMaterial({
        size: 0.34,
        map: starTexture,
        color: 0xcbd5e1,
        transparent: true,
        opacity: 0.55,
        depthWrite: false,
        blending: THREE.AdditiveBlending
    });
    const bgStarField = new THREE.Points(bgStarGeo, bgStarMat);
    galaxyRoot.add(bgStarField);

    // ===== 3D STAR VORTEX TUNNEL =====
    const warpRoot = new THREE.Group();
    warpRoot.position.set(0, 0.5, -8);
    scene.add(warpRoot);

    const vortexRingCount = 14;
    const vortexRings = [];
    for (let i = 0; i < vortexRingCount; i++) {
        const radius = 3.2 + i * 1.35;
        const geo = new THREE.RingGeometry(radius - 0.08, radius + 0.08, 72);
        const mat = new THREE.MeshBasicMaterial({
            color: i % 2 === 0 ? 0x38bdf8 : 0xc084fc,
            side: THREE.DoubleSide,
            transparent: true,
            opacity: Math.max(0.08, 0.42 - i * 0.025),
            blending: THREE.AdditiveBlending
        });
        const mesh = new THREE.Mesh(geo, mat);
        mesh.position.z = -i * 3.4;
        warpRoot.add(mesh);
        vortexRings.push({
            mesh,
            mat,
            baseZ: -i * 3.4,
            baseColor: mat.color.getHex(),
            baseOpacity: Math.max(0.08, 0.42 - i * 0.025)
        });
    }

    const vortexStarCount = 1100;
    const vortexPositions = new Float32Array(vortexStarCount * 3);
    for (let i = 0; i < vortexStarCount; i++) {
        const angle = Math.random() * Math.PI * 2;
        const radius = 3.5 + Math.random() * 20;
        vortexPositions[i * 3] = Math.cos(angle) * radius;
        vortexPositions[i * 3 + 1] = Math.sin(angle) * radius;
        vortexPositions[i * 3 + 2] = -Math.random() * 52;
    }
    const vortexGeo = new THREE.BufferGeometry();
    vortexGeo.setAttribute("position", new THREE.BufferAttribute(vortexPositions, 3));
    const vortexMat = new THREE.PointsMaterial({
        size: 0.42,
        map: starTexture,
        color: 0xfff3c4,
        transparent: true,
        opacity: 0.82,
        depthWrite: false,
        blending: THREE.AdditiveBlending
    });
    const vortexStars = new THREE.Points(vortexGeo, vortexMat);
    warpRoot.add(vortexStars);

    // ===== 3D GYRO CORE SCULPTURE =====
    const gyroRoot = new THREE.Group();
    gyroRoot.position.set(0, 1.2, -6);
    scene.add(gyroRoot);

    const gyroSpecs = [
        { radius: 9.8, tube: 0.08, color: 0x38bdf8, rx: 0.5, ry: 0.2, sx: 0.004, sy: 0.007 },
        { radius: 7.4, tube: 0.1, color: 0xa855f7, rx: 1.2, ry: 0.8, sx: -0.006, sy: 0.005 },
        { radius: 5.1, tube: 0.12, color: 0xffc857, rx: 0.2, ry: 1.4, sx: 0.009, sy: -0.008 }
    ];

    const gyroRings = gyroSpecs.map((spec) => {
        const geo = new THREE.TorusGeometry(spec.radius, spec.tube, 16, 128);
        const mat = new THREE.MeshBasicMaterial({
            color: spec.color,
            transparent: true,
            opacity: 0.55,
            blending: THREE.AdditiveBlending
        });
        const mesh = new THREE.Mesh(geo, mat);
        mesh.rotation.set(spec.rx, spec.ry, 0);
        gyroRoot.add(mesh);
        return { mesh, mat, baseColor: spec.color, sx: spec.sx, sy: spec.sy };
    });

    const gyroCoreGeo = new THREE.OctahedronGeometry(2.3, 1);
    const gyroCoreMat = new THREE.MeshBasicMaterial({
        color: 0xfff3c4,
        wireframe: true,
        transparent: true,
        opacity: 0.45
    });
    const gyroCore = new THREE.Mesh(gyroCoreGeo, gyroCoreMat);
    gyroRoot.add(gyroCore);

    const beaconCount = 360;
    const beaconPos = new Float32Array(beaconCount * 3);
    for (let i = 0; i < beaconCount; i++) {
        const rad = 11 + Math.random() * 16;
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos(2 * Math.random() - 1);
        beaconPos[i * 3] = rad * Math.sin(phi) * Math.cos(theta);
        beaconPos[i * 3 + 1] = rad * Math.sin(phi) * Math.sin(theta);
        beaconPos[i * 3 + 2] = rad * Math.cos(phi);
    }
    const beaconGeo = new THREE.BufferGeometry();
    beaconGeo.setAttribute("position", new THREE.BufferAttribute(beaconPos, 3));
    const beaconMat = new THREE.PointsMaterial({
        size: 0.36,
        map: starTexture,
        color: 0x7dd3fc,
        transparent: true,
        opacity: 0.65,
        depthWrite: false,
        blending: THREE.AdditiveBlending
    });
    const gyroBeacons = new THREE.Points(beaconGeo, beaconMat);
    gyroRoot.add(gyroBeacons);

    // ===== LIGHT MODE: DAYLIGHT 3D ORBITAL RINGS & BOKEH ROOT =====
    const daylightRoot = new THREE.Group();
    scene.add(daylightRoot);

    daylightRoot.add(new THREE.AmbientLight(0xffffff, 1.1));
    const dayKeyLight = new THREE.DirectionalLight(0x93c5fd, 1.4);
    dayKeyLight.position.set(10, 16, 14);
    daylightRoot.add(dayKeyLight);
    const dayWarmLight = new THREE.PointLight(0xf59e0b, 1.8, 55);
    dayWarmLight.position.set(-10, -4, 10);
    daylightRoot.add(dayWarmLight);

    const ringConfigs = [
        { radius: 8.5, tube: 0.09, color: 0x2563eb, rot: [1.15, 0.35, 0], speed: 0.0022 },
        { radius: 11.4, tube: 0.07, color: 0x6366f1, rot: [0.65, -0.75, 0.25], speed: -0.0015 },
        { radius: 6.1, tube: 0.11, color: 0xd97706, rot: [1.4, 0.1, -0.4], speed: 0.0031 }
    ];

    const dayRings = ringConfigs.map((cfg) => {
        const geo = new THREE.TorusGeometry(cfg.radius, cfg.tube, 18, 120);
        const mat = new THREE.MeshStandardMaterial({
            color: cfg.color,
            roughness: 0.25,
            metalness: 0.35,
            transparent: true,
            opacity: 0.42
        });
        const mesh = new THREE.Mesh(geo, mat);
        mesh.rotation.set(...cfg.rot);
        mesh.position.set(0, 0.5, -5);
        daylightRoot.add(mesh);
        return { mesh, mat, baseColor: cfg.color, speed: cfg.speed };
    });

    const daySculptGeo = new THREE.IcosahedronGeometry(3.2, 1);
    const daySculptMat = new THREE.MeshStandardMaterial({
        color: 0x3b82f6,
        wireframe: true,
        transparent: true,
        opacity: 0.24
    });
    const daySculpt = new THREE.Mesh(daySculptGeo, daySculptMat);
    daySculpt.position.set(0, 0.5, -5);
    daylightRoot.add(daySculpt);

    const bokehCount = 260;
    const bokehPositions = new Float32Array(bokehCount * 3);
    const bokehColors = new Float32Array(bokehCount * 3);
    const bokehPalette = [
        new THREE.Color(0x2563eb),
        new THREE.Color(0xf59e0b),
        new THREE.Color(0x10b981),
        new THREE.Color(0x6366f1)
    ];

    for (let i = 0; i < bokehCount; i++) {
        bokehPositions[i * 3] = (Math.random() - 0.5) * 44;
        bokehPositions[i * 3 + 1] = (Math.random() - 0.5) * 26;
        bokehPositions[i * 3 + 2] = -24 + Math.random() * 24;
        const c = bokehPalette[i % bokehPalette.length];
        bokehColors[i * 3] = c.r;
        bokehColors[i * 3 + 1] = c.g;
        bokehColors[i * 3 + 2] = c.b;
    }

    const bokehGeo = new THREE.BufferGeometry();
    bokehGeo.setAttribute("position", new THREE.BufferAttribute(bokehPositions, 3));
    bokehGeo.setAttribute("color", new THREE.BufferAttribute(bokehColors, 3));

    const bokehMat = new THREE.PointsMaterial({
        size: 1.85,
        map: nebulaTexture,
        vertexColors: true,
        transparent: true,
        opacity: 0.34,
        depthWrite: false,
        blending: THREE.NormalBlending
    });
    const dayBokeh = new THREE.Points(bokehGeo, bokehMat);
    daylightRoot.add(dayBokeh);

    // Shared Dark-Mode Galaxy Color Engine
    const curInner = new THREE.Color(0xfff3c4);
    const curMid = new THREE.Color(0x38bdf8);
    const curOuter = new THREE.Color(0x7c3aed);
    const tgtInner = new THREE.Color();
    const tgtMid = new THREE.Color();
    const tgtOuter = new THREE.Color();
    const tgtBgStar = new THREE.Color();
    const tempColor = new THREE.Color();

    function applyPaletteToBuffers() {
        const sArr = galaxyGeo.attributes.color.array;
        for (let i = 0; i < starCount; i++) {
            const ratio = starRatios[i];
            if (ratio < 0.42) tempColor.copy(curInner).lerp(curMid, ratio / 0.42);
            else tempColor.copy(curMid).lerp(curOuter, (ratio - 0.42) / 0.58);
            sArr[i * 3] = tempColor.r;
            sArr[i * 3 + 1] = tempColor.g;
            sArr[i * 3 + 2] = tempColor.b;
        }
        galaxyGeo.attributes.color.needsUpdate = true;

        const nArr = nebulaGeo.attributes.color.array;
        for (let i = 0; i < nebulaCount; i++) {
            tempColor.copy(curMid).lerp(curOuter, nebulaRatios[i]);
            nArr[i * 3] = tempColor.r;
            nArr[i * 3 + 1] = tempColor.g;
            nArr[i * 3 + 2] = tempColor.b;
        }
        nebulaGeo.attributes.color.needsUpdate = true;
        coreMat.color.copy(curInner);
    }

    applyPaletteToBuffers();

    const targetMouse = { x: 0, y: 0 };
    const smoothMouse = { x: 0, y: 0 };

    window.addEventListener("mousemove", (e) => {
        targetMouse.x = (e.clientX / window.innerWidth - 0.5) * 2;
        targetMouse.y = (e.clientY / window.innerHeight - 0.5) * 2;
    });

    window.addEventListener("resize", () => {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
    });

    let currentBlending = THREE.AdditiveBlending;
    let pulseTime = 0;
    let warpTime = 0;
    let dayTime = 0;

    function animate3D() {
        requestAnimationFrame(animate3D);

        const isLight = document.body.classList.contains("light-theme");
        const isEmergency = document.body.classList.contains("emergency-bg");
        const isCritical = isEmergency && currentPanic > 90;

        const activeMode = (bgMode === "warp" || bgMode === "gyro") ? bgMode : "galaxy";
        daylightRoot.visible = isLight && activeMode === "galaxy";
        galaxyRoot.visible = !isLight && activeMode === "galaxy";
        warpRoot.visible = activeMode === "warp";
        gyroRoot.visible = activeMode === "gyro";

        galaxyShockwave *= 0.92;
        if (galaxyShockwave < 0.005) galaxyShockwave = 0;

        smoothMouse.x += (targetMouse.x - smoothMouse.x) * 0.035;
        smoothMouse.y += (targetMouse.y - smoothMouse.y) * 0.035;

        if (isLight && activeMode === "galaxy") {
            dayTime += isEmergency ? 0.03 : 0.012;
            const pulse = 1 + galaxyShockwave * 0.14;

            for (const r of dayRings) {
                r.mesh.rotation.z += r.speed * (isEmergency ? 2.4 : 1) + galaxyShockwave * 0.012;
                r.mesh.rotation.x += r.speed * 0.35;
                r.mesh.scale.setScalar(pulse);
                r.mat.color.setHex(isEmergency ? 0xef4444 : r.baseColor);
                r.mat.opacity = isEmergency ? 0.55 : 0.42;
            }

            daySculpt.rotation.y += 0.004 + galaxyShockwave * 0.02;
            daySculpt.rotation.x += 0.002;
            daySculpt.scale.setScalar(1 + Math.sin(dayTime * 2) * 0.06 + galaxyShockwave * 0.12);
            daySculptMat.color.setHex(isEmergency ? 0xdc2626 : 0x3b82f6);

            dayBokeh.rotation.y = smoothMouse.x * 0.12 + dayTime * 0.04;
            dayBokeh.position.y = Math.sin(dayTime) * 0.6;

            camera.position.x = smoothMouse.x * 3.0;
            camera.position.y = 4.2 - smoothMouse.y * 2.0;
            camera.position.z = 22 - galaxyShockwave * 1.5;
            camera.lookAt(0, 0.4, -5);
        } else if (activeMode === "galaxy") {
            if (isCritical) {
                tgtInner.setHex(0xffffff); tgtMid.setHex(0xff2442); tgtOuter.setHex(0xff6b00); tgtBgStar.setHex(0xff8888);
            } else if (isEmergency) {
                tgtInner.setHex(0xffe4b5); tgtMid.setHex(0xff4757); tgtOuter.setHex(0x991b1b); tgtBgStar.setHex(0xff7777);
            } else {
                tgtInner.setHex(0xfff3c4); tgtMid.setHex(0x38bdf8); tgtOuter.setHex(0x7c3aed); tgtBgStar.setHex(0xcbd5e1);
            }

            if (currentBlending !== THREE.AdditiveBlending) {
                currentBlending = THREE.AdditiveBlending;
                [galaxyMat, nebulaMat, coreMat, bgStarMat].forEach(m => {
                    m.blending = THREE.AdditiveBlending;
                    m.needsUpdate = true;
                });
            }

            galaxyMat.opacity = 0.92;
            nebulaMat.opacity = isEmergency ? 0.2 : 0.14;
            coreMat.opacity = isCritical ? 0.74 : 0.52;

            const diff =
                Math.abs(curInner.r - tgtInner.r) + Math.abs(curInner.g - tgtInner.g) + Math.abs(curInner.b - tgtInner.b) +
                Math.abs(curMid.r - tgtMid.r) + Math.abs(curMid.g - tgtMid.g) + Math.abs(curMid.b - tgtMid.b) +
                Math.abs(curOuter.r - tgtOuter.r) + Math.abs(curOuter.g - tgtOuter.g) + Math.abs(curOuter.b - tgtOuter.b);

            if (diff > 0.004) {
                curInner.lerp(tgtInner, 0.06);
                curMid.lerp(tgtMid, 0.06);
                curOuter.lerp(tgtOuter, 0.06);
                applyPaletteToBuffers();
            }
            bgStarMat.color.lerp(tgtBgStar, 0.05);

            const spinSpeed = (isCritical ? 0.009 : isEmergency ? 0.0052 : 0.0018) + galaxyShockwave * 0.015;
            galaxyGroup.rotation.y += spinSpeed;
            galaxyGroup.scale.setScalar(1 + galaxyShockwave * 0.08);
            bgStarField.rotation.y -= spinSpeed * 0.22;
            bgStarField.rotation.x += spinSpeed * 0.08;

            pulseTime += isCritical ? 0.09 : isEmergency ? 0.05 : 0.02;
            const coreScale = (isCritical ? 13 : 11) + Math.sin(pulseTime) * (isEmergency ? 1.5 : 0.7) + galaxyShockwave * 4.5;
            coreSprite.scale.set(coreScale, coreScale, 1);

            camera.position.x = smoothMouse.x * 3.8;
            camera.position.y = 8.5 - smoothMouse.y * 2.6;
            camera.position.z = 22 - galaxyShockwave * 2.2;
            camera.lookAt(0, -0.5, -4);
        } else if (activeMode === "warp") {
            warpTime += (isEmergency ? 0.42 : 0.18) + galaxyShockwave * 0.45;
            const span = vortexRingCount * 3.4;

            for (const ring of vortexRings) {
                let z = (ring.baseZ + warpTime) % span;
                if (z > 0) z -= span;
                ring.mesh.position.z = z;
                ring.mesh.rotation.z += isEmergency ? 0.014 : 0.005;

                const desiredBlend = isLight ? THREE.NormalBlending : THREE.AdditiveBlending;
                if (ring.mat.blending !== desiredBlend) {
                    ring.mat.blending = desiredBlend;
                    ring.mat.needsUpdate = true;
                }
                ring.mat.color.setHex(isEmergency ? 0xef4444 : (isLight ? 0x2563eb : ring.baseColor));
                ring.mat.opacity = isLight ? Math.min(0.45, ring.baseOpacity * 1.15) : ring.baseOpacity;
            }

            const starBlend = isLight ? THREE.NormalBlending : THREE.AdditiveBlending;
            if (vortexMat.blending !== starBlend) {
                vortexMat.blending = starBlend;
                vortexMat.needsUpdate = true;
            }
            vortexStars.rotation.z += (isEmergency ? 0.009 : 0.003) + galaxyShockwave * 0.01;
            vortexMat.color.setHex(isEmergency ? 0xd97706 : (isLight ? 0x4f46e5 : 0xfff3c4));
            vortexMat.opacity = isLight ? 0.42 : 0.82;

            camera.position.x = smoothMouse.x * 3.2;
            camera.position.y = 2.4 - smoothMouse.y * 2.0;
            camera.position.z = 16 - galaxyShockwave * 2.0;
            camera.lookAt(0, 0.5, -18);
        } else {
            // 3D Gyro Core
            const speedBoost = (isEmergency ? 2.4 : 1.0) + galaxyShockwave * 2.8;
            const ringBlend = isLight ? THREE.NormalBlending : THREE.AdditiveBlending;
            for (const g of gyroRings) {
                g.mesh.rotation.x += g.sx * speedBoost;
                g.mesh.rotation.y += g.sy * speedBoost;
                if (g.mat.blending !== ringBlend) {
                    g.mat.blending = ringBlend;
                    g.mat.needsUpdate = true;
                }
                g.mat.color.setHex(isEmergency ? 0xef4444 : (isLight ? 0x1d4ed8 : g.baseColor));
                g.mat.opacity = isLight ? 0.42 : 0.55;
            }
            gyroCore.rotation.y += 0.012 * speedBoost;
            gyroCore.rotation.x -= 0.008 * speedBoost;
            gyroCore.scale.setScalar(1 + galaxyShockwave * 0.22);
            gyroCoreMat.color.setHex(isEmergency ? 0xd97706 : (isLight ? 0x4f46e5 : 0xfff3c4));
            gyroBeacons.rotation.y -= 0.0018 * speedBoost;

            const beaconBlend = isLight ? THREE.NormalBlending : THREE.AdditiveBlending;
            if (beaconMat.blending !== beaconBlend) {
                beaconMat.blending = beaconBlend;
                beaconMat.needsUpdate = true;
            }
            beaconMat.color.setHex(isLight ? 0x2563eb : 0x7dd3fc);
            beaconMat.opacity = isLight ? 0.35 : 0.65;

            camera.position.x = smoothMouse.x * 3.2;
            camera.position.y = 4.5 - smoothMouse.y * 2.0;
            camera.position.z = 22 - galaxyShockwave * 2.0;
            camera.lookAt(0, 1.2, -6);
        }

        renderer.render(scene, camera);
    }

    animate3D();
}

// Offline Fallback
function initOffline3DFallback() {
    const ctx = bgCanvas.getContext("2d");
    let width = (bgCanvas.width = window.innerWidth);
    let height = (bgCanvas.height = window.innerHeight);

    const arms = 5;
    const stars = Array.from({ length: 420 }, (_, i) => {
        const dist = Math.pow(Math.random(), 1.35) * Math.min(width, height) * 0.65;
        const angle = ((i % arms) / arms) * Math.PI * 2 + dist * 0.012 + (Math.random() - 0.5) * 0.6;
        return { dist, angle, size: Math.random() * 2 + 0.7 };
    });

    window.addEventListener("resize", () => {
        width = bgCanvas.width = window.innerWidth;
        height = bgCanvas.height = window.innerHeight;
    });

    let rot = 0;

    function drawFallback() {
        requestAnimationFrame(drawFallback);
        ctx.clearRect(0, 0, width, height);

        const isLight = document.body.classList.contains("light-theme");
        const isEmergency = document.body.classList.contains("emergency-bg");
        galaxyShockwave *= 0.92;
        rot += (isEmergency ? 0.008 : 0.0025) + galaxyShockwave * 0.015;

        const cx = width / 2;
        const cy = height / 2;

        if (isLight && bgMode === "galaxy") {
            ctx.lineWidth = 2;
            [140, 230, 320].forEach((rad, i) => {
                ctx.strokeStyle = isEmergency
                    ? "rgba(239, 68, 68, 0.25)"
                    : `rgba(37, 99, 235, ${0.22 - i * 0.04})`;
                ctx.beginPath();
                ctx.ellipse(cx, cy, rad, rad * 0.42, rot * (i % 2 === 0 ? 0.4 : -0.3), 0, Math.PI * 2);
                ctx.stroke();
            });
            return;
        }

        if (bgMode === "warp") {
            ctx.lineWidth = 2;
            for (let i = 1; i <= 7; i++) {
                const rad = ((i * 55 + rot * 180) % 420) + 20;
                ctx.strokeStyle = isLight ? "rgba(37, 99, 235, 0.24)" : "rgba(56, 189, 248, 0.35)";
                ctx.beginPath();
                ctx.arc(cx, cy, rad, 0, Math.PI * 2);
                ctx.stroke();
            }
            return;
        }

        if (bgMode === "gyro") {
            ctx.lineWidth = 2;
            [110, 175, 240].forEach((rad, i) => {
                ctx.strokeStyle = isLight ? "rgba(79, 70, 229, 0.26)" : "rgba(192, 132, 252, 0.4)";
                ctx.beginPath();
                ctx.ellipse(cx, cy, rad, rad * 0.55, rot * (i % 2 === 0 ? 0.7 : -0.6), 0, Math.PI * 2);
                ctx.stroke();
            });
            return;
        }

        for (const s of stars) {
            const a = s.angle + rot;
            const x = cx + Math.cos(a) * s.dist;
            const y = cy + Math.sin(a) * s.dist * 0.52;

            ctx.fillStyle = isEmergency
                ? "rgba(255, 75, 75, 0.8)"
                : "rgba(125, 211, 252, 0.75)";
            ctx.beginPath();
            ctx.arc(x, y, s.size, 0, Math.PI * 2);
            ctx.fill();
        }
    }

    drawFallback();
}

// Launch 3D Background Engine
try {
    if (typeof THREE !== "undefined") {
        initThreeBackground();
    } else {
        initOffline3DFallback();
    }
} catch (_) {
    initOffline3DFallback();
}
