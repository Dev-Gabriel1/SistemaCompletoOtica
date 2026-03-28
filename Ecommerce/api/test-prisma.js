const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient({
    log: ['query', 'info', 'warn', 'error'],
});

async function main() {
    console.log('Testing Prisma connection...');
    try {
        await prisma.$connect();
        console.log('✅ Connection Successful!');

        // Optional: Try a simple query
        // const result = await prisma.$queryRaw`SELECT 1`;
        // console.log('Query result:', result);

    } catch (err) {
        console.error('❌ Connection Failed.');
        console.error(err);
    } finally {
        await prisma.$disconnect();
    }
}

main();
