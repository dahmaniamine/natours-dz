/* eslint-disable */
import axios from 'axios';
import { showAlert } from './showAlert.js';

export const signup = async (data) => {
  try {
    const res = await axios.post('/api/v1/users/signup', data);
    if (res.data.status === 'success') {
      setTimeout(() => {
        // eslint-disable-next-line no-restricted-globals
        location.assign('/login');
      }, 1000);
    }
    showAlert('success', 'Utilisateur créé avec succès');
  } catch (err) {
    showAlert(
      'error',
      err.response.data.message || 'Erreur lors de l’inscription',
    );
  }
};
