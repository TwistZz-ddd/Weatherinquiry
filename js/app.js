const searchBtn = document.getElementById("search");
const cityInput = document.getElementById("city");
const weatherCard = document.getElementById("weatherCard");
const loading = document.getElementById("loading");

cityInput.addEventListener("keyup", (e) => {
  if (e.key === "Enter") getWeather();
});
searchBtn.addEventListener("click", getWeather);

async function getWeather() {
  const city = cityInput.value.trim();
  if (!city) return alert("请输入城市名称");

  loading.style.display = "block";
  weatherCard.style.display = "none";

  try {
    const geoRes = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${city}&count=1&language=zh&format=json`);
    const geoData = await geoRes.json();

    if (!geoData.results || geoData.results.length === 0) {
      throw new Error("未找到该城市，请检查名称");
    }

    const { latitude, longitude, name, country } = geoData.results[0];

    const weatherRes = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,wind_speed_10m&hourly=temperature_2m&timezone=Asia/Shanghai`);
    const weatherData = await weatherRes.json();
    const current = weatherData.current;

    document.getElementById("cityName").innerText = `${name}, ${country}`;
    document.getElementById("temp").innerText = `${Math.round(current.temperature_2m)}°C`;
    document.getElementById("desc").innerText = getWeatherText(current.weather_code);
    document.getElementById("humidity").innerText = `${current.relative_humidity_2m}%`;
    document.getElementById("wind").innerText = `${current.wind_speed_10m} km/h`;

    document.getElementById("weatherIcon").src = getWeatherIcon(current.weather_code);

    loading.style.display = "none";
    weatherCard.style.display = "block";

  } catch (err) {
    loading.style.display = "none";
    alert(err.message);
  }
}

function getWeatherText(code) {
  const map = {
    0: "晴朗", 1: "晴", 2: "少云", 3: "多云",
    45: "雾", 48: "雾凇",
    51: "小雨", 53: "中雨", 55: "大雨",
    61: "小雨", 63: "中雨", 65: "大雨",
    71: "小雪", 73: "中雪", 75: "大雪",
    95: "雷暴", 96: "雷暴伴冰雹"
  };
  return map[code] || "未知";
}

function getWeatherIcon(code) {
  const baseUrl = "https://openweathermap.org/img/wn/";
  if (code === 0) return baseUrl + "01d@2x.png";
  if (code === 1 || code === 2) return baseUrl + "02d@2x.png";
  if (code === 3) return baseUrl + "03d@2x.png";
  if (code >= 45) return baseUrl + "50d@2x.png";
  if (code >= 51 && code <= 65) return baseUrl + "10d@2x.png";
  if (code >= 71 && code <= 75) return baseUrl + "13d@2x.png";
  if (code >= 95) return baseUrl + "11d@2x.png";
  return baseUrl + "03d@2x.png";
}