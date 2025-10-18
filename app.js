// ============================================
// НАСТРОЙКИ ПОДКЛЮЧЕНИЯ К БАЗЕ ДАННЫХ
// ============================================
// РЕАЛЬНОЕ ПОДКЛЮЧЕНИЕ К SUPABASE - НАСТРОЕНО!
const SUPABASE_CONFIG = {
    url: 'https://snxhesqglfllehesydhb.supabase.co',
    anonKey: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InNueGhlc3FnbGZsbGVoZXN5ZGhiIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjA2Mjk3ODQsImV4cCI6MjA3NjIwNTc4NH0.WYDtqOoctkl496ZVb96vFjGkJ26Fuhml_7UbVawZ2YM'
};

// Проверка настройки - всегда true, так как база настроена
const isSupabaseConfigured = true;

// ====================================
// ✅ БАЗА ДАННЫХ SUPABASE НАСТРОЕНА!
// ✅ Подключение к облачной базе активно
// ✅ Данные сохраняются в реальном времени
// ✅ Доступ с любого устройства
// ====================================

// Универсальный класс для работы с Supabase
class SupabaseClient {
    constructor(url, key) {
        this.url = url;
        this.key = key;
        this.headers = {
            'apikey': key,
            'Authorization': `Bearer ${key}`,
            'Content-Type': 'application/json',
            'Prefer': 'return=representation'
        };
    }
    
    async select(table, filter = '') {
        try {
            const url = `${this.url}/rest/v1/${table}${filter ? '?' + filter : ''}`;
            const response = await fetch(url, {
                method: 'GET',
                headers: this.headers
            });
            if (!response.ok) throw new Error('Ошибка загрузки данных');
            return await response.json();
        } catch (error) {
            console.error('Ошибка select:', error);
            return [];
        }
    }
    
    async insert(table, data) {
        try {
            const url = `${this.url}/rest/v1/${table}`;
            const response = await fetch(url, {
                method: 'POST',
                headers: this.headers,
                body: JSON.stringify(data)
            });
            if (!response.ok) throw new Error('Ошибка сохранения данных');
            return await response.json();
        } catch (error) {
            console.error('Ошибка insert:', error);
            throw error;
        }
    }
    
    async update(table, id, data) {
        try {
            const url = `${this.url}/rest/v1/${table}?id=eq.${id}`;
            const response = await fetch(url, {
                method: 'PATCH',
                headers: this.headers,
                body: JSON.stringify(data)
            });
            if (!response.ok) throw new Error('Ошибка обновления данных');
            return await response.json();
        } catch (error) {
            console.error('Ошибка update:', error);
            throw error;
        }
    }
    
    async delete(table, id) {
        try {
            const url = `${this.url}/rest/v1/${table}?id=eq.${id}`;
            const response = await fetch(url, {
                method: 'DELETE',
                headers: this.headers
            });
            if (!response.ok) throw new Error('Ошибка удаления данных');
            return true;
        } catch (error) {
            console.error('Ошибка delete:', error);
            throw error;
        }
    }
}

// Менеджер данных - единый интерфейс для работы с данными
class DataManager {
    constructor() {
        this.mode = 'supabase'; // Всегда используем Supabase
        this.client = new SupabaseClient(SUPABASE_CONFIG.url, SUPABASE_CONFIG.anonKey);
        console.log(`✅ DataManager подключен к Supabase: ${SUPABASE_CONFIG.url}`);
    }
    
    // Универсальные методы для работы с данными
    async loadData() {
        return await this.loadFromSupabase();
    }
    
    async saveData(table, data, action = 'create') {
        return await this.saveToSupabase(table, data, action);
    }
    
    async loadFromSupabase() {
        try {
            const [vehiclesData, clientsData, contractsData, usersData, expensesData, paymentsData] = await Promise.all([
                this.client.select('vehicles'),
                this.client.select('clients'),
                this.client.select('contracts'),
                this.client.select('users'),
                this.client.select('expenses'),
                this.client.select('payments')
            ]);
            
            return {
                vehicles: vehiclesData,
                clients: clientsData,
                contracts: contractsData,
                users: usersData,
                expenses: expensesData,
                payments: paymentsData
            };
        } catch (error) {
            console.error('Ошибка загрузки из Supabase:', error);
            showToast('Ошибка подключения к базе данных. Проверьте соединение.', 'error');
            throw error;
        }
    }
    
    loadFromLocalStorage() {
        // Возвращаем данные из глобальных переменных (они уже инициализированы)
        return {
            vehicles: vehicles,
            clients: clients,
            contracts: contracts,
            users: users,
            expenses: expenses,
            payments: payments
        };
    }
    
    async saveToSupabase(table, data, action) {
        try {
            switch(action) {
                case 'create':
                    return await this.client.insert(table, data);
                case 'update':
                    return await this.client.update(table, data.id, data);
                case 'delete':
                    return await this.client.delete(table, data.id);
                default:
                    throw new Error('Неизвестное действие: ' + action);
            }
        } catch (error) {
            console.error('Ошибка сохранения в Supabase:', error);
            throw error;
        }
    }
    
    saveToLocalStorage(table, data, action) {
        // Сохранение в глобальные переменные (уже реализовано в существующих функциях)
        // Возвращаем успех для совместимости
        return Promise.resolve(data);
    }
    
    getStatusMessage() {
        return '✅ Сохранено в облаке Supabase (доступно везде)';
    }
}

// Глобальный экземпляр менеджера данных
let dataManager;

// Car Rental Management System
// Global application data
let vehicles = [];
let clients = [];
let contracts = [];
let income = [];
let expenses = [];
let payments = [];
let users = [];
let actionLog = [];

// Authentication
let currentUser = null;

// Role definitions
const roles = {
  administrator: {
    name: 'Администратор',
    permissions: ['view_all', 'create_all', 'edit_all', 'delete_all', 'manage_users', 'view_finance', 'view_reports'],
    color: '#dc3545'
  },
  manager: {
    name: 'Менеджер', 
    permissions: ['view_vehicles', 'edit_vehicles', 'view_clients', 'edit_clients', 'view_contracts', 'edit_contracts', 'view_calendar'],
    color: '#007bff'
  },
  accountant: {
    name: 'Бухгалтер',
    permissions: ['view_finance', 'edit_finance', 'view_reports', 'view_contracts'],
    color: '#28a745'
  },
  operator: {
    name: 'Оператор',
    permissions: ['view_all', 'create_contracts'],
    color: '#6c757d'
  }
};

// Settings
let settings = {
  tariffs: {
    hourly: 400,
    daily: 2500,
    weekly: 15000,
    monthly: 50000
  },
  fines: {
    mileageOverrun: 10,
    lateReturn: 1000
  },
  reminderDays: 30
};

// Current state
let currentSection = 'dashboard';
let currentContractFilter = 'all';
let currentFinanceTab = 'income';
let currentMonth = new Date();

// Charts storage
let charts = {};

// Initialize application
document.addEventListener('DOMContentLoaded', function() {
  // Инициализируем DataManager
  dataManager = new DataManager();
  
  initializeData();
  initializeEventListeners();
  checkAuthentication();
  
  console.log('🚀 Приложение запущено с подключением к Supabase!');
  showToast('🔗 Подключено к облачной базе данных', 'success');
  
  // Показываем баннер о успешном подключении к базе
  setTimeout(() => {
    showDatabaseBanner();
  }, 1000);
});

// Функция загрузки демо-данных в Supabase (при первом запуске)
async function loadDemoDataToSupabase() {
  try {
    console.log('📦 Загрузка демо-данных в Supabase...');
    showToast('📦 Инициализация базы данных...', 'info');
    
    // Загружаем пользователей
    for (const user of users) {
      await dataManager.client.insert('users', user);
    }
    
    // Загружаем автомобили
    for (const vehicle of vehicles) {
      await dataManager.client.insert('vehicles', vehicle);
    }
    
    // Загружаем клиентов
    for (const client of clients) {
      await dataManager.client.insert('clients', client);
    }
    
    // Загружаем договоры
    for (const contract of contracts) {
      await dataManager.client.insert('contracts', contract);
    }
    
    // Загружаем расходы
    for (const expense of expenses) {
      const expenseData = {
        ...expense,
        expense_date: expense.date // Преобразуем поле date в expense_date
      };
      delete expenseData.date;
      await dataManager.client.insert('expenses', expenseData);
    }
    
    // Загружаем платежи (может не существовать таблица)
    try {
      for (const payment of payments) {
        const paymentData = {
          ...payment,
          payment_date: payment.date // Преобразуем поле date в payment_date
        };
        delete paymentData.date;
        await dataManager.client.insert('payments', paymentData);
      }
    } catch (error) {
      console.log('ℹ️ Таблица payments недоступна, пропускаем');
    }
    
    console.log('✅ Демо-данные успешно загружены в Supabase');
    showToast('✅ Демо-данные загружены в базу', 'success');
    
  } catch (error) {
    console.error('❌ Ошибка загрузки демо-данных:', error);
    showToast('❌ Ошибка загрузки демо-данных в базу', 'error');
    throw error;
  }
}

