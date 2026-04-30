// ride.js – аренда велосипедов (Чита)
// Попап велосипеда: название, ID, кнопка "Выбрать"
// Попап парковки: только "Парковка" и адрес, без кнопки

let map;
let currentBikeData = null;
let rideInterval = null;
let rideStartTime = null;
let selectedTariffPrice = 30;
let isRideActive = false;
let pendingBikeData = null;

// Иконки Leaflet
const bikeIcon = L.icon({
    iconUrl: 'css/img/icons/bike-on-map.png',
    iconSize: [30, 35],
    iconAnchor: [15, 30],
    popupAnchor: [0, -30]
});

const parkIcon = L.icon({
    iconUrl: 'css/img/icons/parking.svg',
    iconSize: [24, 24],
    iconAnchor: [12, 24],
    popupAnchor: [0, -20]
});

// ---------- Вспомогательные функции ----------
function setPanelOpen(open) {
    if (open) document.body.classList.add('panel-open');
    else document.body.classList.remove('panel-open');
    // Пересчитываем размер карты при изменении состояния панели
    if (map) map.invalidateSize();
}

function setRideActive(active) {
    if (active) document.body.classList.add('ride-active');
    else document.body.classList.remove('ride-active');
}

function closeAllPanels() {
    document.getElementById('bike-info-panel').style.display = 'none';
    document.getElementById('ride-panel').style.display = 'none';
    document.getElementById('map-overlay').style.display = 'none';
    setPanelOpen(false);
    if (map) map.invalidateSize(); // дополнительная гарантия
}

function openBikeInfo(name, number, img) {
    if (isRideActive) return;
    currentBikeData = { name, number, img };
    document.getElementById('bike-name').innerText = name;
    document.getElementById('bike-number').innerText = '#' + number;
    document.getElementById('bike-img').src = img;
    document.getElementById('bike-info-panel').style.display = 'block';
    document.getElementById('map-overlay').style.display = 'block';
    setPanelOpen(true);
    if (map) map.invalidateSize(); // карта могла изменить размер из-за появления панели
}

function openParkingInfo(address) {
    if (isRideActive) return;
    alert(`Парковка: ${address}`);
}

// ---------- Случайное смещение велосипеда от парковки ----------
function getRandomOffset() {
    return (Math.random() - 0.5) * 0.0006;
}

