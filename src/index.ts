import app from './app';
import prisma from './prisma';

const PORT = Number(process.env.PORT || 4000);

async function main() {
  // ensure DB connection
  await prisma.$connect();
  app.listen(PORT, () => {
    console.log(`Server started on port ${PORT}`);
  });
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
