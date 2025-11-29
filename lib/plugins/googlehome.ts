import _ from 'lodash';
import async from 'async';

const init = ((env: any, ctx: PluginCtx) => {
  console.log('Configuring Google Home...');

  const intentHandlers: Record<string, any> = {};
  const rollup: Record<string, any[]> = {};

  // There is no protection for a previously handled metric - one plugin can overwrite the handler of another plugin.
  function configureIntentHandler(intent, handler, metrics) {
    if (!intentHandlers[intent]) {
      intentHandlers[intent] = {};
    }
    if (metrics) {
      for (let i = 0, len = metrics.length; i < len; i++) {
        if (!intentHandlers[intent][metrics[i]]) {
          intentHandlers[intent][metrics[i]] = {};
        }
        console.log('Storing handler for intent \'' + intent + '\' for metric \'' + metrics[i] + '\'');
        intentHandlers[intent][metrics[i]].handler = handler;
      }
    } else {
      console.log('Storing handler for intent \'' + intent + '\'');
      intentHandlers[intent].handler = handler;
    }
  }

  // This function retrieves a handler based on the intent name and metric requested.
  function getIntentHandler(intentName, metric) {
    console.log('Looking for handler for intent \'' + intentName + '\' for metric \'' + metric + '\'');
    if (intentName && intentHandlers[intentName]) {
      if (intentHandlers[intentName][metric] && intentHandlers[intentName][metric].handler) {
        console.log('Found!');
        return intentHandlers[intentName][metric].handler;
      } else if (intentHandlers[intentName].handler) {
        console.log('Found!');
        return intentHandlers[intentName].handler;
      }
      console.log('Not found!');
      return null;
    } else {
      console.log('Not found!');
      return null;
    }
  }

  function addToRollup(rollupGroup, handler, rollupName) {
    if (!rollup[rollupGroup]) {
      console.log('Creating the rollup group: ', rollupGroup);
      rollup[rollupGroup] = [];
    }
    rollup[rollupGroup].push({handler: handler, name: rollupName});
  }

  function getRollup(rollupGroup, sbx: PluginSbx, slots, locale, callback) {
    var handlers = _.map(rollup[rollupGroup], 'handler');
    console.log('Rollup array for ', rollupGroup);
    console.log(rollup[rollupGroup]);
    const nHandlers: any[] = [];
    _.each(handlers, function (handler) {
      nHandlers.push(handler.bind(null, slots, sbx));
    });
    async.parallelLimit(nHandlers, 10, function(err, results) {
      if (err) {
        console.error('Error: ', err);
      }
      callback(_.map(_.orderBy(results, ['priority'], ['asc']), 'results').join(' '));
    });
  }

  // This creates the expected Google Home response
  function buildSpeechletResponse(output, expectUserResponse) {
    return {
      payload: {
        google: {
          expectUserResponse: expectUserResponse,
          richResponse: {
            items: [
              {
                simpleResponse: {
                  textToSpeech: output
                }
              }
            ]
          }
        }
      }
    };
  }

  const googleHome = {
    configureIntentHandler,
    getIntentHandler,
    addToRollup,
    getRollup,
    buildSpeechletResponse
  };

  return googleHome;
});

export type GoogleHomePlugin = ReturnType<typeof init>;
export default init;