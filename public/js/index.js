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
  signupForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const btn = signupForm.querySelector('button[type="submit"]');
    btn.textContent = 'Processing...';
    btn.disabled = true;

    try {
      const name = document.getElementById('name').value;
      const email = document.getElementById('email').value;
      const password = document.getElementById('password').value;
      const passwordConfirm = document.getElementById('passwordConfirm').value;
      const role = document.getElementById('role').value;

      await signup({ name, email, password, passwordConfirm, role });

      // reset inputs
      signupForm.reset();
    } finally {
      btn.textContent = 'Sign up';
      btn.disabled = false;
    }
  });
}

// -------- Update profile
const updateForm = document.querySelector('.form-user-data');
if (updateForm) {
  updateForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const btn = updateForm.querySelector('.btn-save-settings');
    btn.textContent = 'Processing...';
    btn.disabled = true;

    try {
      const form = new FormData();
      form.append('name', document.getElementById('name').value);
      form.append('email', document.getElementById('email').value);

      const fileInput = document.getElementById('photo');
      if (fileInput.files.length > 0) {
        form.append('photo', fileInput.files[0]); // ✅ important
      }

      await updateSettings(form, 'data', fileInput.files.length > 0);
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

    const btn = updatePasswordForm.querySelector('.btn-save-psw');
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

      updatePasswordForm.reset();
    } finally {
      btn.textContent = 'Save changes';
      btn.disabled = false;
    }
  });
}
// -------- Booking
const bookingBtn = document.querySelector('.book-tour');
if (bookingBtn) {
  bookingBtn.addEventListener('click', async (e) => {
    e.preventDefault();

    const btn = bookingBtn; //
    btn.textContent = 'Processing...';
    btn.disabled = true;

    try {
      await bookTour(bookingBtn.dataset.tour);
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

const form = document.querySelector('.create-form');
if (form) {
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const tourData = new FormData();
    tourData.append('name', document.getElementById('name').value);
    tourData.append('duration', document.getElementById('duration').value);
    tourData.append(
      'maxGroupSize',
      document.getElementById('maxGroupSize').value,
    );
    tourData.append('difficulty', document.getElementById('difficulty').value);
    tourData.append('price', document.getElementById('price').value);
    tourData.append('summary', document.getElementById('summary').value);
    tourData.append(
      'description',
      document.getElementById('description').value,
    );
    tourData.append(
      'imageCover',
      document.getElementById('imageCover').files[0],
    );
    const images = document.getElementById('images').files;
    for (let i = 0; i < images.length; i++) {
      tourData.append('images', images[i]);
    }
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
    fd.append('duration', document.getElementById('duration').value);
    fd.append('maxGroupSize', document.getElementById('maxGroupSize').value);
    fd.append('difficulty', document.getElementById('difficulty').value);
    fd.append('summary', document.getElementById('summary').value);
    fd.append('description', document.getElementById('description').value);
    fd.append('imageCover', document.getElementById('imageCover').files[0]);
    fd.append('startDates', document.getElementById('startDates').value);
    const images = document.getElementById('images').files;
    for (let i = 0; i < images.length; i++) {
      fd.append('images', images[i]);
    }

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
