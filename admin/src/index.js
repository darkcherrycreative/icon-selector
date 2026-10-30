const pluginId = 'icon-selector';

export default {
  register(app) {
    app.customFields.register({
      name: 'icon-selector',
      pluginId,
      type: 'json',
      intlLabel: {
        id: `${pluginId}.icon-selector.label`,
        defaultMessage: 'Icon Selector',
      },
      intlDescription: {
        id: `${pluginId}.icon-selector.description`,
        defaultMessage: 'Search for and select an SVG icon.',
      },
      components: {
        Input: async () =>
          import('./components/IconSelectorInput').then((module) => ({
            default: module.default,
          })),
      },
    });

    app.registerPlugin({
      id: pluginId,
      name: 'Icon Selector',
    });
  },
};
