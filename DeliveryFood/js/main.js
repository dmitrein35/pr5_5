const buttonAuth = document.querySelector('.button-auth');
const buttonOut = document.querySelector('.button-out');
const userName = document.querySelector('.user-name');
const modalAuth = document.querySelector('.modal-auth');
const closeAuth = document.querySelector('.close-auth');
const logInForm = document.querySelector('#logInForm');
const loginInput = document.querySelector('#login');
const passwordInput = document.querySelector('#password');

const sectionRestaurants = document.querySelector('.restaurants');
const cardsRestaurants = document.querySelector('.cards-restaurants');
const sectionMenu = document.querySelector('.menu');
const cardsMenu = document.querySelector('.cards-menu');
const restaurantTitle = document.querySelector('.restaurant-title');
const restaurantInfo = document.querySelector('.restaurant-info');
const buttonBack = document.querySelector('.button-back');
const logo = document.querySelector('.logo');

let login = localStorage.getItem('login') || '';

async function getData(url) {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Помилка запиту до ${url}: статус ${response.status}`);
  }
  return await response.json();
}

function showRestaurants() {
  if (sectionMenu) sectionMenu.classList.add('hide');
  if (sectionRestaurants) sectionRestaurants.classList.remove('hide');
}

function toggleModalAuth() {
  modalAuth.classList.toggle('is-open');
  loginInput.style.borderColor = '';
  passwordInput.style.borderColor = '';

  if (modalAuth.classList.contains('is-open')) {
    document.body.style.overflow = 'hidden';
  } else {
    document.body.style.overflow = '';
  }
}

function logIn(event) {
  event.preventDefault();
  login = loginInput.value.trim();
  const password = passwordInput.value.trim();

  if (!login || !password) {
    if (!login) {
      loginInput.style.borderColor = 'red';
    }
    if (!password) {
      passwordInput.style.borderColor = 'red';
    }
    alert('Заповніть логін та пароль!');
    return;
  }

  loginInput.style.borderColor = '';
  passwordInput.style.borderColor = '';
  localStorage.setItem('login', login);
  toggleModalAuth();
  buttonAuth.removeEventListener('click', toggleModalAuth);
  closeAuth.removeEventListener('click', toggleModalAuth);
  logInForm.removeEventListener('submit', logIn);
  logInForm.reset();
  checkAuth();
}

function logOut() {
  login = '';
  localStorage.removeItem('login');
  buttonAuth.style.display = '';
  buttonOut.style.display = '';
  userName.style.display = '';
  userName.textContent = '';
  buttonOut.removeEventListener('click', logOut);
  showRestaurants();
  checkAuth();
}

function authorized() {
  userName.textContent = login;
  buttonAuth.style.display = 'none';
  buttonOut.style.display = 'flex';
  userName.style.display = 'inline';
  buttonOut.addEventListener('click', logOut);
}

function notAuthorized() {
  buttonAuth.addEventListener('click', toggleModalAuth);
  closeAuth.addEventListener('click', toggleModalAuth);
  logInForm.addEventListener('submit', logIn);
}

function checkAuth() {
  if (login) {
    authorized();
  } else {
    notAuthorized();
  }
}

function renderRestaurantCard(partner) {
  const card = document.createElement('a');
  card.className = 'card card-restaurant';
  card.href = '#';
  card.dataset.products = partner.products;
  card.dataset.name = partner.name;
  card.dataset.time = partner.time_of_delivery;
  card.dataset.stars = partner.stars;
  card.dataset.price = partner.price;
  card.dataset.kitchen = partner.kitchen;

  card.innerHTML = `
    <img src="${partner.image}" alt="${partner.name}" class="card-image" />
    <div class="card-text">
      <div class="card-heading">
        <h3 class="card-title">${partner.name}</h3>
        <span class="card-tag tag">${partner.time_of_delivery} хв</span>
      </div>
      <div class="card-info">
        <div class="rating">${partner.stars}</div>
        <div class="price">Від ${partner.price} ₴</div>
        <div class="category">${partner.kitchen}</div>
      </div>
    </div>
  `;

  return card;
}

function renderRestaurants(data) {
  if (!cardsRestaurants) return;
  cardsRestaurants.textContent = '';
  data.forEach((partner) => {
    cardsRestaurants.append(renderRestaurantCard(partner));
  });
}

function renderRestaurantInfo(partnerData) {
  if (restaurantTitle) {
    restaurantTitle.textContent = partnerData.name;
  }

  if (restaurantInfo) {
    restaurantInfo.innerHTML = `
      <div class="rating">${partnerData.stars}</div>
      <div class="price">Від ${partnerData.price} ₴</div>
      <div class="category">${partnerData.kitchen}</div>
      <div class="delivery-time">${partnerData.time_of_delivery} хв</div>
    `;
  }
}

function renderMenuCard(item) {
  const card = document.createElement('div');
  card.className = 'card';
  card.dataset.id = item.id;

  card.innerHTML = `
    <img src="${item.image}" alt="${item.name}" class="card-image" />
    <div class="card-text">
      <div class="card-heading">
        <h3 class="card-title card-title-reg">${item.name}</h3>
      </div>
      <div class="card-info">
        <div class="ingredients">${item.description}</div>
      </div>
      <div class="card-buttons">
        <button class="button button-primary button-add-cart">
          <span class="button-cart-text">У кошик</span>
          <span class="button-cart-svg"></span>
        </button>
        <strong class="card-price-bold">${item.price} ₴</strong>
      </div>
    </div>
  `;

  return card;
}

function renderMenu(items) {
  if (!cardsMenu) return;
  cardsMenu.textContent = '';
  items.forEach((item) => {
    cardsMenu.append(renderMenuCard(item));
  });
}

async function openRestaurant(card) {
  const partnerData = {
    name: card.dataset.name,
    time_of_delivery: card.dataset.time,
    stars: card.dataset.stars,
    price: card.dataset.price,
    kitchen: card.dataset.kitchen,
    products: card.dataset.products,
  };

  renderRestaurantInfo(partnerData);

  if (sectionRestaurants) sectionRestaurants.classList.add('hide');
  if (sectionMenu) sectionMenu.classList.remove('hide');

  try {
    const menuItems = await getData(`./db/${partnerData.products}`);
    renderMenu(menuItems);
  } catch (error) {
    console.error(error);
    if (cardsMenu) {
      cardsMenu.innerHTML = '<p>Не вдалося завантажити меню.</p>';
    }
  }
}

if (cardsRestaurants) {
  cardsRestaurants.addEventListener('click', function (event) {
    const card = event.target.closest('.card');
    if (!card) return;

    event.preventDefault();

    if (!login) {
      toggleModalAuth();
      return;
    }

    openRestaurant(card);
  });
}

if (buttonBack) {
  buttonBack.addEventListener('click', showRestaurants);
}

if (logo) {
  logo.addEventListener('click', showRestaurants);
}

if (modalAuth) {
  modalAuth.addEventListener('click', function (event) {
    if (event.target === modalAuth) {
      toggleModalAuth();
    }
  });
}

if (loginInput) {
  loginInput.addEventListener('input', function () {
    if (loginInput.value.trim()) {
      loginInput.style.borderColor = '';
    }
  });
}

if (passwordInput) {
  passwordInput.addEventListener('input', function () {
    if (passwordInput.value.trim()) {
      passwordInput.style.borderColor = '';
    }
  });
}

async function init() {
  checkAuth();

  try {
    const partners = await getData('./db/partners.json');
    renderRestaurants(partners);
  } catch (error) {
    console.error(error);
  }
}

init();