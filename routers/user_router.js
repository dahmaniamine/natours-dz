const express = require('express');
const usercontroller = require('../controllers/user_controller');
const auth = require('../controllers/auth');

// eslint-disable-next-line camelcase

const router = express.Router();

router.patch('/resetpassword/:token', auth.resetpassword);
router.post('/forgotpassword', auth.forgotpassword);
router.post('/signup', auth.signUp);
router.post('/login', auth.login);
router.get('/logout', auth.logout);

router.use(auth.protect);

router.get('/me', usercontroller.getMe, usercontroller.get_user);
router.patch(
  '/updateMe',
  usercontroller.uploaduserphoto,
  usercontroller.resizephoto,
  usercontroller.updateMe,
);
router.delete('/deleteMe', usercontroller.deleteMe);

router.patch('/updatepassword', auth.updatepassword);
router.use(auth.restrictTo('admin'));

router.route('/').get(usercontroller.get_users);
// eslint-disable-next-line camelcase
// .post(userCreate.signUp);
router
  .route('/:id')
  .get(usercontroller.get_user)
  .patch(
    usercontroller.uploaduserphoto,
    usercontroller.resizephoto,
    usercontroller.update_users,
  )
  .delete(usercontroller.uploaduserphoto, usercontroller.delete_users);
module.exports = router;
