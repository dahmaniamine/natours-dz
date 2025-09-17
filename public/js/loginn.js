import axios from 'axios';
import { showAlert } from './showAlert.js';

export const login = async (data) => {
  try {
    const res = await axios.post(
      'http://127.0.0.1:3000/api/v1/users/login',
      data,
    );

    if (res.data.status === 'success') {
      showAlert('success', 'Connexion réussie');
      setTimeout(() => {
        location.assign('/');
      }, 1200);
    }
  } catch (err) {
    showAlert('error', err.response.data.message || 'Erreur de connexion');
  }
};
