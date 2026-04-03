// ─── CONFIG ──────────────────────────────────────────────────────────────────
const DEMO_MODE = false;            // set false + add key for real data
const API_KEY   = '755de8809ff60ed027e5d3718e835884';
// ─────────────────────────────────────────────────────────────────────────────

// Maps OpenWeather condition codes → emoji
function conditionIcon(id, isDay = true) {
  if (id >= 200 && id < 300) return '⛈️';
  if (id >= 300 && id < 400) return '🌦️';
  if (id >= 500 && id < 510) return isDay ? '🌧️' : '🌧️';
  if (id === 511)             return '🌨️';
  if (id >= 520 && id < 600) return '🌦️';
  if (id >= 600 && id < 700) return '❄️';
  if (id === 701 || id === 741) return '🌫️';
  if (id >= 700 && id < 800) return '🌁';
  if (id === 800)             return isDay ? '☀️' : '🌙';
  if (id === 801)             return isDay ? '🌤️' : '🌤️';
  if (id === 802)             return '⛅';
  if (id >= 803)              return '☁️';
  return '🌡️';
}

// Body theme based on condition + day/night
function getTheme(id, isDay) {
  if (!isDay) return 'night';
  if (id >= 200 && id < 300) return 'stormy';
  if (id >= 300 && id < 600) return 'rainy';
  if (id >= 600 && id < 700) return 'snowy';
  if (id >= 700 && id < 800) return 'foggy';
  if (id === 800 || id === 801) return 'sunny';
  return 'cloudy';
}

const THEMES = ['sunny','cloudy','rainy','stormy','snowy','night','foggy'];
function applyTheme(theme) {
  document.body.classList.remove(...THEMES);
  document.body.classList.add(theme);
}

// ── CLOCK ────────────────────────────────────────────────────────────────────
let clockInterval = null;
let currentOffset = null; // UTC offset in seconds

function startClock(utcOffsetSeconds) {
  currentOffset = utcOffsetSeconds;
  if (clockInterval) clearInterval(clockInterval);
  function tick() {
    const nowUTC   = Date.now() + (new Date().getTimezoneOffset() * 60000);
    const local    = new Date(nowUTC + utcOffsetSeconds * 1000);
    const h        = String(local.getHours()).padStart(2, '0');
    const m        = String(local.getMinutes()).padStart(2, '0');
    const s        = String(local.getSeconds()).padStart(2, '0');
    document.getElementById('time-ticker').textContent = `${h}:${m}:${s}`;

    const days  = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
    const months= ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
    document.getElementById('local-date').textContent =
      `${days[local.getDay()]}, ${local.getDate()} ${months[local.getMonth()]} ${local.getFullYear()}`;
  }
  tick();
  clockInterval = setInterval(tick, 1000);
}

// ── RENDER ───────────────────────────────────────────────────────────────────
function renderWeather(data) {
  document.getElementById('error-msg').style.display = 'none';
  document.getElementById('loading-msg').style.display = 'none';

  const isDay = data.isDay !== undefined ? data.isDay : true;
  const icon  = conditionIcon(data.conditionId || 800, isDay);
  const theme = getTheme(data.conditionId || 800, isDay);
  applyTheme(theme);

  document.getElementById('city-display').textContent      = data.city;
  document.getElementById('main-icon').textContent         = icon;
  document.getElementById('temp-display').innerHTML        = data.temp + '<span>°C</span>';
  document.getElementById('condition-display').textContent = data.condition;
  document.getElementById('humidity').textContent          = data.humidity + '%';
  document.getElementById('wind').textContent              = data.wind + ' km/h';
  document.getElementById('feels').textContent             = data.feels + '°C';
  document.getElementById('visibility').textContent        = data.visibility ? data.visibility + ' km' : 'N/A';

  document.getElementById('weather-card').classList.remove('hidden');
  document.getElementById('weather-card').style.display = '';

  startClock(data.utcOffset);

  if (data.forecast && data.forecast.length) {
    document.getElementById('forecast-grid').innerHTML = data.forecast.map(f => {
      const fIcon = conditionIcon(f.conditionId, true);
      return `<div class="day-card">
        <div class="day-name">${f.day}</div>
        <div class="day-icon-big">${fIcon}</div>
        <div class="day-condition">${f.condition}</div>
        <div class="day-temps">
          <span class="day-high">${f.high}°</span>
          <span class="day-low">${f.low}°</span>
        </div>
      </div>`;
    }).join('');
    document.getElementById('forecast-section').classList.remove('hidden');
    document.getElementById('forecast-section').style.display = '';
  }
}

