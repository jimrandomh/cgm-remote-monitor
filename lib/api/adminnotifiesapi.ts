import _ from 'lodash';
const consts = require('../constants');
import express from 'express';

function configure (ctx) {
  const api = express.Router();

  api.get('/adminnotifies', function(req, res) {
    ctx.authorization.resolveWithRequest(req, function resolved (err, result) {

      const isAdmin = ctx.authorization.checkMultiple('*:*:admin', result.shiros); //full admin permissions
      const response = {
        notifies: []
        , notifyCount: 0
      };

      if (ctx.adminnotifies) {
        const notifies = _.filter(ctx.adminnotifies.getNotifies(), function isOld (obj) {
          return (obj.persistent || (Date.now() - obj.lastRecorded) < 1000 * 60 * 60 * 8);
        });

        if (isAdmin) { response.notifies = notifies }
        response.notifyCount = notifies.length;
      }

      res.sendJSONStatus(res, consts.HTTP_OK, response);
    });
  });

  return api;
}

export default configure;
