/* eslint-disable */
import axios from 'axios';
import { showAlert } from './showAlert.js';

export const signup = async (data) => {
  try {
    const res = await axios.post(
      'http://127.0.0.1:3000/api/v1/users/signup',
      data,
    );
    if (res.data.status === 'success') {
      showAlert('success', 'Utilisateur créé avec succès');
    }
  } catch (err) {
    showAlert(
      'error',
      err.response.data.message || 'Erreur lors de l’inscription',
    );
  }
};
