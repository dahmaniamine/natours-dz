/* eslint-disable */
import axios from 'axios';
import { showAlert } from './showAlert.js';

const stripe = Stripe(process.env.STRIPE_SECRET_KEY); // ta clé

export const bookTour = async (tourId) => {
  try {
    const session = await axios.get(
      `/api/v1/booking/checkout-session/${tourId}`,
    );
    await stripe.redirectToCheckout({ sessionId: session.data.session.id });
  } catch (err) {
    showAlert('error', 'Erreur lors du paiement');
  }
};
