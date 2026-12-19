const STATIC_ROOT = "../../app/static/";
const WORDS = {
  navPredict:["Predict","Прогноз"], navData:["Data","Данные"], navColumns:["Columns","Столбцы"],
  navModels:["Models","Модели"], course:["Intro to Machine Learning · Group 12","Введение в машинное обучение · Группа 12"],
  heroContext:["Garment factory forecasting","Прогноз для швейного производства"],
  heroLine:["Predict","Прогноз"],
  heroEmphasis:["productivity.","продуктивности."],
  heroDescription:["Estimate how productive a garment factory team will be from the conditions of its shift.","Оцените продуктивность команды швейной фабрики по условиям её смены."],
  heroAction:["Try a prediction","Рассчитать прогноз"], yarnHint:["Drag to spin","Потяни, чтобы раскрутить"],
  scroll:["Scroll","Листай"], heroStats:["1,197 observations · 4 regression models","1 197 наблюдений · 4 модели регрессии"],
  workContext:["The workbench","Мастерская"], workTitle:["Knit a forecast.","Свяжем прогноз."],
  workDescription:["Set up a shift or start from one of the examples.","Задай параметры смены или начни с готового примера."],
  formTitle:["Shift details","Параметры смены"], examples:["Examples","Примеры"], sewingExample:["Sewing shift","Швейная смена"],
  finishingExample:["Finishing shift","Отделочная смена"], model:["Model","Модель"],
  knn:["KNN (k = 10) · Recommended","KNN (k = 10) · Рекомендуемая"],
  svr:["SVR (RBF kernel)","SVR (ядро RBF)"], tree:["Decision tree (max depth = 5)","Дерево решений (глубина 5)"],
  linear:["Linear regression","Линейная регрессия"], shiftStep:["Team & date","Команда и дата"],
  planStep:["The plan","План"], floorStep:["The shift","Работа цеха"],
  back:["Back","Назад"], next:["Next","Дальше"], predict:["Predict","Предсказать"], knitting:["Knitting…","Вяжу…"],
  retry:["Try again","Попробовать ещё раз"],
  trainingRange:["Training range","Диапазон обучения"],
  outsideTraining:["Outside the training data","Вне обучающей выборки"],
  trainingCaution:["The forecast may be less reliable.","Прогноз может быть менее надёжным."],
  prediction:["Predicted productivity","Прогноз продуктивности"], observed:["Actual in the dataset","Факт в датасете"], offBy:["model off by","ошибка модели"],
  loadedRow:["Dataset row loaded. Select Predict to compare with its recorded result.","Строка загружена. Нажми «Предсказать», чтобы сравнить с фактом."],
  starting:["Running the saved regression model.","Вычисляю прогноз по сохранённой модели."],
  timeout:["The connection timed out. Try Predict again.","Сервер не ответил вовремя. Попробуй ещё раз."],
  inputError:["Check the field values and try again.","Проверь значения полей и попробуй ещё раз."],
  idleToggle:["Include line downtime","Учесть простой линии"], perItem:["min / item","мин / изделие"],
  people:["people","чел."], minutes:["min","мин"], taka:["BDT","BDT"], pieces:["items","шт."],
  less:["Decrease","Уменьшить"], more:["Increase","Увеличить"],
  thoughtShift:["Which team is on today?","Какая команда сегодня работает?"],
  thoughtPlan:["What’s the target for this shift?","Какой план на эту смену?"],
  thoughtFloor:["Overtime or downtime? Let’s count it in.","Были переработки или простой? Учтём и это."],
  thoughtWorking:["A few more stitches…","Ещё пара петель…"], thoughtDone:["There we go!","Готово!"],
  thoughtIdle1:["Let me check these stitches.","Дай-ка проверю петли."],
  thoughtIdle2:["One row at a time.","Ряд за рядом."],
  dark:["Switch to dark theme","Включить тёмную тему"], light:["Switch to light theme","Включить светлую тему"],
  switchLanguage:["Switch to Russian","Переключить на английский"],
  research:["The research","Исследование"], modelsTitle:["Meet the models.","Сравнение моделей."],
  modelsDescription:["Trained on 957 records and evaluated on 240 held-out observations from the UCI garment employees dataset.","Обучение на 957 наблюдениях, оценка на 240 отдельных записях из набора UCI о швейном производстве."],
  metricsCaption:["Regression models on the same test split","Сравнение моделей на одной тестовой выборке"],
  whyTitle:["Why KNN?","Почему KNN?"], whyText:["It had the highest mean cross-validation R² and the lowest test MAE. It estimates productivity from the ten most similar observations.","У KNN самый высокий средний R² при кросс-валидации и самый низкий MAE на тесте. Прогноз строится по десяти наиболее похожим наблюдениям."],
  limitTitle:["Where it struggles","Ограничение"], limitText:["All four models tended to overestimate the least productive shifts.","Все четыре модели часто завышали прогноз для смен с самой низкой продуктивностью."],
  dataContext:["UCI dataset","Набор данных UCI"], dataTitle:["Shift records.","Журнал смен."],
  dataDescription:["Explore all 1,197 original observations. Open a row to populate the forecast form. A dash marks a missing value.","Все 1 197 исходных наблюдений. Нажми на дату, чтобы перенести строку в форму. Тире означает пропуск."],
  columnsContext:["Data dictionary","Словарь данных"], columnsTitle:["What each column means.","Что значит каждый столбец."],
  columnsDescription:["Fifteen source columns and the month derived from the date. The forecast target is actual_productivity.","Пятнадцать исходных столбцов и месяц, извлечённый из даты. Целевая переменная — actual_productivity."],
  searchLabel:["Search the dataset","Поиск по таблице"], searchPlaceholder:["Date, day, or team number","Дата, день недели или номер команды"],
  download:["Download CSV ↓","Скачать CSV ↓"], all:["All","Все"],
  previousPage:["← Previous","← Назад"], nextPage:["Next →","Дальше →"], page:["Page","Страница"],
  rows:["records","записей"], missing:["missing","пропущено"], wipMissing:["missing WIP values","пропусков WIP"],
  noRows:["No records match these filters.","По этим фильтрам ничего не найдено."],
  loading:["Loading the dataset…","Загружаю набор данных…"], dataError:["The dataset could not load. Use the CSV download to open it.","Таблица не загрузилась. Исходные данные доступны для скачивания в CSV."],
  category:["Category","Категория"], numeric:["Numeric","Число"], calendar:["Date","Дата"],
  derived:["Derived feature","Производный признак"], target:["Prediction target","Целевая переменная"],
  sewing:["Sewing","Шитьё"], finishing:["Finishing","Отделка"],
  sewingDetail:["Garment assembly","Пошив изделий"], finishingDetail:["Finishing & packing","Отделка и упаковка"],
  zeroChanges:["None","Без смен"], oneChange:["One","Одна"], twoChanges:["Two","Две"],
  colDepartment:["Department","Цех"], colTeam:["Team","Команда"],
};

