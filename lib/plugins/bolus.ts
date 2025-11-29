const init = ((_ctx: PluginCtx) => {
  function getPrefs(sbx: PluginSbx) {
    return {
      renderFormat: sbx.extendedSettings.renderFormat ? sbx.extendedSettings.renderFormat : 'default'
      , renderOver: sbx.extendedSettings.renderOver ? sbx.extendedSettings.renderOver : 0
      , notifyOver: sbx.extendedSettings.notifyOver ? sbx.extendedSettings.notifyOver : 0
    };
  }

  const bolus = {
    name: 'bolus'
    , label: 'Bolus'
    , pluginType: 'fake'
    , getPrefs
  };

  return bolus;
}) satisfies PluginModuleInit;

export type BolusPlugin = ReturnType<typeof init>;
export default init;