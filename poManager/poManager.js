const { FlightBookingPage } = require('../src/pageobjectModule/flightBooking');

class PoManager {
  constructor(page) {
    this.flightBooking = new FlightBookingPage(page);
  }
}

module.exports = { PoManager };
