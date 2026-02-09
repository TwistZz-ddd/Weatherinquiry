const searchBtn = document.getElementById("search");
const cityInput = document.getElementById("city");
const weatherCard = document.getElementById("weatherCard");
const loading = document.getElementById("loading");
const enBtn = document.getElementById("En");

// 中文/英文配置
const langText = {
  zh: {
    title: "天气查询",
    placeholder: "输入城市 (如: 上海, Beijing)",
    humidityLabel: "湿度",
    windLabel: "风速",
    loading: "查询中...",
    weatherText: {
      0: "晴朗", 1: "晴", 2: "少云", 3: "多云",
      45: "雾", 48: "雾凇",
      51: "小雨", 53: "中雨", 55: "大雨",
      61: "小雨", 63: "中雨", 65: "大雨",
      71: "小雪", 73: "中雪", 75: "大雪",
      95: "雷暴", 96: "雷暴伴冰雹"
    },
    btnText: "切换"
  },
  en: {
    title: "Weather Query",
    placeholder: "Enter city (e.g: Shanghai, Beijing)",
    humidityLabel: "Humidity",
    windLabel: "Wind Speed",
    loading: "Loading...",
    weatherText: {
      0: "Clear Sky", 1: "Mainly Clear", 2: "Partly Cloudy", 3: "Overcast",
      45: "Fog", 48: "Rime Fog",
      51: "Light Drizzle", 53: "Moderate Drizzle", 55: "Dense Drizzle",
      61: "Light Rain", 63: "Moderate Rain", 65: "Heavy Rain",
      71: "Light Snow", 73: "Moderate Snow", 75: "Heavy Snow",
      95: "Thunderstorm", 96: "Thunderstorm with Hail"
    },
    btnText: "Switch"
  }
};

// 当前语言状态默认为中文
let currentLang = "zh";

// 页面加载初始化
window.addEventListener("load", initLang);

// 初始化语言文本
function initLang() {
  updatePageText();
}

// 更新页面所有文本
function updatePageText() {
  const text = langText[currentLang];
  //更新按钮
  document.getElementById("En").innerText = text.btnText;
  // 更新标题
  document.querySelector("h1").innerHTML = `<i class="fas fa-cloud-sun"></</i> ${text.title}`;
  // 更新输入框的提示
  cityInput.placeholder = text.placeholder;
  // 更新湿度/风速的标签
  document.getElementById("humidityText").innerText = text.humidityLabel;
  document.getElementById("windText").innerText = text.windLabel;
  // 更新加载的提示
  loading.innerText = text.loading;
  // 更新按钮的文字
  enBtn.innerText = text.btnText;
  // 更新已显示的天气描述
  if (weatherCard.style.display === "block") {
    const weatherCode = parseInt(document.getElementById("weatherIcon").dataset.code || 0);
    document.getElementById("desc").innerText = text.weatherText[weatherCode] || (currentLang === "zh" ? "未知" : "Unknown");
  }
}

// 切换语言
enBtn.addEventListener("click", () => {
  currentLang = currentLang === "zh" ? "en" : "zh";
  updatePageText();
});

// 输入框回车查询
cityInput.addEventListener("keyup", (e) => {
  if (e.key === "Enter") getWeather();
});
// 搜索按钮查询
searchBtn.addEventListener("click", getWeather);

// 获取天气数据
async function getWeather() {
  const city = cityInput.value.trim();
  if (!city) {
    alert(currentLang === "zh" ? "请输入城市名称" : "Please enter a city name");
    return;
  }

  loading.style.display = "block";
  weatherCard.style.display = "none";

  try {
    // 获取城市的经纬度
    const geoRes = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${city}&count=1&language=${currentLang}&format=json`);
    const geoData = await geoRes.json();

    if (!geoData.results || geoData.results.length === 0) {
      throw new Error(currentLang === "zh" ? "未找到该城市，请检查名称" : "City not found, please check the name");
    }

    const { latitude, longitude, name, country } = geoData.results[0];

    // 获取天气数据
    const weatherRes = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,wind_speed_10m&hourly=temperature_2m&timezone=Asia/Shanghai`);
    const weatherData = await weatherRes.json();
    const current = weatherData.current;

    // 更新天气卡片
    document.getElementById("cityName").innerText = `${name}, ${country}`;
    document.getElementById("temp").innerText = `${Math.round(current.temperature_2m)}°C`;
    document.getElementById("desc").innerText = getWeatherText(current.weather_code);
    document.getElementById("humidity").innerText = `${current.relative_humidity_2m}%`;
    document.getElementById("wind").innerText = `${current.wind_speed_10m} km/h`;

    //语言切换
    document.getElementById("weatherIcon").src = getWeatherIcon(current.weather_code);
    document.getElementById("weatherIcon").dataset.code = current.weather_code;

    // 显示卡片
    loading.style.display = "none";
    weatherCard.style.display = "block";

  } catch (err) {
    loading.style.display = "none";
    alert(err.message);
  }
}

// 根据天气代码获取对应的语言描述
function getWeatherText(code) {
  return langText[currentLang].weatherText[code] || (currentLang === "zh" ? "未知" : "Unknown");
}

// 根据天气代码获取图标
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