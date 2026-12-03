const cluster = require('cluster');

if (cluster.isPrimary) {
  // build the React client and watch for changes
  process.argv.push('--watch');
  require('./build-react');

  const { MongoMemoryServer } = require('mongodb-memory-server');

  let mongo;

  MongoMemoryServer.create({
    binary: { version: '5.0.14' }
  }).then(instance => {
    mongo = instance;
    process.env.MONGODB_URI = mongo.getUri('nodetube');
    console.log(`IN-MEMORY MONGODB RUNNING AT: ${process.env.MONGODB_URI}`);

    const shutdown = () => {
      if (mongo) {
        mongo.stop().finally(() => process.exit(0));
      } else {
        process.exit(0);
      }
    };

    process.on('SIGINT', shutdown);
    process.on('SIGTERM', shutdown);

    require('../app.js');
  }).catch(err => {
    console.error('Failed to start in-memory MongoDB:', err);
    process.exit(1);
  });
} else {
  require('../app.js');
}