Object.assign(WORDS, {
  skip:["Skip to content","К содержанию"], navForecast:["Forecast","Прогноз"],
  mainNav:["Main navigation","Основная навигация"], menu:["Menu","Меню"],
  action:["Make a forecast","Сделать прогноз"], pill:["Intro to ML final, group 12","Введение в ML, группа 12"],
  returnForecast:["Back to the forecast","Вернуться к прогнозу"],
  pillMuted:["See the four models","Все четыре модели"], h1:["Forecast a garment team's day","Прогноз продуктивности швейной бригады"],
  lead:["Pick a team, its day and its target. Compare the predicted productivity with the daily target.","Выбери бригаду, день и план. Сравни прогноз продуктивности с целью на день."],
  browse:["Browse the data","Посмотреть данные"], winRecent:["Recent forecasts","Недавние прогнозы"],
  winTool:["Finding the 10 most similar days","Ищем 10 самых похожих смен"],
  fcH:["Make a forecast.","Сделай прогноз."], fcM:["Granny knits the answer.","Бабушка свяжет результат."],
  appAria:["Forecast workbench","Мастерская прогнозов"], start:["Start from","Начать с"],
  customExample:["Custom","Свои параметры"], edit:["Edit the inputs","Изменить данные"],
  shiftStep:["Team and day","Бригада и день"], floorStep:["On the floor","В цеху"],
  shiftStepShort:["Team","Смена"], planStepShort:["Plan","План"], floorStepShort:["Floor","Цех"],
  mdH:["Four models, one test set.","Четыре модели, одна тестовая выборка."],
  mdM:["KNN misses by 8.9 points on a usual day.","Средняя абсолютная ошибка KNN — 8,9 пункта."],
  trainingSplit:["We trained all four models on 957 records and evaluated them on the same 240 held-out records.","Мы обучили все четыре модели на 957 записях и проверили их на одних и тех же 240 записях из тестовой выборки."],
  howH:["The pipeline behind Predict.","Как работает прогноз."], howM:["One pipeline for all four models.","Одна схема для четырёх моделей."],
  pipeAria:["The prediction pipeline in six steps","Шесть этапов прогноза"],
  dtH:["1,197 factory records.","1 197 записей о работе бригад."],
  dtM:["From a garment factory in Bangladesh.","Данные швейной фабрики в Бангладеш."],
  datasetOrigin:["From January 1 to March 11, 2015, the factory recorded sewing and finishing teams’ daily targets, staffing, overtime, downtime and actual productivity. Each row describes one team on one date.","С 1 января по 11 марта 2015 года фабрика фиксировала план, численность, сверхурочные, простои и фактическую продуктивность бригад пошива и отделки. Каждая строка описывает работу одной бригады за день."],
  clH:["Every column in plain words.","Все столбцы простыми словами."], clM:["With its range and its shape in the data.","С диапазоном и распределением значений."],
  closeH:["Make a forecast","Сделать прогноз"], closeP:["Three steps, four models, a forecast for the team.","Три шага, четыре модели, прогноз для бригады."],
  footLede:["Productivity forecasts for garment factory teams, built for the Intro to ML final at KBTU.","Прогноз продуктивности швейных бригад. Проект для финала курса Intro to ML в КБТУ."],
  fApp:["App","Приложение"], fData:["Data","Данные"], fDays:["The days","Наблюдения"], fTeam:["Group 12","Группа 12"],
  credit:["Data: UCI, Productivity Prediction of Garment Employees","Данные: UCI, Productivity Prediction of Garment Employees"],
  sewingDetail:["Makes the garment","Шьёт изделие"], finishingDetail:["Checks and packs","Проверяет и упаковывает"],
  noFriday:["Friday is a day off","Пятница — выходной"], monthYear:["Month, 2015","Месяц, 2015"],
  targetField:["Daily target","Цель на день"], targetHint:["The team's target. Drag the ring, scroll over it or type a percentage.","План бригады. Потяни кольцо, покрути над ним колесо или введи процент."],
  styleField:["Style changes today","Смены фасона за день"], overtimeField:["Overtime","Сверхурочные"],
  garmentMinutes:["Minutes per garment","Минут на изделие"], workersField:["Workers","Работники"],
  wipField:["Unfinished items","Незавершённые изделия"], bonus:["Bonus","Премия"], noBonus:["No bonus","Без премии"],
  hours:["hours","ч"], idleToggle:["Was the line idle?","Был простой?"],
  pipelineToggle:["View pipeline","Пайплайн прогноза"], pipelineClose:["Close pipeline","Свернуть пайплайн"],
  pipelineTitle:["How this forecast was made","Как получен этот прогноз"],
  pipelineRangeOk:["All numeric inputs are within their training ranges.","Все числа в пределах обучающих диапазонов."],
  pipelineSelected:["Selected model","Выбранная модель"],
  typical:["Typical model error","Обычная ошибка модели"], allForecasts:["All four models, same day","Все четыре модели на одной смене"],
  targetLine:["The dark line marks the target.","Черта обозначает план."], points:["pts","п.п."],
  loadShift:["Load shift into forecast","Загрузить смену в прогноз"], allDepartments:["All departments","Все цеха"], allTeams:["All teams","Все бригады"],
  allColumns:["All columns","Все столбцы"], compactColumns:["Fewer columns","Меньше столбцов"],
  testMAE:["MAE, test","MAE на тесте"], testRMSE:["RMSE, test","RMSE на тесте"], testR2:["R², test","R² на тесте"], testCV:["R², 5-fold CV","R², 5-кратная CV"],
  showMetrics:["All metrics","Все метрики"], hideMetrics:["Fewer metrics","Свернуть метрики"],
  recommended:["Best MAE","Лучший MAE"], aboutKnn:["Averages the 10 most similar shifts.","Усредняет продуктивность 10 похожих смен."],
  aboutSvr:["Fits a smooth nonlinear relationship.","Оценивает плавную нелинейную зависимость."],
  aboutTree:["Splits shifts into groups by input values.","Делит смены на группы по входным признакам."],
  aboutLinear:["Adds the effect of each encoded input.","Складывает вклад отдельных признаков."],
});

