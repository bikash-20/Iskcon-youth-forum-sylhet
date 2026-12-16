export type DarshanPortrait = {
  id: string;
  src: string;
  alt: string;
  title: string;
  subtitle: string;
  sanskrit: string;
  caption: string;
  /** CSS object-position tuned per photograph */
  objectPosition: string;
  /** CSS transform-origin anchored directly on the Deity's face/crown */
  transformOrigin: string;
  /** CSS transform (scale + gentle offset) to frame out temple pillar blur cleanly */
  cropTransform: string;
};

export const DARSHAN_PORTRAITS: readonly DarshanPortrait[] = [
  {
    id: "madhava-crimson",
    src: "/media/krishna2.jpg",
    alt: "Sri Madhava adorned in crimson brocade, golden dhoti, and marigold garlands",
    title: "Śrī Mādhava · Crimson Shringar",
    subtitle: "Sri Sri Radha Madhava Mandir",
    sanskrit: "श्री माधव",
    caption:
      "Lord Mādhava in royal crimson brocade, holding His flute amidst fresh marigold and jasmine garlands.",
    objectPosition: "64% 26%",
    transformOrigin: "64% 28%",
    cropTransform: "scale(1.28)",
  },
  {
    id: "radharani-crimson",
    src: "/media/radha2.jpg",
    alt: "Srimati Radharani adorned in crimson and gold brocade holding marigold garlands",
    title: "Śrīmatī Rādhārāṇī · Crimson Shringar",
    subtitle: "Compassion & Devotion",
    sanskrit: "श्रीमती राधारानी",
    caption:
      "Śrīmatī Rādhārāṇī in matching crimson silk and gold, radiant in floral crowns and evening lamp light.",
    objectPosition: "100% 24%",
    transformOrigin: "100% 22%",
    cropTransform: "scale(1.62)",
  },
  {
    id: "madhava-sapphire",
    src: "/media/krishna-1.jpg",
    alt: "Sri Madhava in royal sapphire-blue attire with peacock feather crown",
    title: "Śrī Mādhava · Sapphire Shringar",
    subtitle: "Morning Darshan",
    sanskrit: "श्यामसुन्दर",
    caption:
      "Adorned in deep sapphire silk and a peacock-feather turban, welcoming devotees at morning darshan.",
    objectPosition: "64% 26%",
    transformOrigin: "64% 28%",
    cropTransform: "scale(1.3)",
  },
  {
    id: "radharani-sapphire",
    src: "/media/radha-1.jpg",
    alt: "Srimati Radharani dressed in royal blue silk with yellow and crimson garlands",
    title: "Śrīmatī Rādhārāṇī · Sapphire Shringar",
    subtitle: "Morning Darshan",
    sanskrit: "राधे श्याम",
    caption:
      "Graceful in royal blue and golden floral garlands, blessing the temple hall with serene stillness.",
    objectPosition: "100% 22%",
    transformOrigin: "100% 20%",
    cropTransform: "scale(1.82)",
  },
  {
    id: "venu-gopala",
    src: "/media/krishna.jpg",
    alt: "Lord Sri Krishna playing the golden flute crowned with roses and peacock feather",
    title: "Veṇu-Gopāla · Golden Flute",
    subtitle: "Kīrtan & Remembrance",
    sanskrit: "वेणुगोपाल",
    caption:
      "The sweet call of the golden flute — calling every wandering heart back to peace and devotion.",
    objectPosition: "54% 34%",
    transformOrigin: "54% 34%",
    cropTransform: "scale(1.16)",
  },
  {
    id: "muralidhar-meditation",
    src: "/media/krishna-5.jpg",
    alt: "Serene moonlight artwork of Lord Krishna playing His flute in deep meditation",
    title: "Muralīdhara · Quiet Flute",
    subtitle: "Evening Meditation",
    sanskrit: "हरे कृष्ण",
    caption:
      "In the quiet after evening kīrtan, a single moment of remembrance steadies the mind.",
    objectPosition: "58% 36%",
    transformOrigin: "58% 36%",
    cropTransform: "scale(1.12)",
  },
];
