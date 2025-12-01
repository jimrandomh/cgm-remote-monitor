import _ from 'lodash';
import languageModule from '../lib/language';
const language = languageModule();
import envModule from '../lib/server/env';
import middlewareModule from '../lib/middleware';
import express from 'express';
import bootEventModule from '../lib/server/bootevent';
import api from '../lib/api';
import ddataModule from '../lib/data/ddata';

describe('Clean MONGO after tests', function ( ) {
  this.timeout(10000);
  var self: any = this;

  beforeEach(function (done) {
    process.env.API_SECRET = 'this is my long pass phrase';
    self.env = envModule();
    self.env.settings.authDefaultRoles = 'readable';
    self.env.settings.enable = ['careportal', 'api'];
    this.wares = middlewareModule(self.env);
    self.app = express();
    self.app.enable('api');
    bootEventModule(self.env, language).boot(function booted(ctx) {
      self.ctx = ctx;
      self.ctx.ddata = ddataModule();
      self.app.use('/api', api(self.env, ctx));
      done();
    });
  });

  it('wipe treatment data', function (done) {
    self.ctx.treatments().remove({ }, function ( ) {
        done();
    });
  });

  it('wipe entries data', function (done) {
    self.ctx.entries().remove({ }, function ( ) {
        done();
    });
  });
  
});
