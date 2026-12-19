/**
 * ============================================
 *  تطبيق الطقس - واجهة Fetch API والتخزين المحلي (localStorage)
 *  الأسبوع 10 - المهمة 01
 * ============================================
 *
 *  تطبيق خطوات المهمة لعرض الطقس والتوقعات.
 *  المواضيع: async/await و fetch و JSON و localStorage والتعامل مع DOM
 *
 *  واجهة برمجة التطبيقات (API): OpenWeatherMap (https://openweathermap.org/api)
 *  تحتاج إلى مفتاح API مجاني - سجّل في موقع openweathermap.org
 *  أو استخدم البيانات التجريبية (Mock Data) الموجودة بالأسفل للاختبار.
 */

// ============================================
// الإعدادات
// ============================================
// ضع مكانه مفتاح API الخاص بك من openweathermap.org (الخطة المجانية)
const API_KEY = "YOUR_API_KEY_HERE";
const BASE_URL = "https://api.openweathermap.org/data/2.5";

// اجعلها true لاستخدام البيانات التجريبية (للاختبار دون مفتاح API)
const USE_MOCK_DATA = true;

// ============================================
// عناصر الصفحة (DOM)
// ============================================
const cityInput = document.getElementById("cityInput");
const searchBtn = document.getElementById("searchBtn");
const errorMessage = document.getElementById("errorMessage");
const loading = document.getElementById("loading");
const weatherCard = document.getElementById("weatherCard");
const forecastSection = document.getElementById("forecastSection");
const forecastRow = document.getElementById("forecastRow");
const recentList = document.getElementById("recentList");
const recentSection = document.getElementById("recentSection");

// عناصر عرض الطقس
const cityName = document.getElementById("cityName");
const temperature = document.getElementById("temperature");
const description = document.getElementById("description");
const weatherIcon = document.getElementById("weatherIcon");
const feelsLike = document.getElementById("feelsLike");
const humidity = document.getElementById("humidity");
const windSpeed = document.getElementById("windSpeed");
const pressure = document.getElementById("pressure");


// ============================================
// البيانات التجريبية (للاختبار دون مفتاح API)
// ============================================
const mockWeatherData = {
    "london": {
        name: "London", main: { temp: 15, feels_like: 13, humidity: 72, pressure: 1015 },
        weather: [{ description: "غيوم كثيفة", icon: "04d" }],
        wind: { speed: 5.1 }
    },
    "gaza": {
        name: "Gaza", main: { temp: 28, feels_like: 30, humidity: 65, pressure: 1010 },
        weather: [{ description: "سماء صافية", icon: "01d" }],
        wind: { speed: 3.2 }
    },
    "tokyo": {
        name: "Tokyo", main: { temp: 22, feels_like: 21, humidity: 55, pressure: 1018 },
        weather: [{ description: "غيوم قليلة", icon: "02d" }],
        wind: { speed: 4.0 }
    },
    "paris": {
        name: "Paris", main: { temp: 18, feels_like: 17, humidity: 60, pressure: 1020 },
        weather: [{ description: "مطر خفيف", icon: "10d" }],
        wind: { speed: 6.5 }
    },
    "new york": {
        name: "New York", main: { temp: 20, feels_like: 19, humidity: 58, pressure: 1012 },
        weather: [{ description: "غائم جزئياً", icon: "03d" }],
        wind: { speed: 7.2 }
    }
};

const mockForecastData = [
    { day: "الاثنين", temp: 22, low: 15, icon: "01d" },
    { day: "الثلاثاء", temp: 20, low: 14, icon: "02d" },
    { day: "الأربعاء", temp: 18, low: 12, icon: "10d" },
    { day: "الخميس", temp: 24, low: 16, icon: "01d" },
    { day: "الجمعة", temp: 21, low: 13, icon: "03d" }
];


