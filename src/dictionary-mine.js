/*
 * dictionary-mine.js: your own words.
 *
 * This file is empty on purpose. In ResumeFit, load your keywords file and press
 * "Copy as library file". Replace the contents of this file with the text it
 * gives you, and upload the file. Each word becomes a skill in the library.
 *
 * Load order: after the other dictionary files and before engine.js.
 */
(function (root) {
  'use strict';

  var pack = [];

  root.ResumeFitDictionary = (root.ResumeFitDictionary || []).concat(pack);
})(typeof globalThis !== 'undefined' ? globalThis : this);
