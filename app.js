// ---------------------------
// API Ключ и URL
// ---------------------------
const API_KEY = "4d29371071b3ca6fc6d37e71707a0431"; // Замени с твоя ключ
const API_URL = `https://api.metalpriceapi.com/v1/gasoline/latest?apikey=${API_KEY}&base=BGN`;

// ---------------------------
// Валутен курс
// ---------------------------
let currentCurrency = "BGN";
const exchangeRate = 0.51; // 1 BGN = 0.51 EUR

// ---------------------------
// Глобални масиви за графиката
// ---------------------------
let historyA95 = [];
let historyA98 = [];
let historyDiesel = [];
let historyLabels = [];

const ctx = document.getElementById('fuelChart').getContext('2d');
const fuelChart = new Chart(ctx, {
  type: 'line',
  data: {
    labels: historyLabels,
    datasets: [
      { label: 'A95', data: historyA95, borderColor: '#22c55e', fill: false },
      { label: 'A98', data: historyA98, borderColor: '#facc15', fill: false },
      { label: 'Дизел', data: historyDiesel, borderColor: '#2563eb', fill: false }
    ]
  },
  options: {
    responsive: true,
    animation: { duration: 500 },
    scales: { y: { beginAtZero: false } }
  }
});

// ---------------------------
// Функция за динамично обновяване на графиката
// ---------------------------
function updateLiveChart(a95, a98, diesel) {
  const now = new Date().toLocaleTimeString();

  historyLabels.push(now);
  historyA95.push(a95);
  historyA98.push(a98);
  historyDiesel.push(diesel);

  if(historyLabels.length > 20){
    historyLabels.shift();
    historyA95.shift();
    historyA98.shift();
    historyDiesel.shift();
  }

  fuelChart.update();
}

// ---------------------------
// Функция за анимация на цените
// ---------------------------
function animatePrice(id) {
  const el = document.getElementById(id);
  el.classList.remove("animate");
  void el.offsetWidth; // reset animation
  el.classList.add("animate");
}

// ---------------------------
// Функция за обновяване на цените на страницата
// ---------------------------
function updatePrices(a95Value, a98Value, dieselValue) {
  if(currentCurrency === "EUR"){
    a95Value = (a95Value * exchangeRate).toFixed(2);
    a98Value = (a98Value * exchangeRate).toFixed(2);
    dieselValue = (dieselValue * exchangeRate).toFixed(2);
  } else {
    a95Value = a95Value.toFixed(2);
    a98Value = a98Value.toFixed(2);
    dieselValue = dieselValue.toFixed(2);
  }

  document.getElementById("a95").textContent = a95Value;
  document.getElementById("a98").textContent = a98Value;
  document.getElementById("diesel").textContent = dieselValue;

  animatePrice("a95");
  animatePrice("a98");
  animatePrice("diesel");

  updateLiveChart(parseFloat(a95Value), parseFloat(a98Value), parseFloat(dieselValue));
}

// ---------------------------
// Функция за вземане на цените от API
// ---------------------------
async function fetchFuelPrices() {
  try {
    const response = await fetch(API_URL);
    const data = await response.json();
    console.log("API Data:", data);

    // Адаптирай според API структура
    const a95Value = data.A95 || 2.50;
    const a98Value = data.A98 || 2.70;
    const dieselValue = data.Diesel || 2.60;

    updatePrices(a95Value, a98Value, dieselValue);

  } catch (error) {
    console.error("Грешка при API заявка:", error);
  }
}

// ---------------------------
// Бутоните за валута
// ---------------------------
document.getElementById("to-eur").addEventListener("click", () => {
  currentCurrency = "EUR";
  fetchFuelPrices();
});

document.getElementById("to-bgn").addEventListener("click", () => {
  currentCurrency = "BGN";
  fetchFuelPrices();
});

// ---------------------------
// Първоначално зареждане и автоматично обновяване
// ---------------------------
fetchFuelPrices();
setInterval(fetchFuelPrices, 60000); // всяка 1 минута
// ---------------------------
// Съществуващ код за цени и графика
// ---------------------------

// Твоят нов код за геолокация
function showLocalFuel() {
  const localBlock = document.getElementById("localFuel");

  if (navigator.geolocation) {
    navigator.geolocation.getCurrentPosition((position) => {
      const lat = position.coords.latitude;
      const lon = position.coords.longitude;

      // Фиктивни данни за демонстрация
      const cityName = "София"; 
      const cheapestFuel = "A95 - 2.45 BGN"; 

      localBlock.innerHTML = `
        Твоето местоположение: <strong>${cityName}</strong><br>
        Най-евтино гориво близо до теб: <strong>${cheapestFuel}</strong>
      `;
    }, (error) => {
      localBlock.textContent = "Геолокация не е разрешена.";
    });
  } else {
    localBlock.textContent = "Геолокация не е налична в браузъра.";
  }
}

// Извикване при зареждане на страницата
showLocalFuel();
// Обекти за последните цени
let lastPrices = {
  a95: null,
  a98: null,
  diesel: null
};

function updatePrices(a95Value, a98Value, dieselValue) {
  if(currentCurrency === "EUR"){
    a95Value = (a95Value * exchangeRate).toFixed(2);
    a98Value = (a98Value * exchangeRate).toFixed(2);
    dieselValue = (dieselValue * exchangeRate).toFixed(2);
  } else {
    a95Value = a95Value.toFixed(2);
    a98Value = a98Value.toFixed(2);
    dieselValue = dieselValue.toFixed(2);
  }

  // Актуализиране на текст
  document.getElementById("a95").textContent = a95Value;
  document.getElementById("a98").textContent = a98Value;
  document.getElementById("diesel").textContent = dieselValue;

  // Анимация на цените
  animatePrice("a95");
  animatePrice("a98");
  animatePrice("diesel");

  // Обновяване на стрелките
  updateArrow("a95", a95Value, lastPrices.a95);
  updateArrow("a98", a98Value, lastPrices.a98);
  updateArrow("diesel", dieselValue, lastPrices.diesel);

  // Запазваме текущите цени
  lastPrices.a95 = a95Value;
  lastPrices.a98 = a98Value;
  lastPrices.diesel = dieselValue;

  // Обновяване на графиката
  updateLiveChart(parseFloat(a95Value), parseFloat(a98Value), parseFloat(dieselValue));
}

// Функция за стрелките
function updateArrow(id, newValue, oldValue) {
  const el = document.getElementById(id);
  el.classList.remove("up", "down");

  if (oldValue === null) return; // първоначално няма стрелка

  if (newValue > oldValue) {
    el.classList.add("up");
  } else if (newValue < oldValue) {
    el.classList.add("down");
  }
}