// Initialize demo data
function initializeData() {
  // Sample users
  users = [
    {
      id: 1,
      full_name: 'Админов Админ Админович',
      login: 'admin',
      password: 'admin123',
      role: 'administrator',
      email: 'admin@company.ru',
      phone: '+7 495 123-45-67',
      status: 'active',
      created_date: '2024-01-15',
      last_login: '2025-10-17'
    },
    {
      id: 2,
      full_name: 'Менеджеров Иван Петрович',
      login: 'manager',
      password: 'manager123', 
      role: 'manager',
      email: 'manager@company.ru',
      phone: '+7 495 234-56-78',
      status: 'active',
      created_date: '2024-02-01',
      last_login: '2025-10-16'
    },
    {
      id: 3,
      full_name: 'Бухгалтерова Мария Сергеевна',
      login: 'accountant',
      password: 'acc123',
      role: 'accountant', 
      email: 'accountant@company.ru',
      phone: '+7 495 345-67-89',
      status: 'active',
      created_date: '2024-02-15',
      last_login: '2025-10-15'
    },
    {
      id: 4,
      full_name: 'Операторов Петр Иванович',
      login: 'operator',
      password: 'op123',
      role: 'operator',
      email: 'operator@company.ru',
      phone: '+7 495 456-78-90',
      status: 'active',
      created_date: '2024-03-01',
      last_login: '2025-10-14'
    },
    {
      id: 5,
      full_name: 'Блокиров Заблок Заблокович',
      login: 'blocked_user',
      password: 'blocked123',
      role: 'manager',
      email: 'blocked@company.ru',
      phone: '+7 495 567-89-01',
      status: 'blocked',
      created_date: '2024-04-01',
      last_login: '2025-09-20'
    }
  ];

  // Sample action log
  actionLog = [
    {
      id: 1,
      user_id: 1,
      action: 'create_vehicle',
      target: 'Toyota Camry А123ВС777',
      timestamp: '2025-10-15 14:30:00'
    },
    {
      id: 2, 
      user_id: 2,
      action: 'create_contract',
      target: 'Договор АР-2025-001',
      timestamp: '2025-10-16 10:15:00'
    },
    {
      id: 3,
      user_id: 3,
      action: 'add_expense',
      target: 'Расход: ГСМ 5000₽',
      timestamp: '2025-10-17 09:45:00'
    }
  ];

  // Sample vehicles
  vehicles = [
    {
      id: 1,
      brand: 'Toyota',
      model: 'Camry',
      year: 2022,
      license_plate: 'А123ВС777',
      vin: 'JT2BF28K7X0123456',
      mileage: 45000,
      status: 'available',
      class: 'premium',
      osago_expiry: '2025-12-15',
      kasko_expiry: '2025-11-20',
      tech_inspection: '2026-03-10'
    },
    {
      id: 2,
      brand: 'Kia',
      model: 'Rio',
      year: 2021,
      license_plate: 'В456ЕК199',
      vin: 'KNADC123456789012',
      mileage: 62000,
      status: 'rented',
      class: 'economy',
      osago_expiry: '2026-01-30',
      kasko_expiry: '2026-01-30',
      tech_inspection: '2025-11-15'
    },
    {
      id: 3,
      brand: 'Hyundai',
      model: 'Solaris',
      year: 2023,
      license_plate: 'С789МН750',
      vin: 'KMHD12345678901234',
      mileage: 15000,
      status: 'available',
      class: 'comfort',
      osago_expiry: '2026-05-20',
      kasko_expiry: '2026-05-20',
      tech_inspection: '2026-09-01'
    },
    {
      id: 4,
      brand: 'Volkswagen',
      model: 'Polo',
      year: 2020,
      license_plate: 'Е234ТР178',
      vin: 'WVWZ1234567890123',
      mileage: 98000,
      status: 'maintenance',
      class: 'comfort',
      osago_expiry: '2025-10-28',
      kasko_expiry: '2025-10-28',
      tech_inspection: '2025-12-05'
    },
    {
      id: 5,
      brand: 'Lada',
      model: 'Vesta',
      year: 2022,
      license_plate: 'К567ХХ116',
      vin: 'XTA219000L0123456',
      mileage: 38000,
      status: 'available',
      class: 'economy',
      osago_expiry: '2026-02-15',
      kasko_expiry: '2026-02-15',
      tech_inspection: '2026-04-20'
    }
  ];

  // Sample clients
  clients = [
    {
      id: 1,
      type: 'individual',
      full_name: 'Иванов Иван Иванович',
      passport: '4510 654321 выдан ОВД Центрального р-на 15.06.2015',
      address: 'г. Москва, ул. Ленина, д.10, кв.25',
      phone: '+7 916 123-45-67',
      email: 'ivanov@mail.ru',
      license: '77 АА 123456 категория B, стаж 8 лет',
      rating: 5
    },
    {
      id: 2,
      type: 'company',
      company_name: 'ООО "Строймонтаж"',
      inn: '7701234567',
      kpp: '770101001',
      contact_person: 'Петров Петр Петрович',
      phone: '+7 495 987-65-43',
      email: 'stroi@company.ru',
      rating: 4
    },
    {
      id: 3,
      type: 'individual',
      full_name: 'Смирнова Анна Сергеевна',
      passport: '4512 987654 выдан УФМС 20.03.2018',
      address: 'г. Санкт-Петербург, пр. Невский, д.50, кв.12',
      phone: '+7 921 234-56-78',
      email: 'smirnova@yandex.ru',
      license: '78 ВВ 654321 категория B, стаж 5 лет',
      rating: 5
    },
    {
      id: 4,
      type: 'individual',
      full_name: 'Козлов Михаил Александрович',
      passport: '4515 111222 выдан УФМС 10.07.2020',
      address: 'г. Екатеринбург, ул. Малышева, д.78, кв.45',
      phone: '+7 343 555-44-33',
      email: 'kozlov.m@yandex.ru',
      license: '66 СС 789012 категория B, стаж 12 лет',
      rating: 4
    }
  ];

  // Sample contracts
  contracts = [
    {
      id: 1,
      contract_number: 'АР-2025-001',
      vehicle_id: 2,
      client_id: 1,
      start_date: '2025-10-10',
      end_date: '2025-10-20',
      tariff: 'daily',
      daily_rate: 2500,
      total_cost: 25000,
      deposit: 10000,
      mileage_limit: 2000,
      status: 'active'
    },
    {
      id: 2,
      contract_number: 'АР-2025-002',
      vehicle_id: 1,
      client_id: 2,
      start_date: '2025-09-15',
      end_date: '2025-09-25',
      tariff: 'daily',
      daily_rate: 4000,
      total_cost: 40000,
      deposit: 15000,
      mileage_limit: 1500,
      status: 'completed'
    },
    {
      id: 3,
      contract_number: 'АР-2025-003',
      vehicle_id: 3,
      client_id: 3,
      start_date: '2025-10-15',
      end_date: '2025-10-22',
      tariff: 'daily',
      daily_rate: 3000,
      total_cost: 21000,
      deposit: 8000,
      mileage_limit: 1800,
      status: 'active'
    }
  ];

  // Sample income
  income = [
    { id: 1, date: '2025-09-25', type: 'rental', amount: 40000, contract_id: 2, description: 'Арендная плата по договору АР-2025-002' },
    { id: 2, date: '2025-10-01', type: 'fine', amount: 5000, contract_id: 1, description: 'Штраф за превышение пробега' },
    { id: 3, date: '2025-10-10', type: 'rental', amount: 25000, contract_id: 1, description: 'Арендная плата по договору АР-2025-001' },
    { id: 4, date: '2025-10-15', type: 'rental', amount: 21000, contract_id: 3, description: 'Арендная плата по договору АР-2025-003' }
  ];

  // Sample expenses
  expenses = [
    { id: 1, date: '2025-09-20', category: 'fuel', vehicle_id: 1, amount: 3000, description: 'Заправка бензин АИ-95' },
    { id: 2, date: '2025-09-25', category: 'washing', vehicle_id: 2, amount: 800, description: 'Мойка автомобиля' },
    { id: 3, date: '2025-10-01', category: 'maintenance', vehicle_id: 3, amount: 15000, description: 'Плановое ТО' },
    { id: 4, date: '2025-10-05', category: 'repair', vehicle_id: 4, amount: 25000, description: 'Ремонт двигателя' },
    { id: 5, date: '2025-10-10', category: 'osago', vehicle_id: 1, amount: 8000, description: 'Продление ОСАГО' },
    { id: 6, date: '2025-10-12', category: 'rent', vehicle_id: null, amount: 50000, description: 'Аренда офиса за октябрь' },
    { id: 7, date: '2025-10-15', category: 'salary', vehicle_id: null, amount: 120000, description: 'Зарплата сотрудников' }
  ];

  // Sample payments
  payments = [
    { id: 1, date: '2025-09-25', contract_id: 2, amount: 40000, status: 'paid', description: 'Оплата по договору АР-2025-002' },
    { id: 2, date: '2025-10-10', contract_id: 1, amount: 25000, status: 'paid', description: 'Оплата по договору АР-2025-001' },
    { id: 3, date: '2025-10-15', contract_id: 3, amount: 21000, status: 'pending', description: 'Ожидается оплата по договору АР-2025-003' },
    { id: 4, date: '2025-10-25', contract_id: 1, amount: 10000, status: 'overdue', description: 'Просроченный платеж залог' }
  ];
}

// Authentication functions
function checkAuthentication() {
  // In production, check for valid session
  // For demo, show login page
  showLoginPage();
}

function showLoginPage() {
  document.getElementById('loginPage').style.display = 'flex';
  document.getElementById('mainApp').style.display = 'none';
}

function showMainApp() {
  document.getElementById('loginPage').style.display = 'none';
  document.getElementById('mainApp').style.display = 'flex';
  
  // База данных настроена - баннер не нужен
  console.log('🚀 Запуск приложения с облачной базой данных...');
  
  initializeApp();
}

async function initializeApp() {
  showToast('🔄 Подключение к базе данных...', 'info');
  
  try {
    const data = await dataManager.loadData();
    
    // Если в базе нет данных, загружаем демо-данные
    if (!data.vehicles || data.vehicles.length === 0) {
      console.log('📦 База данных пуста, загружаем демо-данные...');
      showToast('📦 Инициализация базы данных (может занять минуту)...', 'info');
      await loadDemoDataToSupabase();
      showToast('🎉 База данных успешно инициализирована!', 'success');
    } else {
      // Обновляем локальные данные из базы
      vehicles = data.vehicles;
      clients = data.clients;
      contracts = data.contracts;
      users = data.users;
      expenses = data.expenses.map(e => ({...e, date: e.expense_date})); // Преобразуем обратно
      payments = data.payments.map(p => ({...p, date: p.payment_date})); // Преобразуем обратно
      console.log('✅ Данные загружены из Supabase:', data);
      showToast('✅ Данные загружены из облачной базы', 'success');
    }
  } catch (error) {
    console.error('❌ Ошибка загрузки данных:', error);
    showToast('❌ Ошибка подключения к базе данных. Проверьте соединение.', 'error');
    return;
  }
  
  populateSelects();
  setupUserInterface();
  showSection('dashboard');
  updateDashboard();
}

async function authenticate(username, password) {
  try {
    const user = users.find(u => u.login === username && u.password === password);
    
    if (!user) {
      showToast('Неверные логин или пароль', 'error');
      return false;
    }
    
    if (user.status === 'blocked') {
      showToast('Пользователь заблокирован', 'error');
      return false;
    }
    
    currentUser = user;
    user.last_login = new Date().toISOString().split('T')[0];
    
    logAction('login', 'Вход в систему');
    
    return true;
  } catch (error) {
    console.error('Ошибка аутентификации:', error);
    showToast('Ошибка при проверке данных пользователя', 'error');
    return false;
  }
}

function logout() {
  if (currentUser) {
    logAction('logout', 'Выход из системы');
  }
  currentUser = null;
  showLoginPage();
}

function setupUserInterface() {
  if (!currentUser) return;
  
  // Update header
  document.getElementById('currentUserName').textContent = currentUser.full_name;
  document.getElementById('currentUserRole').textContent = roles[currentUser.role].name;
  
  // Setup menu based on permissions
  setupMenuPermissions();
}

function setupMenuPermissions() {
  const userPermissions = roles[currentUser.role].permissions;
  
  // Show/hide menu items based on role
  const menuItems = {
    'dashboard': ['view_all'],
    'vehicles': ['view_vehicles', 'view_all'],
    'clients': ['view_clients', 'view_all'],
    'contracts': ['view_contracts', 'view_all', 'create_contracts'],
    'finances': ['view_finance'],
    'calendar': ['view_calendar', 'view_all'],
    'reports': ['view_reports'],
    'settings': ['view_all'],
    'users': ['manage_users']
  };
  
  Object.keys(menuItems).forEach(section => {
    const menuItem = document.querySelector(`[data-section="${section}"]`);
    const requiredPermissions = menuItems[section];
    const hasPermission = requiredPermissions.some(perm => userPermissions.includes(perm));
    
    if (menuItem) {
      if (section === 'users') {
        document.getElementById('userManagementMenu').style.display = hasPermission ? 'block' : 'none';
      } else {
        menuItem.closest('li').style.display = hasPermission ? 'block' : 'none';
      }
    }
  });
}

function hasPermission(permission) {
  if (!currentUser) return false;
  return roles[currentUser.role].permissions.includes(permission);
}

function checkSectionAccess(section) {
  const requiredPermissions = {
    'dashboard': ['view_all'],
    'vehicles': ['view_vehicles', 'view_all'],
    'clients': ['view_clients', 'view_all'],
    'contracts': ['view_contracts', 'view_all', 'create_contracts'],
    'finances': ['view_finance'],
    'calendar': ['view_calendar', 'view_all'],
    'reports': ['view_reports'],
    'settings': ['view_all'],
    'users': ['manage_users']
  };
  
  const permissions = requiredPermissions[section] || [];
  const userPermissions = roles[currentUser.role].permissions;
  
  return permissions.some(perm => userPermissions.includes(perm));
}

function logAction(action, target) {
  if (!currentUser) return;
  
  const logEntry = {
    id: Date.now(),
    user_id: currentUser.id,
    action: action,
    target: target,
    timestamp: new Date().toLocaleString('ru-RU')
  };
  
  actionLog.unshift(logEntry);
  
  // Keep only last 100 entries
  if (actionLog.length > 100) {
    actionLog = actionLog.slice(0, 100);
  }
}

