import { callableObject } from "../moduleUtil";
import _find from 'lodash/find';
import _each from 'lodash/each';
import _filter from 'lodash/filter';
import _get from 'lodash/get';
import _isArray from 'lodash/isArray';
import _map from 'lodash/map';
import cannulaAge from './cannulaage';

function init (ctx: PluginCtx) {

  let allPlugins: any[] = []
    , enabledPlugins: any[] = [];

  function getByName (name: string) {
    return _find(allPlugins, {
      name: name
    });
  }
  const clientDefaultPlugins: PluginModule[] = [
    require('./bgnow')(ctx)
    , require('./rawbg')(ctx)
    , require('./direction')(ctx)
    , require('./timeago')(ctx)
    , require('./upbat')(ctx)
    , require('./ar2')(ctx)
    , require('./errorcodes')(ctx)
    , require('./iob')(ctx)
    , require('./cob')(ctx)
    , require('./careportal')(ctx)
    , require('./pump')(ctx)
    , require('./openaps')(ctx)
    , require('./xdripjs')(ctx)
    , require('./loop')(ctx)
    , require('./override')(ctx)
    , require('./boluswizardpreview')(ctx)
    , cannulaAge(ctx)
    , require('./sensorage')(ctx)
    , require('./insulinage')(ctx)
    , require('./batteryage')(ctx)
    , require('./basalprofile')(ctx)
    , require('./bolus')(ctx) // fake plugin to hold extended settings
    , require('./boluscalc')(ctx) // fake plugin to show/hide
    , require('./profile')(ctx) // fake plugin to hold extended settings
    , require('./speech')(ctx)
    , require('./dbsize')(ctx)
  ];

  const serverDefaultPlugins: PluginModule[] = [
    require('./bgnow')(ctx)
    , require('./rawbg')(ctx)
    , require('./direction')(ctx)
    , require('./upbat')(ctx)
    , require('./ar2')(ctx)
    , require('./simplealarms')(ctx)
    , require('./errorcodes')(ctx)
    , require('./iob')(ctx)
    , require('./cob')(ctx)
    , require('./pump')(ctx)
    , require('./openaps')(ctx)
    , require('./xdripjs')(ctx)
    , require('./loop')(ctx)
    , require('./boluswizardpreview')(ctx)
    , cannulaAge(ctx)
    , require('./sensorage')(ctx)
    , require('./insulinage')(ctx)
    , require('./batteryage')(ctx)
    , require('./treatmentnotify')(ctx)
    , require('./timeago')(ctx)
    , require('./basalprofile')(ctx)
    , require('./dbsize')(ctx)
    , require('./runtimestate')(ctx)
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
    base: require('./pluginbase')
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