function showError(msg) {
  const el = document.getElementById('error-msg');
  el.textContent = msg;
  el.style.display = 'block';
  document.getElementById('loading-msg').style.display = 'none';
  document.getElementById('weather-card').classList.add('hidden');
  document.getElementById('forecast-section').classList.add('hidden');
}

// ── DEMO DATA ─────────────────────────────────────────────────────────────────
const MOCK = {
  london:    { city:'London, GB',     temp:14, feels:11, humidity:72, wind:18, visibility:8,  condition:'overcast clouds',  conditionId:804, utcOffset:3600,   isDay:true,  forecast:[{day:'Tue',conditionId:500,condition:'light rain',high:13,low:9},{day:'Wed',conditionId:802,condition:'few clouds',high:15,low:10},{day:'Thu',conditionId:800,condition:'clear sky',high:17,low:11},{day:'Fri',conditionId:801,condition:'clear sky',high:19,low:12},{day:'Sat',conditionId:803,condition:'broken clouds',high:16,low:10}]},
  paris:     { city:'Paris, FR',      temp:18, feels:16, humidity:60, wind:12, visibility:10, condition:'partly cloudy',     conditionId:802, utcOffset:7200,   isDay:true,  forecast:[{day:'Tue',conditionId:802,condition:'few clouds',high:18,low:13},{day:'Wed',conditionId:800,condition:'clear sky',high:21,low:14},{day:'Thu',conditionId:800,condition:'sunny',high:23,low:15},{day:'Fri',conditionId:500,condition:'light rain',high:19,low:13},{day:'Sat',conditionId:802,condition:'partly cloudy',high:17,low:12}]},
  tokyo:     { city:'Tokyo, JP',      temp:22, feels:21, humidity:65, wind:8,  visibility:10, condition:'clear sky',         conditionId:800, utcOffset:32400,  isDay:true,  forecast:[{day:'Tue',conditionId:800,condition:'clear sky',high:23,low:17},{day:'Wed',conditionId:801,condition:'few clouds',high:24,low:18},{day:'Thu',conditionId:500,condition:'light rain',high:20,low:16},{day:'Fri',conditionId:501,condition:'moderate rain',high:18,low:15},{day:'Sat',conditionId:802,condition:'partly cloudy',high:21,low:16}]},
  'new york':{ city:'New York, US',   temp:9,  feels:6,  humidity:55, wind:22, visibility:16, condition:'clear sky',         conditionId:800, utcOffset:-14400, isDay:true,  forecast:[{day:'Tue',conditionId:800,condition:'clear sky',high:10,low:3},{day:'Wed',conditionId:801,condition:'few clouds',high:12,low:5},{day:'Thu',conditionId:500,condition:'light rain',high:8,low:4},{day:'Fri',conditionId:802,condition:'cloudy',high:11,low:5},{day:'Sat',conditionId:800,condition:'sunny',high:14,low:6}]},
  mumbai:    { city:'Mumbai, IN',     temp:33, feels:38, humidity:80, wind:14, visibility:5,  condition:'haze',               conditionId:721, utcOffset:19800,  isDay:true,  forecast:[{day:'Tue',conditionId:721,condition:'haze',high:34,low:27},{day:'Wed',conditionId:802,condition:'few clouds',high:33,low:26},{day:'Thu',conditionId:500,condition:'light rain',high:31,low:25},{day:'Fri',conditionId:501,condition:'moderate rain',high:29,low:24},{day:'Sat',conditionId:500,condition:'light rain',high:30,low:25}]},
  kolkata:   { city:'Kolkata, IN',    temp:35, feels:40, humidity:78, wind:10, visibility:6,  condition:'hot and hazy',       conditionId:721, utcOffset:19800,  isDay:true,  forecast:[{day:'Tue',conditionId:721,condition:'haze',high:36,low:28},{day:'Wed',conditionId:802,condition:'few clouds',high:34,low:27},{day:'Thu',conditionId:500,condition:'light rain',high:32,low:26},{day:'Fri',conditionId:501,condition:'moderate rain',high:30,low:25},{day:'Sat',conditionId:802,condition:'partly cloudy',high:33,low:26}]},
  sydney:    { city:'Sydney, AU',     temp:24, feels:23, humidity:58, wind:16, visibility:12, condition:'sunny intervals',    conditionId:801, utcOffset:36000,  isDay:true,  forecast:[{day:'Tue',conditionId:800,condition:'sunny',high:26,low:18},{day:'Wed',conditionId:801,condition:'few clouds',high:25,low:17},{day:'Thu',conditionId:802,condition:'cloudy',high:22,low:16},{day:'Fri',conditionId:500,condition:'light rain',high:19,low:15},{day:'Sat',conditionId:800,condition:'clear sky',high:23,low:17}]},
  dubai:     { city:'Dubai, AE',      temp:38, feels:41, humidity:40, wind:20, visibility:9,  condition:'clear sky',          conditionId:800, utcOffset:14400,  isDay:true,  forecast:[{day:'Tue',conditionId:800,condition:'clear sky',high:39,low:28},{day:'Wed',conditionId:800,condition:'sunny',high:40,low:29},{day:'Thu',conditionId:801,condition:'few clouds',high:38,low:27},{day:'Fri',conditionId:800,condition:'clear sky',high:39,low:28},{day:'Sat',conditionId:800,condition:'sunny',high:41,low:30}]},
};