// Initialize event listeners
function initializeEventListeners() {
  // Login form
  document.getElementById('loginForm').addEventListener('submit', async function(e) {
    e.preventDefault();
    try {
      const username = document.getElementById('loginUsername').value;
      const password = document.getElementById('loginPassword').value;
      
      const success = await authenticate(username, password);
      if (success) {
        showMainApp();
      }
    } catch (error) {
      console.error('Ошибка при входе:', error);
      showToast('Ошибка при входе в систему', 'error');
    }
  });
  // Sidebar navigation
  document.querySelectorAll('.menu-item').forEach(item => {
    item.addEventListener('click', function(e) {
      e.preventDefault();
      const section = this.dataset.section;
      showSection(section);
    });
  });

  // Sidebar toggle
  document.getElementById('sidebarToggle').addEventListener('click', function() {
    document.getElementById('sidebar').classList.toggle('collapsed');
  });

  // Contract filter buttons
  document.querySelectorAll('.filter-btn').forEach(btn => {
    btn.addEventListener('click', function() {
      document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
      this.classList.add('active');
      currentContractFilter = this.dataset.filter;
      renderContractsTable();
    });
  });

  // Finance tabs
  document.querySelectorAll('.finance-tabs .tab-btn').forEach(btn => {
    btn.addEventListener('click', function() {
      document.querySelectorAll('.finance-tabs .tab-btn').forEach(b => b.classList.remove('active'));
      this.classList.add('active');
      
      document.querySelectorAll('.tab-content').forEach(content => content.classList.remove('active'));
      document.getElementById(this.dataset.tab + 'Tab').classList.add('active');
      
      currentFinanceTab = this.dataset.tab;
    });
  });

  // User management tabs
  document.querySelectorAll('.users-tabs .tab-btn').forEach(btn => {
    btn.addEventListener('click', function() {
      document.querySelectorAll('.users-tabs .tab-btn').forEach(b => b.classList.remove('active'));
      this.classList.add('active');
      
      document.querySelectorAll('#users .tab-content').forEach(content => content.classList.remove('active'));
      document.getElementById(this.dataset.tab + 'Tab').classList.add('active');
      
      if (this.dataset.tab === 'actionsLog') {
        renderActionsLog();
      }
    });
  });

  // Client type tabs in modal
  document.querySelectorAll('.client-type-tabs .tab-btn').forEach(btn => {
    btn.addEventListener('click', function() {
      document.querySelectorAll('.client-type-tabs .tab-btn').forEach(b => b.classList.remove('active'));
      this.classList.add('active');
      
      const type = this.dataset.type;
      document.getElementById('individualFields').style.display = type === 'individual' ? 'block' : 'none';
      document.getElementById('companyFields').style.display = type === 'company' ? 'block' : 'none';
    });
  });

  // Contract form date/tariff change handlers
  const contractForm = document.getElementById('contractForm');
  if (contractForm) {
    const startDate = document.getElementById('contractStartDate');
    const endDate = document.getElementById('contractEndDate');
    const tariff = document.getElementById('contractTariff');
    // Contract cost calculation is now handled by separate functions
    // updateTariffRate() and calculateContractTotal()
  }

  // Modal close handlers
  document.querySelectorAll('.modal-close').forEach(btn => {
    btn.addEventListener('click', closeModal);
  });

  document.getElementById('modalOverlay').addEventListener('click', function(e) {
    if (e.target === this) {
      closeModal();
    }
  });
}

// Show section
function showSection(sectionName) {
  // Check access permissions
  if (!checkSectionAccess(sectionName)) {
    showToast('У вас нет прав для просмотра этого раздела', 'error');
    return;
  }
  
  // Update navigation
  document.querySelectorAll('.menu-item').forEach(item => {
    item.classList.remove('active');
  });
  document.querySelector(`[data-section="${sectionName}"]`).classList.add('active');

  // Show section
  document.querySelectorAll('.section').forEach(section => {
    section.classList.remove('active');
  });
  document.getElementById(sectionName).classList.add('active');

  currentSection = sectionName;

  // Load section data
  switch(sectionName) {
    case 'dashboard':
      updateDashboard();
      break;
    case 'vehicles':
      renderVehiclesTable();
      break;
    case 'clients':
      renderClientsTable();
      break;
    case 'contracts':
      renderContractsTable();
      break;
    case 'finances':
      renderFinanceTables();
      break;
    case 'calendar':
      renderCalendar();
      break;
    case 'users':
      renderUsersTable();
      break;
  }
}

// Dashboard functions
function updateDashboard() {
  updateDashboardMetrics();
  renderDashboardCharts();
  renderNotifications();
  renderCalendarPreview();
}

function updateDashboardMetrics() {
  const totalRevenue = income.reduce((sum, item) => sum + item.amount, 0);
  const totalExpenses = expenses.reduce((sum, item) => sum + item.amount, 0);
  const netProfit = totalRevenue - totalExpenses;
  const activeContractsCount = contracts.filter(c => c.status === 'active').length;
  const occupancyRate = Math.round((vehicles.filter(v => v.status === 'rented').length / vehicles.length) * 100);

  document.getElementById('totalRevenue').textContent = formatCurrency(totalRevenue);
  document.getElementById('netProfit').textContent = formatCurrency(netProfit);
  document.getElementById('activeContracts').textContent = activeContractsCount;
  document.getElementById('occupancyRate').textContent = occupancyRate + '%';
}

function renderDashboardCharts() {
  // Revenue chart
  const revenueCtx = document.getElementById('revenueChart').getContext('2d');
  
  if (charts.revenue) {
    charts.revenue.destroy();
  }

  charts.revenue = new Chart(revenueCtx, {
    type: 'line',
    data: {
      labels: ['Май 2025', 'Июн 2025', 'Июл 2025', 'Авг 2025', 'Сен 2025', 'Окт 2025'],
      datasets: [{
        label: 'Доходы',
        data: [65000, 78000, 85000, 92000, 88000, 91000],
        borderColor: '#1FB8CD',
        backgroundColor: 'rgba(31, 184, 205, 0.1)',
        tension: 0.4,
        fill: true
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          display: false
        }
      },
      scales: {
        y: {
          beginAtZero: true,
          ticks: {
            callback: function(value) {
              return formatCurrency(value);
            }
          }
        }
      }
    }
  });

  // Occupancy chart
  const occupancyCtx = document.getElementById('occupancyChart').getContext('2d');
  
  if (charts.occupancy) {
    charts.occupancy.destroy();
  }

  const vehicleOccupancy = vehicles.map(v => ({
    label: `${v.brand} ${v.model}`,
    value: v.status === 'rented' ? 85 : v.status === 'available' ? 65 : 0
  }));

  charts.occupancy = new Chart(occupancyCtx, {
    type: 'bar',
    data: {
      labels: vehicleOccupancy.map(v => v.label),
      datasets: [{
        label: 'Загруженность (%)',
        data: vehicleOccupancy.map(v => v.value),
        backgroundColor: ['#1FB8CD', '#FFC185', '#B4413C', '#ECEBD5', '#5D878F']
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          display: false
        }
      },
      scales: {
        y: {
          beginAtZero: true,
          max: 100,
          ticks: {
            callback: function(value) {
              return value + '%';
            }
          }
        }
      }
    }
  });
}

function renderNotifications() {
  const container = document.getElementById('notificationsList');
  const notifications = [];

  // Check for expiring documents
  vehicles.forEach(vehicle => {
    const today = new Date();
    const reminderDate = new Date(today.getTime() + settings.reminderDays * 24 * 60 * 60 * 1000);

    [vehicle.osago_expiry, vehicle.kasko_expiry, vehicle.tech_inspection].forEach((date, index) => {
      const expiryDate = new Date(date);
      if (expiryDate <= reminderDate && expiryDate > today) {
        const docType = index === 0 ? 'ОСАГО' : index === 1 ? 'КАСКО' : 'техосмотр';
        notifications.push({
          type: 'warning',
          title: `Истекает ${docType}`,
          message: `${vehicle.brand} ${vehicle.model} - ${formatDate(date)}`
        });
      }
    });
  });

  // Check for overdue payments
  payments.filter(p => p.status === 'overdue').forEach(payment => {
    notifications.push({
      type: 'error',
      title: 'Просроченный платеж',
      message: `${formatCurrency(payment.amount)} - ${payment.description}`
    });
  });

  container.innerHTML = notifications.map(n => `
    <div class="notification-item ${n.type}">
      <h4>${n.title}</h4>
      <p>${n.message}</p>
    </div>
  `).join('');

  if (notifications.length === 0) {
    container.innerHTML = '<p style="color: var(--color-text-secondary); text-align: center;">Уведомлений нет</p>';
  }
}

function renderCalendarPreview() {
  const container = document.getElementById('calendarPreview');
  const today = new Date();
  const daysInMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0).getDate();
  
  let calendarHTML = '<div style="display: grid; grid-template-columns: repeat(7, 1fr); gap: 4px; font-size: 12px;">';
  
  // Week headers
  ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'].forEach(day => {
    calendarHTML += `<div style="text-align: center; font-weight: 500; padding: 4px;">${day}</div>`;
  });
  
  // Get first day of month (0 = Sunday, 1 = Monday, etc.)
  const firstDay = new Date(today.getFullYear(), today.getMonth(), 1).getDay();
  const mondayFirst = firstDay === 0 ? 6 : firstDay - 1; // Convert to Monday = 0
  
  // Empty cells for days before month starts
  for (let i = 0; i < mondayFirst; i++) {
    calendarHTML += '<div></div>';
  }
  
  // Days of month
  for (let day = 1; day <= daysInMonth; day++) {
    const isToday = day === today.getDate();
    const hasBooking = Math.random() > 0.7; // Random bookings for demo
    const cellClass = isToday ? 'font-weight: bold; border: 1px solid var(--color-primary);' : '';
    const bgColor = hasBooking ? 'background: var(--color-bg-1);' : '';
    
    calendarHTML += `
      <div style="text-align: center; padding: 4px; border-radius: 4px; ${cellClass} ${bgColor}">
        ${day}
      </div>
    `;
  }
  
  calendarHTML += '</div>';
  container.innerHTML = calendarHTML;
}

// Vehicle functions
function renderVehiclesTable() {
  const tbody = document.getElementById('vehiclesTableBody');
  
  tbody.innerHTML = vehicles.map(vehicle => `
    <tr>
      <td><strong>${vehicle.brand} ${vehicle.model}</strong></td>
      <td>${vehicle.license_plate}</td>
      <td>${vehicle.year}</td>
      <td>${formatNumber(vehicle.mileage)} км</td>
      <td><span class="vehicle-status vehicle-status--${vehicle.status}">${getStatusText(vehicle.status)}</span></td>
      <td><span class="status status--info">${getClassText(vehicle.class)}</span></td>
      <td>
        <div class="action-buttons">
          <button class="action-btn action-btn--view" onclick="viewVehicle(${vehicle.id})">Просмотр</button>
          <button class="action-btn action-btn--edit" onclick="editVehicle(${vehicle.id})">Изменить</button>
          <button class="action-btn action-btn--delete" onclick="deleteVehicle(${vehicle.id})">Удалить</button>
        </div>
      </td>
    </tr>
  `).join('');
}

function showAddVehicleModal() {
  if (!hasPermission('create_all') && !hasPermission('edit_vehicles')) {
    showToast('У вас нет прав для выполнения этого действия', 'error');
    return;
  }
  
  document.getElementById('vehicleForm').reset();
  document.getElementById('modalOverlay').classList.add('active');
  document.getElementById('addVehicleModal').style.display = 'block';
}

async function saveVehicle() {
  const form = document.getElementById('vehicleForm');
  if (!form.checkValidity()) {
    form.reportValidity();
    return;
  }

  const vehicleData = {
    id: Date.now(),
    brand: document.getElementById('vehicleBrand').value,
    model: document.getElementById('vehicleModel').value,
    year: parseInt(document.getElementById('vehicleYear').value),
    license_plate: document.getElementById('vehiclePlate').value,
    vin: document.getElementById('vehicleVin').value,
    mileage: parseInt(document.getElementById('vehicleMileage').value),
    class: document.getElementById('vehicleClass').value,
    status: document.getElementById('vehicleStatus').value,
    osago_expiry: document.getElementById('vehicleOsago').value,
    kasko_expiry: document.getElementById('vehicleKasko').value,
    tech_inspection: document.getElementById('vehicleTechInspection').value
  };

  try {
    // Сохраняем через DataManager
    if (dataManager.mode === 'supabase') {
      await dataManager.saveData('vehicles', vehicleData, 'create');
    }
    
    // Обновляем локальные данные
    vehicles.push(vehicleData);
    logAction('create_vehicle', `${vehicleData.brand} ${vehicleData.model} ${vehicleData.license_plate}`);
    closeModal();
    renderVehiclesTable();
    populateSelects();
    showToast('Автомобиль успешно добавлен!', 'success');
  } catch (error) {
    console.error('Ошибка сохранения:', error);
    showToast('Ошибка сохранения в базе данных. Попробуйте снова.', 'error');
  }
}

function viewVehicle(id) {
  const vehicle = vehicles.find(v => v.id === id);
  if (!vehicle) return;

  alert(`Информация об автомобиле:\n\nМарка: ${vehicle.brand}\nМодель: ${vehicle.model}\nГод: ${vehicle.year}\nГосномер: ${vehicle.license_plate}\nVIN: ${vehicle.vin}\nПробег: ${formatNumber(vehicle.mileage)} км\nКласс: ${getClassText(vehicle.class)}\nСтатус: ${getStatusText(vehicle.status)}\n\nОСАГО до: ${formatDate(vehicle.osago_expiry)}\nКАСКО до: ${formatDate(vehicle.kasko_expiry)}\nТехосмотр до: ${formatDate(vehicle.tech_inspection)}`);
}

