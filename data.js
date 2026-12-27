/**
 * ============================================================
 *  WEDDING INVITATION DATA CONFIG
 *  Edit values here to swap dummy data with real wedding details.
 * ============================================================
 */
window.WEDDING_DATA = {
  // Browser tab title
  pageTitle: "Umesh & Pratibha — Wedding Invitation",

  // Top invocation (Devanagari + English)
  invocation: {
    sanskrit: "॥ श्री गणेशाय नमः ॥",
    heroQuote:
      "With love and joy\nWe invite you to bless the couple\nwith your presence and blessings.",
  },

  // Couple details
  couple: {
    monogram: "UP",
    partner1: "Pratibha Shahi", // Shown first in "Umesh & Pratibha" on invite line
    partner2: "Umesh Hamal",
    displayLine: "Umesh & Pratibha", // Shown on hero & welcome header
  //  hashtag: "#PratibhaFoundHerUmesh",
    hashtag: "#HappilyEverHamal"
  },

  // Formal family invitation wording
  invitation: {
    openingPoem:
      "Two lives, two hearts, joined\ntogether in friendship, united forever in love.",
    heavenlyBlessingsLabel: "With Heavenly Blessings of",
    grandparents:
      "Late Mr. Man Bahadur Shahi, Late Mrs. Ishwori Shahi & the Late Mr. Kali Bahadur Shahi",
    hosts: " Mrs. Laxmi Shahi",
    requestLine:
      "requests the pleasure of your company\nand blessings at the wedding ceremony\nof her daughter with the late\nMr. Kali Bahadur Shahi",
    groomParentsLine:
      "son of Mrs. Gita Devi Hamal- Mrs. Bhagya Rekha Sen Hamal & the Late Mr.Yagya Bahadur Hamal",
    presenceNote:
      "Your presence will be the greatest\nblessing on this special day.",
    welcomeLead: "We are honored to welcome you to the\nWedding ceremony of",
    welcomeClosing:
      "As they begin their journey together\nin faith and love.\nWe thank you for being part of this joyous occasion.",
  },

  // Save the Date scratch-off heart & live countdown target (Nepal Time +05:45)
  saveTheDate: {
    weekday: "Tuesday",
    dateNumeric: "26.01.2027",
    monthLabel: "JANUARY",
    countdownTargetISO: "2027-01-26T11:00:00+05:45",  },

  // Schedule of Events (Kathmandu, Nepal)
  events: [
    {
      title: "Mehendi Ceremony and Haldi Ceremony",
      tagline:
        "Kickstarting the festivities with Mehendi, a splash of Turmeric, Marigolds, Love, and Laughter!",
      dateLine: "Sunday | January 24 | 2027",
      times: ["9:00 AM Onwards"],
      venueLines: ["Nepali Ghar Hotel, Thamel, Kathmandu"],
      dressCode: "Shades of Mint & Pastel Green or Shades of Yellow & Ivory",
      mapUrl: "https://maps.google.com/?q=Nepali+Ghar+Hotel",
    },

    {
      title: "The Wedding Ceremony",
      tagline: "As they tie the knot and take the seven sacred steps",
      dateLine: "Tuesday | January 26 | 2027",
      times: ["Janti Assembly: 10:00 AM", "Swayambar: 11:00 AM"],
      venueLines: [
        "Hunter Lodge,",
        "Gokarna Forest Resort, Gokarneshwor, Kathmandu",
      ],
      dressCode: "Traditional Nepali / Royal Pastels",
      mapUrl: "https://maps.google.com/?q=Gokarna+Forest+Resort",
    },

    {
      title: "The Wedding Reception",
      tagline: "Two hearts, one home, and a lifetime of love begins",
      dateLine: "Thursday | January 28 | 2027",
      times: ["Reception: 5:00 PM Onwards"],
      venueLines: ["Hotel Himalaya (Garden),", "Kupondole Height, Lalitpur"],
      dressCode: "Traditional / Formal Attire",
      mapUrl: "https://maps.google.com/?q=Hotel+Himalaya+Kupondole+Lalitpur",
    },
  ],

  // Footer / closing compliments
  closing: {
    complimentsHeading: "With Best Compliments From",
    complimentsLines: [
      "Hamal & Shahi Families",
      "Uncles, Aunts, Siblings & Friends",
    ],
    regardsHeading: "Warm Regards",
    regardsLines: [
      "Garima Shahi, Ketan Shahi and Bhupesh Shahi (Siblings of the Bride)",
      "Ayushma Hamal (Sister of the Groom)",
    ],
    finalNote: "Please honor us with your presence and blessings",
  },
};
