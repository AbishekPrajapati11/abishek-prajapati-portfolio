// The thinking behind the palettes. Colors are written as [lightness 0-100, strength 0-30, hue 0-360] (OKLCH).
// Each direction: [name, main color, accent color, why it fits].

export const BUSINESS = {
  tea: { name: 'Tea and coffee', line: 'Fresh tea, every morning', ways: [
    ['Milk tea', [48, 11, 50], [74, 15, 70], 'Brown and warm orange are the colors of the drink itself, so people can almost taste it.'],
    ['Tea garden', [42, 9, 150], [78, 14, 85], 'Leaf green points to where the tea grows. The gold is the brewed cup.'],
    ['Dark roast', [30, 5, 45], [66, 15, 50], 'Near-black brown says strong and roasted. One warm accent keeps it from feeling heavy.'],
    ['Copper kettle', [52, 13, 40], [38, 5, 200], 'Copper reminds people of the old tea shop. Slate blue cools it down.'] ] },
  food: { name: 'Restaurant and food', line: 'Cooked fresh, served hot', ways: [
    ['Chili and flour', [52, 20, 28], [82, 15, 82], 'Red and yellow are the colors of spice and hot food, and they are easy to spot from the street.'],
    ['Garden kitchen', [48, 11, 145], [68, 17, 45], 'Green says fresh ingredients. Carrot orange keeps it appetizing.'],
    ['Wood fire', [36, 8, 35], [70, 17, 55], 'Dark brown is the wood, orange is the flame. Good for grill, sekuwa and pizza.'],
    ['Pickle jar', [55, 11, 115], [55, 19, 30], 'Olive and red come from achar and pickles, so it feels homemade.'] ] },
  luxury: { name: 'Luxury and jewelry', line: 'Made by hand, made to last', ways: [
    ['Wine and gold', [30, 10, 18], [75, 9, 85], 'Deep wine works like a velvet box: it lets the gold shine without shouting.'],
    ['Black and champagne', [20, 1, 60], [82, 6, 85], 'Almost no color at all. The product becomes the only thing to look at.'],
    ['Emerald case', [34, 8, 165], [78, 8, 88], 'Emerald is a gemstone color, so it says precious without using black.'],
    ['Midnight silver', [27, 7, 265], [82, 1, 260], 'Dark blue with silver suits watches, diamonds and white gold.'] ] },
  beauty: { name: 'Beauty, salon and spa', line: 'Take an hour for yourself', ways: [
    ['Clay and rose', [58, 9, 25], [36, 7, 15], 'Close to skin and clay tones, so photos of people sit well on it.'],
    ['Steam and eucalyptus', [55, 6, 165], [78, 7, 50], 'Grey green feels like a quiet spa. Peach brings the skin back in.'],
    ['Berry gloss', [45, 17, 0], [80, 8, 15], 'Berry is a lipstick color: bold, clean and easy to remember.'],
    ['Night salon', [28, 5, 330], [76, 9, 60], 'Dark plum with warm metal suits evening makeup and hair.'] ] },
  fashion: { name: 'Fashion and clothing', line: 'New season, new cuts', ways: [
    ['Ink and signal', [22, 1, 270], [60, 22, 30], 'Black lets the clothes lead. One red mark makes the brand easy to spot.'],
    ['Indigo dye', [36, 12, 270], [80, 7, 80], 'Indigo is the color of denim and dyed cotton. Raw cotton beige goes with it.'],
    ['Dhaka weave', [48, 19, 22], [40, 9, 160], 'Red with deep green comes from Dhaka cloth, so it reads as Nepali at once.'],
    ['Soft tailoring', [45, 3, 60], [62, 11, 40], 'Quiet stone and rust stay in style longer than bright trends.'] ] },
  craft: { name: 'Handicraft and art', line: 'From our hands to yours', ways: [
    ['Newari brick', [47, 12, 33], [38, 5, 55], 'Brick and carved wood are the colors of old Bhaktapur and Patan.'],
    ['Thangka blue', [42, 13, 260], [78, 13, 83], 'Mineral blue and gold come straight from thangka painting.'],
    ['Lokta paper', [55, 6, 75], [45, 14, 28], 'Handmade paper beige feels natural. The red works like a stamp.'],
    ['Felt and wool', [58, 13, 350], [55, 10, 200], 'Dyed wool colors: strong but slightly soft, like felt balls.'] ] },
  travel: { name: 'Travel and trekking', line: 'Walk higher this year', ways: [
    ['High trail', [42, 9, 235], [70, 18, 50], 'Mountain blue with the orange of tents and jackets, which stays easy to see outdoors.'],
    ['Rhododendron', [50, 19, 12], [40, 8, 155], 'The national flower against forest green. Clearly Nepal, without a flag.'],
    ['Prayer flags', [45, 15, 255], [80, 15, 90], 'Blue and yellow come from prayer flags, so it feels like the trail.'],
    ['Dusty road', [55, 9, 60], [40, 8, 215], 'Mustang sand and a deep river blue. Good for quiet, slower trips.'] ] },
  hotel: { name: 'Hotel and homestay', line: 'Your room is ready', ways: [
    ['Evening lobby', [32, 6, 240], [78, 10, 78], 'Dark blue is calm and tidy. Warm yellow is the light left on for you.'],
    ['Garden stay', [45, 7, 150], [80, 7, 70], 'Green and linen feel open and restful.'],
    ['Terracotta home', [55, 11, 38], [35, 5, 180], 'Roof tile and dark leaf suit a homestay or courtyard hotel.'],
    ['Lake morning', [52, 8, 215], [76, 12, 60], 'Lake blue with sunrise orange suits a place with a view.'] ] },
  tech: { name: 'App and technology', line: 'Less work, more done', ways: [
    ['Clear blue', [52, 18, 258], [78, 15, 165], 'Blue is familiar in software, so people trust it quickly. Mint marks success and "done".'],
    ['Deep green', [42, 9, 165], [85, 16, 115], 'Green stands apart from all the blue apps, and lime makes buttons easy to find.'],
    ['Ink and coral', [26, 5, 275], [68, 18, 30], 'Dark ink keeps screens calm. Coral is saved for the one thing to press.'],
    ['Teal tool', [48, 9, 195], [76, 16, 65], 'Teal is between friendly and serious. Orange opposite it makes alerts and buttons clear.'] ] },
  finance: { name: 'Finance and accounting', line: 'Know where your money is', ways: [
    ['Ledger green', [44, 11, 158], [82, 14, 90], 'Green already means money and "going up" to most people.'],
    ['Bank blue', [36, 11, 258], [72, 10, 215], 'Dark blue is steady and serious, which is what people want near their money.'],
    ['Slate and copper', [38, 3, 240], [62, 12, 48], 'Grey is neutral, like a good accountant. Copper adds a human touch.'],
    ['Deep teal', [38, 7, 200], [80, 13, 80], 'Less common than blue, but just as calm.'] ] },
  health: { name: 'Health and clinic', line: 'Good care, close to home', ways: [
    ['Clean teal', [52, 10, 195], [75, 13, 40], 'Teal looks clean without feeling cold. Soft orange keeps it human.'],
    ['Calm blue', [50, 12, 240], [80, 10, 160], 'Light blue is calm, and mint says healthy.'],
    ['Herbal', [48, 10, 145], [80, 11, 95], 'Plant green suits ayurveda, pharmacy and natural care.'],
    ['Gentle care', [48, 9, 285], [78, 9, 20], 'Soft violet and pink suit child, mother and mental health care.'] ] },
  school: { name: 'School and training', line: 'Learn it by doing it', ways: [
    ['Blackboard', [36, 7, 160], [84, 15, 92], 'Board green and chalk yellow. Everyone knows this feeling.'],
    ['Uniform blue', [40, 13, 262], [62, 20, 28], 'Blue is tidy and serious, red marks what matters, like a teacher\'s pen.'],
    ['Bright desk', [55, 15, 245], [80, 16, 80], 'Clear blue and pencil yellow feel active and easy to read.'],
    ['Quiet library', [36, 7, 25], [76, 9, 80], 'Book-cover red and paper gold suit colleges and exam courses.'] ] },
  kids: { name: 'Kids and toys', line: 'Play first, tidy up later', ways: [
    ['Building blocks', [58, 18, 252], [82, 17, 88], 'Clear, simple colors that small children can already name.'],
    ['Fruit bowl', [64, 19, 38], [66, 16, 145], 'Orange and green, like fruit. Cheerful for boys and girls alike.'],
    ['Sea and sand', [60, 11, 215], [80, 13, 70], 'Softer than usual kids colors, so parents like it on the wall too.'],
    ['Berry jam', [55, 18, 5], [80, 13, 195], 'Pink red with aqua is playful, not only "for girls".'] ] },
  nature: { name: 'Farm, organic and eco', line: 'Grown here, sold here', ways: [
    ['Leaf and soil', [46, 11, 142], [44, 7, 50], 'Green and brown: the plant and the ground it came from.'],
    ['Mustard field', [76, 15, 95], [42, 9, 140], 'Yellow mustard fields with green stems. Very easy to see on a shelf.'],
    ['Honest paper', [50, 5, 80], [48, 11, 145], 'Unbleached paper tones look simple and not overdone.'],
    ['Rice terrace', [52, 11, 130], [80, 11, 90], 'Fresh green and ripe grain, from planting to harvest.'] ] },
  build: { name: 'Construction and hardware', line: 'Built right the first time', ways: [
    ['Safety yellow', [84, 17, 90], [24, 1, 260], 'Yellow and black are used for machines and warnings, so they look strong and easy to see.'],
    ['Steel blue', [40, 7, 245], [70, 18, 52], 'Steel with helmet orange. Clean enough for engineers.'],
    ['Raw concrete', [45, 1, 250], [58, 20, 32], 'Grey is the material. Red shows up on boards and trucks.'],
    ['Fired brick', [48, 13, 35], [30, 3, 250], 'Brick red with dark steel suits builders and home makers.'] ] },
  home: { name: 'Furniture and interior', line: 'Rooms that feel like yours', ways: [
    ['Walnut room', [38, 6, 50], [62, 7, 145], 'Wood first, with a plant beside it. The way a nice room looks.'],
    ['Plaster and clay', [60, 9, 45], [36, 4, 210], 'Warm wall tones that don\'t fight with product photos.'],
    ['Deep olive', [42, 6, 115], [74, 10, 70], 'Olive is calm and grown-up, and brass goes well with it.'],
    ['Nordic blue', [45, 5, 235], [76, 11, 65], 'Greyed blue with light wood suits simple, modern pieces.'] ] },
  sport: { name: 'Gym and sports', line: 'One more set', ways: [
    ['Black and volt', [20, 1, 120], [90, 20, 118], 'The strongest contrast there is. It reads from far and in motion.'],
    ['Team red', [50, 21, 27], [24, 2, 260], 'Red is energy and competition. Black keeps it tough.'],
    ['Track blue', [48, 18, 258], [72, 19, 50], 'Blue and orange are opposites, so jerseys and numbers stand out.'],
    ['Court green', [40, 9, 158], [92, 13, 108], 'Cricket ground and tennis ball. Fresh, and not another red gym.'] ] },
  help: { name: 'NGO and community', line: 'Small steps, taken together', ways: [
    ['Common ground', [44, 9, 170], [74, 15, 58], 'Green blue is calm and fair. Orange brings warmth to the people in it.'],
    ['Open hand', [52, 14, 40], [42, 9, 240], 'Warm orange feels human, blue keeps it serious enough for reports.'],
    ['Clear water', [48, 12, 235], [80, 12, 90], 'Water and sunlight suit health, water and climate work.'],
    ['Marigold welcome', [74, 17, 65], [38, 9, 20], 'Marigold is used to welcome people in Nepal, so it says "come in".'] ] },
  dashain: { name: 'Dashain and Tihar offer', line: 'Festival prices, this week', ways: [
    ['Tika and jamara', [48, 20, 26], [80, 16, 110], 'Red tika and yellow green jamara. Nobody needs to be told it is Dashain.'],
    ['Marigold night', [72, 18, 62], [32, 11, 300], 'Tihar marigold against a dark evening sky, like lamps outside the house.'],
    ['Makhamali', [42, 17, 335], [80, 16, 75], 'The purple of the makhamali garland with marigold: Bhai Tika colors.'],
    ['Diyo light', [30, 9, 25], [82, 15, 78], 'Dark red like clay, gold like the flame. Good for premium offers.'] ] },
};

