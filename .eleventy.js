const yaml = require("js-yaml");
const { DateTime } = require("luxon");
const syntaxHighlight = require("@11ty/eleventy-plugin-syntaxhighlight");
const htmlmin = require("html-minifier");
const { EleventyI18nPlugin } = require("@11ty/eleventy");

module.exports = function (eleventyConfig) {
  // Disable automatic use of your .gitignore
  eleventyConfig.setUseGitIgnore(false);

  // Internationalization: page.lang is derived from the first URL path
  // segment (/ja/... or /en/...). errorMode "never" so that locale_url
  // never throws for pages (e.g. news posts) that don't have a translation.
  eleventyConfig.addPlugin(EleventyI18nPlugin, {
    defaultLanguage: "ja",
    errorMode: "never",
  });

  // Merge data instead of overriding
  eleventyConfig.setDataDeepMerge(true);

  // human readable date
  eleventyConfig.addFilter("readableDate", (dateObj) => {
    return DateTime.fromJSDate(dateObj, { zone: "utc" }).toFormat(
      "dd LLL yyyy"
    );
  });

  // Japanese fiscal year (April-March) for a given calendar year + month
  eleventyConfig.addFilter("fiscalYear", (year, month) =>
    month && month <= 3 ? year - 1 : year
  );

  // Unique, descending list of fiscal years from a collection (for grouping publications)
  eleventyConfig.addFilter("uniqueFiscalYears", (arr) => {
    const years = (arr || []).map((item) =>
      item.data.month && item.data.month <= 3
        ? item.data.year - 1
        : item.data.year
    );
    return [...new Set(years)].sort((a, b) => b - a);
  });

  // Limit a list to the first N items (for "recent" sections)
  eleventyConfig.addFilter("limit", (arr, n) => (arr || []).slice(0, n));

  // Filter a collection to items whose data.<key> equals value
  // (Nunjucks' built-in selectattr only supports truthy checks, not
  // Jinja2-style selectattr(attr, "equalto", value) comparisons)
  eleventyConfig.addFilter("filterByAttr", (arr, key, value) =>
    (arr || []).filter((item) => item.data && item.data[key] === value)
  );

  // Filter a collection to items matching a locale. Items with an explicit
  // `lang` value (members/research — permalink:false, so page.lang can't be
  // derived from a URL) use that; everything else (posts, which do have a
  // real /ja/ or /en/ URL) falls back to the URL-derived page.lang.
  eleventyConfig.addFilter("filterByLang", (arr, lang) =>
    (arr || []).filter(
      (item) => (item.data.lang || item.data.page?.lang) === lang
    )
  );

  // Syntax Highlighting for Code blocks
  eleventyConfig.addPlugin(syntaxHighlight);

  // To Support .yaml Extension in _data
  // You may remove this if you can use JSON
  eleventyConfig.addDataExtension("yaml", (contents) => yaml.load(contents));

  // Copy Static Files to /_Site
  eleventyConfig.addPassthroughCopy({
    "./src/admin/config.yml": "./admin/config.yml",
    "./node_modules/alpinejs/dist/cdn.min.js": "./static/js/alpine.js",
    "./node_modules/prismjs/themes/prism-tomorrow.css":
      "./static/css/prism-tomorrow.css",
  });

  // Copy Image Folder to /_site
  eleventyConfig.addPassthroughCopy("./src/static/img");

  // Copy favicon to route of /_site
  eleventyConfig.addPassthroughCopy("./src/favicon.ico");

  // Minify HTML
  eleventyConfig.addTransform("htmlmin", function (content, outputPath) {
    // Eleventy 1.0+: use this.inputPath and this.outputPath instead
    if (outputPath && outputPath.endsWith(".html")) {
      let minified = htmlmin.minify(content, {
        useShortDoctype: true,
        removeComments: true,
        collapseWhitespace: true,
      });
      return minified;
    }

    return content;
  });

  // Let Eleventy transform HTML files as nunjucks
  // So that we can use .html instead of .njk
  return {
    dir: {
      input: "src",
    },
    htmlTemplateEngine: "njk",
  };
};
