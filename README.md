# @fanar-app/fanar-browser

Browser client for the [Fanar](https://fanar-app.github.io) debug receiver.

## Script tag (CDN)

```html
<script src="https://cdn.jsdelivr.net/npm/@fanar-app/fanar-browser/dist/fanar.js"></script>
<script>
  fanar('hello from the browser')
  fanar({ user, cart }).label('checkout')
  fanar(new Error('something went wrong'))
  fanar.time('render').stop()
</script>
```

## ES module

```html
<script type="module">
  import fanar from 'https://cdn.jsdelivr.net/npm/@fanar-app/fanar-browser/dist/index.js'
  fanar('hello')
</script>
```

## npm

```bash
npm install @fanar-app/fanar-browser
```

```js
import fanar from '@fanar-app/fanar-browser'

fanar('hello')
fanar({ user, session }).label('auth')
fanar(new Error('oops'))
fanar.time('paint').stop()
```

## API

| Call | Description |
|------|-------------|
| `fanar(value)` | Auto-dispatch — string/number → log, object → dump, Error → exception |
| `.label(str)` | Chain a label onto any call |
| `.color(str)` | Chain a color onto any call |
| `fanar.time(label)` | Start a named timer — call `.stop()` to send elapsed ms |
| `fanar.query(sql, opts)` | Send a SQL query with optional bindings and duration |
| `fanar.clear()` | Clear all payloads in the Fanar app |
| `fanar.configure(opts)` | Set `host` and `port` (default: `localhost:23517`) |

## Configuration

```js
fanar.configure({ host: '192.168.1.5', port: 23517 })
```

## Requirements

- Modern browser with `fetch` and `crypto.randomUUID` (Chrome 92+, Firefox 95+, Safari 15.4+)

## License

MIT
