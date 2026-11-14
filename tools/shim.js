/* Static-hosting shim, loaded before the app bundle on every page.
 *
 * 1. __museImg   – replaces the next/image optimizer: maps an image src to
 *                  the file mirrored in this bundle.
 * 2. fetch patch – the Next.js router asks the server for RSC payloads
 *                  (same URL, different headers). A static host cannot vary
 *                  on headers, so those requests are answered from the
 *                  pre-saved files under /_rsc/. This keeps client-side
 *                  navigation and prefetching working exactly as on the
 *                  original deployment.
 */
;(function () {
  var CDN = 'https://upmotiontech.sgp1.cdn.digitaloceanspaces.com/'

  window.__museImg = function (src) {
    if (typeof src !== 'string') return src
    if (src.indexOf(CDN) === 0) return '/media/' + src.slice(CDN.length)
    if (src.charAt(0) === '/' && src.charAt(1) !== '/') {
      var q = src.indexOf('?')
      return q === -1 ? src : src.slice(0, q)
    }
    return src
  }

  var nativeFetch = window.fetch.bind(window)
  var enc = function (p) {
    return p.split('/').map(encodeURIComponent).join('/')
  }

  function respond(body, status, headers, url) {
    var res = new Response(body, { status: status, headers: headers || {} })
    Object.defineProperty(res, 'url', { value: url })
    return res
  }

  window.fetch = function (input, init) {
    var target, href
    try {
      var req = typeof Request !== 'undefined' && input instanceof Request ? input : null
      var url = new URL(req ? req.url : String(input), location.href)
      var h = new Headers((init && init.headers) || (req ? req.headers : undefined))
      if (url.origin === location.origin && h.get('rsc') === '1' && !h.get('next-action')) {
        var seg = h.get('next-router-segment-prefetch')
        var variant = seg ? '__seg/' + seg.replace(/^\//, '') : h.get('next-router-prefetch') ? '__prefetch' : '__full'
        var route = url.pathname.replace(/\/+$/, '')
        target = '/_rsc/' + enc(route === '' ? 'index' : decodeURIComponent(route.slice(1))) + '/' + enc(variant) + '.json'
        href = url.href
      }
    } catch (e) {
      target = null
    }
    if (!target) return nativeFetch(input, init)
    return nativeFetch(target, { signal: init && init.signal })
      .then(function (r) {
        if (!r.ok) return respond(null, 404, null, href)
        return r.json().then(function (j) {
          return respond(j.body, 200, j.headers, href)
        })
      })
      .catch(function (err) {
        if (err && err.name === 'AbortError') throw err
        return respond(null, 404, null, href)
      })
  }

  // 3. Data layer – the pages ask an API for artists, artworks, exhibitions…
  //    Those calls are answered from /_data/db.json (built from content/db.json),
  //    including search, filters, sorting and paging. No server involved.
  var dbPromise
  function loadDb() {
    return dbPromise || (dbPromise = nativeFetch('/_data/db.json').then(function (r) { return r.json() }))
  }
  function has(text, q) {
    return String(text || '').toLowerCase().indexOf(q) !== -1
  }
  function paged(list, q, fallbackLimit) {
    var limit = Math.max(1, parseInt(q.limit, 10) || fallbackLimit)
    var page = Math.max(1, parseInt(q.page, 10) || 1)
    return { items: list.slice((page - 1) * limit, page * limit), total: list.length, page: page, limit: limit, totalPages: Math.max(1, Math.ceil(list.length / limit)) }
  }
  function truthy(v) {
    return v === true || v === 'true' || v === 1 || v === '1'
  }
  var routes = {
    '/categories': function (db) { return db.categories },
    '/artists': function (db, q) {
      var list = db.artists
      if (q.search) { var s = String(q.search).toLowerCase(); list = list.filter(function (a) { return has(a.displayName, s) || has(a.fullName, s) }) }
      if (truthy(q.featured)) list = list.filter(function (a) { return a.featured })
      return paged(list, q, 12)
    },
    '/artworks': function (db, q) {
      var list = db.artworks
      if (q.category) {
        var cat = db.categories.filter(function (c) { return c.id === q.category || c.slug === q.category })[0]
        var id = cat ? cat.id : q.category
        list = list.filter(function (a) { return a.category === id })
      }
      var mediums = []
      list.forEach(function (a) { if (a.medium && mediums.indexOf(a.medium) === -1) mediums.push(a.medium) })
      mediums.sort()
      if (q.search) { var s = String(q.search).toLowerCase(); list = list.filter(function (a) { return has(a.title, s) || has(a.artistName, s) || has(a.code, s) || has(a.medium, s) }) }
      if (q.status) list = list.filter(function (a) { return (a.status || 'Available') === q.status })
      if (q.medium) list = list.filter(function (a) { return a.medium === q.medium })
      if (truthy(q.selected)) list = list.filter(function (a) { return a.selected })
      if (q.sort === 'artist') list = list.slice().sort(function (a, b) { return String(a.artistName).localeCompare(String(b.artistName)) || String(a.title).localeCompare(String(b.title)) })
      if (q.sort === 'code') list = list.slice().sort(function (a, b) { return String(a.code).localeCompare(String(b.code), 'en', { numeric: true }) })
      var out = paged(list, q, 12)
      out.mediums = mediums
      return out
    },
    '/exhibitions': function (db, q) {
      var list = db.exhibitions
      if (q.status) list = list.filter(function (e) { return e.status === q.status })
      if (q.limit) list = list.slice(0, parseInt(q.limit, 10) || list.length)
      return list
    },
    '/catalogues': function (db, q) { return paged(db.catalogues || [], q, 12) },
    '/press-releases': function (db) { return db.pressReleases || [] },
  }
  function fail(config, status, message) {
    var err = new Error(message)
    err.config = config
    err.response = { status: status, statusText: '', data: { message: message }, headers: {}, config: config }
    return Promise.reject(err)
  }
  window.__museApi = function (config) {
    var path = String(config.url || '').split('?')[0].replace(/^.*\/_data/, '')
    var handler = routes[path.replace(/\/+$/, '')]
    return loadDb().then(function (db) {
      if (String(config.method || 'get').toLowerCase() !== 'get')
        return fail(config, 503, 'This form is not connected yet. Please email ' + db.site.email + '.')
      if (!handler) return fail(config, 404, 'Not found')
      return { data: handler(db, config.params || {}), status: 200, statusText: 'OK', headers: {}, config: config, request: {} }
    })
  }
})()
