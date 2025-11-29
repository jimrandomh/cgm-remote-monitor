import { callableObject } from "../moduleUtil";
import _find from 'lodash/find';
import _each from 'lodash/each';
import _filter from 'lodash/filter';
import _get from 'lodash/get';
import _isArray from 'lodash/isArray';
import _map from 'lodash/map';
import bgnowPlugin from './bgnow';
import rawbgPlugin from './rawbg';
import directionPlugin from './direction';
import timeagoPlugin from './timeago';
import upbatPlugin from './upbat';
import ar2Plugin from './ar2';
import errorcodesPlugin from './errorcodes';
import iobPlugin from './iob';
import cobPlugin from './cob';
import careportalPlugin from './careportal';
import pumpPlugin from './pump';
import openapsPlugin from './openaps';
import xdripjsPlugin from './xdripjs';
import loopPlugin from './loop';
import overridePlugin from './override';
import boluswizardpreviewPlugin from './boluswizardpreview';
import sensoragePlugin from './sensorage';
import insulinagePlugin from './insulinage';
import batteryagePlugin from './batteryage';
import treatmentnotifyPlugin from './treatmentnotify';
import basalprofilePlugin from './basalprofile';
import bolusPlugin from './bolus';
import boluscalcPlugin from './boluscalc';
import profilePlugin from './profile';
import dbsizePlugin from './dbsize';
import runtimestatePlugin from './runtimestate';
import cannulaAgePlugin from './cannulaage';
import simplealarmsPlugin from './simplealarms';
import speechPlugin from './speech';
import pluginbasePlugin from './pluginbase';

