import clockClient from '../lib/client/clock-client';
import unitsModule from '../lib/units';

$ = require("jquery");
window.Nightscout = {
    client: clockClient,
    units: unitsModule(),
};

console.info('Nightscout clock bundle ready');