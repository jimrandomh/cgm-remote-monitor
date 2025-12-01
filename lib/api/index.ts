import _each from 'lodash/each';
import express from 'express';
import experiments from './experiments';
import entries from './entries';
import treatments from './treatments';
import profile from './profile';
import devicestatus from './devicestatus';
import notificationsApi from './notifications-api';
import activity from './activity';
import verifyauth from './verifyauth';
import adminnotifiesapi from './adminnotifiesapi';
import food from './food';
import status from './status';
import alexa from './alexa';
import googlehome from './googlehome';

function create (env, ctx) {
  var app = express( );

  const wares = ctx.wares;

  // set up express app with our options
  app.set('name', env.name);
  app.set('version', env.version);

  app.set('units', env.DISPLAY_UNITS);
  // Only allow access to the API if API KEY is set on the server.
  app.disable('api');
  if (env.enclave.isApiKeySet()) {
    console.log('API KEY present, enabling API');
    app.enable('api');
  } else {
    console.log('API KEY has not been set, API disabled');
  }

  if (env.settings.enable) {
    app.extendedClientSettings = ctx.plugins && ctx.plugins.extendedClientSettings ? ctx.plugins.extendedClientSettings(env.extendedSettings) : {};
    _each(env.settings.enable, function (enable) {
      console.info('enabling feature:', enable);
      app.enable(enable);
    });
  }

  app.set('title', [app.get('name'),  'API', app.get('version')].join(' '));

 // Start setting up routes
  if (app.enabled('api')) {
    // experiments
    app.use('/experiments', experiments(app, wares, ctx));
  }


  app.use(wares.extensions([
    'json', 'svg', 'csv', 'txt', 'png', 'html', 'tsv'
  ]));
  var entriesRouter = entries(app, wares, ctx, env);
  // Entries and settings
  app.all('/entries*', entriesRouter);
  app.all('/echo/*', entriesRouter);
  app.all('/times/*', entriesRouter);
  app.all('/slice/*', entriesRouter);
  app.all('/count/*', entriesRouter);

  app.all('/treatments*', treatments(app, wares, ctx, env));
  app.all('/profile*', profile(app, wares, ctx));
  app.all('/devicestatus*', devicestatus(app, wares, ctx, env));
  app.all('/notifications*', notificationsApi(app, wares, ctx));

  app.all('/activity*', activity(app, wares, ctx));

  app.use('/', wares.sendJSONStatus, verifyauth(ctx));

  app.use('/', wares.sendJSONStatus, adminnotifiesapi(ctx));
  
  app.all('/food*', food(app, wares, ctx));

  // Status first
  app.all('/status*', status(app, wares, env, ctx));

  if (ctx.alexa) {
    app.all('/alexa*', alexa(app, wares, ctx, env));
  }

  if (ctx.googleHome) {
    app.all('/googlehome*', googlehome(app, wares, ctx, env));
  }

  return app;
}

export default create;
