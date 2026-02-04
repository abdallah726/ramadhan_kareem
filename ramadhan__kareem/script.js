// Azkar Data
const azkarData = {
    morning: [
        { text: "أَصْـبَحْنا وَأَصْـبَحَ المُـلْكُ لله وَالحَمدُ لله ، لا إلهَ إلاّ اللّهُ وَحدَهُ لا شَريكَ لهُ، لهُ المُـلْكُ ولهُ الحَمْـد، وهُوَ على كلّ شَيءٍ قدير", count: 1 },
        { text: "اللّهُـمَّ بِكَ أَصْـبَحْنا وَبِكَ أَمْسَـينا ، وَبِكَ نَحْـيا وَبِكَ نَمُـوتُ وَإِلَـيْكَ النُّـشُور", count: 1 },
        { text: "سُبْحـانَ اللهِ وَبِحَمْـدِهِ", count: 100 }
    ],
    evening: [
        { text: "أَمْسَيْـنا وَأَمْسـى المُـلْكُ لله وَالحَمدُ لله ، لا إلهَ إلاّ اللّهُ وَحدَهُ لا شَريكَ لهُ", count: 1 },
        { text: "اللّهُـمَّ بِكَ أَمْسَـينا وَبِكَ أَصْـبَحْنا، وَبِكَ نَحْـيا وَبِكَ نَمُـوتُ وَإِلَـيْكَ الْمَصِير", count: 1 },
        { text: "أَسْتَغْفِرُ اللهَ وَأَتُوبُ إِلَيْهِ", count: 100 }
    ]
};

// Populate Azkar
function loadAzkar() {
    const morningContainer = document.getElementById('morning-azkar');
    const eveningContainer = document.getElementById('evening-azkar');

    const createCard = (zekr) => `
        <div class="zekr-card glass-card">
            <p class="zekr-text">${zekr.text}</p>
            <span class="zekr-count">التكرار: ${zekr.count}</span>
        </div>
    `;

    morningContainer.innerHTML = azkarData.morning.map(createCard).join('');
    eveningContainer.innerHTML = azkarData.evening.map(createCard).join('');
}

// Tab Switcher
window.switchTab = function (type) {
    const morningBtn = document.querySelector('button[onclick="switchTab(\'morning\')"]');
    const eveningBtn = document.querySelector('button[onclick="switchTab(\'evening\')"]');
    const morningContent = document.getElementById('morning-azkar');
    const eveningContent = document.getElementById('evening-azkar');

    if (type === 'morning') {
        morningBtn.classList.add('active');
        eveningBtn.classList.remove('active');
        morningContent.classList.add('active-content');
        eveningContent.classList.remove('active-content');
    } else {
        eveningBtn.classList.add('active');
        morningBtn.classList.remove('active');
        eveningContent.classList.add('active-content');
        morningContent.classList.remove('active-content');
    }
};

// Countdown Logic (Mecca Standard Time for demo, or API fetch)
async function initCountdown() {
    const maghribTimeElem = document.getElementById('maghrib-time');
    const citySelect = document.getElementById('city-select');
    const cityDisplay = document.getElementById('city-display');

    // Load saved city or default to Tunis
    const savedCity = localStorage.getItem('selectedCity') || 'Tunis';
    citySelect.value = savedCity;

    // Update display name map
    const cityNames = {
        'Tunis': 'تونس',
        'Sfax': 'صفاقس',
        'Sousse': 'سوسة',
        'Kairouan': 'القيروان',
        'Bizerte': 'بنزرت',
        'Gabes': 'قابس',
        'Ariana': 'أريانة',
        'Kasserine': 'القصرين',
        'Gafsa': 'قفصة',
        'Monastir': 'المنستير'
    };
    cityDisplay.innerText = cityNames[savedCity] || savedCity;

    // Default to a fixed mock time if API fails or for initial render
    let targetTime = new Date();
    targetTime.setHours(18, 30, 0); // Mock Maghrib at 6:30 PM

    try {
        // Fetch Prayer Times for Selected City
        const date = new Date();
        const response = await fetch(`https://api.aladhan.com/v1/timingsByCity/${date.getDate()}-${date.getMonth() + 1}-${date.getFullYear()}?city=${savedCity}&country=TN&method=3`);
        const data = await response.json();

        const timings = data.data.timings;
        const hijriDate = data.data.date.hijri; // Get Hijri data
        todaysTimings = timings; // Store globally for notifications

        // Special Occasions Logic
        checkSpecialOccasion(hijriDate);

        maghribTimeElem.innerText = convertTo12Hour(timings.Maghrib);

        // Populate Table
        document.getElementById('imsak-val').innerText = convertTo12Hour(timings.Imsak);
        document.getElementById('fajr-val').innerText = convertTo12Hour(timings.Fajr);
        document.getElementById('dhuhr-val').innerText = convertTo12Hour(timings.Dhuhr);
        document.getElementById('asr-val').innerText = convertTo12Hour(timings.Asr);
        document.getElementById('maghrib-val').innerText = convertTo12Hour(timings.Maghrib);
        document.getElementById('isha-val').innerText = convertTo12Hour(timings.Isha);

        // Parse Maghrib time to Date object
        const [hours, minutes] = timings.Maghrib.split(':');
        const now = new Date();
        targetTime = new Date();
        targetTime.setHours(parseInt(hours), parseInt(minutes), 0);

        if (now > targetTime) {
            targetTime.setDate(targetTime.getDate() + 1);
        }

    } catch (e) {
        console.error("API Fetch Error", e);
        maghribTimeElem.innerText = "--:--";
    }

    // Start Timer (Clear existing interval if restarting needed, but simple overwrite works)
    if (window.timerInterval) clearInterval(window.timerInterval);
    window.timerInterval = setInterval(() => updateTimer(targetTime), 1000);
    updateTimer(targetTime); // Initial call
}

