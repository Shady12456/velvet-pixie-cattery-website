import type { Cat } from "./types";

/**
 * Breeding-cat records.
 *
 * These are the six cats currently in the programme. Registered names, pedigrees
 * and screening results are deliberately left blank until the breeder supplies
 * the documents — the UI shows an honest "on request" state instead of inventing
 * them. Photos are watermarked with the cattery brand before they ship.
 */
export const cats: Cat[] = [
  {
    slug: "devon-rex-king",
    registeredName: "",
    callName: "Devon King",
    breed: "devon-rex",
    role: "stud",
    sex: "male",
    born: "2024",
    colour: "Black",
    pattern: "Solid",
    eyeColour: "",
    weight: "",
    titles: [],
    registration: { tica: null, cfa: null },
    summary:
      "Our Devon Rex king, born in 2024. His registered name, pedigree and current screening record are sent in writing on request — we would rather share the documents than publish a claim we cannot back up.",
    temperament:
      "Devon Rex are sociable, people-focused cats that follow their family from room to room. Ask us for a current note on this cat and how he lives in our home.",
    traits: [],
    pedigree: {
      sire: { name: "", detail: "" },
      dam: { name: "", detail: "" },
    },
    health: [],
    healthRecord: null,
    gallery: [],
    photos: [
      {
        url: "/images/cats/devon-rex-king-1.webp",
        width: 457,
        height: 685,
        alt: "The black Devon Rex king at Velvet Pixie Cattery, seated against a warm studio backdrop",
      },
      {
        url: "/images/cats/devon-rex-king-2.webp",
        width: 546,
        height: 695,
        alt: "Head study of the black Devon Rex king, showing his large ears and waved coat",
      },
    ],
  },
  {
    slug: "devon-rex-queen",
    registeredName: "",
    callName: "Devon Queen",
    breed: "devon-rex",
    role: "dam",
    sex: "female",
    born: "2024-12",
    colour: "Blue",
    pattern: "Solid",
    eyeColour: "",
    weight: "",
    titles: [],
    registration: { tica: null, cfa: null },
    summary:
      "Our Devon Rex queen, born in December 2024 and younger than our king. Registered name, pedigree and screening record are sent on request.",
    temperament:
      "Devon Rex are sociable, people-focused cats that follow their family from room to room. Ask us for a current note on this cat and how she lives in our home.",
    traits: [],
    pedigree: {
      sire: { name: "", detail: "" },
      dam: { name: "", detail: "" },
    },
    health: [],
    healthRecord: null,
    gallery: [],
    photos: [
      {
        url: "/images/cats/devon-rex-queen-1.webp",
        width: 516,
        height: 819,
        alt: "The blue Devon Rex queen at Velvet Pixie Cattery, photographed against a green backdrop",
      },
      {
        url: "/images/cats/devon-rex-queen-2.webp",
        width: 381,
        height: 649,
        alt: "The blue Devon Rex queen sitting up, showing her waved coat and large ears",
      },
    ],
  },
  {
    slug: "sphynx-king-1",
    registeredName: "",
    callName: "Sphynx King I",
    breed: "sphynx",
    role: "stud",
    sex: "male",
    born: "",
    colour: "Black & white",
    pattern: "Bicolour",
    eyeColour: "",
    weight: "",
    titles: [],
    registration: { tica: null, cfa: null },
    summary:
      "Our first Sphynx king. Registered name, pedigree and current screening record are sent in writing on request.",
    temperament:
      "Sphynx are outgoing, talkative cats that bond hard to their people. Ask us for a current note on this cat and how he lives in our home.",
    traits: [],
    pedigree: {
      sire: { name: "", detail: "" },
      dam: { name: "", detail: "" },
    },
    health: [],
    healthRecord: null,
    gallery: [],
    photos: [
      {
        url: "/images/cats/sphynx-king-1-1.webp",
        width: 621,
        height: 891,
        alt: "The black and white Sphynx king at Velvet Pixie Cattery, sitting by a window",
      },
      {
        url: "/images/cats/sphynx-king-1-2.webp",
        width: 597,
        height: 762,
        alt: "The black and white Sphynx king photographed from the side in daylight",
      },
    ],
  },
  {
    slug: "sphynx-king-2",
    registeredName: "",
    callName: "Sphynx King II",
    breed: "sphynx",
    role: "stud",
    sex: "male",
    born: "",
    colour: "Cream",
    pattern: "Solid",
    eyeColour: "",
    weight: "",
    titles: [],
    registration: { tica: null, cfa: null },
    summary:
      "Our second Sphynx king. Registered name, pedigree and current screening record are sent in writing on request.",
    temperament:
      "Sphynx are outgoing, talkative cats that bond hard to their people. Ask us for a current note on this cat and how he lives in our home.",
    traits: [],
    pedigree: {
      sire: { name: "", detail: "" },
      dam: { name: "", detail: "" },
    },
    health: [],
    healthRecord: null,
    gallery: [],
    photos: [
      {
        url: "/images/cats/sphynx-king-2-1.webp",
        width: 636,
        height: 704,
        alt: "The cream Sphynx king at Velvet Pixie Cattery, lying on a patterned throw",
      },
      {
        url: "/images/cats/sphynx-king-2-2.webp",
        width: 641,
        height: 673,
        alt: "Studio portrait of the cream Sphynx king",
      },
    ],
  },
  {
    slug: "sphynx-queen-1",
    registeredName: "",
    callName: "Sphynx Queen I",
    breed: "sphynx",
    role: "dam",
    sex: "female",
    born: "",
    colour: "Blue",
    pattern: "Solid",
    eyeColour: "",
    weight: "",
    titles: [],
    registration: { tica: null, cfa: null },
    summary:
      "One of our two Sphynx queens. Registered name, pedigree and current screening record are sent in writing on request.",
    temperament:
      "Sphynx are outgoing, talkative cats that bond hard to their people. Ask us for a current note on this cat and how she lives in our home.",
    traits: [],
    pedigree: {
      sire: { name: "", detail: "" },
      dam: { name: "", detail: "" },
    },
    health: [],
    healthRecord: null,
    gallery: [],
    photos: [
      {
        url: "/images/cats/sphynx-queen-1-1.webp",
        width: 558,
        height: 843,
        alt: "The blue Sphynx queen at Velvet Pixie Cattery, photographed on a white blanket",
      },
    ],
  },
  {
    slug: "sphynx-queen-2",
    registeredName: "",
    callName: "Sphynx Queen II",
    breed: "sphynx",
    role: "dam",
    sex: "female",
    born: "",
    colour: "Blue",
    pattern: "Solid",
    eyeColour: "",
    weight: "",
    titles: [],
    registration: { tica: null, cfa: null },
    summary:
      "Our second Sphynx queen. Registered name, pedigree and current screening record are sent in writing on request.",
    temperament:
      "Sphynx are outgoing, talkative cats that bond hard to their people. Ask us for a current note on this cat and how she lives in our home.",
    traits: [],
    pedigree: {
      sire: { name: "", detail: "" },
      dam: { name: "", detail: "" },
    },
    health: [],
    healthRecord: null,
    gallery: [],
    photos: [
      {
        url: "/images/cats/sphynx-queen-2-1.webp",
        width: 616,
        height: 865,
        alt: "The second blue Sphynx queen at Velvet Pixie Cattery, sitting on a patterned blanket",
      },
      {
        url: "/images/cats/sphynx-queen-2-2.webp",
        width: 619,
        height: 861,
        alt: "Two Sphynx photographed together, the nearer cat facing the camera",
      },
    ],
  },
];
