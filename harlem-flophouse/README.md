# The Harlem Flophouse: website redesign concept

A spec redesign for **The Harlem Flophouse**, a guesthouse in an 1890s townhouse at 242 West 123rd Street, Harlem, New York.
It's a static page: open `index.html` in a browser. There's no build step and nothing to install.

```
harlem-flophouse/
  index.html      the page
  styles.css      tokens, layout, phone layout, reduced-motion fallbacks
  main.js         motion, the arrival checker and the live Harlem clock (no libraries)
  assets/         archive photographs and film (credited), credits.json
  assets/house/   the hotel's own room photographs, taken from harlemflophouse.com
```

## Why this business

I screened about 12 independent NYC hotels, inns and B&Bs found through travel guides and listings
(Chelsea Pines Inn, Washington Square Hotel, Mount Morris House, Akwaaba Mansion, Lefferts Manor, Harlem 144,
Sugar Hill Harlem Inn, Saint Nicholas Inn, At Home in Brooklyn and others). Several had dead, parked or
hijacked domains. Among the live sites, The Harlem Flophouse had the biggest gap between how good the place is
and how weak its website is.

**What guests think:** about 4.7★ from 134 Google reviews, as mirrored by a third-party listing (Atly); 4.5/5 on Engine
(127 reviews); 8.8–9.1 on Momondo and HotelsCombined (200+ reviews). The press has covered it too: Time Out,
Lonely Planet, Frommer's.

**What's wrong with harlemflophouse.com today** (checked December 2026 at 1440px and 390px):

| Problem | Effect |
| --- | --- |
| No booking button, photo or price on the first screen, just a repeating wallpaper image and a wall of text | Visitors can't tell how to book or what the rooms look like |
| The page scrolls sideways on phones | Most hotel traffic is mobile |
| The Rooms page has only a small slideshow with prev/next arrow images, and no room details or text | Rooms can't be compared, and search engines have nothing to index |
| Images on the Attractions page load from a raw IP address over `http://` | Broken or blocked as mixed content |
| Twitter and Foursquare icons, and a security policy about "VeriSign green address bars" and a booking engine it no longer uses (SuperINN) | Looks abandoned |
| Its strongest assets are hidden: the 1917 story, rooms named for Monk, Cozy Cole, Corky Hale, Chester Himes and Ellington, live music in the parlour, Phoebe the cat | The site has no hook |

## The redesign

**Idea:** the rooms are named for people who made Harlem's sound, so the page works like a show bill.
A sentence stays pinned while the line-up changes underneath it.

- **Hero:** "Rooms in Harlem, / since 1917." is split around a strip of real room photos. As you scroll, the strip
  moves through the sentence.
- **Who the rooms are named for:** a pinned sentence, with William Gottlieb's 1940s photos of Monk and Cozy Cole
  and a portrait of Chester Himes scrolling past it.
- **History:** 1917, the Great Migration, what "flophouse" meant in the Harlem Renaissance, and René Calvo's 2000
  restoration. Beside it is a muted loop of an 1899 Edison film of the elevated railway uptown.
- **Rooms:** each room gets a full-screen close-up of its own detail (tin ceiling, beams, woodwork, fireplace) and a
  card with the whole room and a "Book the …" button. The card moves one column right for each room.
- **The Ellington:** the one room with a private bath and the only one guests can book by name.
- **Details:** one frame cycles through the house's details (brass knob, pressed tin, the penguin lamp …). Tap to advance.
- **Neighbourhood:** a line-up of the house's own parlour shows, the Apollo, Minton's, the Studio Museum, the Schomburg Center and more, with walking times.
- **FAQ:** every real policy from the current site, rewritten plainly, one band per question.
- **Live piece, the arrival checker:** pick JFK, LaGuardia, Newark, Penn Station or Port Authority and your arrival time. It tells
  you whether you'll make the 11pm check-in cut-off. The house rule is not to book with a flight landing after 9pm.
- **Find the house:** an address card on a photo of the West 123rd Street historic district, with a live line such as
  "It's 4:12pm in Harlem. Check-in is open for another 6h 48m."

Every "Book" and "Check dates" button goes to their real Cloudbeds booking page, and "Live music" goes to their
SimpleTix page.

**Design:** Cabinet Grotesk (Fontshare). Colours come from the house itself: oxblood from the old sign, plaster
white, and bottle green from the Himes room's damask. Buttons are square and nothing has a drop shadow or gradient.
Motion uses a sticky pin, staggered entrances, a scroll-linked reel, a slow drift on the photos, a crossfade frame and
button feedback. Everything is still readable without JavaScript and under `prefers-reduced-motion`.

## To confirm with the owner before launch

- **Address:** 242 West 123rd Street comes from third-party listings. The current site doesn't print it.
- **Room count:** the FAQ says there are "four bedrooms upstairs" and that only the Ellington has its own bath, but the Rooms page shows only Monk, Cole, Hale and Himes. The page treats the Ellington as a fifth room.
- **Walking times** are my estimates from the address.
- **Room descriptions** ("iron bed, tin ceiling…") are written from the photographs.
- **Prices** aren't shown anywhere, on purpose: the booking calendar has the live rates.
- **Photos:** the room photographs are the hotel's own, low resolution at 864px. A new shoot would make the full-screen room sections much stronger.

## Picture credits

- Thelonious Monk at Minton's Playhouse, c. 1947; Cozy Cole, 1946; Duke Ellington, c. 1946: William P. Gottlieb, Library of Congress (public domain)
- Chester Himes: Ben Merk / Anefo, Nationaal Archief (CC0)
- Mount Morris Park Historic District: 37and7, CC BY-SA 4.0, Wikimedia Commons
- West 123rd Street historic district: Americasroof, CC BY-SA 3.0, Wikimedia Commons
- "104th Street curve, New York, elevated railway" (Edison, c. 1899), Library of Congress (public domain). Trimmed to 16 seconds and re-encoded.
- Room photographs: The Harlem Flophouse (harlemflophouse.com)

Full source links are in `assets/credits.json`.