function updateTimer(endTime) {
    const now = new Date();
    const diff = endTime - now;

    if (diff <= 0) {
        // Time reached
        document.getElementById('countdown').innerHTML = "<h3>صحتين وعافية! تقبل الله طاعتكم</h3>";
        return;
    }

    const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
    const minutes = Math.floor((diff / (1000 * 60)) % 60);
    const seconds = Math.floor((diff / 1000) % 60);

    // Update DOM with simple zero padding
    const hoursEl = document.getElementById('hours');
    const minutesEl = document.getElementById('minutes');
    const secondsEl = document.getElementById('seconds');

    if (hoursEl) hoursEl.innerText = hours < 10 ? '0' + hours : hours;
    if (minutesEl) minutesEl.innerText = minutes < 10 ? '0' + minutes : minutes;
    if (secondsEl) secondsEl.innerText = seconds < 10 ? '0' + seconds : seconds;
}

window.changeCity = function () {
    const citySelect = document.getElementById('city-select');
    localStorage.setItem('selectedCity', citySelect.value);

    // Reset countdown display in case it was "Time Reached"
    const countdownEl = document.getElementById('countdown');
    if (!countdownEl.querySelector('.time-unit')) {
        countdownEl.innerHTML = `
            <div class="time-unit">
                <span id="seconds">00</span>
                <label>ثانية</label>
            </div>
            <div class="time-unit">
                <span id="minutes">00</span>
                <label>دقيقة</label>
            </div>
            <div class="time-unit">
                <span id="hours">00</span>
                <label>ساعة</label>
            </div>
        `;
    }

    initCountdown();
};

function convertTo12Hour(time24) {
    const [hours, minutes] = time24.split(':');
    let h = parseInt(hours);
    const ampm = h >= 12 ? 'م' : 'ص';
    h = h % 12;
    h = h ? h : 12;
    return `${h}:${minutes} ${ampm}`;
}

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    loadAzkar();
    initCountdown();
    initQuranGrid();
});

// Quran Schedule & Reader Logic
function initQuranGrid() {
    const gridEl = document.getElementById('quran-grid');
    // Store Hizb IDs (1-60)
    const storedProgress = JSON.parse(localStorage.getItem('quranHizbProgress')) || [];

    for (let i = 1; i <= 30; i++) {
        const box = document.createElement('div');
        box.className = 'juz-box glass-card';

        // Calculate Hizb numbers for this Juz/Day
        // Juz 1 = Hizb 1, 2
        // Juz 2 = Hizb 3, 4 ...
        const hizb1 = (i - 1) * 2 + 1;
        const hizb2 = (i - 1) * 2 + 2;

        const isHizb1Completed = storedProgress.includes(hizb1);
        const isHizb2Completed = storedProgress.includes(hizb2);

        box.innerHTML = `
            <div class="juz-header">
                <span class="juz-number">يوم ${i} / جزء ${i}</span>
            </div>
            <div class="hizb-tracker">
                <div class="hizb-item">
                    <span>حزب ${hizb1}</span>
                    <span class="check-container ${isHizb1Completed ? 'completed' : ''}" onclick="toggleHizb(${hizb1}, this)">
                        ${isHizb1Completed ? '✅' : '⬜'}
                    </span>
                </div>
                <div class="hizb-item">
                    <span>حزب ${hizb2}</span>
                    <span class="check-container ${isHizb2Completed ? 'completed' : ''}" onclick="toggleHizb(${hizb2}, this)">
                        ${isHizb2Completed ? '✅' : '⬜'}
                    </span>
                </div>
            </div>
            <button class="read-btn" onclick="openReader(${i})">قراءة الجزء كامل</button>
        `;

        gridEl.appendChild(box);
    }
}

