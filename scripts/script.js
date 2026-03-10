let currentDate = new Date(); // Текущий отображаемый месяц
let currentMonth = currentDate.getMonth();
let currentYear = currentDate.getFullYear();
const months = [
    "Январь", "Февраль", "Март", "Апрель", "Май", "Июнь",
    "Июль", "Август", "Сентябрь", "Октябрь", "Ноябрь", "Декабрь"
];
// --- Функции для работы с данными (localStorage) ---

/**
 * Получить все записи из localStorage.
 * @returns {object} Объект с данными или пустой объект, если данных нет.
 */
function getFoodLog() {
    const log = localStorage.getItem('foodLog');
    return log ? JSON.parse(log) : {};
}

/**
 * Сохранить объект с данными в localStorage.
 * @param {object} data - Объект для сохранения.
 */
function saveFoodLog(data) {
    localStorage.setItem('foodLog', JSON.stringify(data));
}

/**
 * Получить суммарные калории и белки за конкретный день.
 * @param {string} dateKey - Ключ даты в формате 'YYYY-MM-DD'.
 * @returns {object} Объект с итогами { totalCalories, totalProtein }.
 */
function getDailySummary(dateKey) {
     const log = getFoodLog();
    const dayData = log[dateKey] || [];
    let totalCalories = 0;
    let totalProtein = 0;

    dayData.forEach(item => {
        totalCalories += item.calories || 0;
        totalProtein += item.protein || 0;
    });

    return { totalCalories, totalProtein };
}

// --- Функция для рендера календаря ---

function renderCalendar() {
    const daysGrid = document.getElementById('daysGrid');
    const monthYearDisplay = document.getElementById('currentMonthYear');
    
    // Обновляем заголовок
    monthYearDisplay.textContent = `${months[currentMonth]} ${currentYear}`;

    // Очищаем сетку
    daysGrid.innerHTML = '';

    // Определяем первый день месяца (день недели)
    // getDay() возвращает 0 (вс) - 6 (сб). Нам нужно Пн = 0.
    // Сделаем Пн = 0, Вс = 6
    let firstDayOfMonth = new Date(currentYear, currentMonth, 1).getDay();
    // Корректировка: если воскресенье (0), то ставим 6, иначе сдвигаем на 1 назад (т.к. Пн - первый)
    if (firstDayOfMonth === 0) {
        firstDayOfMonth = 6; // Воскресенье
    } else {
        firstDayOfMonth -= 1; // Пн,Вт,Ср,Чт,Пт,Сб становятся 0,1,2,3,4,5
    }

    // Количество дней в месяце
    const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();

    // Количество дней из предыдущего месяца для заполнения пустот
    const prevMonthDays = new Date(currentYear, currentMonth, 0).getDate(); // Дней в прошлом месяце

    // 1. Добавляем "пустые" ячейки для дней предыдущего месяца (чтобы сетка не съезжала)
    for (let i = 0; i < firstDayOfMonth; i++) {
        const emptyCell = document.createElement('div');
        emptyCell.className = 'day-cell empty';
        // Можно показать число предыдущего месяца
        // const dayNumber = prevMonthDays - firstDayOfMonth + i + 1;
        // emptyCell.textContent = dayNumber; // если хочешь видеть числа прошлого месяца
        daysGrid.appendChild(emptyCell);
    }

    // 2. Добавляем ячейки для текущего месяца
    for (let day = 1; day <= daysInMonth; day++) {
        const cell = document.createElement('div');
        cell.className = 'day-cell';
        
        // Формируем ключ даты (например, '2024-05-20')
        const dateKey = `${currentYear}-${String(currentMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
        
        // Получаем сводку за этот день
        const summary = getDailySummary(dateKey);
        
        // Внутренности ячейки
        cell.innerHTML = `
            <span class="day-number">${day}</span>
            ${summary.totalCalories > 0 ? 
            `<span class="day-summary">
            ${summary.totalCalories} ккал<br>
            ${summary.totalProtein}г белка
        </span>` 
        : ''
    }
`;
        
        // Добавляем обработчик клика для перехода на страницу дня
        cell.addEventListener('click', () => {
            window.location.href = `day.html?date=${dateKey}`;
        });
        
        daysGrid.appendChild(cell);
    }

    // Можно добавить немного ячеек следующего месяца, чтобы сетка была ровной, но это опционально.
}

// --- Слушатели событий для кнопок переключения месяца ---
document.getElementById('prevMonthBtn').addEventListener('click', () => {
    currentMonth--;
    if (currentMonth < 0) {
        currentMonth = 11;
        currentYear--;
    }
    renderCalendar();
});

document.getElementById('nextMonthBtn').addEventListener('click', () => {
    currentMonth++;
    if (currentMonth > 11) {
        currentMonth = 0;
        currentYear++;
    }
    renderCalendar();
});

// --- Запуск при загрузке страницы ---
renderCalendar();