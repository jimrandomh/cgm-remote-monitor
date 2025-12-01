import fs from 'fs';
import moment from 'moment-timezone';
import languageModule from '../lib/language';
const language = languageModule(fs);
import settingsModule from '../lib/settings';
const settings = settingsModule();
import levels from '../lib/levels';

const helper: any = function helperFactory() {

    helper.ctx = {
        language: language
        , settings: settings
        , levels: levels
        , moment: moment
      };

    helper.getctx = function getctx () {
        return helper.ctx;
    }

    return helper;
}

export default helper;
