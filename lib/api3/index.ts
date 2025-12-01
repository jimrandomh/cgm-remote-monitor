import express from 'express'
import bodyParser from 'body-parser'
import * as renderer from './shared/renderer'
import storageSocket from './storageSocket'
import alarmSocket from './alarmSocket'
import * as security from './security'
import genericSetup from './generic/setup'
import * as opTools from './shared/operationTools'
import statusModule from './specific/status';
const apiConst = require('./const.json')
import versionModule from './specific/version';
import lastModifiedModule from './specific/lastModified';

function configure (env, ctx) {

  const self: any = { }
    , app = express()
    ;

  self.setENVTruthy = function setENVTruthy (varName, defaultValue) {
    //for some reason Azure uses this prefix, maybe there is a good reason
    let value: string|boolean|undefined = process.env['CUSTOMCONNSTR_' + varName]
      || process.env['CUSTOMCONNSTR_' + varName.toLowerCase()]
      || process.env[varName]
      || process.env[varName.toLowerCase()];

    value = value != null ? value : defaultValue;

    if (typeof value === 'string' && (value.toLowerCase() === 'on' || value.toLowerCase() === 'true')) { value = true; }
    if (typeof value === 'string' && (value.toLowerCase() === 'off' || value.toLowerCase() === 'false')) { value = false; }

    app.set(varName, value);
    return value;
  };
  app.setENVTruthy = self.setENVTruthy;


  self.setupApiEnvironment = function setupApiEnvironment () {

    app.use(bodyParser.json({
      limit: 1048576 * 50
    }), function errorHandler (err, req, res, next) {
      console.error(err);
      res.status(apiConst.HTTP.INTERNAL_ERROR).json({
        status: apiConst.HTTP.INTERNAL_ERROR,
        message: apiConst.MSG.HTTP_500_INTERNAL_ERROR
      });
      if (next) { // we need 4th parameter next to behave like error handler, but we have to use it to prevent "unused variable" message
      }
    });

    app.use(renderer.extension2accept);

    // we don't need these here
    app.set('etag', false);
    app.set('x-powered-by', false); // this seems to be unreliable
    app.use(function (req, res, next) {
      res.removeHeader('x-powered-by');
      next();
    });

    app.set('name', env.name);
    app.set('version', env.version);
    app.set('apiVersion', apiConst.API3_VERSION);
    app.set('units', env.DISPLAY_UNITS);
    app.set('ci', process.env['CI'] ? true: false);
    app.set('enabledCollections', ['devicestatus', 'entries', 'food', 'profile', 'settings', 'treatments']);

    self.setENVTruthy('API3_SECURITY_ENABLE', apiConst.API3_SECURITY_ENABLE);
    self.setENVTruthy('API3_DEDUP_FALLBACK_ENABLED', apiConst.API3_DEDUP_FALLBACK_ENABLED);
    self.setENVTruthy('API3_CREATED_AT_FALLBACK_ENABLED', apiConst.API3_CREATED_AT_FALLBACK_ENABLED);
    self.setENVTruthy('API3_MAX_LIMIT', apiConst.API3_MAX_LIMIT);
  };


  self.setupApiRoutes = function setupApiRoutes () {

    app.get('/version', versionModule(app, ctx, env));

    if (app.get('env') === 'development' || app.get('ci')) { // for development and testing purposes only
      app.get('/test', async function test (req, res) {

        try {
          const opCtx: any = {app, ctx, env, req, res};
          opCtx.auth = await security.authenticate(opCtx);
          await security.demandPermission(opCtx, 'api:entries:read');
          res.status(apiConst.HTTP.OK).end();
        } catch (error) {
          console.error(error);
        }
      });
    }

    app.get('/lastModified', lastModifiedModule(app, ctx, env));

    app.get('/status', statusModule(app, ctx, env));
  };


  self.setupApiEnvironment();
  genericSetup(ctx, env, app);
  self.setupApiRoutes();

  app.use('/swagger-ui-dist', (req, res) => {
    res.redirect(307, '../../../api3-docs');
  });

  app.use((req, res) => {
    opTools.sendJSONStatus(res, apiConst.HTTP.NOT_FOUND, apiConst.MSG.HTTP_404_BAD_OPERATION);
  })

  ctx.storageSocket = new storageSocket(app, env, ctx);
  ctx.alarmSocket = new alarmSocket(app, env, ctx);

  return app;
}

export default configure;
