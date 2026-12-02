Feature: Search for and book the cheapest flight
  As a traveler
  I want to compare flights from Boston to London
  So that I can book the lowest-priced flight

  Scenario: Find, analyze, and book the cheapest Boston-to-London flight
    Given I launch BlazeDemo
    When I search flights from "Boston" to "London"
    Then available flights are displayed
    When I capture all available flight details
    Then the cheapest flight is identified dynamically
    When I select the cheapest flight and purchase it with these passenger details
      | field              | value             |
      | Name               | John Doe          |
      | Address            | 123 main street   |
      | City               | Boston            |
      | State              | New York          |
      | Zip Code           | 48108             |
      | Credit Card Number | 1243-9181-8271    |
      | Month              | 12                |
      | Year               | 2026              |
      | Name on Card       | John Doe          |
    Then the booking confirmation page is displayed
    When I capture the booking confirmation details
    Then a booking ID is generated
    And the card number is masked
    And the confirmation amount matches the selected flight price
