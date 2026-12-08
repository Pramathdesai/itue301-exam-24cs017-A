const test = require('node:test');
const assert = require('node:assert/strict');
const validateParcel = require('../middleware/validateParcel');
const authorize = require('../middleware/authorize');
const { errorHandler } = require('../middleware/errorHandler');

function createResponse() {
  return {
    statusCode: 200,
    body: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(body) {
      this.body = body;
      return this;
    }
  };
}

test('parcel validation accepts a valid booking payload', () => {
  const req = {
    body: { destinationCity: 'Surat', weightKg: 2, serviceType: 'express' }
  };
  const res = createResponse();
  let continued = false;

  validateParcel(req, res, () => { continued = true; });

  assert.equal(continued, true);
  assert.equal(res.statusCode, 200);
});

test('parcel validation rejects weights outside the supported range', () => {
  const req = {
    body: { destinationCity: 'Surat', weightKg: 31, serviceType: 'standard' }
  };
  const res = createResponse();

  validateParcel(req, res, () => assert.fail('Invalid weight must not continue.'));

  assert.equal(res.statusCode, 400);
  assert.match(res.body.message, /between 0\.1 and 30/);
});

test('authorization rejects a role that is not allowed', () => {
  const req = { user: { role: 'customer' } };
  const res = createResponse();

  authorize('agent')(req, res, () => assert.fail('Unauthorized request must not continue.'));

  assert.equal(res.statusCode, 403);
});

test('malformed JSON receives a structured 400 response', () => {
  const error = new SyntaxError('Unexpected token');
  error.status = 400;
  error.body = '{bad';
  const res = createResponse();

  errorHandler(error, {}, res, () => {});

  assert.equal(res.statusCode, 400);
  assert.deepEqual(res.body, {
    success: false,
    message: 'Request body contains invalid JSON.'
  });
});