// ---------- Инициализация карты ----------
function initMap() {
    map = L.map('map').setView([52.0333, 113.5000], 13);
    L.tileLayer('https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OSM</a> &copy; CartoDB',
        subdomains: 'abcd',
        maxZoom: 19
    }).addTo(map);

    // Пересчёт карты при изменении размеров окна (важно для DevTools)
    window.addEventListener('resize', () => {
        if (map) map.invalidateSize();
    });

    // --- ПАРКОВКИ (реальные адреса и координаты в Чите) ---
    const parks = [
        { lat: 52.033497, lng: 113.500843, address: 'Площадь Ленина' },
        { lat: 52.0387, lng: 113.5026, address: '"ГПОУ ЧТОТиБ", ул. Бабушкина, 66' },
        { lat: 52.0312, lng: 113.5045, address: 'Театральная Площадь' },
        { lat: 52.0408, lng: 113.5242, address: 'Парк "СибВО", ул. Кайдаловская, 24' },
        { lat: 52.04444, lng: 113.470552, address: 'Парк Победы' },
        { lat: 52.021474, lng: 113.513151, address: 'Музей декабристов, ул. Декабристов, 3б' },
        { lat: 52.0356, lng: 113.5092, address: '"Карибы", ул. Бабушкина, 113А' },
        { lat: 52.0418, lng: 113.4912, address: 'ТЦ "Столица", ул. Генерала Белика, 1' },
        { lat: 52.028422, lng: 113.495, address: 'Привокзальная площадь (Чита-2)' },
        { lat: 52.0652, lng: 113.4956, address: 'ТРЦ "Макси", ул. Шилова, 100' },
        { lat: 52.0456, lng: 113.5115, address: 'Кинотеатр "Россия", ул. Бутина, 66' },
        { lat: 52.0478, lng: 113.5047, address: 'ТЦ "Аврора"' },
    ];

    // --- Отображаем парковки (попап без кнопки) ---
    parks.forEach(park => {
        const marker = L.marker([park.lat, park.lng], { icon: parkIcon }).addTo(map);
        const popupContent = `
            <div>
                <div class="parking-title">Парковка</div>
                <div class="parking-address">${park.address}</div>
            </div>
        `;
        marker.bindPopup(popupContent);
    });

    // --- Генерация велосипедов со смещением и свободными парковками ---
    const bikeTypes = ['Прогулочный', 'Горный', 'Семейный'];
    const bikeImages = {
        'Прогулочный': 'css/img/bike-walk.jpg',
        'Горный': 'css/img/bike-speed.jpg',
        'Семейный': 'css/img/bike-family.jpg'
    };

    const allBikes = [];

    parks.forEach((park, idx) => {
    let numBikes = 0;
    const rand = Math.random();
    // Новое распределение: 10% – 0 велосипедов, 40% – 1, 50% – 2
    // Среднее = 1.4 (было 1.3), максимум – 2
    if (rand < 0.1) numBikes = 0;
    else if (rand < 0.5) numBikes = 1;
    else numBikes = 2;

    for (let i = 0; i < numBikes; i++) {
        const latOffset = getRandomOffset();
        const lngOffset = getRandomOffset();
        const bikeLat = park.lat + latOffset;
        const bikeLng = park.lng + lngOffset;

        const bikeType = bikeTypes[Math.floor(Math.random() * bikeTypes.length)];
        const bikeNumber = String(idx + 1).padStart(2, '0') + String(i + 1).padStart(3, '0');

        allBikes.push({
            lat: bikeLat,
            lng: bikeLng,
            name: bikeType,
            number: bikeNumber,
            img: bikeImages[bikeType]
        });
    }
});

    // --- Отображаем велосипеды (с кнопкой "Выбрать") ---
    allBikes.forEach(bike => {
        const marker = L.marker([bike.lat, bike.lng], { icon: bikeIcon }).addTo(map);
        const popupContent = `
            <div>
                <div class="bike-name">${bike.name}</div>
                <div class="bike-id">ID: ${bike.number}</div>
                <button class="select-bike-btn">Выбрать</button>
            </div>
        `;
        marker.bindPopup(popupContent);
        marker.on('popupopen', () => {
            const btn = document.querySelector('.select-bike-btn');
            if (btn && !btn._listenerAttached) {
                btn._listenerAttached = true;
                btn.addEventListener('click', (e) => {
                    e.preventDefault();
                    pendingBikeData = { name: bike.name, number: bike.number, img: bike.img };
                    map.closePopup();
                    document.getElementById('screen-map').style.display = 'none';
                    document.getElementById('screen-scan').style.display = 'block';
                    setPanelOpen(true);
                });
            }
        });
    });
}

// ---------- Тарифы ----------
function initTariffSelection() {
    const tariffCards = document.querySelectorAll('.tariff-card');
    tariffCards.forEach(card => {
        card.addEventListener('click', () => {
            tariffCards.forEach(c => c.classList.remove('active'));
            card.classList.add('active');
            selectedTariffPrice = parseInt(card.getAttribute('data-price'));
        });
    });
}

