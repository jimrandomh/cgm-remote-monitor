import '../static/css/drawer.css';
import '../static/css/dropdown.css';
import '../static/css/sgv.css';
import client from '../lib/client';
import unitsModule from '../lib/units';
import adminPluginsModule from '../lib/admin_plugins';
import reportPlugins from '../lib/report_plugins';
import predictions from '../lib/report/predictions';
import reportclient from '../lib/report/reportclient';
import profileeditor from '../lib/profile/profileeditor';
import food from '../lib/food/food';

$ = require("jquery");

require('jquery-ui-bundle');

window._ = require('lodash');
window.d3 = require('d3');

require('jquery.tooltips');

window.Storage = require('js-storage');

require('flot');
require('../node_modules/flot/jquery.flot.time');
require('../node_modules/flot/jquery.flot.pie');
require('../node_modules/flot/jquery.flot.fillbetween');

const moment = require('moment-timezone');

window.moment = moment;

window.Nightscout = window.Nightscout || {};

var ctx = {
    moment: moment
};

window.Nightscout = {
    client: client,
    units: unitsModule(),
    admin_plugins: adminPluginsModule(ctx)
};

window.Nightscout.report_plugins_preinit = reportPlugins;
window.Nightscout.predictions = predictions;
window.Nightscout.reportclient = reportclient;
window.Nightscout.profileclient = profileeditor;
window.Nightscout.foodclient = food;

console.info('Nightscout bundle ready');

// Needed for Hot Module Replacement
if(typeof(module.hot) !== 'undefined') {
    module.hot.accept()
}