// ============================================
// الخطوة 1: أنشئ دالة غير متزامنة (async) باسم getWeather(city)
// ============================================
// يجب أن تقوم هذه الدالة بما يلي:
// 1. إذا كانت USE_MOCK_DATA تساوي true:
//    - ابحث عن المدينة داخل mockWeatherData (بأحرف صغيرة lowercase)
//    - إذا لم تجدها، ارمِ خطأ: throw new Error("لم يتم العثور على المدينة")
//    - حاكِ التأخير (كأننا ننتظر الخادم) باستخدام: await new Promise(r => setTimeout(r, 800))
//    - أرجِع البيانات التجريبية
// 2. إذا كانت USE_MOCK_DATA تساوي false (استخدام الـ API الحقيقي):
//    - كوّن الرابط: `${BASE_URL}/weather?q=${city}&appid=${API_KEY}&units=metric`
//      (اختياري: يمكنك إضافة &lang=ar في آخر الرابط ليصلك وصف الطقس بالعربية)
//    - استخدم fetch() مع await للحصول على الاستجابة (response)
//    - إذا كان response.status === 404، ارمِ خطأ Error("لم يتم العثور على المدينة")
//    - إذا كان !response.ok، ارمِ خطأ Error("فشل جلب بيانات الطقس")
//    - حوّل الاستجابة إلى JSON باستخدام await response.json()
//    - أرجِع البيانات
//
// تلميح: async function getWeather(city) { ... }

async function getWeather(city) {
    if (USE_MOCK_DATA) {
        await new Promise(resolve => setTimeout(resolve, 800));

        const key = city.toLowerCase();
        if (!Object.keys(mockWeatherData).includes(key)) {
            throw new Error("لم يتم العثور على المدينة");
        }
        return mockWeatherData[key];
    }

    const url = `${BASE_URL}/weather?q=${encodeURIComponent(city)}&appid=${API_KEY}&units=metric&lang=ar`;
    const response = await fetch(url);

    if (response.status === 404) {
        throw new Error("لم يتم العثور على المدينة");
    }
    if (!response.ok) {
        throw new Error("فشل جلب بيانات الطقس");
    }

    const data = await response.json();
    return data;
}


// ============================================
// الخطوة 2: قراءة بيانات الطقس وعرضها
// ============================================
// أنشئ دالة displayWeather(data) تقوم بما يلي:
// 1. استخرج البيانات من كائن الاستجابة:
//    - data.name ← اسم المدينة
//    - data.main.temp ← درجة الحرارة (استخدم Math.round للتقريب)
//    - data.main.feels_like ← درجة الحرارة المحسوسة
//    - data.main.humidity ← نسبة الرطوبة
//    - data.main.pressure ← الضغط الجوي
//    - data.weather[0].description ← نص وصف الطقس
//    - data.weather[0].icon ← رمز الأيقونة
//    - data.wind.speed ← سرعة الرياح
// 2. حدّث عناصر الصفحة (DOM):
//    - cityName.textContent = اسم المدينة
//    - temperature.textContent = درجة الحرارة بعد التقريب
//    - description.textContent = الوصف
//    - weatherIcon.src = `https://openweathermap.org/img/wn/${icon}@2x.png`
//    - feelsLike.textContent و humidity.textContent ... إلخ
// 3. أظهر بطاقة الطقس: weatherCard.style.display = "block"
//
// أنشئ أيضاً الدالة displayForecast() لتوقعات الأيام الخمسة:
// - إذا كنت تستخدم البيانات التجريبية، استخدم mockForecastData
// - مرّ على بيانات التوقعات باستخدام map وأنشئ HTML لكل يوم
// - ضع الـ HTML الناتج في forecastRow.innerHTML
// - أظهر القسم forecastSection

function displayWeather(data) {
    const conditions = data.weather[0];

    cityName.textContent = data.name;
    temperature.textContent = Math.round(data.main.temp);
    description.textContent = conditions.description;
    weatherIcon.src = `https://openweathermap.org/img/wn/${conditions.icon}@2x.png`;
    weatherIcon.alt = conditions.description;
    feelsLike.textContent = Math.round(data.main.feels_like);
    humidity.textContent = data.main.humidity;
    windSpeed.textContent = data.wind.speed;
    pressure.textContent = data.main.pressure;
    weatherCard.style.display = "block";
}

