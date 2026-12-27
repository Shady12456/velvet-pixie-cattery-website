/**
 * Draft adoption contract.
 *
 * This is the document the breeder reviews in `/admin/contract`. It is a
 * template, not legal advice: brackets mark the fields filled in at signing,
 * and the breeder's attorney should read it before it is published. The public
 * `/contract` page only ever renders a row whose `status` is `published`, so
 * this record can never leak onto the site on its own.
 */
export const contractDraft = {
  slug: "adoption-contract",
  title: "Velvet Pixie Cattery Adoption Contract",
  version: "1.0",
  summary:
    "The full agreement that accompanies every Velvet Pixie placement: health guarantee, care promises, return clause and New Jersey governing law. Read it before you reserve.",
  pdfUrl: null as string | null,
  body: `## 1. The parties

This agreement is made between Velvet Pixie Cattery, New Jersey ("the breeder"), and [adopter's full name] of [street address, city, state and ZIP] ("the adopter"). It takes effect when both parties sign it, and it covers the cat described in clause 2.

The breeder and the adopter agree that this is an adoption of a companion animal, not the sale of goods.

## 2. The cat

- Registered name: [registered name]
- Call name: [call name]
- Breed: [Devon Rex / Sphynx]
- Sex: [male / female]
- Colour and pattern: [colour, pattern]
- Date of birth: [date]
- Microchip: [number, or "to be implanted before pickup"]
- Registry: [TICA / CFA registration number, transferred after proof of spay or neuter]

The health records supplied with this contract form Schedule A and are part of the agreement.

## 3. What the breeder promises

- The kitten is examined by a licensed veterinarian before pickup, vaccinated to age, dewormed and cleared for travel.
- The breeder provides the vaccination and deworming record, the FeLV/FIV status of the parents, the cardiac ultrasound results for the parents, and any breed-relevant DNA panel results on request.
- The breeder registers the litter with the registry named in clause 2 and transfers the individual registration to the adopter once proof of spay or neuter is received.
- The breeder answers questions about food, skin, behaviour and veterinary care for the life of the cat.

## 4. Health guarantee

> **Read this clause before you pay anything.** The periods and remedies below are the whole guarantee; nothing said on a call or in a message adds to them.

- The adopter takes the kitten to their own veterinarian within 72 hours of pickup, at the adopter's cost, and sends the breeder the written findings.
- If that examination documents a congenital or genetic condition that existed before pickup, the adopter chooses one of two remedies: the breeder takes the cat back and refunds the adoption fee in full, or the breeder contributes to documented veterinary costs up to the amount of the adoption fee.
- For the 24 months after pickup the breeder guarantees the kitten against the breed-relevant conditions screened in the parents: hypertrophic cardiomyopathy (HCM), congenital myasthenic syndrome (CMS), polycystic kidney disease (PKD) and pyruvate kinase deficiency, as applicable to the breed. The same two remedies apply, on the same written-veterinary-evidence basis.
- The guarantee does not cover parasites, upper respiratory infection, ringworm, injury, poisoning, neglect, a change of diet, or any condition a veterinarian attributes to the adopter's care after pickup.
- The guarantee is void if the cat is declawed, bred, or transferred to another person without the breeder's written agreement.

## 5. What the adopter promises

- To keep the cat indoors, in a safe home, for its whole life.
- Never to declaw the cat. Declawing is an amputation and a breach of this contract.
- To have the cat spayed or neutered by six months of age and to send the breeder written proof.
- To provide routine veterinary care, food suitable for the breed, fresh water, shelter and company.
- Not to breed the cat. Breeding rights are granted only by a separate written agreement and are not included here.
- To tell the breeder about a change of address, a serious illness, or the death of the cat.
- To return the cat to the breeder rather than surrender, rehome, sell or abandon it.

## 6. Breeding rights

This is a pet placement. No breeding rights are granted by this contract. A separate breeding-rights agreement, with its own terms and fee, is required before any breeding.

## 7. Reservation and fees

- The reservation fee and the adoption fee are stated on the invoice sent before payment. The reservation fee is applied to the adoption fee.
- If the breeder cannot supply the kitten described in clause 2, the reservation fee is refunded in full.
- If the adopter withdraws after reserving, the reservation fee is handled as stated on that invoice.
- The cat is not released until the adoption fee is paid in full and this contract is signed by both parties.

## 8. Pickup and travel

- Pickup is in New Jersey, by appointment, at 12 to 16 weeks of age.
- If the adopter cannot travel, an in-cabin flight nanny may carry the kitten. The nanny is booked and paid separately, and the breeder uses only nannies they have worked with before.
- The breeder does not ship a cat as cargo, and will not release a cat to a transport company the breeder cannot speak to directly.

## 9. If the adopter cannot keep the cat

The cat returns to the breeder. The adopter does not sell, give away or surrender the cat to a shelter, a rescue or a rehoming site. The breeder may rehome the cat and does not refund the adoption fee in these circumstances, but will always take the cat back.

## 10. Health after pickup

After pickup the adopter is responsible for the cat's veterinary costs, except where clause 4 applies. The breeder is not liable for illness or injury caused by the adopter's care, by other animals in the home, or by an accident the breeder could not have prevented.

## 11. Governing law and disputes

This contract is governed by the laws of the State of New Jersey, United States. If a dispute cannot be settled by email, it will be handled in the courts of New Jersey. Both parties agree to try to resolve any disagreement in writing before starting a court action.

## 12. Signatures

- Breeder: ______________________  Date: ____________
- Adopter: ______________________  Date: ____________

By signing, the adopter confirms they have read every clause, including the health guarantee in clause 4, and that they received a copy of this contract and Schedule A.`,
};
