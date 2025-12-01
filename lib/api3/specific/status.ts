import express from 'express'
import * as storageTools from '../shared/storageTools'
import * as security from '../security'
import * as opTools from '../shared/operationTools'
const apiConst = require('../const.json')

function configure (app, ctx, env) {
  const api = express.Router( )

  api.get('/status', async function getStatus (req, res) {

    function permsForCol (col, auth) {
      let colPerms = '';

      if (security.checkPermission(auth, 'api:' + col.colName + ':create')) {
          colPerms += 'c';
      }

      if (security.checkPermission(auth, 'api:' + col.colName + ':read')) {
          colPerms += 'r';
      }

      if (security.checkPermission(auth, 'api:' + col.colName + ':update')) {
          colPerms += 'u';
      }

      if (security.checkPermission(auth, 'api:' + col.colName + ':delete')) {
          colPerms += 'd';
      }

      return colPerms;
    }


    async function operation (opCtx) {
      const cols = app.get('collections');

      let info = await storageTools.getVersionInfo(app);

      info.apiPermissions = {};
      for (let col in cols) {
        const colPerms = permsForCol(col, opCtx.auth);
        if (colPerms) {
          info.apiPermissions[col] = colPerms;
        }
      }

      opTools.sendJSON({ res, result: info });
    }


    const opCtx: any = { app, ctx, env, req, res };

    try {
      opCtx.auth = await security.authenticate(opCtx);

      await operation(opCtx);

    } catch (err) {
      console.error(err);
      if (!res.headersSent) {
        return opTools.sendJSONStatus(res, apiConst.HTTP.INTERNAL_ERROR, apiConst.MSG.STORAGE_ERROR);
      }
    }
  });

  return api;
}
export default configure;
