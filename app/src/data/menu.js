// Corretto menu, customisation options, cafés and loyalty rules. Prices in USD.

export const brand = { name: "Corretto", email: "hello@corretto.coffee", instagram: "@corretto.coffee" };

export const locations = [
  { id: "la", name: "Corretto Melrose", city: "Los Angeles", address: "Durasmuir Ave, Los Angeles, CA 90038", phone: "+1 458 874 3621", image: "./images/people-window.webp", hours: { 0: [8, 18], 1: [7, 19], 2: [7, 19], 3: [7, 19], 4: [7, 19], 5: [7, 20], 6: [8, 20] }, seats: 32 },
  { id: "bk", name: "Corretto Atkins", city: "Brooklyn", address: "Atkins Ave, Brooklyn, NY 11208", phone: "+1 458 471 5636", image: "./images/people-street.webp", hours: { 0: [8, 17], 1: [6, 18], 2: [6, 18], 3: [6, 18], 4: [6, 18], 5: [6, 19], 6: [7, 19] }, seats: 20 },
];
export const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

export const categories = [
  { id: "espresso", label: "Espresso bar" },
  { id: "milk", label: "Milk drinks" },
  { id: "cold", label: "Cold & iced" },
  { id: "other", label: "Not coffee" },
  { id: "beans", label: "Beans to go" },
  { id: "merch", label: "Cups & mugs" },
];

// Option groups. Each item lists the groups it supports.
export const options = {
  size: { label: "Size", type: "one", choices: [["S", "Small · 8 oz", 0], ["M", "Medium · 12 oz", 0.5], ["L", "Large · 16 oz", 1]], default: "M" },
  shot: { label: "Shot", type: "one", choices: [["single", "Single", 0], ["double", "Double", 0.8]], default: "double" },
  milk: { label: "Milk", type: "one", choices: [["whole", "Whole", 0], ["skim", "Skim", 0], ["oat", "Oat", 0.6], ["almond", "Almond", 0.6], ["soy", "Soy", 0.5], ["lactose-free", "Lactose-free", 0.4]], default: "whole" },
  extraShots: { label: "Extra shots", type: "count", max: 3, price: 0.9, default: 0 },
  syrups: { label: "Syrups", type: "many", max: 2, choices: [["vanilla", "Vanilla", 0.5], ["caramel", "Caramel", 0.5], ["hazelnut", "Hazelnut", 0.5], ["honey", "Wildflower honey", 0.6], ["lavender", "Lavender", 0.6]], default: [] },
  sweet: { label: "Sweetness", type: "one", choices: [["0", "None", 0], ["1", "A little", 0], ["2", "Regular", 0], ["3", "Extra sweet", 0]], default: "2" },
  temp: { label: "Temperature", type: "one", choices: [["warm", "Warm", 0], ["regular", "Regular", 0], ["extra-hot", "Extra hot", 0]], default: "regular" },
  ice: { label: "Ice", type: "one", choices: [["light", "Light ice", 0], ["regular", "Regular ice", 0], ["extra", "Extra ice", 0]], default: "regular" },
  toppings: { label: "Toppings", type: "many", max: 3, choices: [["whip", "Whipped cream", 0.5], ["cinnamon", "Cinnamon", 0], ["cocoa", "Cocoa dust", 0], ["cold-foam", "Sweet cold foam", 0.9]], default: [] },
  weight: { label: "Bag", type: "one", choices: [["250", "250 g", 0], ["1000", "1 kg", 26]], default: "250" },
  grind: { label: "Grind", type: "one", choices: [["whole", "Whole bean", 0], ["espresso", "Espresso", 0], ["filter", "Filter", 0], ["french", "French press", 0]], default: "whole" },
};

const D = (o) => ({ rating: 4.7, prep: 3, drink: true, tags: [], ...o });

