'use strict';

const fs = require('node:fs/promises');
const path = require('node:path');

const resultLimit = 48;

module.exports = ({ strapi }) => ({
  async search(ctx) {
    const query =
      typeof ctx.query.search === 'string' ? ctx.query.search.trim().toLowerCase() : '';

    if (!query) {
      ctx.body = { data: [] };
      return;
    }

    const iconDirectory = path.join(strapi.dirs.static.public, 'icons');
    const files = await fs.readdir(iconDirectory, { withFileTypes: true });
    const icons = files
      .filter(
        (file) =>
          file.isFile() &&
          path.extname(file.name).toLowerCase() === '.svg' &&
          /^[\w-]+$/.test(path.basename(file.name, path.extname(file.name)))
      )
      .map((file) => path.basename(file.name, path.extname(file.name)))
      .filter((name) => name.toLowerCase().includes(query))
      .sort((left, right) => left.localeCompare(right))
      .slice(0, resultLimit)
      .map((name) => ({ name, url: getIconUrl(strapi, ctx, name) }));

    ctx.body = { data: icons };
  },

  async findOne(ctx) {
    const { name } = ctx.params;
    if (typeof name !== 'string' || !/^[\w-]+$/.test(name)) {
      return ctx.badRequest('Invalid icon name.');
    }

    const iconDirectory = path.resolve(strapi.dirs.static.public, 'icons');
    const iconPath = path.resolve(iconDirectory, `${name}.svg`);
    if (!iconPath.startsWith(`${iconDirectory}${path.sep}`)) {
      return ctx.badRequest('Invalid icon name.');
    }

    try {
      const svg = await fs.readFile(iconPath, 'utf8');
      ctx.body = { data: { name, svg, url: getIconUrl(strapi, ctx, name) } };
    } catch (error) {
      if (error.code === 'ENOENT') {
        return ctx.notFound('Icon not found.');
      }
      throw error;
    }
  },
});

const getIconUrl = (strapi, ctx, name) => {
  const baseUrl = strapi.config.get('server.url') || ctx.origin;
  return new URL(`/icons/${encodeURIComponent(name)}.svg`, baseUrl).toString();
};
