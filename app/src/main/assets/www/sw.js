/**
 * Copyright 2018 Google Inc. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *     http://www.apache.org/licenses/LICENSE-2.0
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */

// If the loader is already loaded, just stop.
if (!self.define) {
  let registry = {};

  // Used for `eval` and `importScripts` where we can't get script URL by other means.
  // In both cases, it's safe to use a global var because those functions are synchronous.
  let nextDefineUri;

  const singleRequire = (uri, parentUri) => {
    uri = new URL(uri + ".js", parentUri).href;
    return registry[uri] || (
      
        new Promise(resolve => {
          if ("document" in self) {
            const script = document.createElement("script");
            script.src = uri;
            script.onload = resolve;
            document.head.appendChild(script);
          } else {
            nextDefineUri = uri;
            importScripts(uri);
            resolve();
          }
        })
      
      .then(() => {
        let promise = registry[uri];
        if (!promise) {
          throw new Error(`Module ${uri} didn’t register its module`);
        }
        return promise;
      })
    );
  };

  self.define = (depsNames, factory) => {
    const uri = nextDefineUri || ("document" in self ? document.currentScript.src : "") || location.href;
    if (registry[uri]) {
      // Module is already loading or loaded.
      return;
    }
    let exports = {};
    const require = depUri => singleRequire(depUri, uri);
    const specialDeps = {
      module: { uri },
      exports,
      require
    };
    registry[uri] = Promise.all(depsNames.map(
      depName => specialDeps[depName] || require(depName)
    )).then(deps => {
      factory(...deps);
      return exports;
    });
  };
}
define(['./workbox-afac4cd2'], (function (workbox) { 'use strict';

  self.skipWaiting();
  workbox.clientsClaim();
  /**
   * The precacheAndRoute() method efficiently caches and responds to
   * requests for URLs in the manifest.
   * See https://goo.gl/S9QRab
   */
  workbox.precacheAndRoute([{
    "url": "pwa-maskable-512x512.png",
    "revision": "78a3f51547b480b9cca7695761267ec0"
  }, {
    "url": "pwa-512x512.png",
    "revision": "c70191bebdef8f841a4ddf73c8904091"
  }, {
    "url": "pwa-192x192.png",
    "revision": "7f9e8275825f3ed888b8b7356556cbe0"
  }, {
    "url": "local_connect_logo.jpg",
    "revision": "76d542a6adc053265e28895d9a78ec4c"
  }, {
    "url": "index.html",
    "revision": "cbad46055c5958ede504823bf7d34a61"
  }, {
    "url": "icon.svg",
    "revision": "bf5c77c5e7b532fa5fe0fa7f742d7699"
  }, {
    "url": "apple-touch-icon.png",
    "revision": "ce491390b61ffa389f757eed62080ab6"
  }, {
    "url": "assets/workbox-window.prod.es5-BBnX5xw4.js",
    "revision": null
  }, {
    "url": "assets/index-CvHYwvPI.css",
    "revision": null
  }, {
    "url": "assets/index-BOaVX8MZ.js",
    "revision": null
  }, {
    "url": "apple-touch-icon.png",
    "revision": "ce491390b61ffa389f757eed62080ab6"
  }, {
    "url": "icon.svg",
    "revision": "bf5c77c5e7b532fa5fe0fa7f742d7699"
  }, {
    "url": "local_connect_logo.jpg",
    "revision": "76d542a6adc053265e28895d9a78ec4c"
  }, {
    "url": "pwa-192x192.png",
    "revision": "7f9e8275825f3ed888b8b7356556cbe0"
  }, {
    "url": "pwa-512x512.png",
    "revision": "c70191bebdef8f841a4ddf73c8904091"
  }, {
    "url": "pwa-maskable-512x512.png",
    "revision": "78a3f51547b480b9cca7695761267ec0"
  }, {
    "url": "manifest.webmanifest",
    "revision": "7701caafc90df115ee1e8f92740fcebb"
  }], {});
  workbox.cleanupOutdatedCaches();
  workbox.registerRoute(new workbox.NavigationRoute(workbox.createHandlerBoundToURL("index.html")));
  workbox.registerRoute(/^https:\/\/fonts\.googleapis\.com\/.*/i, new workbox.CacheFirst({
    "cacheName": "google-fonts-cache",
    plugins: [new workbox.ExpirationPlugin({
      maxEntries: 10,
      maxAgeSeconds: 31536000
    }), new workbox.CacheableResponsePlugin({
      statuses: [0, 200]
    })]
  }), 'GET');
  workbox.registerRoute(/^https:\/\/fonts\.gstatic\.com\/.*/i, new workbox.CacheFirst({
    "cacheName": "gstatic-fonts-cache",
    plugins: [new workbox.ExpirationPlugin({
      maxEntries: 10,
      maxAgeSeconds: 31536000
    }), new workbox.CacheableResponsePlugin({
      statuses: [0, 200]
    })]
  }), 'GET');

}));