function toggleHizb(hizbId, btnElement) {
    let storedProgress = JSON.parse(localStorage.getItem('quranHizbProgress')) || [];

    if (storedProgress.includes(hizbId)) {
        // Remove
        storedProgress = storedProgress.filter(id => id !== hizbId);
        btnElement.classList.remove('completed');
        btnElement.innerText = '⬜';
    } else {
        // Add
        storedProgress.push(hizbId);
        btnElement.classList.add('completed');
        btnElement.innerText = '✅';
    }

    localStorage.setItem('quranHizbProgress', JSON.stringify(storedProgress));
    if (event) event.stopPropagation();
}

// Reader Logic
const modal = document.getElementById('quran-modal');
const modalTitle = document.getElementById('modal-title');
const textContainer = document.getElementById('quran-text-container');

window.openReader = async function (juzNumber) {
    modal.classList.remove('hidden');
    modalTitle.innerText = `الجزء ${juzNumber}`;
    textContainer.innerHTML = '<p class="loading-text">جاري تحميل آيات الجزء...</p>';

    try {
        // Fetch Juz data from API (Uthmani Script)
        // Using api.alquran.cloud for clear text.
        const response = await fetch(`https://api.alquran.cloud/v1/juz/${juzNumber}/quran-uthmani`);
        const data = await response.json();

        if (data.code === 200) {
            renderQuranText(data.data.ayahs);
        } else {
            textContainer.innerHTML = '<p>حدث خطأ أثناء تحميل البيانات.</p>';
        }
    } catch (e) {
        console.error(e);
        textContainer.innerHTML = '<p>تأكد من اتصالك بالإنترنت.</p>';
    }
};

window.closeReader = function () {
    modal.classList.add('hidden');
};

function renderQuranText(ayahs) {
    let html = '';
    let currentSurah = null;

    ayahs.forEach(ayah => {
        // Check if new Surah starts
        if (currentSurah !== ayah.surah.number) {
            currentSurah = ayah.surah.number;
            html += `<h3 class="surah-name">سورة ${ayah.surah.name}</h3>`;
            if (ayah.surah.number !== 1 && ayah.surah.number !== 9) {
                // Optionally add Basmala here if we fetched it separately, 
                // but usually it's part of the text for the first ayah (except Fatiha).
            }
        }

        html += `<span class="ayah-text">${ayah.text} </span> <span class="ayah-number">(${ayah.numberInSurah})</span> `;
    });

    textContainer.innerHTML = html;
}

// Notifications
window.enableNotifications = function () {
    if (!("Notification" in window)) {
        alert("المتصفح لا يدعم التنبيهات");
        return;
    }

    Notification.requestPermission().then(permission => {
        if (permission === "granted") {
            new Notification("تم تفعيل تنبيهات الصلاة", {
                body: "ستصلك شعارات عند دخول وقت الصلاة",
                icon: "https://im.ge/i/lantern.F7wO6" // Placeholder or similar
            });
            const btn = document.getElementById('notify-btn');
            if (btn) btn.style.display = 'none';
        }
    });
};

function checkPrayerTime() {
    if (!todaysTimings || Notification.permission !== "granted") return;

    const now = new Date();
    const currentHM = `${now.getHours() < 10 ? '0' + now.getHours() : now.getHours()}:${now.getMinutes() < 10 ? '0' + now.getMinutes() : now.getMinutes()}`;

    // Normalize timings to HH:MM (remove seconds/timezone if any)
    const prayers = {
        'Fajr': todaysTimings.Fajr.substring(0, 5),
        'Dhuhr': todaysTimings.Dhuhr.substring(0, 5),
        'Asr': todaysTimings.Asr.substring(0, 5),
        'Maghrib': todaysTimings.Maghrib.substring(0, 5),
        'Isha': todaysTimings.Isha.substring(0, 5)
    };

    const prayerNames = {
        'Fajr': 'الفجر', 'Dhuhr': 'الظهر', 'Asr': 'العصر', 'Maghrib': 'المغرب', 'Isha': 'العشاء'
    };

    for (let [key, time] of Object.entries(prayers)) {
        if (time === currentHM) {
            new Notification(`حان الآن موعد صلاة ${prayerNames[key]}`, {
                body: "الصلاة خير من النوم - حي على الصلاة",
            });
        }
    }
}

