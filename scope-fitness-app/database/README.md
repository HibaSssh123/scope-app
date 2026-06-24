# Database

The main source of truth is `backend/prisma/schema.prisma`.

Use Prisma migrations:

```bash
cd backend
npx prisma migrate dev --name init
npm run seed
```

A simplified SQL reference is available in `schema-reference.sql`.
