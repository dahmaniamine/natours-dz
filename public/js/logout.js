/* eslint-disable */
import axios from 'axios';
import { showAlert } from './showAlert.js';

export const logout = async () => {
  try {
    const res = await axios.get('http://127.0.0.1:3000/api/v1/users/logout');
    if (res.data.status === 'success') {
      location.assign('/');
    }
  } catch (err) {
    showAlert('error', 'Impossible de se déconnecter');
  }
};
