const init = ((_ctx?: PluginCtx) => {
  function setProperties(sbx: PluginSbx) {
    sbx.offerProperty('direction', function setDirection ( ) {
      if (!sbx.isCurrent(sbx.lastSGVEntry())) {
        return undefined;
      } else {
        return direction.info(sbx.lastSGVEntry());
      }
    });
  }

  function updateVisualisation(sbx: PluginSbx) {
    var prop = sbx.properties.direction;

    if (!prop || !prop.value) {
      sbx.pluginBase.updatePillText(direction, {
        hide: true
      });
    } else {
      if (sbx.lastSGVMgdl() < 39) {
        prop.value = 'CGM ERROR';
        prop.label = '✖';
      }

      sbx.pluginBase.updatePillText(direction, {
        label: prop && prop.label + '&#xfe0e;'
        , directHTML: true
      });
    }
  }

  function info(sgv) {
    const result: any = { display: null };

    if (!sgv) { return result; }

    result.value = sgv.direction;
    result.label = directionToChar(result.value);
    result.entity = charToEntity(result.label);

    return result;
  }

  const dir2Char = {
    NONE: '⇼'
    , TripleUp: '⤊'
    , DoubleUp: '⇈'
    , SingleUp: '↑'
    , FortyFiveUp: '↗'
    , Flat: '→'
    , FortyFiveDown: '↘'
    , SingleDown: '↓'
    , DoubleDown: '⇊'
    , TripleDown: '⤋'
    , 'NOT COMPUTABLE': '-'
    , 'RATE OUT OF RANGE': '⇕'
  };

  function charToEntity(char) {
    return char && char.length && '&#' + char.charCodeAt(0) + ';';
  }

  function directionToChar(direction) {
    return dir2Char[direction] || '-';
  }

  const direction = {
    name: 'direction'
    , label: 'BG direction'
    , pluginType: 'bg-status'
    , setProperties
    , updateVisualisation
    , info
  };

  return direction;
}) satisfies PluginModuleInit;

export type DirectionPlugin = ReturnType<typeof init>;
export default init;
