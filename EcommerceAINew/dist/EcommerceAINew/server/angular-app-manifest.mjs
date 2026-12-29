
export default {
  bootstrap: () => import('./main.server.mjs').then(m => m.default),
  baseHref: "/",
  criticalCssPlans: [[1,"/styles-WNN3FX6Y.css",101,["body"],[],[[5,["html",1],"{min-height:100%;margin:0}",[0,0]],[5,1,"{background:#f8fafc}",[0]],[5,["*","*:before","*:after"],"{box-sizing:border-box}",[0,0,0]]]]],
  locale: undefined,
  routes: [
  {
    "renderMode": 2,
    "preload": [
      "chunk-Deq3qV8I.js",
      "chunk-BAE8epfp.js"
    ],
    "route": "/"
  },
  {
    "renderMode": 2,
    "preload": [
      "chunk-CGF5VS1c.js",
      "chunk-BAE8epfp.js",
      "chunk-Bq8mpeJd.js"
    ],
    "route": "/product-catalog"
  },
  {
    "renderMode": 0,
    "preload": [
      "chunk-CPfiWZK1.js",
      "chunk-Bq8mpeJd.js"
    ],
    "route": "/product-catalog/*"
  },
  {
    "renderMode": 2,
    "redirectTo": "/product-catalog",
    "relativeRedirect": true,
    "route": "/products"
  },
  {
    "renderMode": 2,
    "redirectTo": "/",
    "relativeRedirect": true,
    "route": "/**"
  }
],
  entryPointToBrowserMapping: undefined,
  assets: {
    "index.csr.html": {size: 885, hash: "67ff808fbc84e549", text: () => import("./assets-chunks/index.csr.html.mjs").then(m => m.default)},
    "index.server.html": {size: 996, hash: "0b943a28ff0b3e2b", text: () => import("./assets-chunks/index.server.html.mjs").then(m => m.default)},
    "index.html": {size: 10090, hash: "bb7a83378e00f176", text: () => import("./assets-chunks/index.html.mjs").then(m => m.default)},
    "product-catalog/index.html": {size: 27242, hash: "4e16109ebfcf1925", text: () => import("./assets-chunks/product-catalog/index.html.mjs").then(m => m.default)}
  },
};
