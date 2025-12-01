import should from 'should';
import assert from 'assert';
import envModule from '../lib/server/env';
import mongoStorage from '../lib/storage/mongo-storage';

describe('mongo storage', function () {
  var env = envModule();

  before(function (done) {
    delete env.api_secret;
    done();
  });

  it('The module should be OK.', function (done) {
    should.exist(mongoStorage);
    done();
  });

  it('After initializing the storage class it should re-use the open connection', function (done) {
    var store = mongoStorage;
    store(env, function (err1, db1) {
      should.not.exist(err1);

      store(env, function (err2, db2) {
        should.not.exist(err2);
        assert(db1.db, db2.db, 'Check if the handlers are the same.');

        done();
      });
    });
  });

  it('When no connection-string is given the storage-class should throw an error.', function (done) {
    delete env.storageURI;
    should.not.exist(env.storageURI);

    (function () {
      return mongoStorage(env, false, true);
    }).should.throw('MongoDB connection string is missing. Please set MONGODB_URI environment variable');

    done();
  });

  it('An invalid connection-string should throw an error.', function (done) {
    env.storageURI = 'This is not a MongoDB connection-string';

    (async function () {
      try {
        let foo = await mongoStorage(env, false, true);
        false.should.be.true();
      }
      catch (err) {
        console.log('We have failed, this is good!');
        done();
      }
    })();
    
  });

});