export const menu = [
  D({ id: "espresso", name: "Espresso", cat: "espresso", price: 3, image: "./images/espresso.webp", short: "Our Corretto house blend: dark chocolate, cherry, a long caramel finish.", opts: ["shot", "sweet"], tags: ["Classic"], cal: 5, prep: 2 }),
  D({ id: "doppio-crema", name: "Ristretto", cat: "espresso", price: 3.2, image: "./images/doppio.webp", short: "A shorter, sweeter pull with thick crema.", opts: ["shot", "sweet"], cal: 5, prep: 2 }),
  D({ id: "americano", name: "Americano", cat: "espresso", price: 3.6, image: "./images/americano.webp", short: "Double espresso lengthened with hot water. Clean and bold.", opts: ["size", "extraShots", "temp", "syrups", "milk"], milkOptional: true, cal: 10, prep: 2 }),
  D({ id: "cortado", name: "Cortado", cat: "espresso", price: 4, image: "./images/cortado.webp", short: "Equal parts espresso and silky warm milk.", opts: ["milk", "extraShots", "sweet"], cal: 60 }),
  D({ id: "macchiato", name: "Macchiato", cat: "espresso", price: 3.8, image: "./images/macchiato.webp", short: "Espresso marked with a spoon of milk foam.", opts: ["milk", "extraShots", "sweet"], cal: 25 }),
  D({ id: "flat-white", name: "Flat White", cat: "milk", price: 4.6, image: "./images/flat-white.webp", short: "Ristretto shots under velvety microfoam. Strong and smooth.", opts: ["size", "milk", "extraShots", "syrups", "temp"], popular: true, cal: 120 }),
  D({ id: "cappuccino", name: "Cappuccino", cat: "milk", price: 4.5, image: "./images/cappuccino.webp", short: "Equal espresso, steamed milk and airy foam.", opts: ["size", "milk", "extraShots", "syrups", "temp", "toppings"], popular: true, cal: 110 }),
  D({ id: "latte", name: "Caffè Latte", cat: "milk", price: 4.8, image: "./images/latte.webp", short: "Espresso with plenty of steamed milk and a thin layer of foam.", opts: ["size", "milk", "extraShots", "syrups", "sweet", "temp", "toppings"], cal: 190 }),
  D({ id: "honey-latte", name: "Corretto Honey Latte", cat: "milk", price: 5.6, image: "./images/honey-latte.webp", short: "Our signature: wildflower honey, a pinch of sea salt, oat milk.", opts: ["size", "milk", "extraShots", "sweet", "temp", "toppings"], defaults: { milk: "oat" }, popular: true, signature: true, tags: ["Signature"], cal: 210 }),
  D({ id: "caramel-latte", name: "Salted Caramel Latte", cat: "milk", price: 5.4, image: "./images/caramel-latte.webp", short: "House-made salted caramel and espresso, poured with art.", opts: ["size", "milk", "extraShots", "sweet", "temp", "toppings"], cal: 240 }),
  D({ id: "cold-brew", name: "Cold Brew", cat: "cold", price: 4.8, image: "./images/cold-brew.webp", short: "Steeped for 18 hours. Low acidity, naturally sweet.", opts: ["size", "ice", "syrups", "milk", "toppings"], milkOptional: true, popular: true, tags: ["18 h steep"], cal: 15, prep: 1 }),
  D({ id: "iced-latte", name: "Iced Latte", cat: "cold", price: 5, image: "./images/iced-latte.webp", short: "Double espresso over ice and cold milk.", opts: ["size", "milk", "extraShots", "syrups", "ice", "sweet", "toppings"], cal: 150 }),
  D({ id: "iced-mocha", name: "Iced Mocha", cat: "cold", price: 5.5, image: "./images/iced-mocha.webp", short: "Dark chocolate, espresso and cold milk, stirred over ice.", opts: ["size", "milk", "extraShots", "ice", "sweet", "toppings"], cal: 280 }),
  D({ id: "hot-chocolate", name: "Marshmallow Hot Chocolate", cat: "other", price: 4.6, image: "./images/hot-chocolate.webp", short: "70% dark chocolate melted into steamed milk, toasted marshmallows.", opts: ["size", "milk", "sweet", "temp", "toppings"], tags: ["No caffeine"], cal: 320 }),
  D({ id: "house-blend", name: "Corretto House Blend", cat: "beans", price: 16, image: "./images/beans-house.webp", short: "Brazil and Colombia. Chocolate, hazelnut, caramel. For espresso and milk.", opts: ["weight", "grind"], drink: false, tags: ["Roasted weekly"], prep: 0 }),
  D({ id: "ethiopia", name: "Ethiopia Yirgacheffe", cat: "beans", price: 19, image: "./images/beans-single.webp", short: "Washed single origin. Jasmine, bergamot, peach. Great as filter.", opts: ["weight", "grind"], drink: false, tags: ["Single origin"], prep: 0 }),
  D({ id: "night-shift", name: "Night Shift Decaf", cat: "beans", price: 17, image: "./images/beans-roast.webp", short: "Swiss Water decaf from Peru. Cocoa and brown sugar, zero jitters.", opts: ["weight", "grind"], drink: false, prep: 0 }),
  D({ id: "tumbler", name: "Peace Love Coffee Cup", cat: "merch", price: 22, image: "./images/tumbler.webp", short: "Insulated 12 oz reusable cup. Bring it back for 25¢ off every drink.", opts: [], drink: false, prep: 0 }),
  D({ id: "mug", name: "“Take your time” Mug", cat: "merch", price: 18, image: "./images/mug.webp", short: "Hand-lettered ceramic mug, 10 oz. A reminder for slow mornings.", opts: [], drink: false, prep: 0 }),
];

export const STAMPS_FOR_REWARD = 9; // the 10th drink is free
export const REUSABLE_DISCOUNT = 0.25;
export const tipOptions = [0, 10, 15, 20];

export const faqs = [
  { q: "How does order ahead work?", a: "Customise your drinks, pick a café and a time (or ASAP), and pay online or at the counter. Your ticket shows live progress, and your name is called when it's ready on the pickup shelf." },
  { q: "How do stamps work?", a: `Every drink earns a stamp. Collect ${STAMPS_FOR_REWARD} and your next drink is on us, any size, any customisation.` },
  { q: "Do you have plant milks?", a: "Oat, almond, soy and lactose-free milk are always available. Oat is the default in our Honey Latte." },
  { q: "Can I bring my own cup?", a: `Yes, and you'll get ${REUSABLE_DISCOUNT * 100}¢ off each drink. Tick “I'll bring my own cup” at checkout.` },
  { q: "When are the beans roasted?", a: "Every Monday at our Brooklyn roastery. Bags ship with a roast date and taste best 5–30 days after roasting." },
];
