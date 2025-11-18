/* eslint-disable */
import axios from 'axios';
import { showAlert } from './showAlert.js';
import e from 'express';

export const logout = async () => {
  try {
    const res = await axios.get('/api/v1/users/logout');
    if (res.data.status === 'success') {
      location.assign('/');
    }
  } catch (err) {
    showAlert('error', err.response.data.message);
  }
};