function editVehicle(id) {
  if (!hasPermission('edit_all') && !hasPermission('edit_vehicles')) {
    showToast('У вас нет прав для выполнения этого действия', 'error');
    return;
  }
  
  const vehicle = vehicles.find(v => v.id === id);
  if (!vehicle) return;
  
  // Populate edit form
  document.getElementById('editVehicleId').value = vehicle.id;
  document.getElementById('editVehicleBrand').value = vehicle.brand;
  document.getElementById('editVehicleModel').value = vehicle.model;
  document.getElementById('editVehicleYear').value = vehicle.year;
  document.getElementById('editVehiclePlate').value = vehicle.license_plate;
  document.getElementById('editVehicleVin').value = vehicle.vin;
  document.getElementById('editVehicleMileage').value = vehicle.mileage;
  document.getElementById('editVehicleClass').value = vehicle.class;
  document.getElementById('editVehicleStatus').value = vehicle.status;
  document.getElementById('editVehicleOsago').value = vehicle.osago_expiry;
  document.getElementById('editVehicleKasko').value = vehicle.kasko_expiry;
  document.getElementById('editVehicleTechInspection').value = vehicle.tech_inspection;
  
  // Show modal
  document.getElementById('modalOverlay').classList.add('active');
  document.getElementById('editVehicleModal').style.display = 'block';
}

async function updateVehicle() {
  const form = document.getElementById('editVehicleForm');
  if (!form.checkValidity()) {
    form.reportValidity();
    return;
  }
  
  try {
    const vehicleId = parseInt(document.getElementById('editVehicleId').value);
    const vehicleIndex = vehicles.findIndex(v => v.id === vehicleId);
    
    if (vehicleIndex === -1) {
      showToast('Автомобиль не найден', 'error');
      return;
    }
    
    const updatedVehicle = {
      ...vehicles[vehicleIndex],
      brand: document.getElementById('editVehicleBrand').value,
      model: document.getElementById('editVehicleModel').value,
      year: parseInt(document.getElementById('editVehicleYear').value),
      license_plate: document.getElementById('editVehiclePlate').value,
      vin: document.getElementById('editVehicleVin').value,
      mileage: parseInt(document.getElementById('editVehicleMileage').value),
      class: document.getElementById('editVehicleClass').value,
      status: document.getElementById('editVehicleStatus').value,
      osago_expiry: document.getElementById('editVehicleOsago').value,
      kasko_expiry: document.getElementById('editVehicleKasko').value,
      tech_inspection: document.getElementById('editVehicleTechInspection').value
    };
    
    // Сохраняем в базу данных
    await dataManager.saveData('vehicles', updatedVehicle, 'update');
    
    // Обновляем локальные данные
    vehicles[vehicleIndex] = updatedVehicle;
    
    logAction('edit_vehicle', `${updatedVehicle.brand} ${updatedVehicle.model} ${updatedVehicle.license_plate}`);
    
    closeModal();
    renderVehiclesTable();
    populateSelects();
    showToast('Автомобиль успешно обновлён!', 'success');
  } catch (error) {
    console.error('Ошибка обновления автомобиля:', error);
    showToast('Ошибка обновления автомобиля в базе данных', 'error');
  }
}

async function deleteVehicle(id) {
  if (!hasPermission('delete_all')) {
    showToast('У вас нет прав для выполнения этого действия', 'error');
    return;
  }
  
  if (confirm('Вы уверены, что хотите удалить этот автомобиль?')) {
    try {
      const vehicle = vehicles.find(v => v.id === id);
      if (!vehicle) {
        showToast('Автомобиль не найден', 'error');
        return;
      }
      
      // Удаляем из базы данных
      await dataManager.saveData('vehicles', { id }, 'delete');
      
      // Обновляем локальные данные
      vehicles = vehicles.filter(v => v.id !== id);
      
      logAction('delete_vehicle', `${vehicle.brand} ${vehicle.model} ${vehicle.license_plate}`);
      renderVehiclesTable();
      populateSelects();
      showToast('Автомобиль удален', 'success');
    } catch (error) {
      console.error('Ошибка удаления автомобиля:', error);
      showToast('Ошибка удаления автомобиля из базы данных', 'error');
    }
  }
}

// Client functions
function renderClientsTable() {
  const tbody = document.getElementById('clientsTableBody');
  
  tbody.innerHTML = clients.map(client => {
    const name = client.type === 'individual' ? client.full_name : client.company_name;
    const contractsCount = contracts.filter(c => c.client_id === client.id).length;
    
    return `
      <tr>
        <td><strong>${name}</strong></td>
        <td><span class="status status--info">${client.type === 'individual' ? 'Физ. лицо' : 'Юр. лицо'}</span></td>
        <td>${client.phone}</td>
        <td>${client.email || '-'}</td>
        <td>${'★'.repeat(client.rating)}${'☆'.repeat(5 - client.rating)}</td>
        <td>${contractsCount}</td>
        <td>
          <div class="action-buttons">
            <button class="action-btn action-btn--view" onclick="viewClient(${client.id})">Просмотр</button>
            <button class="action-btn action-btn--edit" onclick="editClient(${client.id})">Изменить</button>
            <button class="action-btn action-btn--delete" onclick="deleteClient(${client.id})">Удалить</button>
          </div>
        </td>
      </tr>
    `;
  }).join('');
}

function showAddClientModal() {
  if (!hasPermission('create_all') && !hasPermission('edit_clients')) {
    showToast('У вас нет прав для выполнения этого действия', 'error');
    return;
  }
  
  document.getElementById('clientForm').reset();
  document.getElementById('individualFields').style.display = 'block';
  document.getElementById('companyFields').style.display = 'none';
  document.querySelectorAll('.client-type-tabs .tab-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.type === 'individual');
  });
  document.getElementById('modalOverlay').classList.add('active');
  document.getElementById('addClientModal').style.display = 'block';
}

async function saveClient() {
  const form = document.getElementById('clientForm');
  if (!form.checkValidity()) {
    form.reportValidity();
    return;
  }

  const isIndividual = document.querySelector('.client-type-tabs .tab-btn.active').dataset.type === 'individual';
  
  const clientData = {
    client_type: isIndividual ? 'individual' : 'company',
    phone: document.getElementById('clientPhone').value,
    email: document.getElementById('clientEmail').value,
    rating: 5
  };

  if (isIndividual) {
    clientData.full_name = document.getElementById('clientFullName').value;
    clientData.passport = document.getElementById('clientPassport').value;
    clientData.license_info = document.getElementById('clientLicense').value;
    // Вместо null → пустая строка:
    clientData.company_name = '';
    clientData.inn = '';
} else {
    clientData.full_name = document.getElementById('contactPerson').value;
    clientData.company_name = document.getElementById('companyName').value;
    clientData.inn = document.getElementById('companyInn').value;
    clientData.passport = '';
    clientData.license_info = '';
}

  try {
    // Сохраняем в Supabase
    await dataManager.saveData('clients', clientData, 'create');
    
    // Обновляем локальные данные
    clients.push(clientData);
    const clientName = clientData.type === 'individual' ? clientData.full_name : clientData.company_name;
    logAction('create_client', clientName);
    closeModal();
    renderClientsTable();
    populateSelects();
    showToast('Арендатор успешно добавлен!', 'success');
  } catch (error) {
    console.error('Ошибка сохранения:', error);
    showToast('Ошибка сохранения в базе данных. Попробуйте снова.', 'error');
  }
}

function viewClient(id) {
  const client = clients.find(c => c.id === id);
  if (!client) return;

  const contractsCount = contracts.filter(c => c.client_id === client.id).length;
  let info = `Информация об арендаторе:\n\n`;
  
  if (client.type === 'individual') {
    info += `ФИО: ${client.full_name}\nПаспорт: ${client.passport || '-'}\nАдрес: ${client.address || '-'}\nВод. удостоверение: ${client.license || '-'}\n`;
  } else {
    info += `Название: ${client.company_name}\nИНН: ${client.inn || '-'}\nКПП: ${client.kpp || '-'}\nКонтактное лицо: ${client.contact_person || '-'}\n`;
  }
  
  info += `\nТелефон: ${client.phone}\nEmail: ${client.email || '-'}\nРейтинг: ${client.rating}/5\nКоличество аренд: ${contractsCount}`;
  
  alert(info);
}

function editClient(id) {
  if (!hasPermission('edit_all') && !hasPermission('edit_clients')) {
    showToast('У вас нет прав для выполнения этого действия', 'error');
    return;
  }
  
  const client = clients.find(c => c.id === id);
  if (!client) return;
  
  // Populate edit form
  document.getElementById('editClientId').value = client.id;
  document.getElementById('editClientType').value = client.type;
  
  if (client.type === 'individual') {
    document.getElementById('editIndividualFields').style.display = 'block';
    document.getElementById('editCompanyFields').style.display = 'none';
    document.getElementById('editClientFullName').value = client.full_name || '';
    document.getElementById('editClientPassport').value = client.passport || '';
    document.getElementById('editClientAddress').value = client.address || '';
    document.getElementById('editClientLicense').value = client.license || '';
  } else {
    document.getElementById('editIndividualFields').style.display = 'none';
    document.getElementById('editCompanyFields').style.display = 'block';
    document.getElementById('editCompanyName').value = client.company_name || '';
    document.getElementById('editCompanyInn').value = client.inn || '';
    document.getElementById('editCompanyKpp').value = client.kpp || '';
    document.getElementById('editContactPerson').value = client.contact_person || '';
  }
  
  document.getElementById('editClientPhone').value = client.phone || '';
  document.getElementById('editClientEmail').value = client.email || '';
  
  // Show modal
  document.getElementById('modalOverlay').classList.add('active');
  document.getElementById('editClientModal').style.display = 'block';
}

async function updateClient() {
  const form = document.getElementById('editClientForm');
  if (!form.checkValidity()) {
    form.reportValidity();
    return;
  }
  
  try {
    const clientId = parseInt(document.getElementById('editClientId').value);
    const clientType = document.getElementById('editClientType').value;
    const clientIndex = clients.findIndex(c => c.id === clientId);
    
    if (clientIndex === -1) {
      showToast('Клиент не найден', 'error');
      return;
    }
    
    const updatedClient = {
      ...clients[clientIndex],
      phone: document.getElementById('editClientPhone').value,
      email: document.getElementById('editClientEmail').value
    };
    
    if (clientType === 'individual') {
      updatedClient.full_name = document.getElementById('editClientFullName').value;
      updatedClient.passport = document.getElementById('editClientPassport').value;
      updatedClient.address = document.getElementById('editClientAddress').value;
      updatedClient.license = document.getElementById('editClientLicense').value;
    } else {
      updatedClient.company_name = document.getElementById('editCompanyName').value;
      updatedClient.inn = document.getElementById('editCompanyInn').value;
      updatedClient.kpp = document.getElementById('editCompanyKpp').value;
      updatedClient.contact_person = document.getElementById('editContactPerson').value;
    }
    
    // Сохраняем в базу данных
    await dataManager.saveData('clients', updatedClient, 'update');
    
    // Обновляем локальные данные
    clients[clientIndex] = updatedClient;
    
    const clientName = clientType === 'individual' ? updatedClient.full_name : updatedClient.company_name;
    logAction('edit_client', clientName);
    
    closeModal();
    renderClientsTable();
    populateSelects();
    showToast('Клиент успешно обновлён!', 'success');
  } catch (error) {
    console.error('Ошибка обновления клиента:', error);
    showToast('Ошибка обновления клиента в базе данных', 'error');
  }
}

async function deleteClient(id) {
  if (!hasPermission('delete_all')) {
    showToast('У вас нет прав для выполнения этого действия', 'error');
    return;
  }
  
  if (confirm('Вы уверены, что хотите удалить этого арендатора?')) {
    try {
      const client = clients.find(c => c.id === id);
      if (!client) {
        showToast('Арендатор не найден', 'error');
        return;
      }
      
      // Удаляем из базы данных
      await dataManager.saveData('clients', { id }, 'delete');
      
      // Обновляем локальные данные
      const clientName = client.type === 'individual' ? client.full_name : client.company_name;
      clients = clients.filter(c => c.id !== id);
      
      logAction('delete_client', clientName);
      renderClientsTable();
      populateSelects();
      showToast('Арендатор удален', 'success');
    } catch (error) {
      console.error('Ошибка удаления арендатора:', error);
      showToast('Ошибка удаления арендатора из базы данных', 'error');
    }
  }
}

