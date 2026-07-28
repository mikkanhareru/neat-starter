module.exports = {
  // Shorthand for the current page's UI string dictionary (see strings.yaml),
  // e.g. {{ t.footer.contact }}. Depends on page.lang, computed by the i18n plugin.
  t: (data) => (data.strings || {})[data.page.lang],
};
