// this is just a fake plugin to hold extended settings

const init = ((_ctx: PluginCtx) => {
  const profile = {
    name: 'profile'
    , label: 'Profile'
    , pluginType: 'fake'
  };

  return profile;
}) satisfies PluginModuleInit;

export type ProfilePlugin = ReturnType<typeof init>;
export default init;