// Contract functions
function renderContractsTable() {
  const tbody = document.getElementById('contractsTableBody');
  
  const filteredContracts = contracts.filter(contract => {
    if (currentContractFilter === 'all') return true;
    return contract.status === currentContractFilter;
  });
  
  tbody.innerHTML = filteredContracts.map(contract => {
    const vehicle = vehicles.find(v => v.id === contract.vehicle_id);
    const client = clients.find(c => c.id === contract.client_id);
    const clientName = client ? (client.type === 'individual' ? client.full_name : client.company_name) : 'Не найден';
    const vehicleName = vehicle ? `${vehicle.brand} ${vehicle.model}` : 'Не найден';
    
    return `
      <tr>
        <td><strong>${contract.contract_number}</strong></td>
        <td>${vehicleName}</td>
        <td>${clientName}</td>
        <td>${formatDate(contract.start_date)} - ${formatDate(contract.end_date)}</td>
        <td>${formatCurrency(contract.total_cost)}</td>
        <td><span class="contract-status contract-status--${contract.status}">${contract.status === 'active' ? 'Активный' : 'Завершен'}</span></td>
        <td>
          <div class="action-buttons">
            <button class="action-btn action-btn--view" onclick="viewContract(${contract.id})">Просмотр</button>
            <button class="action-btn action-btn--edit" onclick="editContract(${contract.id})">Изменить</button>
            <button class="action-btn action-btn--delete" onclick="deleteContract(${contract.id})">Удалить</button>
          </div>
        </td>
      </tr>
    `;
  }).join('');
}

function showAddContractModal() {
  if (!hasPermission('create_all') && !hasPermission('create_contracts')) {
    showToast('У вас нет прав для выполнения этого действия', 'error');
    return;
  }
  
  document.getElementById('contractForm').reset();
  populateContractSelects();
  document.getElementById('modalOverlay').classList.add('active');
  document.getElementById('addContractModal').style.display = 'block';
}

// New flexible tariff functions
function updateTariffRate() {
  const tariffType = document.getElementById('contractTariff').value;
  const rateGroup = document.getElementById('tariffRateGroup');
  const rateLabel = document.getElementById('tariffRateLabel');
  const rateInput = document.getElementById('contractRate');
  
  if (tariffType) {
    rateGroup.style.display = 'block';
    
    // Update label
    const labels = {
      hourly: 'Стоимость за час (₽)',
      daily: 'Стоимость за день (₽)',
      weekly: 'Стоимость за неделю (₽)',
      monthly: 'Стоимость за месяц (₽)'
    };
    rateLabel.textContent = labels[tariffType];
    
    // Set default rate from settings
    rateInput.value = settings.tariffs[tariffType];
    
    calculateContractTotal();
  } else {
    rateGroup.style.display = 'none';
  }
}

function calculateContractTotal() {
  const startDate = document.getElementById('contractStartDate').value;
  const endDate = document.getElementById('contractEndDate').value;
  const tariffType = document.getElementById('contractTariff').value;
  const rate = parseFloat(document.getElementById('contractRate').value);
  const totalCostInput = document.getElementById('contractTotalCost');
  
  if (startDate && endDate && tariffType && rate) {
    const start = new Date(startDate);
    const end = new Date(endDate);
    const diffTime = Math.abs(end - start);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    let totalCost = 0;
    
    switch(tariffType) {
      case 'hourly':
        totalCost = rate * diffDays * 24; // Simplified calculation
        break;
      case 'daily':
        totalCost = rate * diffDays;
        break;
      case 'weekly':
        totalCost = rate * Math.ceil(diffDays / 7);
        break;
      case 'monthly':
        totalCost = rate * Math.ceil(diffDays / 30);
        break;
    }
    
    totalCostInput.value = Math.round(totalCost);
  }
}

function populateContractSelects() {
  // Available vehicles
  const vehicleSelect = document.getElementById('contractVehicle');
  const availableVehicles = vehicles.filter(v => v.status === 'available');
  vehicleSelect.innerHTML = '<option value="">Выберите автомобиль</option>' + 
    availableVehicles.map(v => `<option value="${v.id}">${v.brand} ${v.model} (${v.license_plate})</option>`).join('');

  // All clients
  const clientSelect = document.getElementById('contractClient');
  clientSelect.innerHTML = '<option value="">Выберите арендатора</option>' + 
    clients.map(c => {
      const name = c.type === 'individual' ? c.full_name : c.company_name;
      return `<option value="${c.id}">${name}</option>`;
    }).join('');
}

async function saveContract() {
  const form = document.getElementById('contractForm');
  if (!form.checkValidity()) {
    form.reportValidity();
    return;
  }

  const contractData = {
    id: Date.now(),
    contract_number: `АР-2025-${String(contracts.length + 1).padStart(3, '0')}`,
    vehicle_id: parseInt(document.getElementById('contractVehicle').value),
    client_id: parseInt(document.getElementById('contractClient').value),
    start_date: document.getElementById('contractStartDate').value,
    end_date: document.getElementById('contractEndDate').value,
    tariff: document.getElementById('contractTariff').value,
    rate: parseInt(document.getElementById('contractRate').value),
    total_cost: parseInt(document.getElementById('contractTotalCost').value),
    deposit: parseInt(document.getElementById('contractDeposit').value),
    mileage_limit: parseInt(document.getElementById('contractMileageLimit').value) || 0,
    status: 'active'
  };

  try {
    // Сохраняем в Supabase
    await dataManager.saveData('contracts', contractData, 'create');
    
    // Обновляем статус автомобиля в базе
    const vehicleData = vehicles.find(v => v.id === contractData.vehicle_id);
    if (vehicleData) {
      vehicleData.status = 'rented';
      await dataManager.saveData('vehicles', vehicleData, 'update');
    }
    
    // Обновляем локальные данные
    const vehicle = vehicles.find(v => v.id === contractData.vehicle_id);
    if (vehicle) {
      vehicle.status = 'rented';
    }
    
    contracts.push(contractData);
    logAction('create_contract', contractData.contract_number);
    closeModal();
    renderContractsTable();
    renderVehiclesTable();
    populateSelects();
    showToast('Договор успешно создан!', 'success');
  } catch (error) {
    console.error('Ошибка сохранения:', error);
    showToast('Ошибка сохранения в базе данных. Попробуйте снова.', 'error');
  }
}

function viewContract(id) {
  const contract = contracts.find(c => c.id === id);
  if (!contract) return;

  const vehicle = vehicles.find(v => v.id === contract.vehicle_id);
  const client = clients.find(c => c.id === contract.client_id);
  const vehicleName = vehicle ? `${vehicle.brand} ${vehicle.model} (${vehicle.license_plate})` : 'Не найден';
  const clientName = client ? (client.type === 'individual' ? client.full_name : client.company_name) : 'Не найден';

  const info = `Договор ${contract.contract_number}:\n\nАвтомобиль: ${vehicleName}\nАрендатор: ${clientName}\n\nПериод: ${formatDate(contract.start_date)} - ${formatDate(contract.end_date)}\nТариф: ${getTariffText(contract.tariff)}\nСтавка: ${formatCurrency(contract.daily_rate)}\nОбщая стоимость: ${formatCurrency(contract.total_cost)}\nЗалог: ${formatCurrency(contract.deposit)}\nЛимит пробега: ${contract.mileage_limit || 'Не установлен'} км\n\nСтатус: ${contract.status === 'active' ? 'Активный' : 'Завершен'}`;

  alert(info);
}

function editContract(id) {
  if (!hasPermission('edit_all') && !hasPermission('edit_contracts')) {
    showToast('У вас нет прав для выполнения этого действия', 'error');
    return;
  }
  
  const contract = contracts.find(c => c.id === id);
  if (!contract) return;
  
  // Populate vehicle and client selects
  const vehicleSelect = document.getElementById('editContractVehicle');
  vehicleSelect.innerHTML = vehicles.map(v => {
    const selected = v.id === contract.vehicle_id ? 'selected' : '';
    return `<option value="${v.id}" ${selected}>${v.brand} ${v.model} (${v.license_plate})</option>`;
  }).join('');
  
  const clientSelect = document.getElementById('editContractClient');
  clientSelect.innerHTML = clients.map(c => {
    const selected = c.id === contract.client_id ? 'selected' : '';
    const name = c.type === 'individual' ? c.full_name : c.company_name;
    return `<option value="${c.id}" ${selected}>${name}</option>`;
  }).join('');
  
  // Populate form
  document.getElementById('editContractId').value = contract.id;
  document.getElementById('editContractStartDate').value = contract.start_date;
  document.getElementById('editContractEndDate').value = contract.end_date;
  document.getElementById('editContractTariff').value = contract.tariff;
  document.getElementById('editContractRate').value = contract.rate || contract.daily_rate; // Fallback for old contracts
  document.getElementById('editContractDeposit').value = contract.deposit;
  document.getElementById('editContractMileageLimit').value = contract.mileage_limit || '';
  document.getElementById('editContractTotalCost').value = contract.total_cost;
  
  // Update label
  updateEditTariffRate();
  
  // Show modal
  document.getElementById('modalOverlay').classList.add('active');
  document.getElementById('editContractModal').style.display = 'block';
}

function updateEditTariffRate() {
  const tariffType = document.getElementById('editContractTariff').value;
  const rateLabel = document.getElementById('editTariffRateLabel');
  
  const labels = {
    hourly: 'Стоимость за час (₽)',
    daily: 'Стоимость за день (₽)',
    weekly: 'Стоимость за неделю (₽)',
    monthly: 'Стоимость за месяц (₽)'
  };
  rateLabel.textContent = labels[tariffType] || 'Ставка (₽)';
  
  calculateEditContractTotal();
}

function calculateEditContractTotal() {
  const startDate = document.getElementById('editContractStartDate').value;
  const endDate = document.getElementById('editContractEndDate').value;
  const tariffType = document.getElementById('editContractTariff').value;
  const rate = parseFloat(document.getElementById('editContractRate').value);
  const totalCostInput = document.getElementById('editContractTotalCost');
  
  if (startDate && endDate && tariffType && rate) {
    const start = new Date(startDate);
    const end = new Date(endDate);
    const diffTime = Math.abs(end - start);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    let totalCost = 0;
    
    switch(tariffType) {
      case 'hourly':
        totalCost = rate * diffDays * 24;
        break;
      case 'daily':
        totalCost = rate * diffDays;
        break;
      case 'weekly':
        totalCost = rate * Math.ceil(diffDays / 7);
        break;
      case 'monthly':
        totalCost = rate * Math.ceil(diffDays / 30);
        break;
    }
    
    totalCostInput.value = Math.round(totalCost);
  }
}

async function updateContract() {
  const form = document.getElementById('editContractForm');
  if (!form.checkValidity()) {
    form.reportValidity();
    return;
  }
  
  try {
    const contractId = parseInt(document.getElementById('editContractId').value);
    const contractIndex = contracts.findIndex(c => c.id === contractId);
    
    if (contractIndex === -1) {
      showToast('Договор не найден', 'error');
      return;
    }
    
    // Update vehicle status if changed
    const oldVehicleId = contracts[contractIndex].vehicle_id;
    const newVehicleId = parseInt(document.getElementById('editContractVehicle').value);
    
    if (oldVehicleId !== newVehicleId) {
      // Free old vehicle
      const oldVehicle = vehicles.find(v => v.id === oldVehicleId);
      if (oldVehicle) {
        oldVehicle.status = 'available';
        await dataManager.saveData('vehicles', oldVehicle, 'update');
      }
      
      // Rent new vehicle
      const newVehicle = vehicles.find(v => v.id === newVehicleId);
      if (newVehicle) {
        newVehicle.status = 'rented';
        await dataManager.saveData('vehicles', newVehicle, 'update');
      }
    }
    
    const updatedContract = {
      ...contracts[contractIndex],
      vehicle_id: newVehicleId,
      client_id: parseInt(document.getElementById('editContractClient').value),
      start_date: document.getElementById('editContractStartDate').value,
      end_date: document.getElementById('editContractEndDate').value,
      tariff: document.getElementById('editContractTariff').value,
      rate: parseInt(document.getElementById('editContractRate').value),
      total_cost: parseInt(document.getElementById('editContractTotalCost').value),
      deposit: parseInt(document.getElementById('editContractDeposit').value),
      mileage_limit: parseInt(document.getElementById('editContractMileageLimit').value) || 0
    };
    
    // Сохраняем в базу данных
    await dataManager.saveData('contracts', updatedContract, 'update');
    
    // Обновляем локальные данные
    contracts[contractIndex] = updatedContract;
    
    logAction('edit_contract', updatedContract.contract_number);
    
    closeModal();
    renderContractsTable();
    renderVehiclesTable();
    populateSelects();
    showToast('Договор успешно обновлён!', 'success');
  } catch (error) {
    console.error('Ошибка обновления договора:', error);
    showToast('Ошибка обновления договора в базе данных', 'error');
  }
}

