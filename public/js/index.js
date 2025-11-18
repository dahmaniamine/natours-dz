/* eslint-disable */
import '@babel/polyfill';
import { displayMap } from './mapbox.js';

import { login } from './loginn.js';
import { logout } from './logout.js';
import { signup } from './signup.js';
import { updateSettings } from './updateSettings.js';
import { bookTour } from './booking.js';
import { createTour, editTour, deleteTour } from './tours.js';
import { createUser, editUser, deleteUser } from './users.js';
import { createReview } from './reviews.js';
const tooglebtn = document.querySelector('.header__toggle');
const navmenu = document.querySelector('.nav--mobile');

if (tooglebtn && navmenu) {
  tooglebtn.addEventListener('click', () => {
    navmenu.classList.toggle('active');
    tooglebtn.classList.toggle('active');
  });
}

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
const logoutBtns = document.querySelectorAll('.nav__el--logout');
if (logoutBtns) {
  logoutBtns.forEach((btn) => btn.addEventListener('click', logout));
}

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
      const form = new FormData(updateForm);
      await updateSettings(form, 'data');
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

// Create Tour

const Createform = document.querySelector('.create-form');
if (Createform) {
  Createform.addEventListener('submit', async (e) => {
    e.preventDefault();

    const btn = Createform.querySelector('.btn_Create');
    btn.textContent = 'Processing...';
    btn.disabled = true;

    try {
      const tourData = new FormData();
      const fields = [
        'name',
        'duration',
        'maxGroupSize',
        'difficulty',
        'price',
        'summary',
        'description',
        'locations',
        'startDates',
        'guides',
      ];

      fields.forEach((field) => {
        const input = Createform.querySelector(`[name="${field}"]`);
        if (input && input.value.trim() !== '') {
          if (field === 'startDates') {
            // Transforme "2024-09-12,2024-11-22" → ['2024-09-12','2024-11-22']
            const dates = input.value
              .split(',')
              .map((d) => d.trim())
              .filter((d) => d !== '');
            // Ajoute chaque date séparément (pour Mongoose)
            dates.forEach((date) => tourData.append('startDates', date));
          } else if (field === 'guides') {
            // Transforme "id1,id2,id3" → ['id1','id2','id3']
            const guides = input.value
              .split(',')
              .map((d) => d.trim())
              .filter((d) => d !== '');
            guides.forEach((g) => tourData.append('guides', g));
          } else if (field === 'locations') {
            const locArray = JSON.parse(`[${input.value}]`); // convertit en tableau d’objets JS
            tourData.append('locations', JSON.stringify(locArray));
          } else {
            tourData.append(field, input.value.trim());
          }
        }
      });

      // Image de couverture
      const imageCover = Createform.querySelector('input[name="imageCover"]');
      if (imageCover && imageCover.files[0]) {
        tourData.append('imageCover', imageCover.files[0]);
      }

      // Images multiples
      const images = Createform.querySelector('input[name="images"]');
      if (images && images.files.length > 0) {
        [...images.files].forEach((file) => tourData.append('images', file));
      }

      await createTour(tourData);
    } finally {
      btn.textContent = 'Add Tour';
      btn.disabled = false;
    }
  });
}
// Edit Tour
const editForm = document.querySelector('.edit-form');

if (editForm) {
  editForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const btn = editForm.querySelector('.btn_Edit');
    btn.textContent = 'Processing...';
    btn.disabled = true;

    try {
      const formData = new FormData();
      const tourId = btn.dataset.tourid;

      const fields = [
        'name',
        'duration',
        'maxGroupSize',
        'difficulty',
        'price',
        'summary',
        'description',
        'startDates',
        'guides',
        'locations',
      ];

      fields.forEach((field) => {
        const input = editForm.querySelector(`[name="${field}"]`);
        if (input && input.value.trim() !== '') {
          if (field === 'startDates') {
            // Transforme "2024-09-12,2024-11-22" → ['2024-09-12','2024-11-22']
            const dates = input.value
              .split(',')
              .map((d) => d.trim())
              .filter((d) => d !== '');
            // Ajoute chaque date séparément (pour Mongoose)
            dates.forEach((date) => formData.append('startDates', date));
          } else if (field === 'guides') {
            // Transforme "id1,id2,id3" → ['id1','id2','id3']
            const guides = input.value
              .split(',')
              .map((d) => d.trim())
              .filter((d) => d !== '');
            guides.forEach((g) => formData.append('guides', g));
          } else if (field === 'locations') {
            const locArray = JSON.parse(`[${input.value}]`);
            console.log(locArray);
            formData.append('locations', JSON.stringify(locArray));
          } else {
            formData.append(field, input.value.trim());
          }
        }
      });

      // Image de couverture
      const imageCover = editForm.querySelector('input[name="imageCover"]');
      if (imageCover && imageCover.files[0]) {
        formData.append('imageCover', imageCover.files[0]);
      }

      // Images multiples
      const images = editForm.querySelector('input[name="images"]');
      if (images && images.files.length > 0) {
        [...images.files].forEach((file) => formData.append('images', file));
      }

      await editTour(formData, tourId);
    } catch (err) {
      console.error(err);
    } finally {
      btn.textContent = 'Edit Tour';
      btn.disabled = false;
    }
  });
}

// ------------------- Users
// Edit User
const EditUser = document.querySelector('.EditForm');
if (EditUser) {
  EditUser.addEventListener('submit', (e) => {
    e.preventDefault();
    const btn = EditUser.querySelector('.EditUser');
    btn.textContent = 'Processing...';
    btn.disabled = true;
    try {
      const formdata = new FormData(EditUser);

      editUser(formdata, btn.dataset.userid);
    } finally {
      btn.textContent = 'Edit User';
      btn.disabled = false;
    }
  });
}

// Delete User
document.querySelectorAll('.btn-modern--delete').forEach((btn) => {
  btn.addEventListener('click', (e) => {
    e.preventDefault();
    deleteUser(btn.dataset.user);
  });
});

// Reviews
const ReviewForm = document.getElementById('review-Form');
if (ReviewForm) {
  ReviewForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = ReviewForm.querySelector('.btn-rv');
    btn.textContent = 'Processing...';
    btn.disabled = true;

    try {
      const review = document.getElementById('review').value;
      const rating = document.getElementById('rating').value;
      const tour = btn.dataset.tourid;
      const user = ReviewForm.dataset.userid;

      await createReview({ review, rating, tour, user });
    } finally {
      btn.textContent = 'Submit Review';
      btn.disabled = false;
    }
  });
}

// Create User
const CreateUserForm = document.querySelector('.create-user-form');
if (CreateUserForm) {
  CreateUserForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const btn = CreateUserForm.querySelector('.btn_Create');
    btn.textContent = 'Processing...';
    btn.disabled = true;

    try {
      const name = document.getElementById('name').value;
      const email = document.getElementById('email').value;
      const password = document.getElementById('password').value;
      const passwordConfirm = document.getElementById('passwordConfirm').value;
      const role = document.getElementById('role').value;
      console.log(name, email, password, passwordConfirm, role);
      await createUser({ name, email, password, passwordConfirm, role });
    } finally {
      btn.textContent = 'Add User';
      btn.disabled = false;
    }
  });
}
