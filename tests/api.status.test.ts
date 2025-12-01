import request from 'supertest';
import languageModule from '../lib/language';
const language = languageModule();
import api from '../lib/api';
import envModule from '../lib/server/env';
import middlewareModule from '../lib/middleware';
import express from 'express';
import bootEventModule from '../lib/server/bootevent';
require('should');

describe('Status REST api', function ( ) {
  before(function (done) {
    delete process.env.API_SECRET;
    process.env.API_SECRET = 'this is my long pass phrase';
    var env = envModule();
    env.settings.enable = ['careportal', 'rawbg'];
    env.settings.authDefaultRoles = 'readable';
    env.api_secret = 'this is my long pass phrase';
    this.wares = middlewareModule(env);
    this.app = express();
    this.app.enable('api');
    var self = this;
    bootEventModule(env, language).boot(function booted (ctx) {
      self.app.use('/api', api(env, ctx));
      done();
    });
  });

  it('/status.json', function (done) {
    request(this.app)
      .get('/api/status.json')
      .expect(200)
      .end(function (err, res)  {
        res.body.apiEnabled.should.equal(true);
        res.body.careportalEnabled.should.equal(true);
        res.body.settings.enable.length.should.equal(2);
        res.body.settings.enable.should.containEql('careportal');
        res.body.settings.enable.should.containEql('rawbg');
        done( );
      });
  });

  it('/status.html', function (done) {
    request(this.app)
      .get('/api/status.html')
      .end(function(err, res) {
        res.type.should.equal('text/html');
        res.statusCode.should.equal(200);
        done();
      });
  });

  it('/status.svg', function (done) {
    request(this.app)
      .get('/api/status.svg')
      .end(function(err, res) {
        res.statusCode.should.equal(302);
        done();
      });
  });

  it('/status.txt', function (done) {
    request(this.app)
      .get('/api/status.txt')
      .expect(200, 'STATUS OK')
      .end(function(err, res) {
        res.type.should.equal('text/plain');
        res.statusCode.should.equal(200);
        done();
      });
  });


  it('/status.js', function (done) {
    request(this.app)
      .get('/api/status.js')
      .end(function(err, res) {
        res.type.should.equal('application/javascript');
        res.statusCode.should.equal(200);
        res.text.should.startWith('this.serverSettings =');
        done();
      });
  });

  it('/status.png', function (done) {
    request(this.app)
      .get('/api/status.png')
      .end(function(err, res) {
        res.headers.location.should.equal('http://img.shields.io/badge/Nightscout-OK-green.png');
        res.statusCode.should.equal(302);
        done();
      });
  });


});

