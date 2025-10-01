/* eslint-disable */
import '@babel/polyfill';
import { displayMap } from './mapbox.js';

import { login } from './loginn.js';
import { logout } from './logout.js';
import { signup } from './signup.js';
import { updateSettings } from './updateSettings.js';
import { bookTour } from './booking.js';
import { createTour, editTour, deleteTour } from './tours.js';
import { editUser, deleteUser } from './users.js';

// -------- Map
const mapEl = document.getElementById('map');
if (mapEl) {
  const locations = JSON.parse(mapEl.dataset.locations);
  displayMap(locations);
}

// -------- Login
const loginForm = document.querySelector('.form_login');
if (loginForm) {
  loginForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    login({ email, password });
  });
}

// -------- Logout
const logoutBtn = document.querySelector('.nav__el--logout');
if (logoutBtn) logoutBtn.addEventListener('click', logout);

// -------- Signup
const signupForm = document.querySelector('.from_signup');
if (signupForm) {
  signupForm.addEventListener('submit', (e) => {
    e.preventDefault();

    const btn = updateForm.querySelector('button[type="submit"]');
    btn.textContent = 'Processing...';
    btn.disabled = true;
    setTimeout(() => {
      btn.textContent = 'Sign up';
      btn.disabled = false;
    }, 3000);

    try {
      const name = document.getElementById('name').value;
      const email = document.getElementById('email').value;
      const password = document.getElementById('password').value;
      const passwordConfirm = document.getElementById('passwordConfirm').value;
      const role = document.getElementById('role').value;

      signup({ name, email, password, passwordConfirm, role });

      document.getElementById('name').value = '';
      document.getElementById('email').value = '';
      document.getElementById('password').value = '';
      document.getElementById('passwordConfirm').value = '';
      document.getElementById('role').value = '';
    } finally {
      btn.textContent = 'Sign up';
      btn.disabled = false;
    }
  });
}

// -------- Update profile
const updateForm = document.querySelector('.form-user-data');
if (updateForm) {
  updateForm.addEventListener('submit', (e) => {
    e.preventDefault();

    const btn = updateForm.querySelector('button[type="submit"]');
    btn.textContent = 'Processing...';
    btn.disabled = true;
    try {
      const form = new FormData();
      form.append('name', document.getElementById('name').value);
      form.append('email', document.getElementById('email').value);
      const photo = document.getElementById('photo').files[0];
      if (photo) form.append('photo', photo);
      updateSettings(form, 'data', !!photo);
    } finally {
      btn.textContent = 'Save changes';
      btn.disabled = false;
    }
  });
}

// -------- Update password
const updatePasswordForm = document.querySelector('.form-user-settings');
if (updatePasswordForm) {
  updatePasswordForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = updatePasswordForm.querySelector('button[type="submit"]');
    btn.textContent = 'Processing...';
    btn.disabled = true;
    try {
      const currentpassword = document.getElementById('password-current').value;
      const newpassword = document.getElementById('password').value;
      const confirmnewpassword =
        document.getElementById('password-confirm').value;
      await updateSettings(
        { currentpassword, newpassword, confirmnewpassword },
        'password',
      );

      document.getElementById('password-current').value = '';
      document.getElementById('password').value = '';
      document.getElementById('password-confirm').value = '';
    } finally {
      btn.textContent = 'Save changes';
      btn.disabled = false;
    }
  });
}

// -------- Booking
const bookingBtn = document.querySelector('.book-tour');
if (bookingBtn) {
  bookingBtn.addEventListener('click', (e) => {
    e.preventDefault();
    const btn = bookingBtn.querySelector('button[type="submit"]');
    btn.textContent = 'Processing...';
    btn.disabled = true;
    try {
      bookTour(bookingBtn.dataset.tour);
    } finally {
      btn.textContent = 'Book tour now!';
      btn.disabled = false;
    }
  });
}

// -------- Tours
document.querySelectorAll('.btn-deletee').forEach((btn) => {
  btn.addEventListener('click', (e) => {
    e.preventDefault();
    deleteTour(btn.dataset.tours);
  });
});

const createBtn = document.querySelector('.btn_Create');
if (createBtn) {
  createBtn.addEventListener('click', (e) => {
    e.preventDefault();
    const tourData = {
      name: document.getElementById('name').value,
      price: document.getElementById('price').value,
      duration: document.getElementById('duration').value,
      maxGroupSize: document.getElementById('maxGroupSize').value,
      difficulty: document.getElementById('difficulty').value,
      summary: document.getElementById('summary').value,
      description: document.getElementById('description').value,
    };
    createTour(tourData);
  });
}

const editBtn = document.querySelector('.btn_Edit');
if (editBtn) {
  editBtn.addEventListener('click', (e) => {
    e.preventDefault();
    const fd = new FormData();
    fd.append('name', document.getElementById('name').value);
    fd.append('price', document.getElementById('price').value);
    const tourId = editBtn.dataset.tourid;
    editTour(fd, tourId);
  });
}

// -------- Users
const editUserBtn = document.querySelector('.EditUser');
if (editUserBtn) {
  editUserBtn.addEventListener('click', (e) => {
    e.preventDefault();
    const body = {
      name: document.getElementById('name').value,
      email: document.getElementById('email').value,
      role: document.getElementById('role').value,
    };
    editUser(body, editUserBtn.dataset.userid);
  });
}

document.querySelectorAll('.btn-modern--delete').forEach((btn) => {
  btn.addEventListener('click', (e) => {
    e.preventDefault();
    deleteUser(btn.dataset.user);
  });
});
