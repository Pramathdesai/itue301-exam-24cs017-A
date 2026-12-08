const TOKEN_KEY = 'swiftparcel_token';
const CUSTOMER_KEY = 'swiftparcel_customer';
const validRoles = ['customer', 'agent', 'admin'];

export function readSavedAuth(storage = window.localStorage) {
  const token = storage.getItem(TOKEN_KEY);
  const serializedCustomer = storage.getItem(CUSTOMER_KEY);

  if (!token || !serializedCustomer) {
    storage.removeItem(TOKEN_KEY);
    storage.removeItem(CUSTOMER_KEY);
    return null;
  }

  try {
    const customer = JSON.parse(serializedCustomer);
    const isValidCustomer = customer
      && typeof customer === 'object'
      && typeof customer.name === 'string'
      && typeof customer.email === 'string'
      && validRoles.includes(customer.role);
    if (!isValidCustomer) throw new Error('Stored customer data is incomplete.');
    return { token, customer };
  } catch (error) {
    storage.removeItem(TOKEN_KEY);
    storage.removeItem(CUSTOMER_KEY);
    return null;
  }
}
