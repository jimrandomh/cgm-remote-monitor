let lastEntryValue;
let lastMinutes;
let lastEntryTime;

const init = ((ctx: PluginCtx) => {
    const translate = ctx.language.translate;
    const speechLangCode = ctx.language.speechCode;

    function say(sayIt) {
        console.log('saying', sayIt, 'using lang code',  speechLangCode);
        
        const msg = new SpeechSynthesisUtterance(sayIt.toLowerCase());
        if (speechLangCode) msg.lang = speechLangCode;
        window.speechSynthesis.speak(msg);
    }

    function visualizeAlarm(sbx: PluginSbx, alarm, alarmMessage) {
      console.log('Speech got an Alarm Message:',alarmMessage);
      speech.say(alarmMessage);
    }

    function updateVisualisation(sbx: PluginSbx) {
        if (sbx.data.inRetroMode) return;

        var timeNow = sbx.time;
        var entry = sbx.lastSGVEntry();
        
        if (timeNow && entry && entry.mills) {

            var timeSince = timeNow - entry.mills;
            var timeMinutes = Math.round(timeSince / 60000);

            if (lastEntryTime != entry.mills) {

                var lE = sbx.scaleMgdl(lastEntryValue);
                var cE = sbx.scaleMgdl(entry.mgdl);

                var delta = ((cE - lE) %1 === 0) ? cE - lE : Math.round( (cE - lE) * 10) / 10;

                lastEntryValue = entry.mgdl;
                lastEntryTime = entry.mills;

                var sayIt = sbx.roundBGToDisplayFormat(sbx.scaleMgdl(entry.mgdl));
                
                if (!isNaN(delta)) {

                    sayIt += ', ' + translate('change') + ' ' + delta
                }

                var iob = sbx.properties.iob;
                if (iob) {
                    var iobString = sbx.roundInsulinForDisplayFormat(iob.display);

                    if (iobString) {
                        sayIt += ', IOB ' + iobString;
                    }
                }
                speech.say(sayIt);

            } else {

                if (timeMinutes > 5 && timeMinutes != lastMinutes && timeMinutes % 5 == 0) {
                    lastMinutes = timeMinutes;

                    const lastEntryString = translate('Last entry {0} minutes ago');
                    const sayIt = lastEntryString.replace('{0}', String(timeMinutes));
                    speech.say(sayIt);
                }
            }
        }
    }

    const speech = {
        name: 'speech',
        label: 'Speech',
        pluginType: 'pill-status',
        pillFlip: true,
        say,
        visualizeAlarm,
        updateVisualisation
    };

    return speech;

}) satisfies PluginModuleInit;

export type SpeechPlugin = ReturnType<typeof init>;
export default init;