function init (ctx: PluginCtx) {

  let allPlugins: any[] = []
    , enabledPlugins: any[] = [];

  function getByName (name: string) {
    return _find(allPlugins, {
      name: name
    });
  }
  const clientDefaultPlugins: PluginModule[] = [
    bgnowPlugin(ctx)
    , rawbgPlugin(ctx)
    , directionPlugin(ctx)
    , timeagoPlugin(ctx)
    , upbatPlugin(ctx)
    , ar2Plugin(ctx)
    , errorcodesPlugin(ctx)
    , iobPlugin(ctx)
    , cobPlugin(ctx)
    , careportalPlugin(ctx)
    , pumpPlugin(ctx)
    , openapsPlugin(ctx)
    , xdripjsPlugin(ctx)
    , loopPlugin(ctx)
    , overridePlugin(ctx)
    , boluswizardpreviewPlugin(ctx)
    , cannulaAgePlugin(ctx)
    , sensoragePlugin(ctx)
    , insulinagePlugin(ctx)
    , batteryagePlugin(ctx)
    , basalprofilePlugin(ctx)
    , bolusPlugin(ctx) // fake plugin to hold extended settings
    , boluscalcPlugin(ctx) // fake plugin to show/hide
    , profilePlugin(ctx) // fake plugin to hold extended settings
    , speechPlugin(ctx)
    , dbsizePlugin(ctx)
  ];

  const serverDefaultPlugins: PluginModule[] = [
    bgnowPlugin(ctx)
    , rawbgPlugin(ctx)
    , directionPlugin(ctx)
    , upbatPlugin(ctx)
    , ar2Plugin(ctx)
    , simplealarmsPlugin(ctx)
    , errorcodesPlugin(ctx)
    , iobPlugin(ctx)
    , cobPlugin(ctx)
    , pumpPlugin(ctx)
    , openapsPlugin(ctx)
    , xdripjsPlugin(ctx)
    , loopPlugin(ctx)
    , boluswizardpreviewPlugin(ctx)
    , cannulaAgePlugin(ctx)
    , sensoragePlugin(ctx)
    , insulinagePlugin(ctx)
    , batteryagePlugin(ctx)
    , treatmentnotifyPlugin(ctx)
    , timeagoPlugin(ctx)
    , basalprofilePlugin(ctx)
    , dbsizePlugin(ctx)
    , runtimestatePlugin(ctx)
  ];

  function registerServerDefaults () {
    plugins.register(serverDefaultPlugins);
    return plugins;
  };

  function registerClientDefaults () {
    plugins.register(clientDefaultPlugins);
    return plugins;
  };

  function register (all) {
    _each(all, function eachPlugin (plugin) {
      allPlugins.push(plugin);
    });

    enabledPlugins = [];

    const enable = _get(ctx, 'settings.enable');

    function isEnabled (plugin) {
      //TODO: unify client/server env/app
      return enable && enable.indexOf(plugin.name) > -1;
    }

    _each(allPlugins, function eachPlugin (plugin) {
      plugin.enabled = isEnabled(plugin);
      if (plugin.enabled) {
        enabledPlugins.push(plugin);
      }
    });
  };

  function isPluginEnabled (pluginName) {
    const p = _find(enabledPlugins, 'name', pluginName);
    return (p !== null);
  }

  function getPlugin (pluginName) {
    return _find(enabledPlugins, 'name', pluginName);
  }

  function eachPlugin (f) {
    _each(allPlugins, f);
  };

  function eachEnabledPlugin (f) {
    _each(enabledPlugins, f);
  };

  //these plugins are either always on or have custom settings
  const specialPlugins = 'ar2 bgnow delta direction timeago upbat rawbg errorcodes profile bolus';

  function shownPlugins(sbx: PluginSbx) {
    return _filter(enabledPlugins, function filterPlugins (plugin) {
      return plugins.specialPlugins.indexOf(plugin.name) > -1 || (sbx && sbx.showPlugins && sbx.showPlugins.indexOf(plugin.name) > -1);
    });
  };

  function eachShownPlugins (sbx: PluginSbx, f) {
    _each(plugins.shownPlugins(sbx), f);
  };

  function hasShownType (pluginType, sbx: PluginSbx) {
    return _find(plugins.shownPlugins(sbx), function findWithType (plugin) {
      return plugin.pluginType === pluginType;
    }) !== undefined;
  };

  function setProperties (sbx: PluginSbx) {
    plugins.eachEnabledPlugin(function eachPlugin (plugin) {
      if (plugin.setProperties) {
        try {
          plugin.setProperties(sbx.withExtendedSettings(plugin));
        } catch (error) {
          console.error('Plugin error on setProperties(): ', plugin.name, error);
        }
      }
    });
  };

  function checkNotifications (sbx: PluginSbx) {
    plugins.eachEnabledPlugin(function eachPlugin (plugin) {
      if (plugin.checkNotifications) {
        try {
          plugin.checkNotifications(sbx.withExtendedSettings(plugin));
        } catch (error) {
          console.error('Plugin error on checkNotifications(): ', plugin.name, error);
        }
      }
    });
  };

  function visualizeAlarm (sbx: PluginSbx, alarm, alarmMessage) {
    plugins.eachShownPlugins(sbx, function eachPlugin (plugin) {
      if (plugin.visualizeAlarm) {
        try {
          plugin.visualizeAlarm(sbx.withExtendedSettings(plugin), alarm, alarmMessage);
        } catch (error) {
          console.error('Plugin error on visualizeAlarm(): ', plugin.name, error);
        }
      }
    });
  };

  function updateVisualisations (sbx: PluginSbx) {
    plugins.eachShownPlugins(sbx, function eachPlugin (plugin) {
      if (plugin.updateVisualisation) {
        try {
          plugin.updateVisualisation(sbx.withExtendedSettings(plugin));
        } catch (error) {
          console.error('Plugin error on visualizeAlarm(): ', plugin.name, error);
        }
      }
    });
  };

  function getAllEventTypes (sbx: PluginSbx) {
    let all = [];
    plugins.eachEnabledPlugin(function eachPlugin (plugin) {
      if (plugin.getEventTypes) {
        const eventTypes = plugin.getEventTypes(sbx.withExtendedSettings(plugin));
        if (_isArray(eventTypes)) {
          all = all.concat(eventTypes);
        }
      }
    });

    return all;
  };

  function enabledPluginNames () {
    return _map(enabledPlugins, function mapped (plugin) {
      return plugin.name;
    }).join(' ');
  };

  function extendedClientSettings (allExtendedSettings) {
    const clientSettings: any = {};
    _each(clientDefaultPlugins, function eachClientPlugin (plugin) {
      clientSettings[plugin.name] = allExtendedSettings[plugin.name];
    });

    //HACK:  include devicestatus
    clientSettings.devicestatus = allExtendedSettings.devicestatus;

    return clientSettings;
  };

  const pluginsModule = {
    base: pluginbasePlugin
    , registerServerDefaults
    , registerClientDefaults
    , register
    , isPluginEnabled
    , getPlugin
    , eachPlugin
    , eachEnabledPlugin
    , specialPlugins
    , shownPlugins
    , eachShownPlugins
    , hasShownType
    , setProperties
    , checkNotifications
    , visualizeAlarm
    , updateVisualisations
    , getAllEventTypes
    , enabledPluginNames
    , extendedClientSettings
  }
  const plugins = callableObject(pluginsModule, getByName);
  return plugins;
}

export type Plugins = ReturnType<typeof init>;
export default init;