const PIPELINE = [
  [["Your inputs","Параметры смены"],["The raw values from the form.","Исходные значения формы."],["14 features","14 признаков"]],
  [["Log transform","Логарифмирование"],["Compress large bonus and WIP values.","Сжимаем большие значения премии и незавершённой работы."],"log1p"],
  [["Encode categories","Кодирование"],["Use indicators for teams and other categories.","Заменяем категории индикаторами."],"One-hot"],
  [["Scale the numbers","Шкалирование"],["Put numerical inputs on a comparable scale.","Приводим числа к сопоставимому масштабу."],"StandardScaler"],
  [["Find similar shifts","Поиск похожих смен"],["KNN picks the ten nearest training records.","KNN выбирает десять ближайших записей."],"k = 10"],
  [["Return the forecast","Результат"],["Average their recorded productivity.","Усредняем их фактическую продуктивность."],"mean"],
];

const FIELDS = {
  date: { label:["Date","Дата"], type:"calendar", about:["Calendar date from the original record. The model uses the month extracted from it.","Дата исходной записи. Модель использует извлечённый из неё месяц."] },
  quarter: { label:["Week of month","Неделя месяца"], type:"category", about:["The source groups dates into five parts of the month, labeled Quarter1 through Quarter5.","В исходных данных месяц разбит на пять частей, от Quarter1 до Quarter5."] },
  department: { label:WORDS.colDepartment, type:"category", about:["Production department responsible for the shift, sewing or finishing.","Подразделение, в котором работала команда, швейный или отделочный цех."] },
  day: { label:["Weekday","День недели"], type:"category", about:["Weekday recorded for the shift.","День недели, в который прошла смена."] },
  team: { label:WORDS.colTeam, type:"category", about:["Identifier for the team, from 1 to 12.","Номер команды от 1 до 12."] },
  targeted_productivity: { label:["Planned productivity","Плановая продуктивность"], type:"numeric", format:"percent", about:["Productivity target set for the team. The input shows it as a percentage.","Плановый показатель команды. В форме он отображается в процентах."] },
  smv: { label:["Standard minutes (SMV)","Норма времени (SMV)"], type:"numeric", about:["Standard time in minutes needed to complete a garment task or item.","Нормативное время в минутах на изделие или операцию."] },
  wip: { label:["Work in progress","Незавершённые изделия"], type:"numeric", about:["Unfinished pieces in the work queue. Missing values are set to zero before prediction.","Количество незавершённых изделий. Перед прогнозом пропуски заменяются нулями."] },
  over_time: { label:["Overtime","Переработка"], type:"numeric", about:["Total overtime reported for the team, in minutes.","Суммарная переработка команды в минутах."] },
  incentive: { label:["Incentive","Премия"], type:"numeric", about:["The team’s recorded monetary incentive in Bangladeshi taka.","Денежная премия команды в бангладешских таках."] },
  idle_time: { label:["Idle time","Время простоя"], type:"numeric", about:["Minutes during which production was interrupted.","Время остановки производства в минутах."] },
  idle_men: { label:["Idle workers","Работники в простое"], type:"numeric", about:["Number of workers affected by the downtime.","Количество работников, которых затронул простой."] },
  no_of_style_change: { label:["Style changes","Смены фасона"], type:"numeric", about:["Number of times the team switched garment styles during the shift.","Сколько раз за смену команда переключалась на другой фасон."] },
  no_of_workers: { label:["Team size","Размер команды"], type:"numeric", about:["Number of workers recorded for the team. The source includes fractional values.","Численность команды по исходным данным. Встречаются дробные значения."] },
  actual_productivity: { label:["Actual productivity","Фактическая продуктивность"], type:"target", format:"percent", about:["Observed productivity. The models learn to predict this value. It can exceed 100%.","Наблюдаемая продуктивность, которую предсказывают модели. Может превышать 100%."] },
  month: { label:["Month","Месяц"], type:"derived", about:["Extracted from the date. The project records cover January to March 2015.","Извлечён из даты. Набор охватывает январь–март 2015 года."] },
};

