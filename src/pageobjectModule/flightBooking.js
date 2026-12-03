const { baseURL } = require('../../helper/appConfig');

class FlightBookingPage {
  constructor(page) {
    this.page = page;
    this.resultsHeading = page.getByRole('heading', { name: /Flights from .* to .*:/ });
    this.confirmationHeading = page.getByRole('heading', {
      name: /Thank you for your purchase/,
    });
    this.confirmationAmount = page
      .locator('table tr')
      .filter({ hasText: /^Amount/ })
      .locator('td')
      .nth(1);
    this.confirmationBookingId = page
      .locator('table tr')
      .filter({ hasText: /^Id/ })
      .locator('td')
      .nth(1);
    this.confirmationCardNumber = page
      .locator('table tr')
      .filter({ hasText: /^Card Number/ })
      .locator('td')
      .nth(1);
  }

  async open() {
    await this.page.goto(baseURL);
  }

  async searchFlights(departure, destination) {
    await this.page.locator('select[name="fromPort"]').selectOption({ label: departure });
    await this.page.locator('select[name="toPort"]').selectOption({ label: destination });
    await this.page.getByRole('button', { name: 'Find Flights' }).click();
  }

  async getFlights() {
    const rows = await this.page.locator('table tbody tr').all();
    const flights = [];

    for (const row of rows) {
      const cellTexts = await row.locator('td').allInnerTexts();
      const cells = [];
      for (const value of cellTexts) {
        cells[cells.length] = value.trim();
      }

      if (cells.length < 3) {
        continue;
      }

      const priceText = cells[cells.length - 1];
      const price = Number(priceText.replace(/[^\d.]/g, ''));
      if (!Number.isFinite(price)) {
        throw new Error(`Could not parse flight price from "${priceText}".`);
      }

      const flight = {
        flightNumber: cells[1],
        airline: cells[2],
        price,
        priceText,
      };
      flights[flights.length] = flight;
    }

    return flights;
  }

  async selectFlight(flight) {
    const row = this.page
      .locator('table tbody tr')
      .filter({ hasText: flight.flightNumber });
    await row.getByRole('button', { name: /Choose This Flight/i }).click();
  }

  async fillPassengerDetails(details) {
    const fields = [
      ['Name', 'inputName'],
      ['Address', 'address'],
      ['City', 'city'],
      ['State', 'state'],
      ['Zip Code', 'zipCode'],
      ['Credit Card Number', 'creditCardNumber'],
      ['Month', 'creditCardMonth'],
      ['Year', 'creditCardYear'],
      ['Name on Card', 'nameOnCard'],
    ];

    for (const [label, name] of fields) {
      if (!details[label]) {
        throw new Error(`Missing passenger detail: ${label}.`);
      }
      await this.page.locator(`[name="${name}"]`).fill(details[label]);
    }

    await this.page.getByLabel('Remember me').check();
  }

  async purchaseFlight() {
    await this.page.getByRole('button', { name: 'Purchase Flight' }).click();
  }

  async getConfirmationDetails() {
    return {
      id: (await this.confirmationBookingId.innerText()).trim(),
      amount: (await this.confirmationAmount.innerText()).trim(),
      cardNumber: (await this.confirmationCardNumber.innerText()).trim(),
    };
  }
}

module.exports = { FlightBookingPage };
