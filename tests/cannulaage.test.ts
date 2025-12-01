import cannulaAge from '../lib/plugins/cannulaage';
import envModule from '../lib/server/env';
import ddataModule from '../lib/data/ddata';
import notificationsModule from '../lib/notifications';
import sandboxModule from '../lib/sandbox';
import languageModule from '../lib/language';
import should from 'should';
import helperModule from './inithelper';
const helper = helperModule();
const levels = helper.ctx.levels;

describe('cage', function ( ) {
  var env = envModule();
  var ctx = helper.getctx();

  ctx.ddata = ddataModule();
  ctx.notifications = notificationsModule(env, ctx);
  
  var cage = cannulaAge(ctx);
  var sandbox = sandboxModule(ctx);
  function prepareSandbox ( ) {
    var sbx = sandboxModule().serverInit(env, ctx);
    sbx.offerProperty('iob', function () {
      return {iob: 0};
    });
    return sbx;
  }

  it('set a pill to the current cannula age', function (done) {

    var data = {
      sitechangeTreatments: [
        {eventType: 'Site Change', notes: 'Foo', mills: Date.now() - 48 * 60 * 60000}
        , {eventType: 'Site Change', notes: 'Bar', mills: Date.now() - 24 * 60 * 60000}
        ]
    };

    var ctx = {
      settings: {}
      , pluginBase: {
        updatePillText: function mockedUpdatePillText(plugin, options) {
          options.value.should.equal('24h');
          options.info[1].value.should.equal('Bar');
          done();
        }
      }
      , language: languageModule()
    };

    var sbx = sandbox.clientInit(ctx, Date.now(), data);
    cage.setProperties(sbx);
    cage.updateVisualisation(sbx);

  });

  it('set a pill to the current cannula age', function (done) {

    var data = {
      sitechangeTreatments: [
        {eventType: 'Site Change', notes: 'Foo', mills: Date.now() - 48 * 60 * 60000}
        , {eventType: 'Site Change', notes: '', mills: Date.now() - 59 * 60000}
        ]
    };

    var ctx = {
      settings: {}
      , pluginBase: {
        updatePillText: function mockedUpdatePillText(plugin, options) {
          options.value.should.equal('0h');
          options.info.length.should.equal(1);
          done();
        }
      }
      , language: languageModule()
    };
    var sbx = sandbox.clientInit(ctx, Date.now(), data);
    cage.setProperties(sbx);
    cage.updateVisualisation(sbx);

  });

  
 it('trigger a warning when cannula is 48 hours old', function (done) {
    ctx.notifications.initRequests();

    var before = Date.now() - (48 * 60 * 60 * 1000);

    ctx.ddata.sitechangeTreatments = [{eventType: 'Site Change', mills: before}];

    var sbx = prepareSandbox();
    sbx.extendedSettings = { 'enableAlerts': 'TRUE' };
    cage.setProperties(sbx);
    cage.checkNotifications(sbx);

    var highest = ctx.notifications.findHighestAlarm('CAGE');
    highest.level.should.equal(levels.WARN);
    highest.title.should.equal('Cannula age 48 hours');
    done();
  });

});