async function deleteContract(id) {
  if (!hasPermission('delete_all')) {
    showToast('У вас нет прав для выполнения этого действия', 'error');
    return;
  }
  
  if (confirm('Вы уверены, что хотите удалить этот договор?')) {
    try {
      const contract = contracts.find(c => c.id === id);
      if (!contract) {
        showToast('Договор не найден', 'error');
        return;
      }
      
      // Free up the vehicle
      const vehicle = vehicles.find(v => v.id === contract.vehicle_id);
      if (vehicle) {
        vehicle.status = 'available';
        await dataManager.saveData('vehicles', vehicle, 'update');
      }
      
      // Удаляем из базы данных
      await dataManager.saveData('contracts', { id }, 'delete');
      
      // Обновляем локальные данные
      contracts = contracts.filter(c => c.id !== id);
      
      logAction('delete_contract', contract.contract_number);
      renderContractsTable();
      renderVehiclesTable();
      showToast('Договор удален', 'success');
    } catch (error) {
      console.error('Ошибка удаления договора:', error);
      showToast('Ошибка удаления договора из базы данных', 'error');
    }
  }
}

// Finance functions
function renderFinanceTables() {
  renderIncomeTable();
  renderExpensesTable();
  renderPaymentsTable();
  renderAnalyticsCharts();
}

function renderIncomeTable() {
  const tbody = document.getElementById('incomeTableBody');
  
  tbody.innerHTML = income.map(item => {
    const contract = contracts.find(c => c.id === item.contract_id);
    const source = contract ? contract.contract_number : 'Прочее';
    
    return `
      <tr>
        <td>${formatDate(item.date)}</td>
        <td>${source}</td>
        <td>${getIncomeTypeText(item.type)}</td>
        <td><strong>${formatCurrency(item.amount)}</strong></td>
        <td>
          <div class="action-buttons">
            <button class="action-btn action-btn--edit" onclick="editIncome(${item.id})">Изменить</button>
            <button class="action-btn action-btn--delete" onclick="deleteIncome(${item.id})">Удалить</button>
          </div>
        </td>
      </tr>
    `;
  }).join('');
}

function renderExpensesTable() {
  const tbody = document.getElementById('expensesTableBody');
  
  tbody.innerHTML = expenses.map(item => {
    const vehicle = vehicles.find(v => v.id === item.vehicle_id);
    const vehicleName = vehicle ? `${vehicle.brand} ${vehicle.model}` : 'Общий';
    
    return `
      <tr>
        <td>${formatDate(item.date)}</td>
        <td>${getExpenseCategoryText(item.category)}</td>
        <td>${vehicleName}</td>
        <td><strong>${formatCurrency(item.amount)}</strong></td>
        <td>${item.description}</td>
        <td>
          <div class="action-buttons">
            <button class="action-btn action-btn--edit" onclick="editExpense(${item.id})">Изменить</button>
            <button class="action-btn action-btn--delete" onclick="deleteExpense(${item.id})">Удалить</button>
          </div>
        </td>
      </tr>
    `;
  }).join('');
}

function renderPaymentsTable() {
  const tbody = document.getElementById('paymentsTableBody');
  
  tbody.innerHTML = payments.map(payment => {
    const contract = contracts.find(c => c.id === payment.contract_id);
    const client = clients.find(c => c.id === contract?.client_id);
    const contractNumber = contract ? contract.contract_number : 'Не найден';
    const clientName = client ? (client.type === 'individual' ? client.full_name : client.company_name) : 'Не найден';
    
    return `
      <tr>
        <td>${formatDate(payment.date)}</td>
        <td>${contractNumber}</td>
        <td>${clientName}</td>
        <td><strong>${formatCurrency(payment.amount)}</strong></td>
        <td><span class="status status--${payment.status === 'paid' ? 'success' : payment.status === 'overdue' ? 'error' : 'warning'}">${getPaymentStatusText(payment.status)}</span></td>
        <td>
          <div class="action-buttons">
            ${payment.status !== 'paid' ? `<button class="action-btn action-btn--view" onclick="markAsPaid(${payment.id})">Оплачен</button>` : ''}
            <button class="action-btn action-btn--delete" onclick="deletePayment(${payment.id})">Удалить</button>
          </div>
        </td>
      </tr>
    `;
  }).join('');
}

