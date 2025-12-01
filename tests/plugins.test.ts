import should from 'should';
import pluginsInit from '../lib/plugins';
import languageModule from '../lib/language';

describe('Plugins', function ( ) {


  it('should find client plugins, but not server only plugins', function (done) {
    var plugins = pluginsInit({
      settings: { }
      , language: languageModule()
    }).registerClientDefaults();

    plugins('bgnow').name.should.equal('bgnow');
    plugins('rawbg').name.should.equal('rawbg');

    //server only plugin
    should.not.exist(plugins('treatmentnotify'));

    done( );
  });

  it('should find sever plugins, but not client only plugins', function (done) {
    var plugins = pluginsInit({
      settings: { }
      , language: languageModule()
    }).registerServerDefaults();

    plugins('rawbg').name.should.equal('rawbg');
    plugins('treatmentnotify').name.should.equal('treatmentnotify');

    //client only plugin
    should.not.exist(plugins('cannulaage'));

    done( );
  });


});
