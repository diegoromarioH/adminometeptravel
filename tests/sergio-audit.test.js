import test from 'node:test';
import assert from 'node:assert/strict';
import {normalizeCatalogSlug} from '../src/utils/normalizeSlug.js';
import {normalizeExternalImageUrl,publicImagePreview} from '../src/utils/externalImageUrl.js';

test('catalog slugs retain identity semantics and are URL-safe lowercase',()=>{
 assert.equal(normalizeCatalogSlug('centro-PUMA'),'centro-puma');
 assert.equal(normalizeCatalogSlug('Danza Nicaragüense'),'danza-nicaraguense');
 assert.equal(normalizeCatalogSlug('  Ojo de Agua  '),'ojo-de-agua');
});
test('encoded Google photo URLs decode to a canonical width and use a proxy',()=>{
 const url='https%3A%2F%2Flh3.googleusercontent.com%2Fp%2Fexample-photo%3Dw480-h360';
 const result=normalizeExternalImageUrl(url);
 assert.equal(result.error,undefined);
 assert.equal(result.google,true);
 assert.equal(result.url,'https://lh3.googleusercontent.com/p/example-photo=s1333');
});
test('Google Maps pages are not scraped and internal addresses cannot be fetched',()=>{
 assert.ok(normalizeExternalImageUrl('https://maps.app.goo.gl/random').error);
 assert.ok(normalizeExternalImageUrl('https://localhost/admin').error);
 assert.ok(normalizeExternalImageUrl('http://example.com/image.png').error);
});
test('public website branding relative paths resolve to the public origin from superadmin',()=>{
 assert.equal(publicImagePreview('/RO.png'),'https://ometepetravel.com/RO.png');
 assert.equal(publicImagePreview('/brand/icon-color.svg'),'https://ometepetravel.com/brand/icon-color.svg');
 assert.equal(publicImagePreview('https://some-cdn.com/photo.png'),'https://some-cdn.com/photo.png');
});
