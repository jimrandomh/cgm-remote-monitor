'use strict';

import _ from 'lodash';
import async from 'async';

type IntentHandler = (...args: any[]) => any;
type RollupHandler = (...args: any[]) => any;
type RollupEntry = { handler: RollupHandler; name?: string };

const init = ((env: any, ctx: PluginCtx) => {
  console.log('Configuring Alexa...');

  const intentHandlers: Record<string, Record<string, { handler?: IntentHandler }> & { handler?: IntentHandler }> = {};
  const rollup: Record<string, RollupEntry[]> = {};

  // There is no protection for a previously handled metric - one plugin can overwrite the handler of another plugin.
  function configureIntentHandler(intent: string, handler: IntentHandler, metrics?: string[]) {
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
    if (metric === undefined) {
      console.log('Looking for handler for intent \'' + intentName + '\'');
      if (intentName
        && intentHandlers[intentName]
        && intentHandlers[intentName].handler
      ) {
        console.log('Found!');
        return intentHandlers[intentName].handler;
      }
    } else {
      console.log('Looking for handler for intent \'' + intentName + '\' for metric \'' + metric + '\'');
      if (intentName
        && intentHandlers[intentName]
        && intentHandlers[intentName][metric]
        && intentHandlers[intentName][metric].handler
      ) {
        console.log('Found!');
        return intentHandlers[intentName][metric].handler;
      }
    }

    console.log('Not found!');
    return null;
  }

  function addToRollup(rollupGroup: string, handler: RollupHandler, rollupName?: string) {
    if (!rollup[rollupGroup]) {
      console.log('Creating the rollup group: ', rollupGroup);
      rollup[rollupGroup] = [];
    }
    rollup[rollupGroup].push({handler: handler, name: rollupName});
  }

  function getRollup(rollupGroup: string, sbx: PluginSbx, slots: any, locale: any, callback: (result: string) => void) {
    const handlers = _.map(rollup[rollupGroup], 'handler');
    console.log('Rollup array for ', rollupGroup);
    console.log(rollup[rollupGroup]);
    const nHandlers: RollupHandler[] = [];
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

  // This creates the expected alexa response
  function buildSpeechletResponse(title: string, output: string, repromptText: string, shouldEndSession: boolean) {
    return {
      version: '1.0',
      response: {
        outputSpeech: {
          type: 'PlainText',
          text: output
        },
        card: {
          type: 'Simple',
          title: title,
          content: output
        },
        reprompt: {
          outputSpeech: {
            type: 'PlainText',
            text: repromptText
          }
        },
        shouldEndSession: shouldEndSession
      }
    };
  }

  const alexa = {
    configureIntentHandler,
    getIntentHandler,
    addToRollup,
    getRollup,
    buildSpeechletResponse
  };

  return alexa;
})

export type AlexaPlugin = ReturnType<typeof init>;
export default init;
