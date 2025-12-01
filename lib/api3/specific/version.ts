import express from 'express';
const api = express.Router( )
import * as storageTools from '../shared/storageTools';
import * as opTools from '../shared/operationTools';

function configure (app) {
  const apiConst = require('../const.json')

  api.get('/version', async function getVersion (req, res) {

    try {
      const versionInfo = await storageTools.getVersionInfo(app);

      opTools.sendJSON({ res, result: versionInfo });

    } catch(error) {
      console.error(error);
      if (!res.headersSent) {
        return opTools.sendJSONStatus(res, apiConst.HTTP.INTERNAL_ERROR, apiConst.MSG.STORAGE_ERROR);
      }
    }
  });

  return api;
}
export default configure;
