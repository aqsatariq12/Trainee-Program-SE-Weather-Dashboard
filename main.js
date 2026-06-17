function updateClock() {
  const now = new Date();
  const h = now.getHours(),
    m = now.getMinutes();
  const ampm = h >= 12 ? "PM" : "AM";
  const h12 = h % 12 || 12;
  document.getElementById("clockDisplay").textContent =
    `${String(h12).padStart(2, "0")}:${String(m).padStart(2, "0")} ${ampm}`;

  const days = [
    "Sunday",
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
  ];
  const months = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
  ];
  document.getElementById("dateDisplay").textContent =
    `${days[now.getDay()]}, ${now.getDate()} ${months[now.getMonth()]} ${now.getFullYear()}`;

  const greeting =
    h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening";
  document.getElementById("greetingText").textContent = `${greeting}!`;
}
updateClock();
setInterval(updateClock, 30000);

// ─── Toast ──────────────────────────────────────────────────────
function showToast(message, type) {
  const toast = document.createElement("div");
  const colors = {
    success: "bg-green-500",
    error: "bg-red-500",
    info: "bg-blue-500",
    warning: "bg-yellow-500",
  };
  toast.className = `toast ${colors[type] || "bg-gray-700"}`;
  toast.innerText = message;
  document.getElementById("toastContainer").appendChild(toast);
  setTimeout(() => toast.remove(), 3000);
}

// ─── Debounce ────────────────────────────────────────────────────
function debounce(fn, delay) {
  let timer;
  return function (...args) {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delay);
  };
}

// ─── API Key ─────────────────────────────────────────────────────
const API_KEY = "bcf97343c6884d0eb0865305261506";
let currentCity = "";

function getFavorites() {
  return JSON.parse(localStorage.getItem("favorites")) || [];
}

function saveFavorites(favorites) {
  localStorage.setItem("favorites", JSON.stringify(favorites));
}

function addFavorite(city) {
  let favorites = getFavorites();

  if (favorites.includes(city)) {
    showToast("Already in favourites", "info");
    return;
  }

  favorites.push(city);

  saveFavorites(favorites);

  renderFavorites();

  updateFavoriteIcon();

  showToast("Added to favourites", "success");
}

function removeFavorite(city) {
  let favorites = getFavorites();

  favorites = favorites.filter((fav) => fav !== city);

  saveFavorites(favorites);

  renderFavorites();

  updateFavoriteIcon();

  showToast("Removed from favourites", "warning");
}

async function renderFavorites() {
  const container = document.getElementById("favoriteCities");

  const favorites = getFavorites();

  if (!favorites.length) {
    container.innerHTML = `
      <p class="text-sm text-gray-400">
        No favourites yet
      </p>
    `;

    return;
  }

  container.innerHTML = "";

  for (const city of favorites) {
    try {
      const res = await fetch(
        `https://api.weatherapi.com/v1/current.json?key=${API_KEY}&q=${city}`,
      );

      const data = await res.json();

      const now = new Date();

      container.innerHTML += `
  <div
    class="favorite-city-card"
    onclick="loadFavorite('${city}')"
  >

    <span
      class="remove-fav"
      onclick="event.stopPropagation();removeFavorite('${city}')"
    >
      ❤️
    </span>

    <div class="flex justify-between items-start mb-3">

      <div>
        <div class="text-xs opacity-80">
          📍 ${data.location.name}, ${data.location.country}
        </div>

        <div class="text-[11px] opacity-70 mt-1">
          Today, ${now.getDate()} ${now.toLocaleString("en", {
            month: "long",
          })}
        </div>
      </div>

      <img
        src="https:${data.current.condition.icon}"
        alt="weather icon"
        class="w-10 h-10"
      >
    </div>
        <div class= "flex gap-10">
    <div>

    <div class="text-3xl font-bold">
      ${data.current.temp_c}°
    </div>

    <div class="text-sm opacity-90 mt-1">
      ${data.current.condition.text}
    </div>
    </div>

    <div class="mt-3 space-y-1 text-xs opacity-90">
      <div>
        💨 Wind: ${data.current.wind_kph} km/h
      </div>

      <div>
        💧 Humidity: ${data.current.humidity}%
      </div>
    </div>
    </div>

  </div>
`;
    } catch (err) {
      console.error(err);
    }
  }
}

function loadFavorite(city) {
  getForecast(city);
}

function updateFavoriteIcon() {
  const btn = document.getElementById("favoriteBtn");

  const favorites = getFavorites();

  btn.textContent = favorites.includes(currentCity) ? "❤️" : "🤍";
}