async function displayForecast(city) {
    let forecast = mockForecastData;

    if (!USE_MOCK_DATA) {
        const url = `${BASE_URL}/forecast?q=${encodeURIComponent(city)}&appid=${API_KEY}&units=metric`;
        const response = await fetch(url);
        if (!response.ok) {
            throw new Error("فشل جلب توقعات الطقس");
        }

        const data = await response.json();
        const days = {};

        // نجمع الحرارة العليا والدنيا من القراءات المتاحة لكل يوم.
        data.list.forEach(reading => {
            const localDate = new Date((reading.dt + data.city.timezone) * 1000);
            const date = localDate.toISOString().slice(0, 10);

            if (!days[date]) {
                days[date] = {
                    day: localDate.toLocaleDateString("ar", { weekday: "long", timeZone: "UTC" }),
                    temp: reading.main.temp_max,
                    low: reading.main.temp_min,
                    icon: reading.weather[0].icon
                };
            }

            const day = days[date];
            day.temp = Math.max(day.temp, reading.main.temp_max);
            day.low = Math.min(day.low, reading.main.temp_min);

            // نستخدم أيقونة الظهيرة عند توفر وقتها ضمن القراءات.
            const hour = localDate.getUTCHours();
            if (hour >= 12 && hour < 15) {
                day.icon = reading.weather[0].icon;
            }
        });

        forecast = Object.values(days).slice(-5);
    }

    forecastRow.innerHTML = forecast.map(day => `
        <div class="forecast-item">
            <div class="day">${day.day}</div>
            <img class="forecast-icon" src="https://openweathermap.org/img/wn/${encodeURIComponent(day.icon)}@2x.png" alt="">
            <div class="forecast-temp">${Math.round(day.temp)}°</div>
            <div class="forecast-low">${Math.round(day.low)}°</div>
        </div>
    `).join("");

    forecastSection.style.display = "block";
}


// ============================================
// الخطوة 3: معالجة الأخطاء باستخدام try/catch
// ============================================
// أنشئ دالة البحث الرئيسية التي تربط كل شيء معاً:
// 1. خذ اسم المدينة من cityInput.value واحذف المسافات الزائدة (trim)
// 2. إذا كان فارغاً، أظهر الخطأ "من فضلك اكتب اسم المدينة"
// 3. أظهر مؤشر التحميل، وأخفِ بطاقة الطقس، وأخفِ رسالة الخطأ
// 4. داخل try:
//    أ. استدعِ getWeather(city) مع await
//    ب. استدعِ displayWeather(data)
//    ج. استدعِ displayForecast(city)
//    د. استدعِ saveSearch(city) للحفظ في localStorage
//    هـ. استدعِ loadRecentSearches() لتحديث القائمة
// 5. داخل catch:
//    أ. اعرض رسالة الخطأ (errorMessage.textContent = error.message)
//    ب. أظهر صندوق الخطأ
// 6. داخل finally:
//    أ. أخفِ مؤشر التحميل

async function searchWeather() {
    if (searchBtn.disabled) {
        return;
    }

    const city = cityInput.value.trim();
    if (city === "") {
        showError("من فضلك اكتب اسم المدينة");
        return;
    }

    showLoading();

    try {
        const data = await getWeather(city);
        await displayForecast(city);
        displayWeather(data);
        saveSearch(city);
        loadRecentSearches();
    } catch (error) {
        if (error.name === "TypeError") {
            showError("تعذّر الاتصال بخادم الطقس");
        } else {
            showError(error.message);
        }
    } finally {
        hideLoading();
    }
}

// مستمعو الأحداث (Event listeners) الخاصة بالبحث
searchBtn.addEventListener("click", searchWeather);
cityInput.addEventListener("keydown", function(e) {
    if (e.key === "Enter") searchWeather();
});


