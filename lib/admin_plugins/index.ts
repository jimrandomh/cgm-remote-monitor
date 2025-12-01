import _find from 'lodash/find';
import _each from 'lodash/each';
import subjectsPlugin from './subjects';
import rolesPlugin from './roles';
import cleanstatusdbPlugin from './cleanstatusdb';
import cleantreatmentsdbPlugin from './cleantreatmentsdb';
import cleanentriesdbPlugin from './cleanentriesdb';
import futureitemsPlugin from './futureitems';

declare global {
  type AdminPlugin = {
    name: string;
    label: string;
    pluginType: "admin";
    actions?: any[]
  }
}

function init(ctx) {
    const allPlugins = [
        subjectsPlugin(ctx)
      , rolesPlugin(ctx)
      , cleanstatusdbPlugin(ctx)
      , cleantreatmentsdbPlugin(ctx)
      , cleanentriesdbPlugin(ctx)
      , futureitemsPlugin(ctx)
    ];

  function plugins(name?: string) {
    if (name) {
      return _find(allPlugins, {name: name});
    } else {
      return plugins;
    }
  }

  plugins.eachPlugin = function eachPlugin(f) {
    _each(allPlugins, f);
  };

  plugins.createHTML = function createHTML(client) {
    var translate = client.translate;
    plugins.eachPlugin(function addHtml(p) {
      var fs = $('<fieldset>');
      $('#admin_placeholder').append(fs);
      fs.append($('<legend>').append(translate(p.label)));
      for (var i = 0; i < p.actions.length; i++) {
        if (i !== 0) {
          fs.append('<hr>');
        }
        var a = p.actions[i];
        // add main plugin html
        if (a.name) {
          fs.append($('<b>').css('text-decoration','underline').append(translate(a.name)));
          fs.append('<br>');
        }
        fs.append($('<i>').append(translate(a.description)));
        fs.append($('<div>').attr('id','admin_' + p.name + '_' + i + '_html'));
        fs.append($('<button>').addClass('adminButton').attr('plugin',p.name).attr('action',i).append(translate(a.buttonLabel)));
        fs.append($('<span>').attr('id','admin_' + p.name + '_' + i + '_status'));
        if (a.init) {
          a.init(client);
        }
      }
      // add css
      if (p.css) {
        $('<style>')
          .prop('type', 'text/css')
          .html(p.css)
          .appendTo('head');
      }
    });
    $('.adminButton').click(plugins.doAction);
  };

  plugins.doAction = function doAction(event) {
    var Nightscout = window.Nightscout;
    var plugin = $(this).attr('plugin');
    var action = $(this).attr('action');
    var a = plugins(plugin).actions[action];
    var ok = true;
    if (a.confirmText) {
      ok = window.confirm(Nightscout.client.translate(a.confirmText));
    }
    if (ok) {
      console.log('Running action', action, 'on plugin', plugin);
      a.code(Nightscout.client);

      if (!a.preventClose) {
        $(this).css('display', 'none');
      }
    }
    if (event) {
      event.preventDefault();
    }
  };

  return plugins();

}

export default init;