document.getElementById("favoriteBtn").addEventListener("click", () => {
  const favorites = getFavorites();

  if (favorites.includes(currentCity)) {
    removeFavorite(currentCity);
  } else {
    addFavorite(currentCity);
  }
});

// ─── Render Forecast Strip ───────────────────────────────────────
function renderForecastStrip(days) {
  const strip = document.getElementById("forecastStrip");
  const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  strip.innerHTML = days
    .map((day, i) => {
      const dt = new Date(day.date);
      const isToday = i === 0;
      return `
      <div class="forecast-card ${isToday ? "active" : ""}" >
        <div class="fc-day text-xs font-semibold ${isToday ? "text-gray-800" : "text-gray-500"}">${dayNames[dt.getDay()]} </div>
        <div class="fc-date"> <small>${day.date}</small></div>
        <img src="https:${day.day.condition.icon}" alt="icon" class="weather-icon-xs">
        <div class="fc-temp text-base text-center font-bold ${isToday ? "text-gray-800" : "text-gray-800"}">${day.day.mintemp_c}° / ${day.day.maxtemp_c}°</div>
        <div class="fc-label text-xs ${isToday ? "text-gray-400 opacity-80" : "text-gray-400"}">${day.day.condition.text.split(" ")[0]}</div>
      </div>
    `;
    })
    .join("");
}

// ─── Render Current (Hero) ───────────────────────────────────────
function renderCurrentWeather(data) {
  currentCity = data.location.name;
  document.getElementById("heroCity").textContent =
    `${data.location.name}, ${data.location.country}`;
  document.getElementById("heroTemp").textContent = `${data.current.temp_c}°`;
  document.getElementById("heroCondition").textContent =
    data.current.condition.text;
  document.getElementById("heroWind").textContent =
    `${data.current.wind_kph} km/h`;
  document.getElementById("heroHum").textContent = `${data.current.humidity}%`;

  const now = new Date();
  document.getElementById("heroDate").textContent =
    `Today, ${now.getDate()} ${now.toLocaleString("en", { month: "long" })}`;

  const icon = document.getElementById("heroIcon");
  icon.src = `https:${data.current.condition.icon}`;
  icon.style.display = "block";

  // AQI card (using available data)
  document.getElementById("aqiLocation").textContent = data.location.name;
  renderAQI(data);

  // Sunrise/Sunset
  if (data.forecast && data.forecast.forecastday.length > 0) {
    renderSunriseSunset(data.forecast.forecastday[0].astro, data.location.name);
  }

  updateFavoriteIcon();
}

// ─── AQI Render ──────────────────────────────────────────────────
function renderAQI(data) {
  console.log(data);

  const uv = data.current.uv || 0;
  const wind = data.current.wind_kph;
  const humidity = data.current.humidity;
  const vis = data.current.vis_km || 10;
  const chanceRain = data.current.chance_of_rain || 0;

  const aqiLabel =
    uv <= 2
      ? "Good"
      : uv <= 5
        ? "Moderate"
        : uv <= 7
          ? "Unhealthy"
          : "Hazardous";
  const aqiColor =
    uv <= 2 ? "text-green-500" : uv <= 5 ? "text-yellow-500" : "text-red-500";

  const pillBg = uv <= 2 ? "#baf8d0" : uv <= 5 ? "#fcf6b9" : "#fccfcf";

  document.getElementById("aqiContent").innerHTML = `
    <div class="flex items-center gap-2 mb-2">
      <span class="text-2xl">🌬️</span>
      <div>
        <div class="font-bold ${aqiColor}">${aqiLabel}</div>
        <div class="text-xs text-gray-400">UV Index: ${uv}</div>
      </div>
      <button onclick="showToast('AQI refreshed!','info')" class="ml-auto text-xs text-blue-500 bg-blue-50 px-3 py-1 rounded-lg hover:bg-blue-100">Refresh</button>
    </div>
    <div class="grid grid-cols-4 gap-2 mt-2">
      <div class="aqi-pill rounded-lg py-5"
  style="background:${pillBg}">
        <span class="text-sm font-bold text-gray-700">${wind}</span>
        <span class="text-xs text-gray-400">Wind</span>
      </div>
      <div class="aqi-pill rounded-lg py-5"
  style="background:${pillBg}">
        <span class="text-sm font-bold text-gray-700">${humidity}</span>
        <span class="text-xs text-gray-400">Hum%</span>
      </div>
      <div class="aqi-pill rounded-lg py-5"
  style="background:${pillBg}">
        <span class="text-sm font-bold text-gray-700">${vis}</span>
        <span class="text-xs text-gray-400">Vis km</span>
      </div>
      <div class="aqi-pill rounded-lg py-5"
  style="background:${pillBg}">
        <span class="text-sm font-bold text-gray-700">${chanceRain}</span>
        <span class="text-xs text-gray-400 text-center">Chance Rain</span>
      </div>
    </div>
  `;
}

