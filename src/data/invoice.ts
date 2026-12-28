/**
 * Draft invoice template.
 *
 * The document the breeder fills in per placement: reservation fee, adoption
 * fee, travel, and the balance that releases the kitten. Amounts, payment
 * methods and dates are bracketed on purpose — nothing here invents a price.
 * It is a template for the Word document, never published on the site.
 */
export const invoiceTemplate = {
  slug: "adoption-invoice",
  title: "Invoice",
  version: "1.0",
  subtitle: "Adoption placement · New Jersey",
  summary:
    "Issued before payment and matched to the signed adoption contract. The reservation fee is applied to the adoption fee; the balance is due before pickup.",
  body: `## Invoice details

- Invoice number: [VP-2026-0001]
- Issue date: [date]
- Due: [date]
- Contract: Velvet Pixie Cattery Adoption Contract, version 1.0, signed [date]

## Bill to and placement

| Billed to | The kitten |
| --- | --- |
| Adopter: [full name] | Call name: [call name] |
| Address: [street, city, state, ZIP] | Registered name: [registered name] |
| Email: [email] | Breed: [Devon Rex / Sphynx] |
| Phone: [phone] | Sex: [male / female] |
|  | Colour and pattern: [colour and pattern] |
|  | Date of birth: [date] |
|  | Litter: [dam] × [sire] |
|  | Microchip: [number, or to be implanted before pickup] |
|  | Go-home date: [date] |

## Amounts

| Description | Amount |
| --- | --- |
| Reservation fee — applied to the adoption fee | [amount] |
| Adoption fee | [amount] |
| In-cabin flight nanny, if required | [amount] |
| Registration transfer | included |
| **Total due** | [amount] |

## How to pay

- Payment is arranged by email from an address at velvetpixiecattery.com. [Payment methods: state them here — bank transfer, Zelle or a card link.] Quote the invoice number so it can be matched to your file.
- A receipt is issued when the payment clears. This invoice is not a receipt.

> We never ask for a reservation fee through a social media direct message, a payment-app request or a gift card. If you receive such a request, it is not us — stop and email adoptions@velvetpixiecattery.com before sending anything.

## Terms

- The reservation fee is applied to the adoption fee; the two lines are not added together twice.
- If the breeder cannot supply this kitten, the reservation fee is refunded in full.
- If the adopter withdraws after reserving, the reservation fee is handled as stated in the signed adoption contract.
- The kitten is not released until the total is paid in full and the contract is signed by both parties.
- Pickup is in New Jersey by appointment, at 12 to 16 weeks of age. Travel is by in-cabin flight nanny only, never cargo, and nanny costs are quoted in writing before they are booked.
- Prices are held for 14 days from the issue date.

## Received

| Date received | Amount | Method |
|  |  |  |

Issued by Velvet Pixie Cattery, New Jersey. Questions about this invoice: adoptions@velvetpixiecattery.com.`,
};
