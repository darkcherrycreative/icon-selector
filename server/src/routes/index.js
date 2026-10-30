'use strict';

const authenticatedAdmin = ['admin::isAuthenticatedAdmin'];

module.exports = {
  admin: {
    type: 'admin',
    routes: [
      {
        method: 'GET',
        path: '/icons',
        handler: 'icons.search',
        config: {
          policies: authenticatedAdmin,
        },
      },
      {
        method: 'GET',
        path: '/icons/:name',
        handler: 'icons.findOne',
        config: {
          policies: authenticatedAdmin,
        },
      },
    ],
  },
};
