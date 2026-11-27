import type { PublicProfile } from "@/lib/types";

// 32 mock profiles. Photos are placeholder portraits from randomuser.me.
const w = (n: number) => `https://randomuser.me/api/portraits/women/${n}.jpg`;
const m = (n: number) => `https://randomuser.me/api/portraits/men/${n}.jpg`;

export const PROFILES: PublicProfile[] = [
  { id: "p01", name: "Aanya", age: 22, photo: w(12), place: "Delhi University", bio: "Chai over coffee, always. Looking for someone to explore old Delhi food lanes with.", interests: ["Street food", "Photography", "Indie music"] },
  { id: "p02", name: "Rohan", age: 24, photo: m(22), place: "Gurgaon", bio: "Product guy by day, amateur guitarist by night.", interests: ["Guitar", "Startups", "Cricket"] },
  { id: "p03", name: "Ishita", age: 21, photo: w(32), place: "IIT Delhi", bio: "Will debate you on the best Marvel movie. Loser buys momos.", interests: ["Movies", "Debating", "Momos"] },
  { id: "p04", name: "Kabir", age: 23, photo: m(41), place: "Noida", bio: "Weekend trekker. Ask me about my Kedarkantha story.", interests: ["Trekking", "Camping", "Football"] },
  { id: "p05", name: "Meera", age: 22, photo: w(44), place: "Mumbai", bio: "Marine drive sunsets and long voice notes.", interests: ["Dance", "Poetry", "Beaches"] },
  { id: "p06", name: "Arjun", age: 25, photo: m(52), place: "Bangalore", bio: "Backend engineer who also bakes a decent banana bread.", interests: ["Baking", "Coding", "Cycling"] },
  { id: "p07", name: "Saanvi", age: 20, photo: w(55), place: "Ashoka University", bio: "Psych major. I will ask you what your love language is.", interests: ["Psychology", "Books", "Yoga"] },
  { id: "p08", name: "Vihaan", age: 22, photo: m(60), place: "BITS Pilani", bio: "Fest organiser, part-time meme lord.", interests: ["Memes", "Events", "Basketball"] },
  { id: "p09", name: "Diya", age: 23, photo: w(65), place: "Pune", bio: "Plant mom of 14. Yes, they all have names.", interests: ["Plants", "Painting", "Cafés"] },
  { id: "p10", name: "Aditya", age: 24, photo: m(66), place: "Hyderabad", bio: "Biryani loyalist. Will fight for Hyderabadi over Lucknowi.", interests: ["Food", "Gaming", "F1"] },
  { id: "p11", name: "Kiara", age: 21, photo: w(68), place: "Christ University", bio: "Theatre kid who never grew out of it.", interests: ["Theatre", "Singing", "Thrifting"] },
  { id: "p12", name: "Reyansh", age: 23, photo: m(71), place: "Jaipur", bio: "Pottery classes on Sundays. Hands are always muddy.", interests: ["Pottery", "History", "Travel"] },
  { id: "p13", name: "Ananya", age: 22, photo: w(70), place: "NSUT Delhi", bio: "Hackathon regular. Looking for a co-founder in crime.", interests: ["Hackathons", "AI", "Badminton"] },
  { id: "p14", name: "Ayaan", age: 26, photo: m(75), place: "Gurgaon", bio: "Runs half marathons, mostly for the medal photos.", interests: ["Running", "Fitness", "Podcasts"] },
  { id: "p15", name: "Myra", age: 24, photo: w(72), place: "Chandigarh", bio: "Dog person. My golden retriever is the real catch.", interests: ["Dogs", "Road trips", "Punjabi music"] },
  { id: "p16", name: "Krish", age: 21, photo: m(78), place: "VIT Vellore", bio: "Anime watcher and part-time chess hustler.", interests: ["Anime", "Chess", "Coding"] },
  { id: "p17", name: "Navya", age: 23, photo: w(74), place: "Kolkata", bio: "Fish curry, Tagore and adda. Bengali stereotypes, fully true.", interests: ["Literature", "Food", "Music"] },
  { id: "p18", name: "Dhruv", age: 25, photo: m(80), place: "Ahmedabad", bio: "Architect. I notice the ceilings in every café.", interests: ["Architecture", "Sketching", "Coffee"] },
  { id: "p19", name: "Tara", age: 22, photo: w(76), place: "Goa", bio: "Learning to surf. Mostly learning to fall gracefully.", interests: ["Surfing", "Beaches", "Live gigs"] },
  { id: "p20", name: "Vivaan", age: 24, photo: m(83), place: "Lucknow", bio: "Shayari on request. Kebabs mandatory.", interests: ["Urdu poetry", "Food", "Cricket"] },
  { id: "p21", name: "Riya", age: 21, photo: w(79), place: "SRCC Delhi", bio: "Economics student who still splits bills by calculator.", interests: ["Finance", "K-dramas", "Dance"] },
  { id: "p22", name: "Atharv", age: 23, photo: m(86), place: "Indore", bio: "Poha for breakfast, always. Weekend photographer.", interests: ["Photography", "Food", "Travel"] },
  { id: "p23", name: "Avni", age: 24, photo: w(81), place: "Noida", bio: "UX designer. I will judge your app's onboarding.", interests: ["Design", "Art", "Cats"] },
  { id: "p24", name: "Shaurya", age: 22, photo: m(88), place: "IIT Bombay", bio: "Robotics club. My robot has more friends than me.", interests: ["Robotics", "Sci-fi", "Football"] },
  { id: "p25", name: "Pari", age: 20, photo: w(85), place: "Miranda House", bio: "Slam poetry and late-night Maggi.", interests: ["Poetry", "Open mics", "Maggi"] },
  { id: "p26", name: "Ishaan", age: 25, photo: m(90), place: "Bangalore", bio: "Trying every craft brewery in Indiranagar, for science.", interests: ["Music", "Hiking", "Board games"] },
  { id: "p27", name: "Zara", age: 23, photo: w(88), place: "Hyderabad", bio: "Medical student. I'll remind you to drink water.", interests: ["Medicine", "Swimming", "Baking"] },
  { id: "p28", name: "Kian", age: 24, photo: m(92), place: "Mumbai", bio: "Stand-up comic in training. Laugh at my jokes, please.", interests: ["Comedy", "Writing", "Movies"] },
  { id: "p29", name: "Sara", age: 22, photo: w(90), place: "Manipal", bio: "Scuba certified. Ocean > mountains, fight me.", interests: ["Scuba", "Travel", "Photography"] },
  { id: "p30", name: "Yash", age: 23, photo: m(94), place: "DTU Delhi", bio: "Gym at 6am, gaming at 2am. Balance.", interests: ["Gym", "Gaming", "Anime"] },
  { id: "p31", name: "Anika", age: 21, photo: w(93), place: "Gurgaon", bio: "Learning Japanese so I can order ramen properly.", interests: ["Languages", "Ramen", "Travel"] },
  { id: "p32", name: "Neil", age: 26, photo: m(96), place: "Delhi", bio: "Jazz records and long walks in Lodhi Garden.", interests: ["Jazz", "Vinyl", "Walking"] },
];
