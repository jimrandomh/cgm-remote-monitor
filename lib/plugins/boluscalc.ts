// this is just a fake plugin to enable hiding from settings drawer

const init = ((_ctx: PluginCtx) => {
  const boluscalc = {
    name: 'boluscalc'
    , label: 'Bolus Wizard'
    , pluginType: 'drawer'
  };

  return boluscalc;
}) satisfies PluginModuleInit;

export type BolusCalcPlugin = ReturnType<typeof init>;
export default init;