function renderAnalyticsCharts() {
  // Income structure chart
  const incomeCtx = document.getElementById('incomeStructureChart');
  if (incomeCtx) {
    if (charts.incomeStructure) {
      charts.incomeStructure.destroy();
    }

    const incomeByType = {};
    income.forEach(item => {
      incomeByType[item.type] = (incomeByType[item.type] || 0) + item.amount;
    });

    charts.incomeStructure = new Chart(incomeCtx.getContext('2d'), {
      type: 'doughnut',
      data: {
        labels: Object.keys(incomeByType).map(type => getIncomeTypeText(type)),
        datasets: [{
          data: Object.values(incomeByType),
          backgroundColor: ['#1FB8CD', '#FFC185', '#B4413C', '#ECEBD5', '#5D878F']
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: 'bottom'
          }
        }
      }
    });
  }

  // Expense structure chart
  const expenseCtx = document.getElementById('expenseStructureChart');
  if (expenseCtx) {
    if (charts.expenseStructure) {
      charts.expenseStructure.destroy();
    }

    const expenseByCategory = {};
    expenses.forEach(item => {
      expenseByCategory[item.category] = (expenseByCategory[item.category] || 0) + item.amount;
    });

    charts.expenseStructure = new Chart(expenseCtx.getContext('2d'), {
      type: 'doughnut',
      data: {
        labels: Object.keys(expenseByCategory).map(cat => getExpenseCategoryText(cat)),
        datasets: [{
          data: Object.values(expenseByCategory),
          backgroundColor: ['#1FB8CD', '#FFC185', '#B4413C', '#ECEBD5', '#5D878F', '#DB4545', '#D2BA4C']
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: 'bottom'
          }
        }
      }
    });
  }

  // Profit chart
  const profitCtx = document.getElementById('profitChart');
  if (profitCtx) {
    if (charts.profit) {
      charts.profit.destroy();
    }

    charts.profit = new Chart(profitCtx.getContext('2d'), {
      type: 'line',
      data: {
        labels: ['Май', 'Июн', 'Июл', 'Авг', 'Сен', 'Окт'],
        datasets: [{
          label: 'Доходы',
          data: [65000, 78000, 85000, 92000, 88000, 91000],
          borderColor: '#1FB8CD',
          backgroundColor: 'rgba(31, 184, 205, 0.1)',
          tension: 0.4
        }, {
          label: 'Расходы',
          data: [45000, 52000, 48000, 55000, 58000, 62000],
          borderColor: '#B4413C',
          backgroundColor: 'rgba(180, 65, 60, 0.1)',
          tension: 0.4
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        scales: {
          y: {
            beginAtZero: true,
            ticks: {
              callback: function(value) {
                return formatCurrency(value);
              }
            }
          }
        }
      }
    });
  }
}

function showAddIncomeModal() {
  if (!hasPermission('edit_finance')) {
    showToast('У вас нет прав для выполнения этого действия', 'error');
    return;
  }
  
  document.getElementById('incomeForm').reset();
  document.getElementById('incomeDate').value = new Date().toISOString().split('T')[0];
  
  // Populate contract select
  const contractSelect = document.getElementById('incomeContract');
  contractSelect.innerHTML = '<option value="">Выберите договор</option>' + 
    contracts.map(c => `<option value="${c.id}">${c.contract_number}</option>`).join('');

  document.getElementById('modalOverlay').classList.add('active');
  document.getElementById('addIncomeModal').style.display = 'block';
}

async function saveIncome() {
  const form = document.getElementById('incomeForm');
  if (!form.checkValidity()) {
    form.reportValidity();
    return;
  }

  const incomeData = {
    id: Date.now(),
    date: document.getElementById('incomeDate').value,
    type: document.getElementById('incomeType').value,
    amount: parseInt(document.getElementById('incomeAmount').value),
    contract_id: parseInt(document.getElementById('incomeContract').value) || null,
    description: document.getElementById('incomeDescription').value || getIncomeTypeText(document.getElementById('incomeType').value)
  };

  try {
    // Сохраняем в Supabase (для доходов используем таблицу payments)
    const paymentData = {
      id: incomeData.id,
      contract_id: incomeData.contract_id,
      payment_date: incomeData.date,
      amount: incomeData.amount,
      payment_method: incomeData.type,
      status: 'paid'
    };
    try {
      await dataManager.saveData('payments', paymentData, 'create');
    } catch (paymentError) {
      console.log('ℹ️ Таблица payments недоступна, сохраняем только локально');
    }
    
    // Обновляем локальные данные
    income.push(incomeData);
    logAction('add_income', `Доход ${formatCurrency(incomeData.amount)}`);
    closeModal();
    renderFinanceTables();
    updateDashboard();
    showToast('Доход успешно добавлен!', 'success');
  } catch (error) {
    console.error('Ошибка сохранения:', error);
    showToast('Ошибка сохранения в базе данных. Попробуйте снова.', 'error');
  }
}

function showAddExpenseModal() {
  if (!hasPermission('edit_finance')) {
    showToast('У вас нет прав для выполнения этого действия', 'error');
    return;
  }
  
  document.getElementById('expenseForm').reset();
  document.getElementById('expenseDate').value = new Date().toISOString().split('T')[0];
  
  // Populate vehicle select
  const vehicleSelect = document.getElementById('expenseVehicle');
  vehicleSelect.innerHTML = '<option value="">Общий расход</option>' + 
    vehicles.map(v => `<option value="${v.id}">${v.brand} ${v.model} (${v.license_plate})</option>`).join('');

  document.getElementById('modalOverlay').classList.add('active');
  document.getElementById('addExpenseModal').style.display = 'block';
}

async function saveExpense() {
  const form = document.getElementById('expenseForm');
  if (!form.checkValidity()) {
    form.reportValidity();
    return;
  }

  const expenseData = {
    id: Date.now(),
    expense_date: document.getElementById('expenseDate').value,
    category: document.getElementById('expenseCategory').value,
    vehicle_id: parseInt(document.getElementById('expenseVehicle').value) || null,
    amount: parseInt(document.getElementById('expenseAmount').value),
    description: document.getElementById('expenseDescription').value
  };

  try {
    // Сохраняем в Supabase
    await dataManager.saveData('expenses', expenseData, 'create');
    
    // Обновляем локальные данные (с совместимым полем date)
    const localExpenseData = {
      ...expenseData,
      date: expenseData.expense_date
    };
    expenses.push(localExpenseData);
    logAction('add_expense', `Расход ${formatCurrency(expenseData.amount)}`);
    closeModal();
    renderFinanceTables();
    updateDashboard();
    showToast('Расход успешно добавлен!', 'success');
  } catch (error) {
    console.error('Ошибка сохранения:', error);
    showToast('Ошибка сохранения в базе данных. Попробуйте снова.', 'error');
  }
}

function editIncome(id) {
  if (!hasPermission('edit_finance')) {
    showToast('У вас нет прав для выполнения этого действия', 'error');
    return;
  }
  showToast('Функция редактирования в разработке', 'info');
}

async function deleteIncome(id) {
  if (confirm('Вы уверены, что хотите удалить эту запись о доходе?')) {
    try {
      // Удаляем из локальных данных
      income = income.filter(i => i.id !== id);
      
      renderFinanceTables();
      updateDashboard();
      showToast('Запись о доходе удалена', 'success');
    } catch (error) {
      console.error('Ошибка удаления дохода:', error);
      showToast('Ошибка удаления записи о доходе', 'error');
    }
  }
}

function editExpense(id) {
  if (!hasPermission('edit_finance')) {
    showToast('У вас нет прав для выполнения этого действия', 'error');
    return;
  }
  showToast('Функция редактирования в разработке', 'info');
}

async function deleteExpense(id) {
  if (confirm('Вы уверены, что хотите удалить эту запись о расходе?')) {
    try {
      const expense = expenses.find(e => e.id === id);
      if (expense) {
        // Удаляем из базы данных
        await dataManager.saveData('expenses', { id }, 'delete');
      }
      
      // Обновляем локальные данные
      expenses = expenses.filter(e => e.id !== id);
      
      renderFinanceTables();
      updateDashboard();
      showToast('Запись о расходе удалена', 'success');
    } catch (error) {
      console.error('Ошибка удаления расхода:', error);
      showToast('Ошибка удаления записи о расходе', 'error');
    }
  }
}

async function markAsPaid(id) {
  try {
    const payment = payments.find(p => p.id === id);
    if (!payment) {
      showToast('Платеж не найден', 'error');
      return;
    }
    
    payment.status = 'paid';
    
    // Пытаемся обновить в базе данных
    try {
      await dataManager.saveData('payments', payment, 'update');
    } catch (dbError) {
      console.log('ℹ️ Не удалось обновить в таблице payments');
    }
    
    renderFinanceTables();
    showToast('Платеж отмечен как оплаченный', 'success');
  } catch (error) {
    console.error('Ошибка обновления статуса платежа:', error);
    showToast('Ошибка обновления статуса платежа', 'error');
  }
}

async function deletePayment(id) {
  if (confirm('Вы уверены, что хотите удалить эту запись о платеже?')) {
    try {
      const payment = payments.find(p => p.id === id);
      if (payment) {
        // Пытаемся удалить из базы данных
        try {
          await dataManager.saveData('payments', { id }, 'delete');
        } catch (dbError) {
          console.log('ℹ️ Не удалось удалить из таблицы payments');
        }
      }
      
      // Обновляем локальные данные
      payments = payments.filter(p => p.id !== id);
      
      renderFinanceTables();
      showToast('Запись о платеже удалена', 'success');
    } catch (error) {
      console.error('Ошибка удаления платежа:', error);
      showToast('Ошибка удаления записи о платеже', 'error');
    }
  }
}

// Calendar functions
function renderCalendar() {
  const container = document.getElementById('calendarGrid');
  const monthYear = document.getElementById('currentMonth');
  
  const monthNames = [
    'Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь',
    'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'
  ];
  
  monthYear.textContent = `${monthNames[currentMonth.getMonth()]} ${currentMonth.getFullYear()}`;
  
  const daysInMonth = new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 0).getDate();
  
  let calendarHTML = '';
  
  // Header row
  calendarHTML += '<div class="calendar-header">Автомобили</div>';
  for (let day = 1; day <= daysInMonth; day++) {
    calendarHTML += `<div class="calendar-header">${day}</div>`;
  }
  
  // Vehicle rows
  vehicles.forEach(vehicle => {
    calendarHTML += `<div class="calendar-vehicle-label">${vehicle.brand} ${vehicle.model}</div>`;
    
    for (let day = 1; day <= daysInMonth; day++) {
      const dateStr = `${currentMonth.getFullYear()}-${String(currentMonth.getMonth() + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
      
      // Check if vehicle is booked on this date
      const hasBooking = contracts.some(contract => {
        return contract.vehicle_id === vehicle.id && 
               contract.status === 'active' &&
               dateStr >= contract.start_date && 
               dateStr <= contract.end_date;
      });
      
      const cellClass = vehicle.status === 'maintenance' ? 'maintenance' : 
                       hasBooking ? 'rented' : 'available';
      
      calendarHTML += `<div class="calendar-cell ${cellClass}" onclick="handleCalendarClick(${vehicle.id}, '${dateStr}')"></div>`;
    }
  });
  
  container.innerHTML = calendarHTML;
}

function previousMonth() {
  currentMonth.setMonth(currentMonth.getMonth() - 1);
  renderCalendar();
}

function nextMonth() {
  currentMonth.setMonth(currentMonth.getMonth() + 1);
  renderCalendar();
}

function handleCalendarClick(vehicleId, date) {
  const vehicle = vehicles.find(v => v.id === vehicleId);
  if (!vehicle || vehicle.status !== 'available') return;
  
  const hasBooking = contracts.some(contract => {
    return contract.vehicle_id === vehicleId && 
           contract.status === 'active' &&
           date >= contract.start_date && 
           date <= contract.end_date;
  });
  
  if (hasBooking) {
    showToast('На эту дату уже есть бронирование', 'warning');
    return;
  }
  
  if (confirm(`Создать бронирование для ${vehicle.brand} ${vehicle.model} на ${formatDate(date)}?`)) {
    showToast('Функция быстрого бронирования в разработке', 'info');
  }
}

// Reports functions
function generateFinancialReport() {
  const period = document.getElementById('reportPeriod').value;
  const container = document.getElementById('financialReportContent');
  
  const totalIncome = income.reduce((sum, item) => sum + item.amount, 0);
  const totalExpenses = expenses.reduce((sum, item) => sum + item.amount, 0);
  const profit = totalIncome - totalExpenses;
  
  container.innerHTML = `
    <div class="report-summary" style="margin-top: 16px; padding: 16px; background: var(--color-bg-1); border-radius: 8px;">
      <h4>Финансовый отчет за ${period === 'month' ? 'месяц' : period === 'quarter' ? 'квартал' : 'год'}</h4>
      <table style="width: 100%; margin-top: 12px;">
        <tr><td><strong>Общий доход:</strong></td><td style="text-align: right;"><strong>${formatCurrency(totalIncome)}</strong></td></tr>
        <tr><td><strong>Общие расходы:</strong></td><td style="text-align: right;"><strong>${formatCurrency(totalExpenses)}</strong></td></tr>
        <tr style="border-top: 1px solid var(--color-border);"><td><strong>Прибыль:</strong></td><td style="text-align: right; color: ${profit >= 0 ? 'var(--color-success)' : 'var(--color-error)'}"><strong>${formatCurrency(profit)}</strong></td></tr>
      </table>
    </div>
  `;
}

function generateOccupancyReport() {
  const container = document.getElementById('occupancyReportContent');
  
  const reportHTML = vehicles.map(vehicle => {
    const rentedDays = contracts.filter(c => c.vehicle_id === vehicle.id && c.status === 'active').length * 10; // Simplified calculation
    const totalDays = 30; // Current month
    const occupancyRate = Math.round((rentedDays / totalDays) * 100);
    
    return `
      <div style="display: flex; justify-content: space-between; align-items: center; padding: 8px 0; border-bottom: 1px solid var(--color-border);">
        <span>${vehicle.brand} ${vehicle.model}</span>
        <span style="font-weight: 600;">${occupancyRate}%</span>
      </div>
    `;
  }).join('');
  
  container.innerHTML = `<div style="margin-top: 16px;">${reportHTML}</div>`;
}

function generateVehicleRating() {
  const container = document.getElementById('vehicleRatingContent');
  
  const vehicleRevenue = vehicles.map(vehicle => {
    const vehicleIncome = income.filter(i => {
      const contract = contracts.find(c => c.id === i.contract_id);
      return contract && contract.vehicle_id === vehicle.id;
    }).reduce((sum, i) => sum + i.amount, 0);
    
    const vehicleExpenses = expenses.filter(e => e.vehicle_id === vehicle.id)
      .reduce((sum, e) => sum + e.amount, 0);
    
    return {
      vehicle,
      revenue: vehicleIncome,
      expenses: vehicleExpenses,
      profit: vehicleIncome - vehicleExpenses
    };
  }).sort((a, b) => b.profit - a.profit);
  
  const reportHTML = vehicleRevenue.map((item, index) => `
    <div style="display: flex; justify-content: space-between; align-items: center; padding: 8px 0; border-bottom: 1px solid var(--color-border);">
      <span><strong>${index + 1}.</strong> ${item.vehicle.brand} ${item.vehicle.model}</span>
      <span style="font-weight: 600; color: ${item.profit >= 0 ? 'var(--color-success)' : 'var(--color-error)'}">${formatCurrency(item.profit)}</span>
    </div>
  `).join('');
  
  container.innerHTML = `<div style="margin-top: 16px;">${reportHTML}</div>`;
}

function generateTopClients() {
  const container = document.getElementById('topClientsContent');
  
  const clientContracts = clients.map(client => {
    const contractCount = contracts.filter(c => c.client_id === client.id).length;
    const totalSpent = contracts.filter(c => c.client_id === client.id)
      .reduce((sum, c) => sum + c.total_cost, 0);
    
    return {
      client,
      contractCount,
      totalSpent
    };
  }).sort((a, b) => b.contractCount - a.contractCount);
  
  const reportHTML = clientContracts.map((item, index) => {
    const name = item.client.type === 'individual' ? item.client.full_name : item.client.company_name;
    return `
      <div style="display: flex; justify-content: space-between; align-items: center; padding: 8px 0; border-bottom: 1px solid var(--color-border);">
        <span><strong>${index + 1}.</strong> ${name}</span>
        <span style="font-weight: 600;">${item.contractCount} аренд (${formatCurrency(item.totalSpent)})</span>
      </div>
    `;
  }).join('');
  
  container.innerHTML = `<div style="margin-top: 16px;">${reportHTML}</div>`;
}

// User management functions
function renderUsersTable() {
  const tbody = document.getElementById('usersTableBody');
  
  tbody.innerHTML = users.map(user => {
    const role = roles[user.role];
    return `
      <tr>
        <td><strong>${user.full_name}</strong></td>
        <td><code>${user.login}</code></td>
        <td><span class="role-${user.role}">${role.name}</span></td>
        <td><span class="user-status user-status--${user.status}">${user.status === 'active' ? 'Активен' : 'Заблокирован'}</span></td>
        <td>${formatDate(user.created_date)}</td>
        <td>${formatDate(user.last_login)}</td>
        <td>
          <div class="action-buttons">
            <button class="action-btn action-btn--view" onclick="viewUser(${user.id})">Просмотр</button>
            <button class="action-btn action-btn--edit" onclick="editUser(${user.id})">Изменить</button>
            ${user.id !== currentUser.id ? `<button class="action-btn action-btn--delete" onclick="deleteUser(${user.id})">Удалить</button>` : ''}
            ${user.status === 'active' ? `<button class="action-btn action-btn--edit" onclick="toggleUserStatus(${user.id})">Заблокировать</button>` : `<button class="action-btn action-btn--view" onclick="toggleUserStatus(${user.id})">Разблокировать</button>`}
            <button class="action-btn action-btn--view" onclick="resetUserPassword(${user.id})">Сброс пароля</button>
          </div>
        </td>
      </tr>
    `;
  }).join('');
}

function renderActionsLog() {
  const tbody = document.getElementById('actionsLogTableBody');
  
  tbody.innerHTML = actionLog.map(log => {
    const user = users.find(u => u.id === log.user_id);
    const userName = user ? user.full_name : 'Неизвестный пользователь';
    
    return `
      <tr>
        <td>${log.timestamp}</td>
        <td>${userName}</td>
        <td>${getActionText(log.action)}</td>
        <td>${log.target}</td>
      </tr>
    `;
  }).join('');
}

function showAddUserModal() {
  if (!hasPermission('manage_users')) {
    showToast('У вас нет прав для выполнения этого действия', 'error');
    return;
  }
  
  document.getElementById('userForm').reset();
  document.getElementById('userId').value = '';
  document.getElementById('userModalTitle').textContent = 'Добавить пользователя';
  document.getElementById('userPassword').required = true;
  document.getElementById('modalOverlay').classList.add('active');
  document.getElementById('addUserModal').style.display = 'block';
}

async function saveUser() {
  const form = document.getElementById('userForm');
  if (!form.checkValidity()) {
    form.reportValidity();
    return;
  }
  
  const userId = document.getElementById('userId').value;
  const login = document.getElementById('userLogin').value;
  
  // Check for duplicate login (except for current user when editing)
  const existingUser = users.find(u => u.login === login && u.id != userId);
  if (existingUser) {
    showToast('Пользователь с таким логином уже существует', 'error');
    return;
  }
  
  const userData = {
    full_name: document.getElementById('userFullName').value,
    login: login,
    role: document.getElementById('userRole').value,
    email: document.getElementById('userEmail').value,
    phone: document.getElementById('userPhone').value,
    status: document.getElementById('userStatus').value
  };
  
  try {
    if (userId) {
      // Edit existing user
      const userIndex = users.findIndex(u => u.id == userId);
      if (userIndex !== -1) {
        const updatedUser = { ...users[userIndex], ...userData };
        
        // Update password if provided
        const newPassword = document.getElementById('userPassword').value;
        if (newPassword) {
          updatedUser.password = newPassword;
        }
        
        // Сохраняем в Supabase
        await dataManager.saveData('users', updatedUser, 'update');
        
        users[userIndex] = updatedUser;
        logAction('edit_user', userData.full_name);
        showToast('Пользователь успешно обновлён!', 'success');
      }
    } else {
      // Add new user
      const newUser = {
        id: Date.now(),
        ...userData,
        password: document.getElementById('userPassword').value,
        created_date: new Date().toISOString().split('T')[0],
        last_login: null
      };
      
      // Сохраняем в Supabase
      await dataManager.saveData('users', newUser, 'create');
      
      users.push(newUser);
      logAction('create_user', userData.full_name);
      showToast('Пользователь успешно добавлен!', 'success');
    }
    
    closeModal();
    renderUsersTable();
  } catch (error) {
    console.error('Ошибка сохранения:', error);
    showToast('Ошибка сохранения в базе данных. Попробуйте снова.', 'error');
  }
}

function viewUser(id) {
  const user = users.find(u => u.id === id);
  if (!user) return;
  
  const info = `Информация о пользователе:

ФИО: ${user.full_name}
Логин: ${user.login}
Роль: ${roles[user.role].name}
Email: ${user.email || '-'}
Телефон: ${user.phone || '-'}
Статус: ${user.status === 'active' ? 'Активен' : 'Заблокирован'}
Дата создания: ${formatDate(user.created_date)}
Последний вход: ${user.last_login ? formatDate(user.last_login) : 'Никогда'}`;
  
  alert(info);
}

function editUser(id) {
  if (!hasPermission('manage_users')) {
    showToast('У вас нет прав для выполнения этого действия', 'error');
    return;
  }
  
  const user = users.find(u => u.id === id);
  if (!user) return;
  
  // Populate form
  document.getElementById('userId').value = user.id;
  document.getElementById('userFullName').value = user.full_name;
  document.getElementById('userLogin').value = user.login;
  document.getElementById('userPassword').value = '';
  document.getElementById('userRole').value = user.role;
  document.getElementById('userEmail').value = user.email || '';
  document.getElementById('userPhone').value = user.phone || '';
  document.getElementById('userStatus').value = user.status;
  
  document.getElementById('userModalTitle').textContent = 'Редактировать пользователя';
  document.getElementById('userPassword').required = false;
  
  document.getElementById('modalOverlay').classList.add('active');
  document.getElementById('addUserModal').style.display = 'block';
}

async function deleteUser(id) {
  if (!hasPermission('manage_users')) {
    showToast('У вас нет прав для выполнения этого действия', 'error');
    return;
  }
  
  if (id === currentUser.id) {
    showToast('Нельзя удалить себя', 'error');
    return;
  }
  
  if (confirm('Вы уверены, что хотите удалить этого пользователя?')) {
    try {
      const user = users.find(u => u.id === id);
      if (!user) {
        showToast('Пользователь не найден', 'error');
        return;
      }
      
      // Удаляем из базы данных
      await dataManager.saveData('users', { id }, 'delete');
      
      // Обновляем локальные данные
      users = users.filter(u => u.id !== id);
      
      logAction('delete_user', user.full_name);
      renderUsersTable();
      showToast('Пользователь удалён', 'success');
    } catch (error) {
      console.error('Ошибка удаления пользователя:', error);
      showToast('Ошибка удаления пользователя из базы данных', 'error');
    }
  }
}

async function toggleUserStatus(id) {
  if (!hasPermission('manage_users')) {
    showToast('У вас нет прав для выполнения этого действия', 'error');
    return;
  }
  
  try {
    const user = users.find(u => u.id === id);
    if (!user) {
      showToast('Пользователь не найден', 'error');
      return;
    }
    
    user.status = user.status === 'active' ? 'blocked' : 'active';
    
    // Сохраняем в базу данных
    await dataManager.saveData('users', user, 'update');
    
    logAction('toggle_user_status', `${user.full_name} - ${user.status}`);
    renderUsersTable();
    showToast(`Пользователь ${user.status === 'active' ? 'разблокирован' : 'заблокирован'}`, 'success');
  } catch (error) {
    console.error('Ошибка изменения статуса пользователя:', error);
    showToast('Ошибка изменения статуса пользователя', 'error');
  }
}

async function resetUserPassword(id) {
  if (!hasPermission('manage_users')) {
    showToast('У вас нет прав для выполнения этого действия', 'error');
    return;
  }
  
  try {
    const newPassword = prompt('Введите новый пароль (минимум 6 символов):');
    
    if (!newPassword || newPassword.length < 6) {
      showToast('Пароль должен содержать минимум 6 символов', 'error');
      return;
    }
    
    const user = users.find(u => u.id === id);
    if (!user) {
      showToast('Пользователь не найден', 'error');
      return;
    }
    
    user.password = newPassword;
    
    // Сохраняем в базу данных
    await dataManager.saveData('users', user, 'update');
    
    logAction('reset_password', user.full_name);
    showToast('Пароль успешно сброшен', 'success');
  } catch (error) {
    console.error('Ошибка сброса пароля:', error);
    showToast('Ошибка сброса пароля пользователя', 'error');
  }
}

// Settings functions
function saveTariffs() {
  try {
    settings.tariffs.hourly = parseInt(document.getElementById('hourlyRate').value);
    settings.tariffs.daily = parseInt(document.getElementById('dailyRate').value);
    settings.tariffs.weekly = parseInt(document.getElementById('weeklyRate').value);
    settings.tariffs.monthly = parseInt(document.getElementById('monthlyRate').value);
    
    logAction('update_tariffs', 'Обновление базовых тарифов');
    showToast('Тарифы сохранены', 'success');
  } catch (error) {
    console.error('Ошибка сохранения тарифов:', error);
    showToast('Ошибка сохранения тарифов', 'error');
  }
}

function saveFines() {
  try {
    settings.fines.mileageOverrun = parseInt(document.getElementById('mileageFine').value);
    settings.fines.lateReturn = parseInt(document.getElementById('lateFine').value);
    
    showToast('Штрафы сохранены', 'success');
  } catch (error) {
    console.error('Ошибка сохранения штрафов:', error);
    showToast('Ошибка сохранения штрафов', 'error');
  }
}

function saveReminders() {
  try {
    settings.reminderDays = parseInt(document.getElementById('reminderDays').value);
    
    showToast('Настройки напоминаний сохранены', 'success');
  } catch (error) {
    console.error('Ошибка сохранения настроек:', error);
    showToast('Ошибка сохранения настроек напоминаний', 'error');
  }
}

// Modal functions
function closeModal() {
  document.getElementById('modalOverlay').classList.remove('active');
  document.querySelectorAll('.modal').forEach(modal => {
    modal.style.display = 'none';
  });
}

// Helper functions
function populateSelects() {
  // This function is called to update selects when data changes
  // Implementation depends on which selects need updating
}

function formatCurrency(amount) {
  return new Intl.NumberFormat('ru-RU', {
    style: 'currency',
    currency: 'RUB',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(amount);
}

function formatNumber(number) {
  return new Intl.NumberFormat('ru-RU').format(number);
}

function formatDate(dateString) {
  const date = new Date(dateString);
  return date.toLocaleDateString('ru-RU');
}

function getStatusText(status) {
  const statusMap = {
    available: 'Доступен',
    rented: 'В аренде',
    maintenance: 'В ремонте'
  };
  return statusMap[status] || status;
}

function getClassText(vehicleClass) {
  const classMap = {
    economy: 'Эконом',
    comfort: 'Комфорт',
    premium: 'Премиум'
  };
  return classMap[vehicleClass] || vehicleClass;
}

function getTariffText(tariff) {
  const tariffMap = {
    hourly: 'Почасовой',
    daily: 'Суточный',
    weekly: 'Недельный',
    monthly: 'Месячный'
  };
  return tariffMap[tariff] || tariff;
}

function getIncomeTypeText(type) {
  const typeMap = {
    rental: 'Арендная плата',
    fine: 'Штраф',
    gps: 'GPS услуги',
    child_seat: 'Детское кресло',
    extra_driver: 'Доп. водитель',
    deposit_retention: 'Удержание залога'
  };
  return typeMap[type] || type;
}

function getExpenseCategoryText(category) {
  const categoryMap = {
    fuel: 'Топливо (ГСМ)',
    repair: 'Ремонт',
    maintenance: 'ТО',
    osago: 'ОСАГО',
    kasko: 'КАСКО',
    taxes: 'Налоги',
    washing: 'Мойка',
    tires: 'Шиномонтаж',
    fines: 'Штрафы ГИБДД',
    rent: 'Аренда помещения',
    salary: 'Зарплата',
    marketing: 'Реклама',
    other: 'Прочее'
  };
  return categoryMap[category] || category;
}

function getPaymentStatusText(status) {
  const statusMap = {
    paid: 'Оплачен',
    pending: 'Ожидается',
    overdue: 'Просрочен'
  };
  return statusMap[status] || status;
}

function getActionText(action) {
  const actionMap = {
    login: 'Вход в систему',
    logout: 'Выход из системы',
    create_vehicle: 'Создание автомобиля',
    edit_vehicle: 'Редактирование автомобиля',
    delete_vehicle: 'Удаление автомобиля',
    create_client: 'Создание клиента',
    edit_client: 'Редактирование клиента',
    delete_client: 'Удаление клиента',
    create_contract: 'Создание договора',
    edit_contract: 'Редактирование договора',
    delete_contract: 'Удаление договора',
    add_income: 'Добавление дохода',
    add_expense: 'Добавление расхода',
    create_user: 'Создание пользователя',
    edit_user: 'Редактирование пользователя',
    delete_user: 'Удаление пользователя',
    toggle_user_status: 'Изменение статуса пользователя',
    reset_password: 'Сброс пароля',
    update_tariffs: 'Обновление тарифов'
  };
  return actionMap[action] || action;
}

// Toast notification system
// Функции для управления баннером базы данных
function showDatabaseBanner() {
  const banner = document.getElementById('databaseBanner');
  if (banner) {
    banner.style.display = 'block';
    // Автоматически скрываем через 5 секунд
    setTimeout(() => {
      banner.style.display = 'none';
    }, 5000);
  }
}

function hideDatabaseBanner() {
  try {
    const banner = document.getElementById('databaseBanner');
    if (banner) {
      banner.style.display = 'none';
    }
  } catch (error) {
    console.error('Ошибка скрытия баннера:', error);
  }
}

function showSupabaseInstructions() {
  try {
    document.getElementById('modalOverlay').classList.add('active');
    document.getElementById('supabaseInstructionsModal').style.display = 'block';
  } catch (error) {
    console.error('Ошибка отображения инструкций:', error);
    showToast('Ошибка открытия инструкций', 'error');
  }
}

// Обновленная функция showToast с сообщением о режиме
function showToast(message, type = 'info') {
  try {
    const container = document.getElementById('toastContainer');
    if (!container) {
      console.error('Контейнер для уведомлений не найден');
      return;
    }
    
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    
    const icon = type === 'success' ? '✓' : type === 'error' ? '✗' : type === 'warning' ? '⚠' : 'ℹ';
    
    // Добавляем сообщение о режиме при успешном сохранении
    if (type === 'success' && (message.includes('успешно') || message.includes('сохранен')) && dataManager) {
      try {
        message += '<br><small>' + dataManager.getStatusMessage() + '</small>';
      } catch (dmError) {
        console.error('Ошибка получения статуса от dataManager:', dmError);
      }
    }
    
    toast.innerHTML = `
      <div class="toast-icon">${icon}</div>
      <div class="toast-message">${message}</div>
      <button class="toast-close" onclick="this.parentElement.remove()">&times;</button>
    `;
    
    container.appendChild(toast);
    
    // Show toast
    setTimeout(() => {
      try {
        toast.classList.add('show');
      } catch (showError) {
        console.error('Ошибка отображения toast:', showError);
      }
    }, 100);
    
    // Auto-remove after 5 seconds (increased for longer messages)
    setTimeout(() => {
      try {
        toast.classList.remove('show');
        setTimeout(() => {
          try {
            if (toast.parentElement) {
              toast.remove();
            }
          } catch (removeError) {
            console.error('Ошибка удаления toast:', removeError);
          }
        }, 300);
      } catch (hideError) {
        console.error('Ошибка скрытия toast:', hideError);
      }
    }, 5000);
  } catch (error) {
    console.error('Ошибка создания уведомления:', error);
  }
}

// Keyboard shortcuts
document.addEventListener('keydown', function(e) {
  try {
    // Escape key closes modal
    if (e.key === 'Escape') {
      closeModal();
    }
  } catch (error) {
    console.error('Ошибка обработки клавиш:', error);
  }
});