/* One park per block:
   name | NPS code | what's special | best months (Jan Feb ...)
   spring | summer | fall | winter      (* marks a best season)
   Earth Trekkers page | extra blog label=address | ...
   More Than Just Parks links are built from the park name. */
const GUIDE_TEXT=`Acadia|acad|Granite peaks that drop straight into the Atlantic. From early October to early March, Cadillac Mountain is one of the first places in the country to see the sunrise.|Jun Jul Aug Sep Oct
Quiet trails and spring birds, though it can be muddy and some roads open late|*Long days for ocean swims, carriage roads and tide pools; the busiest season|*Fiery leaves, usually best around mid-October|Snowy carriage roads for skiing and very few people
acadia-national-park
American Samoa|npsa|The only US national park south of the equator, with rainforest, coral reef and giant fruit bats, on land leased from local villages.|Jun Jul Aug Sep
Warm and wet, easing toward the dry season by May|*The dry season: calmer weather for hiking and snorkeling|*Still fairly dry in September, with humpback whales offshore|Hot, humid and rainy, with a chance of tropical storms
things-to-do-national-park-of-american-samoa
Arches|arch|More than 2,000 natural stone arches, the densest collection on Earth.|Apr May Sep Oct
*Mild hiking weather and desert wildflowers|Very hot by midday; go at sunrise or after dark for the stars|*Comfortable days and golden light|Cold and quiet, with a chance of snow on red rock
arches-national-park
Badlands|badl|Striped hills holding one of the world’s richest beds of fossil mammals, beside prairie with bison and rare black-footed ferrets.|Apr May Sep Oct
*Green prairie, baby bison and mild days|Hot, with big thunderstorms and great stargazing|*Cooler, calmer and good for wildlife|Cold and windy, but you may have it to yourself
badlands-national-park
Big Bend|bibe|Desert, a whole mountain range and Rio Grande canyons in one park, under some of the darkest skies in the lower 48.|Jan Feb Mar Apr Oct Nov Dec
*Desert blooms and bird migration; March is busy|Dangerously hot in the desert; the Chisos Mountains are cooler|*Warm days, cooler nights and good river trips|*Mild hiking days and brilliant stars
big-bend-np
Biscayne|bisc|About 95% water: coral reefs, mangroves, shipwrecks and small islands within sight of Miami.|Jan Feb Mar Apr Dec
*Warm, drier and often clear for snorkeling|Warm, calm water, with heat, mosquitoes and storms|Peak hurricane season, improving by November|*Dry, sunny and nearly bug-free
best-things-to-do-in-biscayne-national-park
Black Canyon of the Gunnison|blca|A canyon so steep and narrow that parts of it get little sun. The Painted Wall, at 2,250 feet, is Colorado’s tallest cliff.|May Jun Jul Aug Sep Oct
*Cool rim walks and wildflowers by late spring|*Everything is open; warm rims and very dark skies|*Golden oak and aspen with fewer people|Skiing and snowshoeing along the snowy South Rim
black-canyon-of-the-gunnison-national-park
Bryce Canyon|brca|The largest concentration of hoodoos, or stone spires, anywhere on Earth.|Jan Feb Apr May Sep Oct
*Cool hiking, with some snow lingering early|Pleasant at 8,000 feet while other Utah parks bake; afternoon storms|*Crisp days, clear nights and fewer people|*Snow on orange spires, one of the best winter sights in the parks
bryce-canyon-national-park
Canyonlands|cany|The Colorado and Green rivers carve it into separate worlds: big views at Island in the Sky, spires in the Needles and the remote Maze.|Apr May Sep Oct
*Ideal for hiking, biking and four-wheel-drive roads|Hot with little shade; sunrise at Mesa Arch still delivers|*Steady weather for long trails and river trips|Quiet and cold, with snow-dusted canyons
canyonlands-national-park
Capitol Reef|care|A nearly 100-mile wrinkle in the Earth’s crust, with pioneer orchards where you can pick fruit in season.|Apr May Sep Oct
*Orchard blossoms and mild hiking|Hot, but fruit is ripening; watch for flash floods|*Apple season, cooler canyons and gold cottonwoods|Very quiet, with cold, clear days
capitol-reef-national-park
Carlsbad Caverns|cave|The Big Room is North America’s largest single cave chamber by volume. On warm-season evenings, bats pour out of the entrance.|May Jun Jul Aug Sep
*Bats return and the desert blooms|*Peak bat season, and the cave stays about 56°F|*Bats usually stay into October, with fewer people|No bats, but the calmest time for the cave itself
things-to-do-in-carlsbad-caverns
Channel Islands|chis|Five wild islands off Southern California, home to a small island fox found nowhere else.|Apr May Jun Jul Aug Sep Oct
*Green hills, wildflowers and seabird chicks|*Best for kayaking and snorkeling, and blue whales pass by|*Warmest, clearest water and calmer seas|Gray whales migrate past; boat crossings can be rough
one-day-in-channel-islands
Chiricahua|chir|A maze of balanced rocks and spires left by a giant volcanic eruption about 27 million years ago. It became the 64th national park in October 2026.|Mar Apr May Oct Nov
*Mild hiking and spring bird migration|Hot, then dramatic monsoon storms; birding is excellent|*Clear, comfortable days for the long rock trails|Quiet, with cold nights and occasional snow
|Hike With Ryan: first-timer’s trail guide=https://hikewithryan.com/chiricahua-hikes/|National Park Trekkers: the newest park=https://nationalparktrekkers.com/guides/chiricahua-newest-national-park/
Congaree|cong|The largest remaining old-growth bottomland hardwood forest in the Southeast, with some of the tallest trees in the East.|Apr May Oct Nov
*Mild paddling; fireflies flash in sync for a couple of weeks, usually mid-May to mid-June|Hot, humid and full of mosquitoes|*Drier trails and color that peaks around early November|Cool and bug-free, though floods can cover the trails
one-day-in-congaree-national-park
Crater Lake|crla|The deepest lake in the US, 1,943 feet, filling a volcano that collapsed about 7,700 years ago.|Jul Aug Sep
Deep snow lingers and most roads stay closed|*Rim Drive usually opens fully by July; wildflowers and the bluest water|*Clear, quiet September days before the snow returns|Snowshoeing above the lake, when clouds allow a view
crater-lake-national-park
Cuyahoga Valley|cuva|Waterfalls, a historic canal path and a scenic railroad, all between Cleveland and Akron.|May Jun Jul Aug Sep Oct
*Wildflowers and full waterfalls|*Leafy trails and long days for biking the Towpath|*Fall color, usually best in mid to late October|Frozen falls, sledding and cross-country skiing
best-things-to-do-in-cuyahoga-valley-national-park
Death Valley|deva|The hottest, driest and lowest national park. Badwater Basin sits 282 feet below sea level.|Jan Feb Mar Nov Dec
*Warm days, and rare superblooms after wet winters|Life-threatening heat; stay near your car and out of the low valley|*Good from November, once the heat breaks|*The best hiking weather, with snow on the high peaks
death-valley-national-park
Denali|dena|North America’s tallest mountain, 20,310 feet, above six million acres of wild land with a single road.|Jun Jul Aug
Quiet; the park is waking up and the snow is melting|*Long daylight, wildlife and the main visitor season|*Red and gold tundra in late August and early September|Sled dogs, northern lights and deep cold
denali-np
Dry Tortugas|drto|A huge brick fort on a tiny island 70 miles past Key West, reached only by boat or seaplane.|Mar Apr May
*Calmer seas, great snorkeling and huge numbers of nesting birds|Flat, warm water, with storm risk rising|Peak hurricane season, better by November|Cooler and less crowded, but windy crossings can be rough
dry-tortugas-national-park
Everglades|ever|The largest subtropical wilderness in the US, and the only place where alligators and crocodiles live side by side in the wild.|Jan Feb Mar Dec
*Early spring is dry, with animals gathered at the water|Hot, wet and buggy, with towering storm clouds|Stormy, then much better from late November|*The dry season: few bugs and the best wildlife watching
one-day-in-everglades-national-park
Gates of the Arctic|gaar|The northernmost US national park, with no roads and no trails at all.|Jul Aug
Snowy and hard to reach|*Endless daylight for hiking and river trips; expect mosquitoes|*Brief gold and red tundra, fewer bugs and early auroras|Extreme cold and darkness, for experts only
|Lost With Lydia: how to visit both Arctic parks=https://www.lostwithlydia.com/destinations/usa/ak/How-to-Visit-Gates-of-the-Arctic-and-Kobuk-Valley/
Gateway Arch|jeff|The world’s tallest arch at 630 feet, with a tram to the top, in the smallest national park.|Apr May Sep Oct
*Mild days for the riverfront and downtown|Hot and busy, with long evenings|*Comfortable and clear, with color in the park|Cold but calm, and the museum is indoors
how-to-visit-gateway-arch-national-park-st-louis
Glacier|glac|Carved peaks, bright lakes and the 50-mile Going-to-the-Sun Road over the Continental Divide.|Jul Aug Sep
Low-level hikes, and biking closed parts of the road|*The whole road is usually open from early July; wildflowers and high trails|*September is quieter, with gold larches in October|Snowshoeing and silence around Lake McDonald
glacier-national-park
Glacier Bay|glba|Glaciers that crash into the sea, in a bay that was solid ice about 250 years ago.|Jun Jul Aug
Whales start returning in May, with fewer boats|*Humpbacks, calving glaciers and the full boat season|Early September is quiet but wet|Nearly everything is closed
|The Points Guy: beginner’s guide=https://thepointsguy.com/guide/glacier-bay-national-park-guide
Grand Canyon|grca|277 miles long and about a mile deep, showing nearly two billion years of rock.|Jan Feb Apr May Oct Nov
*Mild rim weather and good inner-canyon hiking|Busy, and dangerously hot below the rim; the North Rim is cooler|*Fewer people and great hiking weather|*Snow on red cliffs and a peaceful South Rim
grand-canyon-national-park
Grand Teton|grte|Peaks that rise about 7,000 feet straight off the valley floor, with no foothills in the way.|May Jun Jul Aug Sep
*Bears, baby animals and snowy peaks in May|*Lakes, wildflowers and high trails|*Gold aspens and bugling elk in September|Skiing, snowshoeing and moose in the sagebrush
grand-teton-national-park
Great Basin|grba|Bristlecone pines thousands of years old, marble caves and some of the darkest skies in the country.|Jul Aug Sep Oct
Cave tours and quiet lower trails; high roads still snowy|*Alpine lakes, ancient trees and the Milky Way|*Golden aspens and crisp, clear nights|Caves and snowshoeing with hardly anyone around
|Hike Bike Travel: things to do=https://hikebiketravel.com/things-to-do-in-great-basin-national-park
Great Sand Dunes|grsa|The tallest dunes in North America, around 740 feet, against snowy mountains.|May Jun Sep Oct
*Medano Creek usually peaks in late May, making a beach at the dunes|Sledding at dawn or dusk, because midday sand can burn feet|*Mild days and gold aspens nearby|Snow-streaked dunes and very dark skies
best-things-to-do-great-sand-dunes
Great Smoky Mountains|grsm|The most visited national park, known for misty ridges, more than 1,500 kinds of flowering plants and an amazing number of salamanders.|Apr May Oct Nov
*Wildflowers, and fireflies that flash together around late May or June|Cool streams and high trails; busy|*Weeks of color, from the peaks in early October down to the valleys in November|Bare trees open up the views, with fewer people
great-smoky-mountains-np
Guadalupe Mountains|gumo|An ancient fossil reef turned mountain range, with the highest point in Texas at 8,751 feet.|Mar Apr Oct Nov
*Good hiking and desert blooms, but very windy|Hot, with afternoon storms|*McKittrick Canyon’s maples, usually best in late October or early November|Quiet and clear, with strong winds and some snow
guadalupe-mountains-national-park
Haleakalā|hale|Sunrise above the clouds from a 10,023-foot volcano, plus waterfalls on the coast below.|Apr May Sep Oct
*Drier weather and fewer people|Warm coast and clear summit mornings; busy|*Quiet, with good stargazing|Whales offshore, with a cold and sometimes wet summit
best-things-to-do-in-haleakala-national-park
Hawaiʻi Volcanoes|havo|Home to Kīlauea and Mauna Loa, two of the world’s most active volcanoes. Whether you see lava depends on the day.|Apr May Sep Oct
*Mild weather and fewer people|Drier coastal hiking; busier|*Comfortable, with lighter crowds|Cool and rainy at the summit, busy at the holidays
best-things-to-do-in-hawaii-volcanoes-national-park
Hot Springs|hosp|A national park in a city, where 47 springs come out at about 143°F and you can bathe in a historic bathhouse.|Mar Apr Oct Nov
*Blossoms and mild trail weather|Hot and humid; hike early|*Fall color on the ridges, often best in early November|A hot soak feels best now
|Bearfoot Theory: trails and bathhouses=https://bearfoottheory.com/hot-springs-national-park-travel-guide/
Indiana Dunes|indu|15 miles of Lake Michigan beach and dunes, with more than 1,100 native plant species.|May Jun Jul Aug Sep Oct
*Wildflowers and a big bird migration in May|*Beach season, best on weekdays|*Warm lake, then October color|Shelf ice on the shore and snowshoeing; stay off the ice
best-things-to-do-in-indiana-dunes
Isle Royale|isro|A roadless island in Lake Superior where scientists have followed wolves and moose since 1958.|Jul Aug Sep
Opens in mid-April; cold, quiet and buggy by June|*Best weather for backpacking and paddling|*September has fewer bugs and early color; closes November 1|Closed to visitors
|Adventures of A+K: things to do=https://adventuresofaplusk.com/things-to-do-isle-royale-national-park/
Joshua Tree|jotr|Where the Mojave and Colorado deserts meet, full of spiky trees, giant boulders and stars.|Feb Mar Apr Oct Nov Dec
*Wildflowers and great climbing; very busy|Very hot; best at night for the Milky Way|*Warm days and cool nights for camping|*Mild days for hiking and climbing, with cold nights
best-things-to-do-in-joshua-tree-national-park
Katmai|katm|Brown bears catch salmon at Brooks Falls, near a valley buried by the largest eruption of the 20th century.|Jul Sep
Few services, and bears are just emerging|*July is the time to see bears fishing at the falls|*September’s bears are at their fattest, with fewer people|Largely shut down and hard to reach
katmai-np
Kenai Fjords|kefj|Nearly 40 glaciers flow from the Harding Icefield, some of them right into the sea.|Jun Jul Aug
Gray whales pass by and boat tours begin|*Full-day glacier cruises, whales, puffins and icefield hikes|Early September is quieter and rainy|Snowy and quiet; the glacier road closes to cars
kenai-fjords-np
Kings Canyon|seki|One of the deepest canyons in the country, plus the General Grant Tree, one of the largest trees on Earth.|Jun Jul Aug Sep Oct
Waterfalls surge; the canyon road usually opens in late April|*High Sierra backpacking and river swimming holes|*Quiet, mild days before the canyon road closes|Snowshoeing among the sequoias at Grant Grove
one-day-itinerary-kings-canyon-and-sequoia-national-parks
Kobuk Valley|kova|The largest active sand dunes in the Arctic, crossed by caribou on their long migration.|Jul Aug Sep
Frozen, with travel by snowmachine or ski plane|*Flights to the dunes, rivers and nonstop daylight|*Gold tundra in early September, and possibly caribou|Bitter cold and very little daylight
|Quirky Travel Guy: visiting the dunes=https://quirkytravelguy.com/kobuk-valley-national-park-alaska/|Lost With Lydia: how to visit both Arctic parks=https://www.lostwithlydia.com/destinations/usa/ak/How-to-Visit-Gates-of-the-Arctic-and-Kobuk-Valley/
Lake Clark|lacl|Volcanoes, turquoise lakes and coastal brown bears, with no roads in. Dick Proenneke’s hand-built cabin is here.|Jun Jul Aug Sep
Ice breaking up; few visitors|*Bear watching, fishing and paddling|*Early September has gold tundra and fewer bugs|Frozen and remote
lake-clark-national-park
Lassen Volcanic|lavo|One of the few places with all four types of volcano, plus boiling mud pots and steaming vents.|Jul Aug Sep
Deep snow; the main road is closed|*Highway usually fully open by July; wildflowers and peak hikes|*Clear, quiet days until the snow arrives|Snowshoeing near the steam vents
lassen-volcanic-national-park
Mammoth Cave|maca|The longest known cave system in the world, with more than 420 miles mapped.|Apr May Sep Oct
*Wildflowers above ground, tours below|The cave stays in the mid-50s°F while it is hot outside; book tours early|*Color on the trails and lighter crowds|Quieter tours, and the cave feels warm
how-to-plan-your-visit-mammoth-cave-national-park
Mesa Verde|meve|About 600 cliff dwellings built by Ancestral Pueblo people, including Cliff Palace, the largest in North America.|Jun Jul Aug Sep Oct
Quieter, with tours usually starting in May|*The most ranger tours and open sites|*Cooler days and fall color, with tours into October|Snowy views of the cliffs and little else open
best-things-to-do-in-mesa-verde-national-park
Mount Rainier|mora|A 14,410-foot active volcano with more glacier ice than any other peak in the lower 48.|Jul Aug Sep
Waterfalls and lower forests; deep snow up high|*Famous wildflower meadows, usually best from late July to mid-August|*Red huckleberry slopes and fewer people in September|Snow play and snowshoeing at Paradise
mount-rainier-national-park
New River Gorge|neri|World-class rafting and climbing under a bridge 876 feet high, on one of the oldest rivers in North America.|Apr May Jun Jul Aug Oct
*High water for rafting and redbud blooms|*Warm-water rafting and long days|*October color, and Bridge Day on the third Saturday|Quiet trails and icy waterfalls
new-river-gorge-national-park-itinerary
North Cascades|noca|More than 300 glaciers, the most in the US outside Alaska, just hours from Seattle.|Jul Aug Sep Oct
Lower trails and waterfalls; the mountain highway usually reopens around May|*High trails melt out and the lakes turn turquoise|*Golden larches in late September and October|The highway closes; eagles gather along the Skagit River
north-cascades-national-park
Olympic|olym|Rainforest, wild beaches and glacier-capped peaks in a single park.|Jul Aug Sep
Lush, dripping rainforest and good waterfalls|*The driest season for beaches, ridges and rainforest|*September is mild; elk bugle in the Hoh|Coastal storm watching and snow at Hurricane Ridge
olympic
Petrified Forest|pefo|Trees turned to colorful stone over 200 million years ago, and the only park with a stretch of old Route 66.|Apr May Sep Oct
*Mild, though windy|Hot, with colorful skies in monsoon season|*Comfortable, quiet and clear|Sometimes snow on the Painted Desert
petrified-forest-one-day-itinerary-travel-guide
Pinnacles|pinn|The remains of an old volcano, with boulder caves and rare California condors overhead.|Feb Mar Apr Oct Nov
*Wildflowers and climbing; busy weekends|Very hot; stick to early mornings|*Cooler from mid-October, with good condor watching|*Mild hiking, green hills and few people
pinnacles-national-park
Redwood|redw|The tallest trees on Earth, some over 350 feet, next to a wild Pacific coast.|May Jun Jul Aug Sep
*Rhododendrons bloom among the giants in May and June|*Driest months, with morning fog; the busiest time|*Often sunny, and the elk are bugling|Rainy, moody and nearly empty
redwood-national-park
Rocky Mountain|romo|Trail Ridge Road climbs to 12,183 feet, the highest continuous paved road in the country.|Jul Aug Sep
Snow up high, wildlife down low; the road usually opens in late May|*Alpine wildflowers and high peaks|*Bugling elk and gold aspens in September|Snowshoeing, sledding and quiet valleys
rocky-mountain-national-park
Saguaro|sagu|Forests of giant cactus on both sides of Tucson. A saguaro can live 150 years or more.|Jan Feb Mar Apr Nov Dec
*Desert flowers, with saguaros blooming from late April|Extreme heat, then dramatic monsoon sunsets|*Pleasant from late October|*The best hiking weather
best-things-to-do-in-saguaro-national-park
Sequoia|seki|Home of the General Sherman Tree, the largest tree on Earth by volume.|Jun Jul Aug Sep Oct
Waterfalls and foothill flowers; snow in the big trees|*Everything is open, with cool air among the giants|*Quieter, with crisp days|Snow on red trunks; carry tire chains
one-day-itinerary-kings-canyon-and-sequoia-national-parks
Shenandoah|shen|105 miles of Skyline Drive along the Blue Ridge, 75 miles from Washington, DC.|Apr May Oct
*Wildflowers and full waterfalls|Cooler than the valleys, with deep green forest|*Famous color, usually best from mid-October to early November|Clear long views; the drive can close for snow
shenandoah-national-park
Theodore Roosevelt|thro|Painted badlands with bison and wild horses, where Roosevelt ranched before he was president.|May Jun Jul Aug Sep
*Green hills and newborn animals in May|*Long days for wildlife and stargazing|*Cooler days, bugling elk and golden cottonwoods|Stark, cold and quiet, with some roads closed
best-things-to-do-in-theodore-roosevelt-national-park
Virgin Islands|viis|White beaches, coral gardens and old sugar mills across more than half of the island of St. John.|Jan Feb Mar Apr Dec
*Warm and calmer, with fewer people after April|Hot, calm water, with storm season building|Peak hurricane season and some closures|*Dry, sunny and busy
virgin-islands-national-park
Voyageurs|voya|A maze of lakes along the Canadian border, about 40% water, where you travel by boat and may see the northern lights.|Jan Feb Jun Jul Aug Sep
Fishing season opens in May; cool and quiet|*Boating, camping by boat and swimming|*Color in September, with fewer bugs and boats|*Ice roads, snowmobiling and long, dark aurora nights

White Sands|whsa|The world’s largest gypsum dune field: 275 square miles of sand that stays cool underfoot.|Mar Apr Oct Nov
*Warm days, though spring can be windy|Hot; come for sunset and full-moon evenings|*Mild, clear and calm|Cool, quiet and bright, and great for photos
best-things-to-do-in-white-sands-national-park
Wind Cave|wica|A cave known for boxwork, a rare honeycomb formation, with bison grazing on the prairie above.|May Jun Jul Aug Sep
*Newborn bison and green prairie|*The most cave tours; come early in the day|*Elk bugling and smaller crowds|Few visitors and a cave that stays about 54°F
wind-cave-national-park
Wrangell–St. Elias|wrst|The largest national park, bigger than Switzerland, with nine of the 16 highest US peaks and an abandoned copper mill town.|Jun Jul Aug
Rough roads and melting snow|*The time for McCarthy, Kennecott and glacier walks|*Early September color before services close|Remote and very cold, for experts
wrangell-st-elias-national-park
Yellowstone|yell|The first national park, set aside in 1872, with about half of the world’s active geysers.|Jan Feb May Jun Sep
*Bears and newborn bison; roads open in stages|Everything is open, and it is the busiest time|*Elk bugling in September and fewer people|*Snowcoach trips to steaming geysers, and wolf watching
yellowstone-national-park
Yosemite|yose|Granite giants like Half Dome and El Capitan, and one of the tallest waterfalls in North America.|Feb Apr May Jun Sep Oct
*Waterfalls at full power, peaking in May|*High country and Tioga Road usually open; very busy valley|*Quieter, with gold leaves and warm afternoons|*Snowy valley, and February’s glowing Horsetail Fall if conditions line up
yosemite
Zion|zion|Red cliffs up to 2,000 feet high, a river you can hike in, and the famous climb to Angels Landing.|Mar Apr May Oct Nov
*Green canyon and waterfalls; the Narrows may close with snowmelt|Hot and crowded, best for the Narrows; watch for flash floods|*Great hiking, with gold cottonwoods in early November|*Quiet, cool trails and sometimes snow on red rock
zion-national-park
Cahokia Mounds||The largest settlement north of Mexico before Columbus. Climb 100-foot Monks Mound at this UNESCO World Heritage Site.|Apr May Sep Oct
*Mild days for the trails and the climb|Hot, with little shade|*Comfortable, with clear views to St. Louis|Quiet and cold; the grounds are still open
|Travel Update: visiting Cahokia=https://travelupdate.com/visiting-cahokia-mounds-a-unesco-world-heritage-site|Todd Smith: hiking the site=https://medium.com/@toddsmith3019/hiking-at-cahokia-mounds-near-collinsville-f6611e86acb6`;
const GUIDE={};
{const L=GUIDE_TEXT.split('\n');for(let i=0;i<L.length;i+=3){
  const [name,code,special,months]=L[i].split('|'),[et,...more]=L[i+2].split('|');
  GUIDE[name]={code,special,months:months.split(' '),seasons:L[i+1].split('|').map(t=>({best:t[0]==='*',text:t.replace('*','')})),et,more:more.map(m=>m.split(/=(.+)/))};
}}
