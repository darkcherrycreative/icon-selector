# Icon Selector

This local Strapi plugin adds an **Icon Selector** custom field to the Content-Type Builder. It searches SVG files in `public/icons`, displays matching previews, and stores the selected value as JSON:

```json
{
  "name": "address-book",
  "svg": "<svg ...>...</svg>"
}
```

The `name` omits the `.svg` extension. The picker reads the SVG contents only when an icon is selected.
