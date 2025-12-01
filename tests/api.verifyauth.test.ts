import request from 'supertest';
import languageModule from '../lib/language';
const language = languageModule();
import envModule from '../lib/server/env';
import middlewareModule from '../lib/middleware';
import express from 'express';
import bootEventModule from '../lib/server/bootevent';
import api from '../lib/api';

require('should');

describe('Verifyauth REST api', function ( ) {
  var self: any = this;
  
  this.timeout(10000);
  var known = 'b723e97aa97846eb92d5264f084b2823f57c4aa1';

  before(function (done) {
    delete process.env.API_SECRET;
    process.env.API_SECRET = 'this is my long pass phrase';
    self.env = envModule();
    self.env.settings.authDefaultRoles = 'denied';
    this.wares = middlewareModule(self.env);
    self.app = express();
    self.app.enable('api');
    bootEventModule(self.env, language).boot(function booted (ctx) {
      self.app.use('/api', api(self.env, ctx));
      done();
    });
  });

  it('/verifyauth should return UNAUTHORIZED', function (done) {
    request(self.app)
      .get('/api/verifyauth')
      .expect(200)
      .end(function(err, res) {
        res.body.message.message.should.equal('UNAUTHORIZED');
        done();
      });
  });

  it('/verifyauth should return OK', function (done) {
    request(self.app)
      .get('/api/verifyauth')
      .set('api-secret', known || '')
      .expect(200)
      .end(function(err, res) {
        res.body.message.message.should.equal('OK');
        done();
      });
  });


});

