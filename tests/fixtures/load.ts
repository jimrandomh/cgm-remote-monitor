
var dir = __dirname;
import fs from 'fs';

function text ( ) {
  return sync(dir + '/example.txt').toString( );
}

function json ( ) {
  return JSON.parse(sync(dir + '/example.json'));
}

export function source (src) {
  return source[src]( );
}
source.text = text;
source.json = json;

export function sync (src) {
  return fs.readFileSync(src);
}

export default source;
