export {};

declare global {
  type PluginCtx = any;
  type PluginSbx = any;

  type PluginModule = {
    name: string;
    label: string;
    pluginType: string;
  }
  type PluginModuleInit = (ctx: PluginCtx) => PluginModule;
}

