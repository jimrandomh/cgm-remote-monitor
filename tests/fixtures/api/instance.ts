import envModule from '../../../lib/server/env';
import languageModule from '../../../lib/language';
const language = languageModule()
import fs from 'fs';
import path from 'path';
import apiRoot from '../../../lib/api/root';
import http from 'http';
import https from 'https';
import middlewareModule from '../../../lib/middleware';
import express from 'express';
import bootEventModule from '../../../lib/server/bootevent';
import ddataModule from '../../../lib/data/ddata';

function configure () {
  const self: any = { };

  self.prepareEnv = function prepareEnv({ apiSecret, useHttps, authDefaultRoles, enable }) {

    if (useHttps) {
      process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0';
    }
    else {
      process.env.INSECURE_USE_HTTP = 'true';
    }
    process.env.API_SECRET = apiSecret;

    process.env.HOSTNAME = 'localhost';
    const env = envModule();

    if (useHttps) {
      env.ssl = {
        key: fs.readFileSync(path.join(__dirname, '../api3/localhost.key')),
        cert: fs.readFileSync(path.join(__dirname, '../api3/localhost.crt'))
      };
    }

    env.settings.authDefaultRoles = authDefaultRoles;
    env.settings.enable = enable;

    return env;
  };


  /*
   * Create new web server instance for testing purposes
   */
  self.create = function createHttpServer ({
                                             apiSecret = 'this is my long pass phrase',
                                             useHttps = true,
                                             authDefaultRoles = '',
                                             enable = ['careportal', 'api']
                                           }) {

    return new Promise(function (resolve, reject) {

      try {
        let instance: any = { },
          hasBooted = false
        ;

        instance.env = self.prepareEnv({ apiSecret, useHttps, authDefaultRoles, enable });

        self.wares = middlewareModule(instance.env);
        instance.app = express();
        instance.app.enable('api');

        bootEventModule(instance.env, language).boot(function booted (ctx) {
          instance.ctx = ctx;
          instance.ctx.ddata = ddataModule();
          instance.ctx.apiRootApp = apiRoot(instance.env, ctx);

          instance.app.use('/api', instance.ctx.apiRootApp);

          const transport = useHttps ? https : http;

          instance.server = transport.createServer(instance.env.ssl || { }, instance.app).listen(0);
          instance.env.PORT = instance.server.address().port;

          instance.baseUrl = `${useHttps ? 'https' : 'http'}://${instance.env.HOSTNAME}:${instance.env.PORT}`;

          console.log(`Started ${useHttps ? 'SSL' : 'HTTP'} instance on ${instance.baseUrl}`);
          hasBooted = true;
          resolve(instance);
        });

        setTimeout(function watchDog() {
          if (!hasBooted)
            reject('timeout');
        }, 30000);

      } catch (err) {
        reject(err);
      }
    });
  };


  return self;
}

const configuredInstance = configure();
export default configuredInstance;