import _ from 'lodash';
var times = require('../times');

const init = ((ctx: PluginCtx) => {

  var code2Display = {
    1: '?SN' //SENSOR_NOT_ACTIVE
    , 2: '?MD' //MINIMAL_DEVIATION
    , 3: '?NA' //NO_ANTENNA
    , 5: '?NC' //SENSOR_NOT_CALIBRATED
    , 6: '?CD' //COUNTS_DEVIATION
    , 9: '?AD' //ABSOLUTE_DEVIATION
    , 10: '???' //POWER_DEVIATION
    , 12: '?RF' //BAD_RF
  };

  var code2PushoverSound = {
    5: 'intermission'
    , 9: 'alien'
    , 10: 'alien'
  };

  function toDisplay(errorCode: number) {
    return code2Display[errorCode] || errorCode + '??';
  }

  function checkNotifications(sbx: PluginSbx) {
    const now = sbx.time;
    const lastSGV = sbx.lastSGVEntry();

    var code2Level = buildMappingFromSettings(sbx.extendedSettings);

    if (lastSGV && now - lastSGV.mills < times.mins(10).msecs && lastSGV.mgdl < 39) {
      var errorDisplay = toDisplay(lastSGV.mgdl);
      var pushoverSound = code2PushoverSound[lastSGV.mgdl] || null;
      var notifyLevel = code2Level[lastSGV.mgdl];

      if (notifyLevel !== undefined) {
        sbx.notifications.requestNotify({
          level: notifyLevel
          , title: 'CGM Error Code'
          , message: errorDisplay
          , plugin: errorcodes
          , pushoverSound: pushoverSound
          , group: 'CGM Error Code'
          , debug: {
            lastSGV: lastSGV
          }
        });
      }

    }
  }

  function buildMappingFromSettings(extendedSettings) {
    const mapping: Record<number, number> = {};

    function addValuesToMapping (value, level) {
      if (!value || !value.split) {
        return [];
      }

      var rawValues = value && value.split(' ') || [];
      _.each(rawValues, function (num) {
        if (!isNaN(num)) {
          mapping[Number(num)] = level;
        }
      });
    }

    addValuesToMapping(extendedSettings.info || '1 2 3 4 5 6 7 8', ctx.levels.INFO);
    addValuesToMapping(extendedSettings.warn || false,  ctx.levels.WARN);
    addValuesToMapping(extendedSettings.urgent || '9 10',  ctx.levels.URGENT);

    return mapping;
  }

  const errorcodes = {
    name: 'errorcodes'
    , label: 'Dexcom Error Codes'
    , pluginType: 'notification'
    , toDisplay
    , checkNotifications
    , buildMappingFromSettings
  };

  return errorcodes;

}) satisfies PluginModuleInit;

export type ErrorCodesPlugin = ReturnType<typeof init>;
export default init;