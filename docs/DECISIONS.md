# FixMate AI: Design decisions

Short record of why things are the way they are. Useful for presentations and for anyone continuing the project.

| Decision | Chosen | Instead of | Reason |
|---|---|---|---|
| Database | PostgreSQL with PostGIS | SQLite | Spatial queries (point in building, distance, bounding box) are built in. SQLite was only used for the first prototype |
| Map library | Leaflet | MapLibre, Google Maps | Simple and free for a 2D campus. Google Maps data and 3D Tiles have copying and caching limits that conflict with the project's open-data rules |
| Map data | OpenStreetMap and university plans | Tracing Google imagery | Licence safety. OSM data stays under ODbL |
| Unverified data | Stored and drawn separately from verified data | Mixing them | The project must never present guesses as confirmed facts |
| Missing data | Show a placeholder | Fill with invented buildings | Inventing coordinates or names would make the system unreliable |
| Backend | FastAPI | Express, Django | Short code, automatic validation, easy tests |
| Login | Signed tokens, scrypt hashes, role re-checked on every request | Server sessions | Stateless server. Role changes apply immediately |
| Other university's complaint | Return 404 | Return 403 | Do not reveal that the complaint exists |
| Photos | Signed links that expire in 15 minutes | Public folder | `img` tags cannot send login headers, and photos must stay private |
| AI suggestion | Keyword rules first, optional Claude | AI only | Works without a key or internet. AI answers are validated and fall back to rules |
| Stored AI result | Keep the user's choice and the suggestion separately | One field | Later analysis of how often people override the suggestion |
| Student view | Hide staff names, show department only | Show everyone | Privacy of staff |
| 3D and navigation | Later, from open data | Google 3D Tiles | Licence limits, cost, and mesh accuracy limits |
| Testing | Real database and real browser | Mocks only | Bugs such as a duplicated element id and a hanging database request were only found this way |