// ─── Sunrise/Sunset Render ───────────────────────────────────────
function renderSunriseSunset(astro, cityName) {
  document.getElementById("sunriseSunsetContent").innerHTML = `
    <div class="sun-row">
      <div class="flex items-center gap-2">
        <span class="text-lg">📍</span>
        <span class="text-sm font-medium text-gray-700">${cityName}</span>
      </div>
      <div class="flex items-center gap-6 text-xs text-gray-500">
        <div class="text-center">
          <div class="text-yellow-400 text-base">☀️</div>
          <div class="text-gray-400">Sunrise</div>
          <div class="font-semibold text-gray-700">${astro.sunrise}</div>
        </div>
        <div class="text-center">
          <div class="text-indigo-400 text-base">🌙</div>
          <div class="text-gray-400">Sunset</div>
          <div class="font-semibold text-gray-700">${astro.sunset}</div>
        </div>
      </div>
    </div>
    <div class="sun-row">
      <div class="flex items-center gap-2">
        <span class="text-base">🌙</span>
        <span class="text-sm font-medium text-gray-700">Moonrise</span>
      </div>
      <div class="text-xs font-semibold text-gray-600">${astro.moonrise}</div>
    </div>
    <div class="sun-row">
      <div class="flex items-center gap-2">
        <span class="text-base">🌑</span>
        <span class="text-sm font-medium text-gray-700">Moonset</span>
      </div>
      <div class="text-xs font-semibold text-gray-600">${astro.moonset}</div>
    </div>
  `;
}

// ─── Get Forecast ─────────────────────────────────────────────────
async function getForecast(city) {
  try {
    const res = await fetch(
      `https://api.weatherapi.com/v1/forecast.json?key=${API_KEY}&q=${encodeURIComponent(city)}&days=7&aqi=no&alerts=no`,
    );
    if (!res.ok) throw new Error("Not found");
    const data = await res.json();
    renderCurrentWeather(data);
    renderForecastStrip(data.forecast.forecastday);
    renderChart(data.forecast.forecastday);
  } catch (err) {
    showToast("City not found. Please try again.", "error");
    console.error(err);
  }
}

// ─── Search ───────────────────────────────────────────────────────
document.getElementById("searchInput").addEventListener(
  "input",
  debounce((e) => {
    const city = e.target.value.trim();
    if (city.length > 2) getForecast(city);
  }, 800),
);

// ─── Geolocation ─────────────────────────────────────────────────
document.getElementById("geoBtn").addEventListener("click", () => {
  if (!navigator.geolocation)
    return showToast("Geolocation not supported", "error");
  navigator.geolocation.getCurrentPosition(
    (pos) => getForecast(`${pos.coords.latitude},${pos.coords.longitude}`),
    () => showToast("Location access denied", "warning"),
  );
});

// ─── Dark Mode ───────────────────────────────────────────────────
const darkToggle = document.getElementById("darkToggle");

// Load saved theme
function loadTheme() {
  const theme = localStorage.getItem("theme");

  if (theme === "dark") {
    document.body.classList.add("dark");
    darkToggle.textContent = "☀️";
  } else {
    document.body.classList.remove("dark");
    darkToggle.textContent = "🌙";
  }
}

// Toggle theme
darkToggle.addEventListener("click", () => {
  const isDark = document.body.classList.toggle("dark");

  darkToggle.textContent = isDark ? "☀️" : "🌙";

  localStorage.setItem("theme", isDark ? "dark" : "light");
});

// Initialize
loadTheme();

// ─── Default load ────────────────────────────────────────────────
renderFavorites();

getForecast("Karachi");


const rightPanel = document.querySelector(".right-panel");
const header = document.getElementById("dashboardHeader");
const layout = document.getElementById("layout");
const mainPanel = document.querySelector(".main-panel");

function moveRightPanel() {
  if (window.innerWidth <= 768) {
    // place below header
    header.insertAdjacentElement("afterend", rightPanel);
  } else {
    // restore original desktop position
    layout.appendChild(rightPanel);
  }
}

moveRightPanel();
window.addEventListener("resize", moveRightPanel);