function localizer(site) {
  return {
    get language() { return site.lang; },
    pair(values) { return values[site.lang === "ru" ? 1 : 0]; },
    text(key) { return this.pair(WORDS[key]); },
    number(value, options) { return new Intl.NumberFormat(site.lang, options).format(value); },
    percent(value, digits = 1) {
      return this.number(value, { style:"percent", minimumFractionDigits:digits, maximumFractionDigits:digits });
    },
    field(key) { return this.pair(FIELDS[key].label); },
    category(key, value, short = false) {
      if (key === "department") return this.text(value.trim().replace("sweing", "sewing"));
      if (key === "quarter") return value.slice(-1);
      if (key === "month") {
        return new Intl.DateTimeFormat(site.lang, { month:short ? "short" : "long", timeZone:"UTC" })
          .format(new Date(Date.UTC(2015, Number(value) - 1, 1)));
      }
      if (key === "day") {
        const index = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"].indexOf(value);
        return new Intl.DateTimeFormat(site.lang, { weekday:short ? "short" : "long", timeZone:"UTC" })
          .format(new Date(Date.UTC(2025, 0, 6 + index)));
      }
      return value;
    },
  };
}

function translate(site, i18n) {
  for (const node of site.querySelectorAll("[data-i18n]")) {
    if (WORDS[node.dataset.i18n]) node.textContent = i18n.text(node.dataset.i18n);
  }
  for (const node of site.querySelectorAll("[data-i18n-label]")) node.setAttribute("aria-label", i18n.text(node.dataset.i18nLabel));
  for (const node of site.querySelectorAll("[data-i18n-placeholder]")) node.placeholder = i18n.text(node.dataset.i18nPlaceholder);
}
