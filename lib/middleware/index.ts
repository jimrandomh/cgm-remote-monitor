import sendJSONStatus from './send-json-status';
import bodyParser from 'body-parser';
import compression from 'compression';
import obscureDeviceProvenance from './obscure-provenance';
import expressExtensionToAccept from './express-extension-to-accept';

var wares = {
  sendJSONStatus : sendJSONStatus,
  bodyParser : bodyParser,
  compression : compression,
  obscureDeviceProvenance: obscureDeviceProvenance
};

function extensions (list) {
  return expressExtensionToAccept(list);
}

function configure (env) {
  return {
    sendJSONStatus: wares.sendJSONStatus( ),
    bodyParser: wares.bodyParser,
    jsonParser: wares.bodyParser.json({
      limit: '1Mb',
    }),
    urlencodedParser: wares.bodyParser.urlencoded({
      limit: '1Mb',
      extended: true,
      parameterLimit: 50000
    }),
    rawParser: wares.bodyParser.raw({
      limit: '1Mb'
    }),
    compression: wares.compression,
    extensions: extensions,
    obscure_device: wares.obscureDeviceProvenance(env)
  };
}

configure.wares = wares;
export default configure;
