# The Last Drop

A cozy, canvas-free coffee shop idle game about a robot vacuum, its cat customers, and memories of the world before.

## Play

- Brew cups to earn beans, then spend beans on upgrades that brew automatically.
- Click the cats to chat, and use the arrow in the conversation card to continue the story. More chapters unlock as you serve cups.
- Open the memory journal to revisit conversations. Progress saves in your browser; purchased upgrades continue earning while you are away, for up to four hours.
- Choose **Build & decorate** under the café, select a furnishing, then select a highlighted tile directly in the shop to buy and place it. Windows belong on the back wall; rotate the two-tile sofa before placing it. Use Remove item for a half-price refund, expand to unlock more buildable tiles, and choose Done building to return to the café controls.
- Tables and waiters increase beans earned per customer. Baristas and vending machines generate passive beans and cups; janitors earn a customer bonus for every pair of plants or windows. Staff are hired for a one-time cost and have no wages. These bonuses also apply to estimated offline sales and earnings.
- Furnishings appear in the illustrated shop and existing saves are preserved. Hired staff affect earnings but do not appear in the scene yet, and customer pathfinding does not account for placed furniture.
- The café starts unfurnished apart from its basic counter. Buy tables, sofas, toilets, study nooks, bookshelves and beanbags; visitors can spend time at purchased amenities after ordering. Traffic begins slowly and increases as customer sales grow. Waiting customers appear in the **Neighborhood & garden** view.
- Open up to two additional cafés from the neighborhood, then select and furnish each independently. Each additional café generates 0.2 beans and cups per second. An express hatch serves a waiting customer every eight seconds when there is a queue.
- Select **Decorate garden** to place flowers, trees, benches and patio tables on the outdoor tiles; use Remove for a half-price refund. Customers can visit an available bench or patio seat after leaving the café.
- Day and night alternate every two minutes; sunny, cloudy and rainy weather change every 90 seconds. These cycles are visual and use the system clock. Each café has its own visitor roster, simulation and queue; the neighborhood shows their combined queues and shared garden. Visitors chat outside and can be clicked to talk. The queue and visitors are live simulation state and reset when the page is reloaded; offline sales remain an estimate.
- Each café has a larger floor plan and can unlock a basement and rooftop separately. Use the floor selector and build walls and doors to define rooms. A wall tile blocks customer routes; a door tile is walkable. To connect floors, place a staircase at the same grid position on the ground floor and the other floor. Customers only choose amenities that have a route through doors and connected stairs; existing saves default to the ground floor.
- Cats use articulated SVG artwork with directional walking, idle, ordering and sipping animations in the café and garden. Beep uses a small sprite sheet for idle and brewing; plants, coffee steam and vending lights are animated. Cat movements use 100-step interpolated CSS cycles, not 100 individually drawn frames or a production-quality sprite sheet. Furniture remains SVG artwork rather than sprite sheets.
- Placed windows show sunshine, clouds or animated rain, and change to a nighttime skyline with lights as the day/night and weather cycles advance.

## Development

From this directory, install dependencies with `npm install`, start the development server with `npm start`, run tests with `npm test`, or make a production build with `npm run build`.
