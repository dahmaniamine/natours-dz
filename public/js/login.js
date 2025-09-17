/* eslint-disable  */
const loginform = document.querySelector('.form_login');
const logoutbtn = document.querySelector('.nav__el--logout');
const updatebtn = document.querySelector('.form-user-data');
const updatepassword = document.querySelector('.form-user-settings');
const signupbtn = document.querySelector('.from_signup');
const bookingbtn = document.querySelector('.book-tour');
const deleteButtons = document.querySelectorAll('.btn-deletee');
const CreateBtn = document.querySelector('.btn_Create');
const EditBtn = document.querySelector('.btn_Edit');
const EditUserbtn = document.querySelector('.EditUser');
const DeletUserBtns = document.querySelectorAll('.btn-modern--delete');

const stripe = Stripe(
  'pk_test_51RjNnrP89dpxXWPj6wl1Kvr4ba5PFrQTK7EMBbnhDtFzy8gFRdeczDU62M274etIDVKVNqlvw4BZhE9YH9RhSP0000VbZyzaTF',
);

const hideAlert = () => {
  const el = document.querySelector('.alert');
  if (el) {
    el.parentElement.removeChild(el);
  }
};

const showalert = (type, msg) => {
  hideAlert();
  const markup = `<div class="alert alert--${type}">${msg} </div> `;
  document.querySelector('body').insertAdjacentHTML('afterbegin', markup);
  window.setTimeout(hideAlert, 5000);
};

const login = async (data) => {
  try {
    const res = await axios.post(
      'http://127.0.0.1:3000/api/v1/users/login',
      data,
    );

    if (res.data.status === 'success') {
      showalert('success', 'connexion success');
      window.setTimeout(() => {
        location.assign('/');
      }, 1500);
    }
  } catch (err) {
    showalert('error', err.response.data.message);
  }
};

const logout = async () => {
  try {
    const res = await axios.get('http://127.0.0.1:3000/api/v1/users/logout');
    console.log(res);
    if (res.data.status === 'success') {
      // location.reload(true);
      location.assign('/');
    }
  } catch (err) {
    console.log(err.response);
    showalert('error', 'you cant log out try again');
  }
};

if (loginform) {
  loginform.addEventListener('submit', (e) => {
    e.preventDefault();

    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    // console.log({ email, password });
    login({ email, password });
  });
}

if (logoutbtn) {
  logoutbtn.addEventListener('click', logout);
}

const updatSetting = async (data, type, upd) => {
  try {
    const url =
      type === 'password'
        ? 'http://127.0.0.1:3000/api/v1/users/updatepassword'
        : 'http://127.0.0.1:3000/api/v1/users/updateMe';

    const res = await axios.patch(url, data);

    if (res.data.status === 'success') {
      showalert('success', 'update succees');
      if (upd) {
        setTimeout(() => {
          location.reload();
        }, 1000);
      }
    }
  } catch (err) {
    showalert('error', err.response.data.message);
  }
};

if (updatebtn) {
  console.log('3abbzett');
  updatebtn.addEventListener('submit', (e) => {
    e.preventDefault();
    const form = new FormData();
    const photo = document.getElementById('photo').files[0];

    form.append('name', document.getElementById('name').value);
    form.append('email', document.getElementById('email').value);

    //form.append('photo', document.getElementById('photo').files[0]);
    if (photo) form.append('photo', photo);

    const isPhotoUpdated = !!photo;

    updatSetting(form, 'data', isPhotoUpdated);
  });
}
if (updatepassword) {
  updatepassword.addEventListener('submit', async (e) => {
    e.preventDefault();
    document.querySelector('.btn-save-psw').textContent = 'Updating...';
    const currentpassword = document.getElementById('password-current').value;
    const newpassword = document.getElementById('password').value;
    const confirmnewpassword =
      document.getElementById('password-confirm').value;

    await updatSetting(
      { currentpassword, newpassword, confirmnewpassword },
      'password',
    );
    document.querySelector('#password-current').value = '';
    document.querySelector('#password').value = '';
    document.querySelector('#password-confirm').value = '';
    document.querySelector('.btn-save-psw').textContent = 'Save password';
  });
}

const signup = async (data) => {
  try {
    const res = await axios.post(
      'http://127.0.0.1:3000/api/v1/users/signup',
      data,
    );

    if (res.data.status === 'success') {
      showalert('success', 'User bien creer');
    }
  } catch (err) {
    showalert('error', err.response.data.message);
  }
};