// ---------- Таймер поездки ----------
function updateRideDisplay() {
    if (!rideStartTime) return;
    const elapsed = Math.floor((Date.now() - rideStartTime) / 1000);
    const minutes = Math.floor(elapsed / 60);
    const seconds = elapsed % 60;
    const timeStr = `00:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    document.getElementById('timer-value').innerText = timeStr;
    const cost = selectedTariffPrice + minutes * 4;
    document.getElementById('timer-cost').innerText = `= ${cost} руб.`;
    const miniTime = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    document.getElementById('mini-timer-value').innerText = miniTime;
    document.getElementById('mini-timer-cost').innerText = `${cost} руб`;
}

function startRide() {
    if (!currentBikeData) return;
    isRideActive = true;
    setRideActive(true);
    document.getElementById('ride-bike-name').innerText = currentBikeData.name;
    document.getElementById('ride-bike-number').innerText = '#' + currentBikeData.number;
    document.getElementById('ride-bike-img').src = currentBikeData.img;
    closeAllPanels();
    document.getElementById('ride-panel').style.display = 'block';
    document.getElementById('map-overlay').style.display = 'block';
    setPanelOpen(true);
    document.getElementById('mini-timer').style.display = 'flex';
    if (rideInterval) clearInterval(rideInterval);
    rideStartTime = Date.now();
    updateRideDisplay();
    rideInterval = setInterval(updateRideDisplay, 1000);
    if (map) map.invalidateSize(); // пересчёт карты после открытия панели
}

function endRide() {
    if (rideInterval) clearInterval(rideInterval);
    rideInterval = null;
    rideStartTime = null;
    isRideActive = false;
    setRideActive(false);
    closeAllPanels();
    document.getElementById('mini-timer').style.display = 'none';
    if (map) map.invalidateSize(); // пересчёт после закрытия
}

function openRidePanelFromMini() {
    if (!rideStartTime) return;
    document.getElementById('ride-panel').style.display = 'block';
    document.getElementById('map-overlay').style.display = 'block';
    setPanelOpen(true);
    if (map) map.invalidateSize();
}

// ---------- Обработчики ----------
function initEventListeners() {
    document.getElementById('global-close-btn')?.addEventListener('click', closeAllPanels);
    document.getElementById('close-scan-btn')?.addEventListener('click', () => {
        document.getElementById('screen-scan').style.display = 'none';
        document.getElementById('screen-map').style.display = 'block';
        setPanelOpen(false);
        pendingBikeData = null;
        if (map) map.invalidateSize();
    });
    document.getElementById('map-overlay')?.addEventListener('click', closeAllPanels);

    document.getElementById('btn-scan-main')?.addEventListener('click', () => {
        if (isRideActive) return;
        document.getElementById('screen-map').style.display = 'none';
        document.getElementById('screen-scan').style.display = 'block';
        setPanelOpen(true);
        if (map) map.invalidateSize();
    });

    document.getElementById('btn-scan-confirm')?.addEventListener('click', () => {
        if (pendingBikeData) {
            openBikeInfo(pendingBikeData.name, pendingBikeData.number, pendingBikeData.img);
            pendingBikeData = null;
        } else {
            openBikeInfo('Прогулочный', '957068', 'css/img/bike-walk.jpg');
        }
        document.getElementById('screen-scan').style.display = 'none';
        document.getElementById('screen-map').style.display = 'block';
    });

    document.querySelectorAll('.nav-item').forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            const target = item.getAttribute('data-screen');
            if (target === 'map') {
                document.getElementById('screen-map').style.display = 'block';
                document.getElementById('screen-scan').style.display = 'none';
                if (!isRideActive && document.getElementById('bike-info-panel').style.display !== 'block' && document.getElementById('ride-panel').style.display !== 'block') {
                    setPanelOpen(false);
                }
                if (map) map.invalidateSize();
            } else if (target === 'profile') {
                window.location.href = 'profile.html';
            } 
        });
    });

    document.getElementById('btn-start-ride')?.addEventListener('click', startRide);
    document.getElementById('btn-end-ride')?.addEventListener('click', endRide);
    document.getElementById('mini-timer')?.addEventListener('click', openRidePanelFromMini);

    document.querySelectorAll('.menu-link, .help-link').forEach(link => {
        link.addEventListener('click', () => console.log('Помощь/сломан велосипед'));
    });
}

window.addEventListener('load', () => {
    initMap();
    initTariffSelection();
    initEventListeners();
});