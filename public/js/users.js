import axios from 'axios';
import { showAlert } from './showAlert.js';

export const createUser = async (data) => {
  try {
    console.log(data);
    const res = await axios.post('/api/v1/users/signup', data);
    if (res.data.status === 'success') {
      showAlert('success', 'Utilisateur créé');
      // eslint-disable-next-line no-restricted-globals
      setTimeout(() => location.assign('/ManageUsers'), 800);
    }
  } catch (err) {
    showAlert('error', err.response.data.message || 'Erreur création user');
  }
};

export const editUser = async (data, userId) => {
  try {
    const res = await axios.patch(`/api/v1/users/${userId}`, data);
    if (res.data.status === 'success') {
      showAlert('success', 'Utilisateur modifié');
      // eslint-disable-next-line no-restricted-globals
      setTimeout(() => location.assign('/ManageUsers'), 800);
    }
  } catch (err) {
    showAlert('error', err.response.data.message || 'Erreur modification user');
  }
};

export const deleteUser = async (userId) => {
  try {
    const res = await axios.delete(`/api/v1/users/${userId}`);
    if (res.data.status === 'success') {
      showAlert('success', 'Utilisateur supprimé');
      // eslint-disable-next-line no-restricted-globals
      setTimeout(() => location.assign('/ManageUsers'), 800);
    }
  } catch (err) {
    showAlert('error', err.response.data.message || 'Erreur suppression user');
  }
};
