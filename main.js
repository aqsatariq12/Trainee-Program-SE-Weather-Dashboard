function debounce(fn, delay) {
  let timer;
  return function (...args) {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delay);
  };
}

async function getWeather(city) {
  try {
    const res = await fetch(
      `https://api.weatherapi.com/v1/forecast.json?key=bcf97343c6884d0eb0865305261506&q=${city}&days=1&aqi=no&alerts=no
`,
    );

    if (!res.ok) throw new Error("City not Found");

    const data = await res.json();
    console.log(data);
    renderCurrentWeather(data);
  } catch (err) {
    showToast("City not Found. Please try again.", "error");
  }
}

const searchInput = document.getElementById("searchInput");
searchInput.addEventListener(
  "input",
  debounce((e) => {
    const city = e.target.value.trim();
    if (city.length > 2) {
      getWeather(city);
      getForecast(city);

    }
  }, 800),
);

function renderCurrentWeather(data) {
  const container = document.getElementById("currentWeather");

  container.innerHTML = `
  <h2>${data.location.name}, ${data.location.country}</h2>
  <img src="https:${data.current.condition.icon}" alt="weather icon">
  <h1>${data.current.temp_c}°C</h1>
  <p>${data.current.condition.text}</p>
  <p>Humidity: ${data.current.humidity}%</p>
  <p>Wind: ${data.current.wind_kph} km/h</p>
  <p>Feels Like: ${data.current.feelslike_c}°C</p>
`;
}

function showToast(message, type) {
  const toast = document.createElement("div");
  const colors = {
    success: "bg-green-500",
    error: "bg-red-500",
    info: "bg-blue-500",
    warning: "bg-yellow-500",
  };
  toast.className = `${colors[type]} text-white p-2 mb-2 rounded`;
  toast.innerText = message;
  document.getElementById("toastContainer").appendChild(toast);
  setTimeout(() => toast.remove(), 3000);
}

document.getElementById("geoBtn").addEventListener("click", () => {
  navigator.geolocation.getCurrentPosition(async (pos) => {
    const { latitude, longitude } = pos.coords;

    const res = await fetch(
      `https://api.weatherapi.com/v1/forecast.json?key=bcf97343c6884d0eb0865305261506&q=${latitude},${longitude}&days=1&aqi=no&alerts=no`,
    );
    const data = await res.json();
    renderCurrentWeather(data);
  });
});

async function getForecast(city) {
  const res = await fetch(
    `https://api.weatherapi.com/v1/forecast.json?key=bcf97343c6884d0eb0865305261506&q=${city}&days=5&aqi=no&alerts=no
`,
  );

  const data = await res.json();
  console.log(data.forecast.forecastday);
  renderForecast(data.forecast.forecastday);
}

function renderForecast(days) {
  const container = document.getElementById("forecastContainer");

  container.innerHTML = "";

  days.forEach((day) => {
    container.innerHTML += `
      <div class="forecast-card">
        <h3>${day.date}</h3>
        <img src="https:${day.day.condition.icon}" alt="weather icon">
        <p>${day.day.avgtemp_c}°C</p>
        <p>${day.day.condition.text}</p>
      </div>
    `;
  });
}

//not currently used
function saveCity(city) {
  let favs = JSON.parse(localStorage.getItem("favs")) || [];

  if (!favs.includes(city)) {
    favs.push(city);
    localStorage.setItem("favs", JSON.stringify(favs));
    showToast("Added to favourites", "success");
  } else {
    showToast("Already in favourites", "warning");
  }
}

document.getElementById("darkToggle").addEventListener("click", () => {
  document.body.classList.toggle("bg-gray-700");
  document.body.classList.toggle("text-white");

  document.body.classList.toggle("bg-white");
  document.body.classList.toggle("text-black");
});

