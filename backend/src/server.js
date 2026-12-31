require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { ApolloServer } = require('@apollo/server');
const { expressMiddleware } = require('@as-integrations/express4');
const {
  ApolloServerPluginLandingPageLocalDefault,
} = require('@apollo/server/plugin/landingPage/default');
const { sequelize } = require('./models');
const typeDefs = require('./graphql/schema');
const resolvers = require('./graphql/resolvers');

async function startServer() {
  const app = express();

  const server = new ApolloServer({
    typeDefs,
    resolvers,
    plugins: [ApolloServerPluginLandingPageLocalDefault({ embed: true })],
  });
  await server.start();

  app.use(
    '/graphql',
    cors(),
    express.json(),
    expressMiddleware(server)
  );

  await sequelize.authenticate();
  console.log('MySQL terkoneksi ke simbk_db');

  const port = process.env.PORT || 4000;
  app.listen(port, () => {
    console.log(`Server GraphQL jalan di http://localhost:${port}/graphql`);
  });
}

startServer().catch((err) => {
  console.error('Gagal jalanin server:', err);
  process.exit(1);
});