import { AUTH_ENABLED } from '../../app/config';
import { getCachedUser } from '../../services/jwtSession';

/** Used only while login is switched off. */
const DEMO_CUSTOMER_ID = 'CUST001';

/** The customer ID of the signed-in user, as saved by the login service. */
export function getCurrentCustomerId() {
  return getCachedUser()?.customerId ?? (AUTH_ENABLED ? '' : DEMO_CUSTOMER_ID);
}
