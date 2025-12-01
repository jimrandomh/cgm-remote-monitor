/**
 * Check the string for strictly valid number (no other characters present)
 * @param {any} str
 */
export function isNumberInString (str) {
  return !isNaN(parseFloat(str)) && isFinite(str);
}


/**
 * Check the string for non-whitespace characters presence
 * @param {any} input
 */
export function isNullOrWhitespace (input) {

  if (typeof input === 'undefined' || input == null) return true;

  return input.replace(/\s/g, '').length < 1;
}
