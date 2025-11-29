const init = ((_ctx: PluginCtx) => {
  function setProperties(sbx: PluginSbx) {
    sbx.offerProperty('runtimestate', function setProp ( ) {
      return {
        state: sbx.runtimeState
      };
    });
  }

  const runtime = {
    name: 'runtimestate'
    , label: 'Runtime state'
    , pluginType: 'fake'
    , setProperties
  };

  return runtime;

}) satisfies PluginModuleInit;

export type RuntimeStatePlugin = ReturnType<typeof init>;
export default init;