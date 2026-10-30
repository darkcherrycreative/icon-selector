'use strict';

module.exports = {
  register({ strapi }) {
    strapi.customFields.register({
      name: 'icon-selector',
      plugin: 'icon-selector',
      type: 'json',
    });
  },
  controllers: {
    icons: require('./controllers/icons'),
  },
  routes: require('./routes'),
};
