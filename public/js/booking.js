/* eslint-disable */
import axios from 'axios';
import { showAlert } from './showAlert.js';

const stripe = Stripe(
  'sk_test_51RjNnrP89dpxXWPjKnTeigNORtOfCg4HlOggDezxWzeYd68ziGEGmdcECcifDezAxk2Gw3bGrdjKGIKOPvtVeMxB00g15Ownzl',
); // Set window.STRIPE_PUBLIC_KEY in your HTML template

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
