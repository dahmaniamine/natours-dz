/* eslint-disable */
import axios from 'axios';
import { showAlert } from './showAlert.js';

export const signup = async (data) => {
  try {
    const res = await axios.post('/api/v1/users/signup', data);
    if (res.data.status === 'success') {
      showAlert('success', 'Utilisateur créé avec succès');
      setTimeout(() => {
        // eslint-disable-next-line no-restricted-globals
        location.assign('/login');
      }, 1200);
    }
  } catch (err) {
    showAlert(
      'error',
      err.response.data.message || 'Erreur lors de l’inscription',
    );
  }
};