if (signupbtn) {
  signupbtn.addEventListener('submit', async (e) => {
    e.preventDefault();

    const name = document.getElementById('name').value;
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    const passwordConfirm = document.getElementById('passwordConfirm').value;
    const role = document.getElementById('role').value;

    await signup({ name, email, password, passwordConfirm, role });
    document.querySelector('#name').value = '';
    document.querySelector('#email').value = '';
    document.querySelector('#password').value = '';
    document.querySelector('#passwordConfirm').value = '';
    document.querySelector('#role').value = '';
  });
}

const booking = async (tourid) => {
  try {
    // get chekout
    const session = await axios.get(
      `http://127.0.0.1:3000/api/v1/booking/checkout-session/${tourid}`,
    );
    -(
      //2 create checkout form
      console.log('Session ID:', session.data.session.id)
    );
    await stripe.redirectToCheckout({
      sessionId: session.data.session.id,
    });
  } catch (err) {
    console.log(err);
    showalert('error', err);
  }
};

if (bookingbtn) {
  bookingbtn.addEventListener('click', (e) => {
    e.preventDefault();
    e.target.textContent = 'processing...';
    const tourid = e.target.dataset.tour;
    booking(tourid);
  });
}

const DeleteTour = async (tourid) => {
  try {
    const res = await axios.delete(
      `http://127.0.0.1:3000/api/v1/tours/${tourid}`,
    );
    if (res.data.status === 'success') {
      showalert('success', 'Tour deleted succeesfuly');
      window.setTimeout(() => {
        location.assign('/ManageTours');
      }, 1500);
    }
  } catch (err) {
    showalert('error', err.response.data.message);
  }
};

if (deleteButtons.length) {
  deleteButtons.forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      e.target.textContent = 'processing...';
      const tourid = e.target.dataset.tours;
      if (!tourid) {
        showalert('error', 'makach id');
      } else {
        DeleteTour(tourid);
      }
    });
  });
}

const CreateTour = async (dat) => {
  try {
    const res = await axios.post('http://127.0.0.1:3000/api/v1/tours', dat);
    console.log(res.data);

    if (res.data.status === 'success') {
      showalert('success', 'Tour Adeed succeesfuly');
      window.setTimeout(() => {
        location.assign('/');
      }, 1500);
    }
  } catch (err) {
    showalert('error', err.response.data.message);
  }
};

const EditTour = async (dat, tourid) => {
  try {
    const res = await axios.patch(
      `http://127.0.0.1:3000/api/v1/tours/${tourid}`,
      dat,
    );
    // console.log(res.data);

    if (res.data.status === 'success') {
      showalert('success', 'Tour Edited succeesfuly');
      window.setTimeout(() => {
        location.assign('/');
      }, 1500);
    }
  } catch (err) {
    showalert('error', err.response.data.message);
  }
};

if (CreateBtn) {
  CreateBtn.addEventListener('click', async (e) => {
    e.preventDefault();

    const name = document.getElementById('name').value;
    const price = document.getElementById('price').value;
    const duration = document.getElementById('duration').value;
    const maxGroupSize = document.getElementById('maxGroupSize').value;
    const difficulty = document.getElementById('difficulty').value;
    const summary = document.getElementById('summary').value;
    const description = document.getElementById('description').value;
    const ratingsAverage =
      document.getElementById('ratingsAverage').value || 4.5;
    const ratingsQuantity =
      document.getElementById('ratingsQuantity').value || 1;
    const location = document.getElementById('locations').value;
    const guides = document
      .getElementById('guides')
      .value.split(',')
      .map((id) => id.trim());
    const imageCover = document.getElementById('imageCover').value;
    const images = document
      .getElementById('images')
      .value.split(',')
      .map((img) => img.trim());
    const startDates = document
      .getElementById('startDates')
      .value.split(',')
      .map((date) => new Date(date.trim()));
    const secretTour = document.getElementById('secretTour').checked;

    const tourData = {
      name,
      price,
      duration,
      maxGroupSize,
      difficulty,
      summary,
      description,
      ratingsAverage: parseFloat(ratingsAverage),
      ratingsQuantity: parseInt(ratingsQuantity),
      imageCover,
      images,
      startDates,
      secretTour,
      location,
      guides,
    };

    await CreateTour(tourData);
  });
}

