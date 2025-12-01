import should from 'should';
import benv from 'benv';
import pluginbaseInit from '../lib/plugins/pluginbase';
import headlessModule from './fixtures/headless';

describe('pluginbase', function ( ) {
  this.timeout(50000); // TODO: see why this test takes longer on Travis to complete

  var headless = headlessModule(benv, this);

  before(function (done) {
    done( );
  });

  after(function (done) {
    done( );
  });

  beforeEach(function (done) {
    headless.setup({ }, done);
  });

  afterEach(function (done) {
    headless.teardown( );
    done( );
  });


  it('does stuff', function() {

    function div (clazz) {
      return $('<div class="' + clazz + '"></div>');
    }

    var container = div('container')
      , bgStatus = div('bgStatus').appendTo(container)
      , majorPills = div('majorPills').appendTo(bgStatus)
      , minorPills = div('minorPills').appendTo(bgStatus)
      , statusPills = div('statusPills').appendTo(bgStatus)
      , tooltip = div('tooltip').appendTo(container)
      ;

    var fake = {
      name: 'fake'
      , label: 'Insulin-on-Board'
      , pluginType: 'pill-major'
    };

    var pluginbase = pluginbaseInit(majorPills, minorPills, statusPills, bgStatus, tooltip);

    pluginbase.updatePillText(fake, {
      value: '123'
      , label: 'TEST'
      , info: [{label: 'Label', value: 'Value'}]
    });

    majorPills.length.should.equal(1);
  });

});
