import "dotenv/config";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import User from "./models/User.js";
import Package from "./models/Package.js";
await mongoose.connect(process.env.MONGO_URI);
const email = process.env.ADMIN_EMAIL || "admin@wanderly.com";
if (!(await User.findOne({ email })))
  await User.create({
    name: process.env.ADMIN_NAME || "Site Administrator",
    email,
    password: await bcrypt.hash(
      process.env.ADMIN_PASSWORD || "ChangeMe123!",
      12,
    ),
    role: "admin",
  });
const tours = [
  {
    title: "Himalayan Escape: Sikkim & Darjeeling",
    destination: "Sikkim & Darjeeling",
    country: "India",
    category: "Adventure",
    duration: "6 Nights / 7 Days",
    days: 7,
    price: 24999,
    rating: 4.9,
    reviews: 128,
    image:
      "https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=1200&q=85",
    shortDescription:
      "Cloud-kissed mountains, monasteries and tea gardens in the Eastern Himalayas.",
    description:
      "Explore the serene landscapes of Sikkim and Darjeeling with comfortable stays, local experiences and scenic drives.",
    highlights: [
      "Tsomgo Lake excursion",
      "Gangtok monastery trail",
      "Darjeeling tea gardens",
    ],
    inclusions: [
      "6 nights accommodation",
      "Daily breakfast",
      "Private transfers",
      "Sightseeing as listed",
    ],
    exclusions: [
      "Flights or train tickets",
      "Personal expenses",
      "Travel insurance",
    ],
    itinerary: [
      {
        day: 1,
        title: "Arrive in Gangtok",
        description:
          "Meet your local representative and transfer to Gangtok. Enjoy a relaxed evening.",
        meals: ["Dinner"],
      },
      {
        day: 2,
        title: "Gangtok city discovery",
        description: "Visit monasteries, viewpoints and the local market.",
        meals: ["Breakfast"],
      },
      {
        day: 3,
        title: "Tsomgo Lake & mountain views",
        description:
          "A scenic high-altitude excursion, subject to permits and weather.",
        meals: ["Breakfast"],
      },
      {
        day: 4,
        title: "Transfer to Pelling",
        description:
          "Drive through beautiful valleys and enjoy the mountain scenery.",
        meals: ["Breakfast"],
      },
      {
        day: 5,
        title: "Pelling sightseeing",
        description: "Explore waterfalls, viewpoints and heritage sites.",
        meals: ["Breakfast"],
      },
      {
        day: 6,
        title: "Darjeeling tea country",
        description: "Travel to Darjeeling and enjoy a peaceful evening.",
        meals: ["Breakfast"],
      },
      {
        day: 7,
        title: "Departure",
        description: "Transfer to the departure point.",
        meals: ["Breakfast"],
      },
    ],
    featured: true,
    bestSeason: "March – June, September – November",
  },
  {
    title: "Royal Rajasthan Heritage Trail",
    destination: "Jaipur, Jodhpur & Udaipur",
    country: "India",
    category: "Culture",
    duration: "5 Nights / 6 Days",
    days: 6,
    price: 21999,
    rating: 4.8,
    reviews: 96,
    image:
      "https://images.unsplash.com/photo-1599661046827-dacff0c0f09a?auto=format&fit=crop&w=1200&q=85",
    shortDescription:
      "Palaces, colourful bazaars and timeless desert heritage.",
    description:
      "Discover Rajasthan through its forts, lakes, cuisine and vibrant culture.",
    highlights: ["Amber Fort", "Blue City walk", "Lake Pichola boat ride"],
    inclusions: ["5 nights hotel", "Breakfast", "AC intercity transfers"],
    exclusions: ["Airfare", "Monument camera fees", "Lunch and dinner"],
    itinerary: [
      {
        day: 1,
        title: "Welcome to Jaipur",
        description: "Arrival and relaxed evening.",
        meals: ["Dinner"],
      },
      {
        day: 2,
        title: "Jaipur forts & palaces",
        description: "Explore Amber Fort and City Palace.",
        meals: ["Breakfast"],
      },
      {
        day: 3,
        title: "Journey to Jodhpur",
        description: "Travel to the Blue City and explore its lanes.",
        meals: ["Breakfast"],
      },
      {
        day: 4,
        title: "Jodhpur to Udaipur",
        description: "Scenic drive to the City of Lakes.",
        meals: ["Breakfast"],
      },
      {
        day: 5,
        title: "Udaipur heritage",
        description: "Visit palaces and enjoy the lakefront.",
        meals: ["Breakfast"],
      },
      {
        day: 6,
        title: "Departure",
        description: "Breakfast and checkout.",
        meals: ["Breakfast"],
      },
    ],
    featured: true,
    bestSeason: "October – March",
  },
  {
    title: "Kerala Backwater & Beach Retreat",
    destination: "Kochi, Alleppey & Varkala",
    country: "India",
    category: "Relaxation",
    duration: "4 Nights / 5 Days",
    days: 5,
    price: 18999,
    rating: 4.9,
    reviews: 84,
    image:
      "https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?auto=format&fit=crop&w=1200&q=85",
    shortDescription:
      "Slow down among palm-lined canals, houseboats and golden beaches.",
    description:
      "A restorative Kerala escape with backwater cruising and coastal charm.",
    highlights: [
      "Alleppey houseboat cruise",
      "Fort Kochi heritage",
      "Varkala cliff sunset",
    ],
    inclusions: [
      "4 nights stay",
      "Breakfast",
      "Houseboat day cruise",
      "Transfers",
    ],
    exclusions: ["Flights", "Spa treatments", "Personal expenses"],
    itinerary: [
      {
        day: 1,
        title: "Kochi arrival",
        description: "Explore Fort Kochi at leisure.",
        meals: ["Dinner"],
      },
      {
        day: 2,
        title: "Alleppey backwaters",
        description: "Cruise through the palm-lined waterways.",
        meals: ["Breakfast", "Lunch"],
      },
      {
        day: 3,
        title: "Travel to Varkala",
        description: "Enjoy the coast and cliffside cafes.",
        meals: ["Breakfast"],
      },
      {
        day: 4,
        title: "Beach day",
        description: "A free day for the beach and local experiences.",
        meals: ["Breakfast"],
      },
      {
        day: 5,
        title: "Departure",
        description: "Transfer to the airport or railway station.",
        meals: ["Breakfast"],
      },
    ],
    featured: true,
    bestSeason: "September – March",
  },
  {
    title: "Taj & Ganges Spiritual Journey",
    destination: "Agra, Mathura & Varanasi",
    country: "India",
    category: "Pilgrimage",
    duration: "4 Nights / 5 Days",
    days: 5,
    price: 16999,
    rating: 4.7,
    reviews: 73,
    image:
      "https://images.unsplash.com/photo-1564507592333-c60657eea523?auto=format&fit=crop&w=1200&q=85",
    shortDescription:
      "A meaningful journey through iconic monuments and sacred riverfronts.",
    description:
      "Experience the cultural and spiritual heritage of North India.",
    highlights: ["Taj Mahal sunrise visit", "Vrindavan temples", "Ganga Aarti"],
    inclusions: ["4 nights accommodation", "Breakfast", "Private transfers"],
    exclusions: ["Monument tickets", "Flights", "Meals not listed"],
    itinerary: [
      {
        day: 1,
        title: "Agra heritage",
        description: "Visit the Taj Mahal and Agra Fort.",
        meals: ["Breakfast"],
      },
      {
        day: 2,
        title: "Mathura & Vrindavan",
        description: "Explore important temples and ghats.",
        meals: ["Breakfast"],
      },
      {
        day: 3,
        title: "Travel to Varanasi",
        description: "Transfer and check in.",
        meals: ["Breakfast"],
      },
      {
        day: 4,
        title: "Varanasi experience",
        description: "Boat ride and evening Ganga Aarti.",
        meals: ["Breakfast"],
      },
      {
        day: 5,
        title: "Departure",
        description: "Checkout and departure.",
        meals: ["Breakfast"],
      },
    ],
    featured: false,
    bestSeason: "October – March",
  },
  {
    title: "Meghalaya Living Roots Adventure",
    destination: "Shillong, Cherrapunji & Dawki",
    country: "India",
    category: "Adventure",
    duration: "5 Nights / 6 Days",
    days: 6,
    price: 22999,
    rating: 4.8,
    reviews: 61,
    image:
      "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1200&q=85",
    shortDescription:
      "Living root bridges, misty cliffs and crystal-clear rivers.",
    description:
      "Explore Meghalaya with guided nature experiences and scenic drives.",
    highlights: [
      "Double Decker Root Bridge",
      "Dawki river",
      "Nohkalikai Falls",
    ],
    inclusions: ["5 nights stay", "Breakfast", "Local transfers"],
    exclusions: ["Flights", "Trekking guide fees", "Personal expenses"],
    itinerary: [
      {
        day: 1,
        title: "Shillong arrival",
        description: "Explore the hill town.",
        meals: ["Dinner"],
      },
      {
        day: 2,
        title: "Cherrapunji waterfalls",
        description: "Visit waterfalls and viewpoints.",
        meals: ["Breakfast"],
      },
      {
        day: 3,
        title: "Root bridge trek",
        description: "Guided trek to the living root bridge.",
        meals: ["Breakfast"],
      },
      {
        day: 4,
        title: "Dawki & Mawlynnong",
        description: "Enjoy river views and village culture.",
        meals: ["Breakfast"],
      },
      {
        day: 5,
        title: "Return to Shillong",
        description: "Leisure time and local markets.",
        meals: ["Breakfast"],
      },
      {
        day: 6,
        title: "Departure",
        description: "Transfer to the airport.",
        meals: ["Breakfast"],
      },
    ],
    featured: false,
    bestSeason: "October – April",
  },
];
for (const t of tours) {
  const slug = t.title.toLowerCase().replace(/[^a-z0-9]+/g, "-");
  await Package.updateOne(
    { title: t.title },
    { $set: { ...t, slug, availableSeats: 20, active: true } },
    { upsert: true },
  );
}
console.log("Seed complete");
await mongoose.disconnect();