if (EditBtn) {
  EditBtn.addEventListener('click', async (e) => {
    e.preventDefault();

    const formData = new FormData();

    // Champs texte
    const name = document.getElementById('name').value;
    const price = document.getElementById('price').value;
    const duration = document.getElementById('duration').value;
    const maxGroupSize = document.getElementById('maxGroupSize').value;
    const difficulty = document.getElementById('difficulty').value;
    const summary = document.getElementById('summary').value;
    const description = document.getElementById('description').value;
    const ratingsAverage = document.getElementById('ratingsAverage').value;
    const ratingsQuantity = document.getElementById('ratingsQuantity').value;
    const location = document.getElementById('locations').value;
    const guides = document
      .getElementById('guides')
      .value.split(',')
      .map((id) => id.trim())
      .filter(Boolean);
    const startDates = document
      .getElementById('startDates')
      .value.split(',')
      .map((date) => date.trim())
      .filter(Boolean);
    const secretTour = document.getElementById('secretTour').checked;

    if (name) formData.append('name', name);
    if (price) formData.append('price', price);
    if (duration) formData.append('duration', duration);
    if (maxGroupSize) formData.append('maxGroupSize', maxGroupSize);
    if (difficulty) formData.append('difficulty', difficulty);
    if (summary) formData.append('summary', summary);
    if (description) formData.append('description', description);
    if (ratingsAverage) formData.append('ratingsAverage', ratingsAverage);
    if (ratingsQuantity) formData.append('ratingsQuantity', ratingsQuantity);
    if (location) formData.append('location', location);
    if (secretTour) formData.append('secretTour', 'true');

    // Champs multiples
    guides.forEach((g) => formData.append('guides', g));
    startDates.forEach((d) => formData.append('startDates', d));

    // Fichiers
    const imageCoverInput = document.getElementById('imageCover');
    if (imageCoverInput && imageCoverInput.files[0]) {
      formData.append('imageCover', imageCoverInput.files[0]);
    }

    const imagesInput = document.getElementById('images');
    if (imagesInput && imagesInput.files.length > 0) {
      for (let i = 0; i < imagesInput.files.length; i++) {
        formData.append('images', imagesInput.files[i]);
      }
    }

    const tourid = EditBtn.dataset.tourid;
    console.log(formData);
    await EditTour(formData, tourid);
  });
}

// Edit Users
const EditUsers = async (data, userid, hasPhoto) => {
  try {
    const url = `http://127.0.0.1:3000/api/v1/users/${userid}`;
    const res = await axios.patch(
      url,
      data,
      hasPhoto
        ? { headers: { 'Content-Type': 'multipart/form-data' } }
        : { headers: { 'Content-Type': 'application/json' } },
    );

    if (res.data.status === 'success') {
      showalert('success', 'User edited successfully');
      window.setTimeout(() => {
        // Si la page liste est éventuellement mise en cache côté navigateur,
        // ajoute un cache-buster :
        location.assign('/ManageUsers?ts=' + Date.now());
      }, 800);
    }
  } catch (err) {
    const msg = err.response.data.message || err.message;
    showalert('error', msg);
  }
};
if (EditUserbtn) {
  EditUserbtn.addEventListener('click', (e) => {
    e.preventDefault();

    const name = document.getElementById('name').value?.trim();
    const email = document.getElementById('email').value?.trim();
    const role = document.getElementById('role').value?.trim();

    const photoInput = document.getElementById('photo');
    const photo = photoInput?.files?.[0] || null;

    const userid = EditUserbtn.dataset.userid;

    if (photo) {
      const formData = new FormData();
      if (name) formData.append('name', name);
      if (email) formData.append('email', email);
      if (role) formData.append('role', role);
      formData.append('photo', photo);
      // Debug utile :
      // for (const p of formData.entries()) console.log(p);
      EditUsers(formData, userid, true);
    } else {
      const body = {};
      if (name) body.name = name;
      if (email) body.email = email;
      if (role) body.role = role;
      EditUsers(body, userid, false);
    }
  });
}

// Delete Users
if (DeletUserBtns) {
  DeletUserBtns.forEach((btn) => {
    btn.addEventListener('click', async (e) => {
      e.preventDefault();
      const userid = e.target.dataset.user;
      try {
        const res = await axios.delete(
          `http://127.0.0.1:3000/api/v1/users/${userid}`,
        );
        if (res.data.status === 'success') {
          showalert('success', 'User deleted successfully');
          window.setTimeout(() => {
            location.assign('/ManageUsers?ts=' + Date.now());
          }, 800);
        }
      } catch (err) {
        const msg = err.response.data.message || err.message;
        showalert('error', msg);
      }
    });
  });
}