// [name, lightness change, strength multiplier, turn the accent warmer (+) or cooler (-)]
export const MOOD = {
  calm: ['Calm', 4, 0.72], bold: ['Bold', 0, 1.25], elegant: ['Elegant', -7, 0.75], playful: ['Playful', 6, 1.2], fresh: ['Fresh', 6, 1.05],
  serious: ['Serious', -6, 0.8], earthy: ['Earthy', -2, 0.7], modern: ['Modern', 0, 1.1], vintage: ['Vintage', 1, 0.62],
};
export const PRICE = { any: ['Any', 0, 1], low: ['Budget', 4, 1.15], mid: ['Everyday', 0, 1], high: ['Premium', -5, 0.88], top: ['Top luxury', -9, 0.72] };
export const AUDIENCE = {
  all: ['Everyone', 0, 1, 7], kids: ['Children', 5, 1.15, 7], young: ['Young adults', 1, 1.12, 7], pro: ['Professionals', -3, 0.88, 7], old: ['Older people', -3, 1, 10],
};
export const HARMONY = {
  best: ['Our pick', null, 'The accent chosen for this direction.'], same: ['One color', 0, 'Light and dark versions of one color. The safest and calmest choice.'],
  near: ['Neighbors', 38, 'Colors next to each other on the wheel. Soft and natural.'], opposite: ['Opposites', 180, 'Colors across the wheel. The accent stands out the most.'],
  split: ['Near opposites', 150, 'Almost opposite, so there is contrast without a fight.'], third: ['Three-way', 120, 'Evenly spaced on the wheel. Lively, so keep one color in charge.'],
};
export const AVOID = { red: ['Red', 5, 40], orange: ['Orange', 40, 72], yellow: ['Yellow', 72, 112], green: ['Green', 112, 178], blue: ['Blue', 178, 280], purple: ['Purple', 280, 338], pink: ['Pink', 338, 365] };