// ── FETCH (REAL API) ──────────────────────────────────────────────────────────
async function fetchWeather() {
  const city = document.getElementById('city-input').value.trim();
  if (!city) return;

  document.getElementById('error-msg').style.display = 'none';
  document.getElementById('loading-msg').style.display = 'block';
  document.getElementById('weather-card').classList.add('hidden');
  document.getElementById('forecast-section').classList.add('hidden');

  if (DEMO_MODE) {
    await new Promise(r => setTimeout(r, 500));
    const key   = city.toLowerCase();
    const match = Object.keys(MOCK).find(k => key.includes(k) || k.includes(key));
    if (match) { renderWeather(MOCK[match]); }
    else { showError(`No demo data for "${city}". Try: London, Paris, Tokyo, New York, Mumbai, Kolkata, Sydney, Dubai`); }
    return;
  }

  try {
    // Current weather
    const wRes  = await fetch(`https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(city)}&appid=${API_KEY}&units=metric`);
    const wData = await wRes.json();
    if (!wRes.ok) { showError(wData.message || 'City not found.'); return; }

    // 5-day forecast (3-hour intervals → group by day)
    const fRes  = await fetch(`https://api.openweathermap.org/data/2.5/forecast?q=${encodeURIComponent(city)}&appid=${API_KEY}&units=metric`);
    const fData = await fRes.json();

    // Group forecast by day — pick midday reading per day, skip today
    const dayMap = {};
    const todayStr = new Date().toDateString();
    fData.list.forEach(item => {
      const d   = new Date(item.dt * 1000);
      const key = d.toDateString();
      if (key === todayStr) return;
      if (!dayMap[key]) dayMap[key] = [];
      dayMap[key].push(item);
    });

    const dayNames = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
    const forecast = Object.entries(dayMap).slice(0, 5).map(([dateStr, items]) => {
      const highs = items.map(i => i.main.temp_max);
      const lows  = items.map(i => i.main.temp_min);
      const mid   = items[Math.floor(items.length / 2)];
      return {
        day:         dayNames[new Date(dateStr).getDay()],
        conditionId: mid.weather[0].id,
        condition:   mid.weather[0].description,
        high:        Math.round(Math.max(...highs)),
        low:         Math.round(Math.min(...lows)),
      };
    });

    const sunriseUTC = wData.sys.sunrise;
    const sunsetUTC  = wData.sys.sunset;
    const nowUTC     = Math.floor(Date.now() / 1000);
    const isDay      = nowUTC > sunriseUTC && nowUTC < sunsetUTC;

    renderWeather({
      city:        `${wData.name}, ${wData.sys.country}`,
      temp:        Math.round(wData.main.temp),
      feels:       Math.round(wData.main.feels_like),
      humidity:    wData.main.humidity,
      wind:        Math.round(wData.wind.speed * 3.6),
      visibility:  wData.visibility ? Math.round(wData.visibility / 1000) : null,
      condition:   wData.weather[0].description,
      conditionId: wData.weather[0].id,
      utcOffset:   wData.timezone,
      isDay,
      forecast,
    });

  } catch (e) {
    showError('Something went wrong. Check your API key and try again.');
  }
}

document.getElementById('city-input').addEventListener('keydown', e => {
  if (e.key === 'Enter') fetchWeather();
});

fetchWeather();