function checkSpecialOccasion(hijriDate) {
    const day = parseInt(hijriDate.day);
    // Note: API might return month name in English like 'Ramadan' or 'Ramadhan'

    // Safety check just in case elements are missing
    const banner = document.getElementById('special-occasion-banner');
    const title = document.getElementById('special-title');
    const dua = document.getElementById('special-dua');

    if (!banner || !title || !dua) return;

    // Reset
    banner.classList.add('hidden');

    // 15th Night (Mid-Ramadan)
    if (day === 15) {
        banner.classList.remove('hidden');
        title.innerText = "✨ انتصف الشهر ✨";
        dua.innerText = "اللهم تقبل صيامنا وقيامنا في ما مضى، وأعنا على ما بقي، واجعلنا من عتقائك من النار.";
    }

    // 27th Night (Laylat al-Qadr)
    else if (day === 27) {
        banner.classList.remove('hidden');
        title.innerText = "🌙 ليلة القدر خير من ألف شهر 🌙";
        dua.innerText = "اللهم إنك عفو تحب العفو فاعف عنا";
    }

    // 29th & 30th (Farewell)
    else if (day >= 29) {
        banner.classList.remove('hidden');
        title.innerText = "🤲 وداعاً رمضان 🤲";
        dua.innerText = "اللهم لا تجعله آخر العهد من صيامنا إياه، فإن جعلته فاجعلني مرحوماً ولا تجعلني محروماً.";
    }
}

// Stories Data & Logic
// Note: storiesData.js is loaded before this script, providing window.propheticStories

function initStories() {
    const container = document.getElementById('stories-grid-container');
    if (!container || !window.propheticStories) return;

    let storedProgress = JSON.parse(localStorage.getItem('storiesProgress')) || [];

    container.innerHTML = window.propheticStories.map(story => {
        const isRead = storedProgress.includes(story.id);
        return `
        <div class="story-card-mini glass-card ${isRead ? 'story-read' : ''}" onclick="openStory(${story.id})">
            <span class="story-card-day">اليوم ${story.id}</span>
            <div class="story-check-overlay" onclick="toggleStoryRead(${story.id}, this, event)">
                <span class="story-check-btn ${isRead ? 'checked' : ''}">${isRead ? '✅' : '○'}</span>
            </div>
            <div class="story-card-img" style="background-image: url('${story.image}');"></div>
            <div class="story-card-body">
                <h4>${story.prophet}</h4>
                <h5>${story.title}</h5>
                <p>${story.summary}</p>
            </div>
        </div>
    `}).join('');
}

window.toggleStoryRead = function (id, element, event) {
    if (event) event.stopPropagation(); // Prevent opening modal

    let storedProgress = JSON.parse(localStorage.getItem('storiesProgress')) || [];
    const index = storedProgress.indexOf(id);
    const card = element.closest('.story-card-mini');
    const btn = element.querySelector('.story-check-btn');

    if (index > -1) {
        // Remove
        storedProgress.splice(index, 1);
        card.classList.remove('story-read');
        btn.classList.remove('checked');
        btn.innerText = '○';
    } else {
        // Add
        storedProgress.push(id);
        card.classList.add('story-read');
        btn.classList.add('checked');
        btn.innerText = '✅';
    }

    localStorage.setItem('storiesProgress', JSON.stringify(storedProgress));
};

window.openStory = function (id) {
    const story = window.propheticStories.find(s => s.id === id);
    if (!story) return;

    const modal = document.getElementById('story-modal');
    document.getElementById('story-modal-title').innerText = `${story.prophet} - ${story.title}`;
    document.getElementById('story-modal-img').src = story.image;
    document.getElementById('story-modal-text').innerHTML = story.summary;

    // Safety check if element exists (added recently)
    const lessonEl = document.getElementById('story-modal-lesson');
    if (lessonEl) {
        lessonEl.innerText = story.lesson;
    }

    modal.classList.remove('hidden');
};

window.closeStory = function () {
    document.getElementById('story-modal').classList.add('hidden');
};

// Start Stories init
document.addEventListener('DOMContentLoaded', () => {
    initStories();
});

// PWA Logic
let deferredPrompt;
const pwaBtn = document.getElementById('pwa-install-btn');

window.addEventListener('beforeinstallprompt', (e) => {
    // Prevent Chrome 67 and earlier from automatically showing the prompt
    e.preventDefault();
    // Stash the event so it can be triggered later.
    deferredPrompt = e;
    // Update UI to notify the user they can add to home screen
    if (pwaBtn) {
        pwaBtn.classList.remove('hidden');
        pwaBtn.addEventListener('click', () => {
            // hide our user interface that shows our A2HS button
            pwaBtn.classList.add('hidden');
            // Show the prompt
            deferredPrompt.prompt();
            // Wait for the user to respond to the prompt
            deferredPrompt.userChoice.then((choiceResult) => {
                if (choiceResult.outcome === 'accepted') {
                    console.log('User accepted the A2HS prompt');
                } else {
                    console.log('User dismissed the A2HS prompt');
                }
                deferredPrompt = null;
            });
        });
    }
});

// Register Service Worker
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('./sw.js')
            .then(registration => {
                console.log('ServiceWorker registration successful with scope: ', registration.scope);
            })
            .catch(error => {
                console.log('ServiceWorker registration failed: ', error);
            });
    });
}