// ============================================
// الخطوة 4: عرض توقعات الأيام الخمسة
// ============================================
// (تم شرحها في الخطوة 2 بالأعلى - الدالة displayForecast)
// يجب أن يعرض كل عنصر من التوقعات:
// - اسم اليوم
// - أيقونة الطقس
// - درجة الحرارة العليا
// - درجة الحرارة الدنيا
//
// قالب HTML لكل عنصر:
// <div class="forecast-item">
//   <div class="day">Mon</div>
//   <img class="forecast-icon" src="https://openweathermap.org/img/wn/01d@2x.png" alt="">
//   <div class="forecast-temp">22°</div>
//   <div class="forecast-low">15°</div>
// </div>


// ============================================
// الخطوة 5: حفظ عمليات البحث الأخيرة في localStorage
// ============================================
// أنشئ الدالة saveSearch(city):
// 1. حمّل عمليات البحث السابقة من مفتاح localStorage باسم "recentSearches"
//    - استخدم JSON.parse، واجعل القيمة الافتراضية مصفوفة فارغة إذا كانت null
// 2. احذف المدينة إذا كانت موجودة مسبقاً (لتجنّب التكرار)
//    - استخدم .filter() لحذف المدينة المطابقة (دون تمييز بين الأحرف الكبيرة والصغيرة)
// 3. أضف المدينة إلى بداية المصفوفة (استخدم .unshift())
// 4. احتفظ بآخر 8 عمليات بحث فقط (استخدم .slice(0, 8))
// 5. احفظها من جديد في localStorage باستخدام JSON.stringify
//
// أنشئ الدالة loadRecentSearches():
// 1. حمّل عمليات البحث من localStorage
// 2. إذا لم توجد عمليات بحث، أخفِ قسم "عمليات البحث الأخيرة"
// 3. أنشئ HTML لكل عنصر بحث (أزرار قابلة للنقر)
// 4. ضعه في recentList.innerHTML
// 5. أضف مستمع نقر (click) لكل عنصر ليبحث عن تلك المدينة

function readRecentSearches() {
    try {
        const saved = JSON.parse(localStorage.getItem("recentSearches"));
        if (Array.isArray(saved)) {
            return saved.filter(city => typeof city === "string").slice(0, 8);
        }
    } catch (error) {
        console.warn("تعذّرت قراءة عمليات البحث الأخيرة", error);
    }
    return [];
}

function saveSearch(city) {
    const recentSearches = readRecentSearches();
    const updated = recentSearches.filter(name => name.toLowerCase() !== city.toLowerCase());
    updated.unshift(city);

    try {
        localStorage.setItem("recentSearches", JSON.stringify(updated.slice(0, 8)));
    } catch (error) {
        console.warn("تعذّر حفظ عمليات البحث الأخيرة", error);
    }
}

function loadRecentSearches() {
    const recentSearches = readRecentSearches();
    recentList.innerHTML = "";

    if (recentSearches.length === 0) {
        recentSection.style.display = "none";
        return;
    }

    recentSection.style.display = "block";
    recentSearches.forEach(city => {
        const button = document.createElement("button");
        button.classList.add("recent-item");
        button.textContent = city;
        button.addEventListener("click", function() {
            if (!searchBtn.disabled) {
                cityInput.value = city;
                searchWeather();
            }
        });
        recentList.appendChild(button);
    });
}


// ============================================
// الخطوة 6: مؤشر التحميل
// ============================================
// دوال مساعدة لإظهار وإخفاء حالة التحميل
// تُستخدم داخل الدالة searchWeather (في الخطوة 3)

function showLoading() {
    searchBtn.disabled = true;
    loading.style.display = "block";
    weatherCard.style.display = "none";
    forecastSection.style.display = "none";
    errorMessage.style.display = "none";
}

function hideLoading() {
    searchBtn.disabled = false;
    loading.style.display = "none";
}

function showError(message) {
    errorMessage.textContent = message;
    errorMessage.style.display = "block";
}


// ============================================
// التهيئة - تحميل عمليات البحث الأخيرة عند فتح الصفحة
// ============================================
document.getElementById("demoNotice").hidden = !USE_MOCK_DATA;
loadRecentSearches();


