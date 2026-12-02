const { BeforeAll, Given, When, Then } = require('@cucumber/cucumber');
const { expect } = require('@playwright/test');
const fs = require('fs');
const path = require('path');

const validationLogPath = path.resolve(
  __dirname,
  '..',
  '..',
  'test-results',
  'validation.log'
);

BeforeAll(function () {
  fs.writeFileSync(
    validationLogPath,
    `Flight booking validation run: ${new Date().toISOString()}\n`,
    'utf8'
  );
});

function logValidation(name, passed, details) {
  const status = passed ? 'PASS' : 'FAIL';
  fs.appendFileSync(validationLogPath, `[${status}] ${name}: ${details}\n`, 'utf8');
}

Given('I launch BlazeDemo', async function () {
  await this.poManager.flightBooking.open();
});

When('I search flights from {string} to {string}', async function (departure, destination) {
  await this.poManager.flightBooking.searchFlights(departure, destination);
});

Then('available flights are displayed', async function () {
  const flightPage = this.poManager.flightBooking;
  await expect(flightPage.resultsHeading).toBeVisible();
  const flights = await flightPage.getFlights();
  const hasAvailableFlights = flights.length >= 1;
  logValidation(
    'Minimum one flight is available',
    hasAvailableFlights,
    `Found ${flights.length} flight(s)`
  );
  expect(hasAvailableFlights).toBe(true);
});

When('I capture all available flight details', async function () {
  this.flights = await this.poManager.flightBooking.getFlights();
  const details = JSON.stringify(this.flights, null, 2);
  console.log(`Available flights:\n${details}`);
  await this.attach(details, 'application/json');
});

Then('the cheapest flight is identified dynamically', async function () {
  expect(this.flights.length).toBeGreaterThan(0);

  this.cheapestFlight = this.flights[0];

  for (const flight of this.flights) {
    if (flight.price < this.cheapestFlight.price) {
      this.cheapestFlight = flight;
    }
  }

  logValidation(
    'Cheapest flight is identified correctly',
    true,
    `Selected $${this.cheapestFlight.price.toFixed(2)}`
  );
  console.log(
    `Cheapest flight: ${this.cheapestFlight.airline} ` +
      `#${this.cheapestFlight.flightNumber} - $${this.cheapestFlight.price.toFixed(2)}`
  );
  await this.attach(JSON.stringify(this.cheapestFlight, null, 2), 'application/json');
});

When(
  'I select the cheapest flight and purchase it with these passenger details',
  async function (dataTable) {
    expect(this.cheapestFlight).toBeDefined();
    this.passengerCardNumber = dataTable.rowsHash()['Credit Card Number'];
    await this.poManager.flightBooking.selectFlight(this.cheapestFlight);
    await this.poManager.flightBooking.fillPassengerDetails(dataTable.rowsHash());
    await this.poManager.flightBooking.purchaseFlight();
  }
);

Then('the booking confirmation page is displayed', async function () {
  await expect(this.poManager.flightBooking.confirmationHeading).toBeVisible();
});

When('I capture the booking confirmation details', async function () {
  this.confirmation = await this.poManager.flightBooking.getConfirmationDetails();
  const details = JSON.stringify(this.confirmation, null, 2);
  console.log(`Booking confirmation:\n${details}`);
  await this.attach(details, 'application/json');
});

Then('a booking ID is generated', async function () {
  const bookingId = this.confirmation.id;
  const bookingIdIsValid =
    bookingId !== '' && !/^(?:id|n\/a|undefined)$/i.test(bookingId);
  logValidation(
    'Booking ID is generated',
    bookingIdIsValid,
    `Booking ID: ${bookingId || '(missing)'}`
  );
  expect(bookingIdIsValid).toBe(true);
});

Then('the confirmation amount matches the selected flight price', async function () {
  const amountText = this.confirmation.amount;
  const expectedAmount = `${this.cheapestFlight.price} USD`;
  const amountMatchesSelectedFlight = amountText === expectedAmount;
  logValidation(
    'Amount matches the selected flight price',
    amountMatchesSelectedFlight,
    `Confirmation amount: ${amountText || '(missing)'}; selected fare: ${this.cheapestFlight.priceText}`
  );
  expect(
    amountMatchesSelectedFlight,
    `Confirmation amount (${amountText}) should match the selected flight price (${this.cheapestFlight.priceText}).`
  ).toBe(true);
});

Then('the card number is masked', async function () {
  expect(this.confirmation.cardNumber).toMatch(/[x*•]/i);
  expect(this.confirmation.cardNumber).not.toContain(this.passengerCardNumber);
});
