const port = Number(process.env.PORT ?? 3000)

const server = Bun.serve({
  port,
  fetch(req) {
    const url = new URL(req.url)

    // redirect after applying container
    // e.g. http://ff1/route?route=https://google.com
    if (url.pathname === '/route') {
      const route = url.searchParams.get('route')
      if (route) {
        console.log('routing via ' + route)

        // cache for a week, since we are routing to the actual URL, we can just cache it as long as we want
        return new Response(null, {
          status: 301,
          headers: {
            Location: route,
            'Cache-Control': 'private, max-age=604800',
          },
        })
      }

      console.error('No route query param was given')
      return Response.json({ message: 'No route was given' }, { status: 400 })
    }

    // route after applying container
    // e.g. http://ff1/me to http://go/me after applying container
    const shortcut = url.pathname.slice(1)
    if (shortcut && !shortcut.includes('/')) {
      console.log('shortcut via ' + shortcut)

      // always serve the cached redirect and refresh it in the background, kind of react query's default
      //   up to a week
      return new Response(null, {
        status: 302,
        headers: {
          Location: `http://go/${shortcut}`,
          'Cache-Control': 'private, max-age=0, stale-while-revalidate=604800',
        },
      })
    }

    console.log('invalid route')
    return Response.json({ message: 'invalid route' }, { status: 400 })
  },
})

console.log(`Server is running on http://localhost:${server.port}`)