// Versions of a direction. The idea stays the same; each one changes one thing, for a reason.
export const LOOK = {
  base: ['As planned', 'The direction in its normal form.'],
  vivid: ['Vibrant', 'The same colors at full strength. For young brands, offers, sports and anything seen while scrolling.'],
  funky: ['Funky', 'The main color of this business meets an accent nobody expects from it. For cafes, music, streetwear and brands that want to be talked about.'],
  light: ['Lighter', 'The main color is lighter, so it feels more open. Good for summer, young brands and small screens.'],
  deep: ['Deeper', 'The main color is darker. It feels more expensive and white text reads better on it.'],
  soft: ['Softer', 'Both colors are toned down, so photos and products stay in front.'],
  swap: ['Swapped', 'The accent leads and the main color supports. Same family, but it looks different next to competitors.'],
  warm: ['Warmer accent', 'The accent moves toward orange, so it feels closer and more human.'],
  cool: ['Cooler accent', 'The accent moves toward blue, so it feels calmer and cleaner.'],
  tone: ['One family', 'The accent is a light or dark version of the main color. The quietest and safest version.'],
};

export const USE = { brand: 'Logo and brand', web: 'Website or app', social: 'Social media posts', poster: 'Poster and banner', pack: 'Packaging', event: 'Event and invitation' };
export const PRINTED = new Set(['poster', 'pack', 'event']);

