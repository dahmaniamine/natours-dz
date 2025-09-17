import axios from 'axios';
import { showAlert } from './showAlert.js';

export const editUser = async (data, userId, hasPhoto = false) => {
  try {
    const headers = hasPhoto
      ? { 'Content-Type': 'multipart/form-data' }
      : { 'Content-Type': 'application/json' };

    const res = await axios.patch(
      `http://127.0.0.1:3000/api/v1/users/${userId}`,
      data,
      { headers },
    );

    if (res.data.status === 'success') {
      showAlert('success', 'Utilisateur modifié');
      setTimeout(() => location.assign('/ManageUsers'), 800);
    }
  } catch (err) {
    showAlert(
      'error',
      err.response?.data?.message || 'Erreur modification user',
    );
  }
};

export const deleteUser = async (userId) => {
  try {
    const res = await axios.delete(
      `http://127.0.0.1:3000/api/v1/users/${userId}`,
    );
    if (res.data.status === 'success') {
      showAlert('success', 'Utilisateur supprimé');
      setTimeout(() => location.assign('/ManageUsers'), 800);
    }
  } catch (err) {
    showAlert(
      'error',
      err.response?.data?.message || 'Erreur suppression user',
    );
  }
};
