import './bundle.source';
import reportPlugins from '../lib/report_plugins';
import predictions from '../lib/report/predictions';
import reportclient from '../lib/report/reportclient';
import profileeditor from '../lib/profile/profileeditor';
import food from '../lib/food/food';

console.info('Nightscout report bundle start');

window.Nightscout.report_plugins_preinit = reportPlugins;
window.Nightscout.predictions = predictions;
window.Nightscout.reportclient = reportclient;
window.Nightscout.profileclient = profileeditor;
window.Nightscout.foodclient = food;

console.info('Nightscout report bundle ready');

// Needed for Hot Module Replacement
if(typeof(module.hot) !== 'undefined') {
    module.hot.accept()
}
