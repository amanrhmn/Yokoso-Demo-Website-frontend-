const rows: [string, string, number, string, number][] = [
  [
    "Yokoso Spider Roll",
    "Sushi",
    680,
    "Crisp soft-shell crab, cucumber and toasted sesame.",
    0,
  ],
  [
    "Golden Sakura",
    "Sushi",
    720,
    "Salmon, seasoned rice and bright beads of roe.",
    1,
  ],
  [
    "Creamy Chicken Ramen",
    "Ramen",
    490,
    "Chicken broth, spring onions and a soft egg.",
    2,
  ],
  [
    "Chicken Nanban",
    "Chicken",
    450,
    "Fried chicken with sweet vinegar and tartar sauce.",
    3,
  ],
  [
    "Yokoso Special Naga Rice",
    "Rice",
    420,
    "Wok-fried rice with fragrant naga chilli and egg.",
    4,
  ],
  [
    "Kaiseki Bento",
    "Bento Box",
    850,
    "Grilled fish, rice, tempura and pickles.",
    5,
  ],
  [
    "Chicken Siu Mai",
    "Dim Sum",
    320,
    "Steamed dumplings with minced chicken and ginger.",
    6,
  ],
  [
    "Black Pepper Beef",
    "Beef",
    560,
    "Seared strips of beef with peppers and cracked black pepper.",
    7,
  ],
  [
    "Tom Yum Goong",
    "Soup",
    390,
    "Prawns in a hot and sour lemongrass broth.",
    8,
  ],
  ["Salmon Nigiri", "Sushi", 440, "Salmon over lightly seasoned rice.", 1],
  [
    "Chicken Karaage",
    "Appetizer",
    340,
    "Ginger-marinated chicken with a crisp coating.",
    3,
  ],
  [
    "Prawn Tempura",
    "Appetizer",
    480,
    "Light batter and a soy dipping sauce.",
    5,
  ],
  [
    "Sesame Greens",
    "Salad",
    260,
    "Crisp leaves and a toasted sesame dressing.",
    5,
  ],
  ["Thai Beef Salad", "Salad", 390, "Sliced beef, lime, chilli and herbs.", 7],
  ["Chicken Corn Soup", "Soup", 290, "Sweet corn, chicken and egg ribbons.", 2],
  ["Wok Greens", "Vegetable", 280, "Seasonal greens with garlic and soy.", 5],
  [
    "Chilli Mushrooms",
    "Vegetable",
    310,
    "Mushrooms tossed with peppers and chilli.",
    7,
  ],
  ["Har Gow", "Dim Sum", 370, "Steamed prawn dumplings.", 6],
  [
    "Chicken Gyoza",
    "Dim Sum",
    320,
    "Chicken and cabbage with dipping vinegar.",
    6,
  ],
  [
    "Thai Basil Chicken",
    "Chicken",
    430,
    "Minced chicken sautéed with basil and chilli.",
    4,
  ],
  ["Beef Teriyaki", "Beef", 540, "Beef glazed with sweet soy.", 7],
  ["Garlic Prawns", "Seafood", 620, "Prawns with garlic and fresh chilli.", 8],
  ["Grilled Salmon", "Seafood", 790, "Grilled salmon with citrus soy.", 5],
  [
    "Chicken Chow Mein",
    "Noodles",
    380,
    "Stir-fried noodles with chicken and vegetables.",
    2,
  ],
  [
    "Pad Thai",
    "Noodles",
    450,
    "Rice noodles with tamarind, peanuts and lime.",
    2,
  ],
  ["Egg Fried Rice", "Rice", 280, "Rice tossed with egg and scallions.", 4],
  ["Miso Ramen", "Ramen", 490, "Miso broth with noodles, greens and egg.", 2],
  [
    "Chicken Bento",
    "Bento Box",
    620,
    "Crisp chicken, pickles and steamed rice.",
    5,
  ],
];
export const dishes = rows.map(
  ([name, category, price, description, pic], id) => ({
    id,
    name,
    category,
    price,
    description,
    image: "/images/dish" + (id > 8 ? id : pic) + ".webp",
    alt: name + " · illustrative image",
    featured: id < 6,
    status:
      id === 13
        ? "Sold out"
        : id === 20
          ? "Temporarily unavailable"
          : "Available",
    verified: false,
  }),
);
export const categories = Array.from(new Set(dishes.map((d) => d.category)));
export const gallery = [
  "Window seating",
  "Round tables",
  "Main dining room",
  "At the table",
  "Evening service",
]
  .map((caption, i) => ({
    caption,
    image: "/images/" + (i === 4 ? "hero" : "room" + i) + ".webp",
    category: i === 3 ? "Details" : i === 4 ? "Dining experience" : "Interiors",
  }))
  .concat(
    dishes
      .slice(0, 9)
      .map((d) => ({ caption: d.name, image: d.image, category: "Food" })),
  );