// What each color is for, how much of the design it should cover, and where to put it.
export const ROLE = {
  bg: ['Background', 55], main: ['Main color', 20], text: ['Text', 10], accent: ['Accent', 5], soft: ['Soft tint', 6], deep: ['Deep shade', 4], second: ['Second accent', 3], line: ['Lines', 2],
};
export const WHERE = {
  brand: { bg: 'Paper, letterhead, the empty space around the logo', main: 'The logo, signboard and business card back', text: 'Names, addresses and all reading text', accent: 'One small detail: a stamp, a line, a key word', soft: 'Folders, stickers and quiet panels', deep: 'Logo on dark, uniforms and covers', second: 'Special editions and small icons', line: 'Thin lines on forms and cards' },
  web: { bg: 'Page background', main: 'Header, links and selected items', text: 'Headings and paragraphs', accent: 'Only the button you want people to press', soft: 'Cards, form fields and notices', deep: 'Footer and the main color when pressed', second: 'Tags, charts and new badges', line: 'Borders and dividers' },
  social: { bg: 'Post background on most days', main: 'Full background for big news', text: 'Headline and caption text', accent: 'Price, date or offer. One per post', soft: 'Quote posts and carousel inside pages', deep: 'Last slide and dark posts', second: 'Icons and story stickers', line: 'Frames and table lines' },
  poster: { bg: 'The open space that lets the headline breathe', main: 'The big shape or picture area', text: 'Headline and details', accent: 'Date, price or one word', soft: 'Info box behind small text', deep: 'Bottom strip with address and sponsors', second: 'A small shape for balance', line: 'Lines between details' },
  pack: { bg: 'Front of the pack', main: 'Lid, top band or the whole pack', text: 'Product name, weight and ingredients', accent: 'Flavor name or seal', soft: 'Inside of the box and back label', deep: 'Bottom and sides, where dirt shows', second: 'A second flavor or size', line: 'Tables and cut lines' },
  event: { bg: 'Invitation paper', main: 'Cover, stage backdrop and envelope', text: 'Names, time and place', accent: 'Date, seal or ribbon', soft: 'Inside page and menu', deep: 'Backdrop edges and standees', second: 'Flowers, lights and table cards', line: 'Borders and small ornaments' },
};
