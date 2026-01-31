# Tech Stack

## Framework & Language

- **Frontend**: Next.js 16.1 (App Router)
- **UI Library**: React 19.2
- **Language**: TypeScript 5
- **Styling**: Tailwind CSS v4

## Database

- **Development**: SQLite via better-sqlite3
- **ORM**: Drizzle ORM 0.45
- **Production**: Cloudflare D1 (SQLite-compatible)
- **Future Migration**: PostgreSQL support via Drizzle

## Code Quality

- **Linter/Formatter**: Biome 2.2.0 (replaces ESLint + Prettier)
- **Compiler**: React Compiler (babel-plugin-react-compiler)

## Common Commands

### Development
```bash
npm run dev          # Start dev server (localhost:3000)
npm run build        # Production build
npm run start        # Start production server
```

### Database
```bash
npm run db:push      # Push schema changes to database
npm run db:generate  # Generate migration files
npm run db:migrate   # Run migrations
npm run db:studio    # Open Drizzle Studio GUI
```

### Code Quality
```bash
npm run lint         # Check code with Biome
npm run format       # Format code with Biome
```

## Key Libraries

- **drizzle-orm**: Type-safe SQL query builder
- **better-sqlite3**: Native SQLite bindings for Node.js
- **drizzle-kit**: Database migration toolkit

## Deployment

- **Platform**: Cloudflare Pages
- **Database**: Cloudflare D1 (serverless SQLite)
- **Edge Network**: Global CDN distribution
